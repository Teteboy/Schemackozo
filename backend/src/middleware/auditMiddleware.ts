import type { Request, Response, NextFunction } from "express";
import { audit } from "../utils/audit.js";

const SKIP = /^\/api\/(os|auth|leads$|risks|newsletter$|translate)/;

/** Journalise les modifications (POST/PATCH/PUT/DELETE) faites par un utilisateur connecté sur les ressources métier. */
export function auditMutations(req: Request, res: Response, next: NextFunction) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method) || SKIP.test(req.originalUrl)) return next();
  res.on("finish", () => {
    if (res.statusCode >= 400 || !(req as any).user) return;
    const parts = req.originalUrl.split("?")[0].split("/").filter(Boolean); // api, ressource, id?, action?
    const entity = parts[1] ?? "unknown";
    audit(req, `${entity}.${req.method.toLowerCase()}${parts[3] ? `.${parts[3]}` : ""}`, entity, parts[2]);
  });
  next();
}
