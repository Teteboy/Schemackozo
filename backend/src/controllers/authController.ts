import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { env } from "../config/env.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { badRequest, unauthorized, notFound } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendWelcomeEmail, sendPasswordResetEmail } from "../services/email.js";
import crypto from "crypto";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  company: z.string().optional(),
  industry: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  otp: z.string().optional(),
});

const forgotSchema = z.object({
  email: z.string().email(),
});

const resetSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6).max(100),
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);

  const existing = await db("users").where({ email: data.email }).first();
  if (existing) throw badRequest("Email already registered");

  const passwordHash = await hashPassword(data.password);

  // Generate one-time password (8 character alphanumeric)
  const oneTimePassword = crypto.randomBytes(4).toString("hex").toUpperCase();

  const [user] = await db("users")
    .insert({
      email: data.email,
      password_hash: passwordHash,
      full_name: data.name,
      role: "client",
      one_time_password: oneTimePassword,
      otp_used: false,
    })
    .returning(["id", "email", "full_name", "role"]);

  await db("clients").insert({
    user_id: user.id,
    company_name: data.company || data.name,
    industry: data.industry || null,
  });

  await sendWelcomeEmail(user.email, user.full_name, oneTimePassword);

  res.status(201).json({
    success: true,
    message: "Registration successful. Please check your email for account confirmation. If you don't see the email within a few minutes, please check your spam folder.",
    data: {
      user: { id: user.id, name: user.full_name, email: user.email, role: user.role },
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);

  const user = await db("users")
    .where({ email: data.email, deleted_at: null })
    .first();

  if (!user) throw unauthorized("Invalid email or password");

  const valid = await comparePassword(data.password, user.password_hash);
  if (!valid) throw unauthorized("Invalid email or password");

  // Check if user needs OTP (first-time login for clients)
  if (user.role === "client" && !user.otp_used) {
    if (!data.otp) {
      return res.status(400).json({
        success: false,
        message: "One-time password required for first-time login",
        requiresOtp: true,
      });
    }

    if (user.one_time_password !== data.otp) {
      throw unauthorized("Invalid one-time password");
    }

    // Mark OTP as used
    await db("users")
      .where({ id: user.id })
      .update({ otp_used: true, updated_at: new Date() });
  }

  const payload = { userId: user.id, email: user.email, role: user.role, job_title: user.job_title || null };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  await db("sessions").insert({
    user_id: user.id,
    refresh_token_hash: crypto.createHash("sha256").update(refreshToken).digest("hex"),
    user_agent: req.headers["user-agent"] || null,
    ip_address: req.ip || null,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: user.role,
        job_title: user.job_title || null,
        avatarUrl: user.avatar_url,
        phone: user.phone || null,
        company: user.company || null,
      },
      accessToken,
      refreshToken,
    },
  });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken || typeof refreshToken !== "string") {
    throw unauthorized("Refresh token required");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw unauthorized("Invalid or expired refresh token");
  }

  const tokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

  const session = await db("sessions")
    .where({ user_id: decoded.userId, refresh_token_hash: tokenHash })
    .where("expires_at", ">", new Date())
    .first();

  if (!session) throw unauthorized("Invalid or expired refresh token");

  const user = await db("users").where({ id: decoded.userId, deleted_at: null }).first();
  if (!user) throw unauthorized("User not found");

  const payload = { userId: user.id, email: user.email, role: user.role, job_title: user.job_title || null };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  await db("sessions")
    .where({ id: session.id })
    .update({
      refresh_token_hash: crypto.createHash("sha256").update(newRefreshToken).digest("hex"),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

  res.json({
    success: true,
    data: { accessToken: newAccessToken, refreshToken: newRefreshToken },
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    const tokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
    await db("sessions").where({ refresh_token_hash: tokenHash }).del();
  }
  res.json({ success: true, message: "Logged out successfully" });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const data = forgotSchema.parse(req.body);

  const user = await db("users").where({ email: data.email, deleted_at: null }).first();
  if (!user) {
    return res.json({ success: true, message: "If an account exists, a reset email has been sent." });
  }

  // Generate secure reset token
  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");
  const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Store token hash and expiry (we'll use two columns: reset_token and reset_token_expires)
  await db("users")
    .where({ id: user.id })
    .update({
      reset_token: resetTokenHash,
      reset_token_expires: resetExpires,
      updated_at: new Date(),
    });

  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${resetToken}`;
  await sendPasswordResetEmail(user.email, user.full_name, resetUrl);

  return res.json({ success: true, message: "If an account exists, a reset email has been sent." });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const data = resetSchema.parse(req.body);

  const resetTokenHash = crypto.createHash("sha256").update(data.token).digest("hex");

  const user = await db("users")
    .where({ reset_token: resetTokenHash })
    .where("reset_token_expires", ">", new Date())
    .whereNull("deleted_at")
    .first();

  if (!user) throw notFound("Invalid or expired reset token");

  const newHash = await hashPassword(data.password);

  await db("users")
    .where({ id: user.id })
    .update({
      password_hash: newHash,
      reset_token: null,
      reset_token_expires: null,
      updated_at: new Date(),
    });

  res.json({ success: true, message: "Password reset successfully" });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;
  if (!authReq.user) throw unauthorized();

  const user = await db("users")
    .where({ id: authReq.user.userId, deleted_at: null })
    .first("id", "email", "full_name", "role", "avatar_url", "phone", "job_title", "company");

  if (!user) throw unauthorized("User not found");

  res.json({
    success: true,
    data: {
      id: user.id,
      name: user.full_name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatar_url,
      phone: user.phone,
      jobTitle: user.job_title,
      company: user.company,
    },
  });
});

