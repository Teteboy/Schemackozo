import type { Request, Response } from "express";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound } from "../utils/ApiError.js";
import { audit } from "../utils/audit.js";

/** Sessions actives de l'utilisateur connecté (appareils où le jeton de rafraîchissement est valide). */
export const listSessions = asyncHandler(async (req: Request, res: Response) => {
  const uid = (req as any).user.userId;
  const rows = await db("sessions").where({ user_id: uid }).where("expires_at", ">", new Date()).orderBy("created_at", "desc").select("id", "user_agent", "ip_address", "created_at", "expires_at");
  res.json({ success: true, data: rows });
});

export const revokeSession = asyncHandler(async (req: Request, res: Response) => {
  const uid = (req as any).user.userId;
  const n = await db("sessions").where({ id: req.params.id, user_id: uid }).delete();
  if (!n) throw notFound();
  await audit(req, "session.revoke", "session", req.params.id as string);
  res.json({ success: true });
});

export const revokeOtherSessions = asyncHandler(async (req: Request, res: Response) => {
  const uid = (req as any).user.userId;
  const keep = (req.body?.keep as string | undefined) ?? null;
  let q = db("sessions").where({ user_id: uid });
  if (keep) q = q.whereNot({ id: keep });
  const n = await q.delete();
  await audit(req, "session.revoke_all");
  res.json({ success: true, data: { revoked: n } });
});
