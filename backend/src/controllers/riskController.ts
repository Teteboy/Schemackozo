import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound } from "../utils/ApiError.js";
import { ANSWER_LABELS, DOMAINS, QUESTIONS, RISKS, SECTOR_IDS, assess } from "../utils/riskModel.js";

export const getCatalog = asyncHandler(async (req: Request, res: Response) => {
  const sector = typeof req.query.sector === "string" ? req.query.sector : undefined;
  const risks = sector ? RISKS.filter((r) => r.sectors.length === 0 || r.sectors.includes(sector)) : RISKS;
  res.json({ success: true, data: { risks } });
});

export const getQuestionnaire = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, data: { domains: DOMAINS, questions: QUESTIONS, answers: ANSWER_LABELS, sectors: SECTOR_IDS } });
});

const assessmentSchema = z.object({
  sector: z.enum(SECTOR_IDS),
  org_size: z.string().max(50).optional(),
  country: z.string().max(80).optional(),
  answers: z.record(z.string(), z.number().int().min(0).max(3)),
  contact: z
    .object({
      name: z.string().min(1).max(255),
      email: z.string().email(),
      organization: z.string().max(255).optional(),
      consent: z.boolean(),
    })
    .optional(),
});

export const createAssessment = asyncHandler(async (req: Request, res: Response) => {
  const data = assessmentSchema.parse(req.body);
  const known = new Set(QUESTIONS.map((q) => q.id));
  const answers = Object.fromEntries(Object.entries(data.answers).filter(([k]) => known.has(k)));
  const result = assess({ sector: data.sector, answers });

  let leadId: string | null = null;
  const consent = !!data.contact?.consent;
  if (data.contact && consent) {
    const [lead] = await db("leads")
      .insert({
        name: data.contact.name,
        email: data.contact.email,
        company: data.contact.organization,
        service_interest: "Cybersécurité et audit",
        message: `Auto-évaluation des risques : score de maturité ${result.globalScore}/100 (${result.maturity.fr}), secteur ${data.sector}.`,
      })
      .returning("id");
    leadId = lead.id;
  }

  const [row] = await db("risk_assessments")
    .insert({
      sector: data.sector,
      org_size: data.org_size,
      country: data.country,
      answers: JSON.stringify(answers),
      result: JSON.stringify(result),
      global_score: result.globalScore,
      contact_name: consent ? data.contact?.name : null,
      contact_email: consent ? data.contact?.email : null,
      organization: consent ? data.contact?.organization : null,
      consent,
      lead_id: leadId,
    })
    .returning("id");

  res.status(201).json({ success: true, data: { id: row.id, sector: data.sector, result } });
});

/** L'identifiant (UUID aléatoire) sert de lien privé vers le rapport. */
export const getAssessment = asyncHandler(async (req: Request, res: Response) => {
  const row = await db("risk_assessments").where({ id: req.params.id }).first();
  if (!row) throw notFound("Assessment not found");
  res.json({ success: true, data: { id: row.id, sector: row.sector, created_at: row.created_at, result: row.result } });
});

export const listAssessments = asyncHandler(async (_req: Request, res: Response) => {
  const rows = await db("risk_assessments")
    .select("id", "sector", "org_size", "country", "global_score", "contact_name", "contact_email", "organization", "consent", "lead_id", "created_at")
    .orderBy("created_at", "desc")
    .limit(500);
  res.json({ success: true, data: rows });
});
