import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound, badRequest } from "../utils/ApiError.js";

const createLeadSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  service_interest: z.string().optional(),
  message: z.string().optional(),
  budget: z.string().optional(),
});

const updateLeadSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  service_interest: z.string().optional(),
  message: z.string().optional(),
  budget: z.string().optional(),
  status: z.enum(["new", "contacted", "proposal", "won", "lost"]).optional(),
  assigned_to: z.string().uuid().optional().or(z.literal("")),
});

const convertSchema = z.object({
  plan: z.enum(["starter", "growth", "enterprise"]).default("growth"),
  mrr: z.number().int().min(0).default(149),
});

export const listLeads = asyncHandler(async (req: Request, res: Response) => {
  const { status, search, assigned_to } = req.query as Record<string, string>;

  let query = db("leads").orderBy("created_at", "desc");

  if (status) query = query.where("status", status);
  if (assigned_to) query = query.where("assigned_to", assigned_to);
  if (search) {
    query = query.where((builder: any) => {
      builder
        .whereILike("name", `%${search}%`)
        .orWhereILike("email", `%${search}%`)
        .orWhereILike("company", `%${search}%`);
    });
  }

  const leads = await query;
  res.json({ success: true, data: leads });
});

export const getLead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const lead = await db("leads").where({ id }).first();
  if (!lead) throw notFound("Lead not found");
  res.json({ success: true, data: lead });
});

export const createLead = asyncHandler(async (req: Request, res: Response) => {
  const data = createLeadSchema.parse(req.body);
  const [lead] = await db("leads").insert(data).returning("*");
  res.status(201).json({ success: true, data: lead });
});

export const updateLead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updateLeadSchema.parse(req.body);

  const lead = await db("leads").where({ id }).first();
  if (!lead) throw notFound("Lead not found");

  const updates: any = { ...data, updated_at: new Date() };
  if (data.assigned_to === "") updates.assigned_to = null;

  const [updated] = await db("leads").where({ id }).update(updates).returning("*");
  res.json({ success: true, data: updated });
});

export const deleteLead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const lead = await db("leads").where({ id }).first();
  if (!lead) throw notFound("Lead not found");

  await db("leads").where({ id }).del();
  res.json({ success: true, message: "Lead deleted" });
});

export const convertLead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = convertSchema.parse(req.body);

  const lead = await db("leads").where({ id }).first();
  if (!lead) throw notFound("Lead not found");
  if (lead.status !== "won") throw badRequest("Lead must be won before converting");
  if (lead.converted_client_id) throw badRequest("Lead already converted");

  const { hashPassword } = await import("../utils/password.js");
  const passwordHash = await hashPassword(`${lead.email.split("@")[0]}123`);

  const [user] = await db("users")
    .insert({
      email: lead.email,
      password_hash: passwordHash,
      full_name: lead.name,
      role: "client",
    })
    .returning(["id"]);

  const [client] = await db("clients")
    .insert({
      user_id: user.id,
      company_name: lead.company || lead.name,
      industry: null,
      plan: data.plan,
      mrr: data.mrr,
    })
    .returning("*");

  await db("leads").where({ id }).update({
    converted_client_id: client.id,
    updated_at: new Date(),
  });

  res.json({ success: true, data: client });
});

