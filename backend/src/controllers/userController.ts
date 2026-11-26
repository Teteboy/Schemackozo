import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { badRequest, notFound } from "../utils/ApiError.js";
import { hashPassword, comparePassword } from "../utils/password.js";

const updateProfileSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  phone: z.string().max(50).optional(),
  job_title: z.string().max(100).optional(),
  avatar_url: z.string().url().max(500).optional().or(z.literal("")),
  company: z.string().max(100).optional(),
  email: z.string().email().max(255).optional(),
  currentPassword: z.string().min(1).optional(),
  newPassword: z.string().min(6).max(100).optional(),
});

const createUserSchema = z.object({
  full_name: z.string().min(2).max(100),
  email: z.string().email(),
  role: z.enum(["admin", "staff"]),
  job_title: z.string().max(100).optional(),
  password: z.string().min(6).max(100),
});


const updateUserSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  job_title: z.string().max(100).optional(),
  password: z.string().min(6).max(100).optional(),
});

const updateRoleSchema = z.object({
  role: z.enum(["admin", "staff", "client"]),
});

const updateOtpSchema = z.object({
  one_time_password: z.string().min(1).max(50),
  reset_otp_used: z.boolean().optional(),
});

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;
  const user = await db("users")
    .where({ id: authReq.user.userId, deleted_at: null })
    .first("id", "email", "full_name", "role", "avatar_url", "phone", "job_title", "company", "created_at");

  if (!user) throw notFound("User not found");

  res.json({ success: true, data: user });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const data = createUserSchema.parse(req.body);

  // Check if email exists
  const existing = await db("users").where({ email: data.email }).whereNull("deleted_at").first();
  if (existing) throw badRequest("User with this email already exists");

  const hash = await hashPassword(data.password);

  const [user] = await db("users")
    .insert({
      email: data.email,
      password_hash: hash,
      full_name: data.full_name,
      role: data.role,
      job_title: data.job_title || null,
    })
    .returning(["id", "email", "full_name", "role", "job_title"]);

  if (!user) throw badRequest("Failed to create user");

  res.status(201).json({ success: true, data: user });
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updateUserSchema.parse(req.body);

  const user = await db("users").where({ id }).whereNull("deleted_at").first();
  if (!user) throw notFound("User not found");

  // Check email uniqueness if changing
  if (data.email && data.email !== user.email) {
    const existing = await db("users").where({ email: data.email }).whereNull("deleted_at").first();
    if (existing) throw badRequest("Email already in use");
  }

  // Separate password from other data
  const { password, ...userData } = data;

  // Update user data
  const [updated] = await db("users")
    .where({ id })
    .update({ ...userData, updated_at: new Date() })
    .returning(["id", "email", "full_name", "role", "job_title"]);

  // If password provided, update password_hash
  if (password) {
    const passwordHash = await hashPassword(password);
    await db("users")
      .where({ id })
      .update({ password_hash: passwordHash, updated_at: new Date() });
  }

  res.json({ success: true, data: updated });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;
  const data = updateProfileSchema.parse(req.body);

  const userId = authReq?.user?.userId;
  if (!userId || typeof userId !== "string") {
    throw badRequest("Invalid authentication payload");
  }

  const user = await db("users").where({ id: userId, deleted_at: null }).first();
  if (!user) throw notFound("User not found");

  // Handle password change if requested
  if (data.currentPassword && data.newPassword) {
    const valid = await comparePassword(data.currentPassword, user.password_hash);
    if (!valid) throw badRequest("Current password is incorrect");

    const newHash = await hashPassword(data.newPassword);
    await db("users")
      .where({ id: userId })
      .update({ password_hash: newHash, updated_at: new Date() });
  }

  // Separate password fields from profile data
  const { currentPassword, newPassword, ...profileData } = data;

  const [updated] = await db("users")
    .where({ id: userId, deleted_at: null })
    .update({ ...profileData, updated_at: new Date() })
    .returning(["id", "email", "full_name", "role", "avatar_url", "phone", "job_title", "company"]);

  res.json({ success: true, data: updated });
});

export const sendAdminEmail = asyncHandler(async (req: Request, res: Response) => {
  const { toId, toType, subject, message } = req.body;

  if (!toId || !toType || !subject || !message) {
    throw badRequest("Missing required fields");
  }

  let recipientEmail = "";
  let recipientName = "";

  if (toType === "client") {
    const client = await db("clients").where({ id: toId }).first();
    if (!client) throw notFound("Client not found");
    const user = await db("users").where({ id: client.user_id }).first();
    if (!user) throw notFound("User not found");
    recipientEmail = user.email;
    recipientName = user.full_name;
  } else if (toType === "team") {
    const user = await db("users").where({ id: toId }).first();
    if (!user) throw notFound("Team member not found");
    recipientEmail = user.email;
    recipientName = user.full_name;
  } else {
    throw badRequest("Invalid recipient type");
  }

  const { sendEmail } = await import("../services/email.js");
  await sendEmail({
    to: recipientEmail,
    subject,
    html: `<p>Hi ${recipientName},</p><p>${message}</p>`,
    text: message,
  });

  res.json({ success: true, message: "Email sent successfully" });
});

export const listTeam = asyncHandler(async (_req: Request, res: Response) => {
  const users = await db("users")
    .where({ deleted_at: null })
    .whereIn("role", ["admin", "staff"])
    .select("id", "email", "full_name", "role", "avatar_url", "job_title", "created_at")
    .orderBy("created_at", "asc");

  const teamWithCounts = await Promise.all(
    users.map(async (u) => {
      const projectCount = await db("projects")
        .whereRaw("? = ANY(team)", [u.full_name])
        .whereNull("deleted_at")
        .count("id as count")
        .first();
      return { ...u, projects: Number(projectCount?.count || 0) };
    })
  );

  res.json({ success: true, data: teamWithCounts });
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updateRoleSchema.parse(req.body);

  const user = await db("users").where({ id, deleted_at: null }).first();
  if (!user) throw notFound("User not found");

  const [updated] = await db("users")
    .where({ id })
    .update({ role: data.role, updated_at: new Date() })
    .returning(["id", "email", "full_name", "role"]);

  res.json({ success: true, data: updated });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = await db("users").where({ id, deleted_at: null }).first();
  if (!user) throw notFound("User not found");

  await db("users").where({ id }).update({ deleted_at: new Date() });
  res.json({ success: true, message: "User deleted" });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = await db("users")
    .where({ id, deleted_at: null })
    .first("id", "email", "full_name", "role", "avatar_url", "phone", "job_title", "company", "created_at", "one_time_password", "otp_used");

  if (!user) throw notFound("User not found");

  res.json({ success: true, data: user });
});

export const updateUserOtp = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updateOtpSchema.parse(req.body);

  const user = await db("users").where({ id, deleted_at: null }).first();
  if (!user) throw notFound("User not found");

  const updateData: any = {
    one_time_password: data.one_time_password,
    updated_at: new Date(),
  };

  if (data.reset_otp_used) {
    updateData.otp_used = false;
  }

  const [updated] = await db("users")
    .where({ id })
    .update(updateData)
    .returning(["id", "email", "full_name", "role", "one_time_password", "otp_used"]);

  res.json({ success: true, data: updated });
});
