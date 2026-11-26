import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound, badRequest } from "../utils/ApiError.js";

const createClientSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  full_name: z.string().min(2),
  company_name: z.string().min(1),
  industry: z.string().optional(),
  plan: z.enum(["starter", "growth", "enterprise"]).default("starter"),
  mrr: z.number().int().min(0).default(0),
});

const updateClientSchema = z.object({
  company_name: z.string().min(1).optional(),
  industry: z.string().optional(),
  plan: z.enum(["starter", "growth", "enterprise"]).optional(),
  status: z.enum(["active", "paused", "inactive"]).optional(),
  mrr: z.number().int().min(0).optional(),
  password: z.string().min(6).optional(),
});

export const listClients = asyncHandler(async (req: Request, res: Response) => {
  const { search, status, plan } = req.query as Record<string, string>;

  let query = db("clients")
    .join("users", "clients.user_id", "users.id")
    .whereNull("users.deleted_at")
    .select(
      "clients.*",
      "users.email",
      "users.full_name",
      "users.avatar_url"
    );

  if (status) query = query.where("clients.status", status);
  if (plan) query = query.where("clients.plan", plan);
  if (search) {
    query = query.where((builder) => {
      builder
        .whereILike("clients.company_name", `%${search}%`)
        .orWhereILike("users.full_name", `%${search}%`)
        .orWhereILike("users.email", `%${search}%`);
    });
  }

  const clients = await query.orderBy("clients.created_at", "desc");

  const enriched = await Promise.all(
    clients.map(async (c) => {
      const projectCount = await db("projects")
        .where({ client_id: c.id })
        .whereNull("deleted_at")
        .count("id as count")
        .first();
      return { ...c, projects: Number(projectCount?.count || 0) };
    })
  );

  res.json({ success: true, data: enriched });
});

export const getClient = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const client = await db("clients")
    .join("users", "clients.user_id", "users.id")
    .where("clients.id", id)
    .whereNull("users.deleted_at")
    .first("clients.*", "users.email", "users.full_name", "users.avatar_url");

  if (!client) throw notFound("Client not found");

  const projects = await db("projects")
    .where({ client_id: id })
    .whereNull("deleted_at")
    .orderBy("created_at", "desc");

  const subscriptions = await db("subscriptions").where({ client_id: id });
  const invoices = await db("invoices").where({ client_id: id }).orderBy("created_at", "desc");

  res.json({ success: true, data: { ...client, projects, subscriptions, invoices } });
});

export const createClient = asyncHandler(async (req: Request, res: Response) => {
  const data = createClientSchema.parse(req.body);

  const existing = await db("users").where({ email: data.email }).first();
  if (existing) throw badRequest("Email already registered");

  const { hashPassword } = await import("../utils/password.js");
  const passwordHash = await hashPassword(data.password);

  const [user] = await db("users")
    .insert({
      email: data.email,
      password_hash: passwordHash,
      full_name: data.full_name,
      role: "client",
    })
    .returning(["id"]);

  const [client] = await db("clients")
    .insert({
      user_id: user.id,
      company_name: data.company_name,
      industry: data.industry || null,
      plan: data.plan,
      mrr: data.mrr,
    })
    .returning("*");

  res.status(201).json({ success: true, data: client });
});

export const updateClient = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updateClientSchema.parse(req.body);

  const client = await db("clients").where({ id }).first();
  if (!client) throw notFound("Client not found");

  // Separate password from client data
  const { password, ...clientData } = data;

  // Update client (company/plan/status/mrr) in `clients` table.
  const [updated] = await db("clients")
    .where({ id })
    .update({ ...clientData, updated_at: new Date() })
    .returning("*");

  // If admin provided a new password, update `users.password_hash` too.
  if (password) {
    const { hashPassword } = await import("../utils/password.js");
    const passwordHash = await hashPassword(password);

    await db("users")
      .where({ id: client.user_id })
      .update({ password_hash: passwordHash, updated_at: new Date() });
  }

  res.json({ success: true, data: updated });
});

export const deleteClient = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const client = await db("clients").where({ id }).first();
  if (!client) throw notFound("Client not found");

  await db("clients").where({ id }).del();
  await db("users").where({ id: client.user_id }).del();
  res.json({ success: true, message: "Client deleted" });
});

