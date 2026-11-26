import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken, type TokenPayload } from "../utils/jwt.js";
import { unauthorized, forbidden } from "../utils/ApiError.js";
import db from "../config/db.js";
import type { UserRole } from "../types/index.js";

export interface AuthRequest extends Request {
  user?: TokenPayload & { full_name: string; avatar_url: string | null; job_title: string | null };
}



export const authenticate = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return next(unauthorized("Access token required"));
    }

    const token = authHeader.slice(7);
    const decoded = verifyAccessToken(token);

    const user = await db("users")
      .where({ id: decoded.userId, deleted_at: null })
      .first("id", "email", "role", "full_name", "avatar_url", "job_title");


    if (!user) {
      return next(unauthorized("User not found"));
    }

    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
      avatar_url: user.avatar_url,
      job_title: user.job_title,
    };


    next();
  } catch {
    next(unauthorized("Invalid or expired token"));
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(unauthorized());
    }
    if (!roles.includes(req.user.role)) {
      return next(forbidden("Insufficient permissions"));
    }
    next();
  };
};

export const requireActiveProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(unauthorized());
    }

    // Only apply this check to clients
    if (req.user.role !== "client") {
      return next();
    }

    // Check if client has any active projects
    const client = await db("clients").where({ user_id: req.user.userId }).first();
    if (!client) {
      return next(forbidden("Client record not found"));
    }

    const activeProjects = await db("projects")
      .where({ client_id: client.id })
      .whereNull("deleted_at")
      .whereIn("status", ["active"])
      .count("id as count")
      .first();

    const hasActiveProjects = Number(activeProjects?.count || 0) > 0;

    if (!hasActiveProjects) {
      return res.status(403).json({
        success: false,
        message: "Your account is not yet activated. Please contact the admin team to activate your project.",
        requiresActivation: true,
      });
    }

    next();
  } catch (error) {
    next(forbidden("Failed to verify project status"));
  }
};
