import { Request, Response } from "express";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;
  const { unreadOnly } = req.query as Record<string, string>;

  let query = db("notifications")
    .where({ user_id: authReq.user.userId })
    .orderBy("created_at", "desc");

  if (unreadOnly === "true") query = query.where({ read: false });

  const notifications = await query.limit(50);
  res.json({ success: true, data: notifications });
});

export const markRead = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;
  const { id } = req.params;

  await db("notifications")
    .where({ id, user_id: authReq.user.userId })
    .update({ read: true });

  res.json({ success: true, message: "Marked as read" });
});

export const markAllRead = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;

  await db("notifications")
    .where({ user_id: authReq.user.userId, read: false })
    .update({ read: true });

  res.json({ success: true, message: "All notifications marked as read" });
});

export const createNotification = async (userId: string, type: string, title: string, message: string, entityType?: string, entityId?: string) => {
  return db("notifications").insert({
    user_id: userId,
    type,
    title,
    message,
    entity_type: entityType || null,
    entity_id: entityId || null,
  }).returning("*");
};

