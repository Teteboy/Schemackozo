import type { Request } from "express";
import db from "../config/db.js";

/** Écrit une ligne dans le journal d'audit. Ne doit jamais faire échouer la requête. */
export async function audit(req: Request, action: string, entityType?: string, entityId?: string, meta?: Record<string, unknown>) {
  try {
    const u = (req as any).user;
    await db("os_audit_logs").insert({
      user_id: u?.userId ?? null,
      user_name: u?.full_name ?? null,
      action,
      entity_type: entityType ?? null,
      entity_id: entityId ?? null,
      meta: meta ? JSON.stringify(meta) : null,
      ip: (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || null,
    });
  } catch {
    /* journal best-effort */
  }
}
