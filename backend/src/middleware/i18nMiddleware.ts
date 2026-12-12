import type { Request, Response, NextFunction } from "express";
import { langOf, translate } from "../i18n/messages.js";

/**
 * Traduit les textes produits par le serveur selon l'en-tête Accept-Language du client :
 * `message` de chaque réponse (erreurs, confirmations) et titres / messages des notifications.
 * Sans en-tête, la réponse est inchangée.
 */
export const i18nMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const lang = langOf(req);
  if (!lang) return next();
  const json = res.json.bind(res);
  res.json = (body?: any) => {
    try {
      if (body && typeof body === "object") {
        if (typeof body.message === "string") body.message = translate(body.message, lang);
        if (req.originalUrl.includes("/notifications") && Array.isArray(body.data)) {
          body.data = body.data.map((n: any) => (n && typeof n === "object" && "title" in n ? { ...n, title: translate(String(n.title ?? ""), lang), message: translate(String(n.message ?? ""), lang) } : n));
        }
        if (req.originalUrl.includes("/os/channels")) {
          const fix = (c: any) => (c && typeof c === "object" && typeof c.description === "string" ? { ...c, description: translate(c.description, lang) } : c);
          if (Array.isArray(body.data)) body.data = body.data.map(fix);
          else if (Array.isArray(body.data?.channels)) body.data = { ...body.data, channels: body.data.channels.map(fix) };
        }
      }
    } catch { /* la traduction ne doit jamais casser une réponse */ }
    return json(body);
  };
  next();
};
