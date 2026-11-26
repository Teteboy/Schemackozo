import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

const TRANSLATE_BASE = "https://translate.schemackozo.com";

router.post("/", async (req: Request, res: Response) => {
  const { text, target_lang, source_lang = "auto" } = req.body;

  if (!text || !target_lang) {
    res.status(400).json({ error: "text and target_lang are required" });
    return;
  }

  const apiKey = process.env.TRANSLATE_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Translation service not configured" });
    return;
  }

  try {
    const response = await fetch(`${TRANSLATE_BASE}/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({ text, source_lang, target_lang }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).json({ error: errText });
      return;
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Translation failed" });
  }
});

router.post("/batch", async (req: Request, res: Response) => {
  const { texts, target_lang, source_lang = "auto" } = req.body;

  if (!Array.isArray(texts) || !target_lang) {
    res.status(400).json({ error: "texts (array) and target_lang are required" });
    return;
  }

  const apiKey = process.env.TRANSLATE_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Translation service not configured" });
    return;
  }

  try {
    const response = await fetch(`${TRANSLATE_BASE}/translate/batch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({ texts, source_lang, target_lang }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).json({ error: errText });
      return;
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Batch translation failed" });
  }
});

export default router;
