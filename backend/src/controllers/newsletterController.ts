import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const schema = z.object({ email: z.string().email().max(255), lang: z.enum(["fr", "en"]).default("fr") });

export const subscribe = asyncHandler(async (req: Request, res: Response) => {
  const { email, lang } = schema.parse(req.body);
  await db("newsletter_subscribers")
    .insert({ email: email.toLowerCase(), lang })
    .onConflict("email")
    .merge({ lang, unsubscribed_at: null });
  res.status(201).json({ success: true });
});

export const unsubscribe = asyncHandler(async (req: Request, res: Response) => {
  const { email } = z.object({ email: z.string().email() }).parse(req.body);
  await db("newsletter_subscribers").where({ email: email.toLowerCase() }).update({ unsubscribed_at: new Date() });
  res.json({ success: true });
});

export const listSubscribers = asyncHandler(async (_req: Request, res: Response) => {
  const rows = await db("newsletter_subscribers").orderBy("subscribed_at", "desc").limit(2000);
  res.json({ success: true, data: rows });
});

export const removeSubscriber = asyncHandler(async (req: Request, res: Response) => {
  await db("newsletter_subscribers").where({ id: req.params.id }).delete();
  res.json({ success: true });
});
