import type { Request, Response } from "express";
import { z, type ZodObject, type ZodRawShape } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { badRequest, forbidden, notFound } from "../utils/ApiError.js";
import { audit } from "../utils/audit.js";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { env } from "../config/env.js";

const me = (req: Request) => (req as any).user as { userId: string; role: "admin" | "staff" | "client"; full_name: string };
const ok = (res: Response, data: unknown, status = 200) => res.status(status).json({ success: true, data });
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}/);
const uuid = z.string().uuid();
const optUuid = uuid.nullable().optional().or(z.literal("").transform(() => null));

/* ───────────────────────── Générateur CRUD ───────────────────────── */
interface CrudOpts {
  table: string;
  entity: string;
  create: ZodObject<ZodRawShape>;
  update?: ZodObject<ZodRawShape>;
  order?: [string, "asc" | "desc"];
  filters?: string[];
  search?: string[];
  jsonCols?: string[];
  stamp?: Record<string, "me">; // colonne -> utilisateur courant à la création
  adminDelete?: boolean;
  adminWrite?: boolean;
  onlyOwnerOrAdmin?: string; // colonne propriétaire
  touch?: boolean; // met à jour updated_at
  limit?: number;
}

function prep(data: Record<string, any>, jsonCols: string[] = []) {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    out[k] = jsonCols.includes(k) && v !== null ? JSON.stringify(v) : v === "" ? null : v;
  }
  return out;
}

function crud(o: CrudOpts) {
  const update = o.update ?? o.create.partial();
  return {
    list: asyncHandler(async (req, res) => {
      let q = db(o.table).orderBy(o.order?.[0] ?? "created_at", o.order?.[1] ?? "desc").limit(o.limit ?? 500);
      for (const f of o.filters ?? []) {
        const v = (req.query as Record<string, string>)[f];
        if (v) q = q.where(f, v);
      }
      const s = (req.query as Record<string, string>).search;
      if (s && o.search?.length) q = q.where((b) => o.search!.forEach((c, i) => (i ? b.orWhereILike(c, `%${s}%`) : b.whereILike(c, `%${s}%`))));
      ok(res, await q);
    }),
    get: asyncHandler(async (req, res) => {
      const row = await db(o.table).where({ id: req.params.id }).first();
      if (!row) throw notFound();
      ok(res, row);
    }),
    create: asyncHandler(async (req, res) => {
      if (o.adminWrite && me(req).role !== "admin") throw forbidden("Administrateur requis");
      const data = prep(o.create.parse(req.body), o.jsonCols);
      for (const col of Object.keys(o.stamp ?? {})) data[col] = me(req).userId;
      const [row] = await db(o.table).insert(data).returning("*");
      await audit(req, `${o.entity}.create`, o.entity, row.id);
      ok(res, row, 201);
    }),
    update: asyncHandler(async (req, res) => {
      if (o.adminWrite && me(req).role !== "admin") throw forbidden("Administrateur requis");
      const existing = await db(o.table).where({ id: req.params.id }).first();
      if (!existing) throw notFound();
      if (o.onlyOwnerOrAdmin && me(req).role !== "admin" && existing[o.onlyOwnerOrAdmin] !== me(req).userId) throw forbidden();
      const data = prep(update.parse(req.body), o.jsonCols);
      if (o.touch) data.updated_at = new Date();
      const [row] = await db(o.table).where({ id: req.params.id }).update(data).returning("*");
      await audit(req, `${o.entity}.update`, o.entity, row.id, { fields: Object.keys(data) });
      ok(res, row);
    }),
    remove: asyncHandler(async (req, res) => {
      if ((o.adminDelete || o.adminWrite) && me(req).role !== "admin") throw forbidden("Administrateur requis");
      const existing = await db(o.table).where({ id: req.params.id }).first();
      if (!existing) throw notFound();
      if (o.onlyOwnerOrAdmin && me(req).role !== "admin" && existing[o.onlyOwnerOrAdmin] !== me(req).userId) throw forbidden();
      await db(o.table).where({ id: req.params.id }).delete();
      await audit(req, `${o.entity}.delete`, o.entity, req.params.id as string);
      res.json({ success: true });
    }),
  };
}

/* ───────────────────────── Ressources simples ───────────────────────── */
export const expenses = crud({
  table: "os_expenses", entity: "expense", filters: ["status", "category", "project_id"], search: ["label", "vendor"],
  order: ["date", "desc"], stamp: { submitted_by: "me" }, onlyOwnerOrAdmin: "submitted_by",
  create: z.object({ label: z.string().min(1).max(255), category: z.string().max(60).default("autre"), amount: z.number().int().min(0), date: isoDate, vendor: z.string().max(255).optional(), project_id: optUuid, receipt_url: z.string().url().max(500).optional().or(z.literal("")), notes: z.string().max(500).optional() }),
});

export const repos = crud({
  table: "os_repos", entity: "repo", filters: ["project_id"], search: ["name", "description"],
  create: z.object({ name: z.string().min(1).max(120), url: z.string().url().max(500), project_id: optUuid, language: z.string().max(50).optional(), default_branch: z.string().max(80).default("main"), visibility: z.enum(["private", "public"]).default("private"), description: z.string().max(500).optional() }),
});

export const deployments = crud({
  table: "os_deployments", entity: "deployment", filters: ["project_id", "environment", "status"], stamp: { deployed_by: "me" }, limit: 200,
  create: z.object({ project_id: optUuid, repo_id: optUuid, environment: z.enum(["production", "staging", "development"]).default("production"), version: z.string().max(60).optional(), branch: z.string().max(120).optional(), commit_sha: z.string().max(64).optional(), status: z.enum(["pending", "success", "failed", "rolled_back"]).default("success"), notes: z.string().max(1000).optional() }),
});

export const docs = crud({
  table: "os_docs", entity: "doc", filters: ["category"], search: ["title", "body"], touch: true, order: ["updated_at", "desc"], stamp: { author_id: "me" },
  create: z.object({ title: z.string().min(1).max(255), slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/), category: z.enum(["annonce", "procedure", "runbook", "produit", "rh"]).default("procedure"), body: z.string().default(""), pinned: z.boolean().default(false) }),
});

export const events = crud({
  table: "os_events", entity: "event", filters: ["type", "project_id"], order: ["starts_at", "asc"], stamp: { created_by: "me" }, limit: 1000,
  create: z.object({ title: z.string().min(1).max(255), description: z.string().max(2000).optional(), type: z.enum(["meeting", "deadline", "release", "leave", "other"]).default("meeting"), starts_at: z.string().min(8), ends_at: z.string().min(8).nullable().optional(), all_day: z.boolean().default(false), location: z.string().max(255).optional(), attendees: z.array(uuid).default([]), project_id: optUuid }),
});

export const incidents = crud({
  table: "os_incidents", entity: "incident", filters: ["status", "severity", "service_id"], order: ["started_at", "desc"], stamp: { created_by: "me" },
  create: z.object({ service_id: optUuid, title: z.string().min(1).max(255), severity: z.enum(["minor", "major", "critical"]).default("minor"), status: z.enum(["investigating", "identified", "monitoring", "resolved"]).default("investigating"), summary: z.string().max(4000).optional() }),
});

export const incidentUpdate = asyncHandler(async (req, res) => {
  const patch = z.object({ title: z.string().optional(), severity: z.enum(["minor", "major", "critical"]).optional(), status: z.enum(["investigating", "identified", "monitoring", "resolved"]).optional(), summary: z.string().max(4000).optional() }).parse(req.body);
  const data: Record<string, unknown> = { ...patch };
  if (patch.status === "resolved") data.resolved_at = new Date();
  else if (patch.status) data.resolved_at = null;
  const [row] = await db("os_incidents").where({ id: req.params.id }).update(data).returning("*");
  if (!row) throw notFound();
  await audit(req, "incident.update", "incident", row.id, patch);
  ok(res, row);
});

/* ───────────────────────── Notes (CRM) ───────────────────────── */
export const notesList = asyncHandler(async (req, res) => {
  const { entity_type, entity_id } = z.object({ entity_type: z.enum(["lead", "client", "project"]), entity_id: uuid }).parse(req.query);
  const rows = await db("os_notes").leftJoin("users", "os_notes.author_id", "users.id").where({ entity_type, entity_id }).orderBy("os_notes.created_at", "desc").select("os_notes.*", "users.full_name as author_name");
  ok(res, rows);
});
export const noteCreate = asyncHandler(async (req, res) => {
  const d = z.object({ entity_type: z.enum(["lead", "client", "project"]), entity_id: uuid, body: z.string().min(1).max(4000) }).parse(req.body);
  const [row] = await db("os_notes").insert({ ...d, author_id: me(req).userId }).returning("*");
  ok(res, { ...row, author_name: me(req).full_name }, 201);
});
export const noteDelete = asyncHandler(async (req, res) => {
  const n = await db("os_notes").where({ id: req.params.id }).first();
  if (!n) throw notFound();
  if (n.author_id !== me(req).userId && me(req).role !== "admin") throw forbidden();
  await db("os_notes").where({ id: n.id }).delete();
  res.json({ success: true });
});

/* ───────────────────────── Tâches ───────────────────────── */
const taskShape = {
  project_id: optUuid, title: z.string().min(1).max(255), description: z.string().max(8000).optional(),
  status: z.enum(["backlog", "todo", "in_progress", "review", "done"]).default("todo"), priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  assignee_id: optUuid, due_date: isoDate.nullable().optional().or(z.literal("").transform(() => null)), labels: z.array(z.string().max(40)).default([]), estimate_minutes: z.number().int().min(0).nullable().optional(), position: z.number().int().optional(),
};
const taskCreate = z.object(taskShape);
const taskUpdate = z.object(taskShape).partial();

export const tasksList = asyncHandler(async (req, res) => {
  const { project_id, assignee_id, status, mine, search } = req.query as Record<string, string>;
  let q = db("os_tasks")
    .leftJoin("users as a", "os_tasks.assignee_id", "a.id")
    .leftJoin("projects as p", "os_tasks.project_id", "p.id")
    .select("os_tasks.*", "a.full_name as assignee_name", "a.avatar_url as assignee_avatar", "p.title as project_title")
    .orderBy([{ column: "os_tasks.status" }, { column: "os_tasks.position" }, { column: "os_tasks.created_at", order: "desc" }]);
  if (project_id) q = q.where("os_tasks.project_id", project_id);
  if (assignee_id) q = q.where("os_tasks.assignee_id", assignee_id);
  if (mine === "true") q = q.where("os_tasks.assignee_id", me(req).userId);
  if (status) q = q.where("os_tasks.status", status);
  if (search) q = q.whereILike("os_tasks.title", `%${search}%`);
  ok(res, await q.limit(1000));
});

export const taskGet = asyncHandler(async (req, res) => {
  const task = await db("os_tasks").leftJoin("users as a", "os_tasks.assignee_id", "a.id").leftJoin("projects as p", "os_tasks.project_id", "p.id")
    .where("os_tasks.id", req.params.id).first("os_tasks.*", "a.full_name as assignee_name", "p.title as project_title");
  if (!task) throw notFound();
  const comments = await db("os_task_comments").leftJoin("users", "os_task_comments.author_id", "users.id").where({ task_id: task.id }).orderBy("os_task_comments.created_at", "asc").select("os_task_comments.*", "users.full_name as author_name");
  const time = await db("os_time_entries").where({ task_id: task.id }).sum("minutes as m").first();
  ok(res, { ...task, comments, logged_minutes: Number(time?.m || 0) });
});

export const taskCreateH = asyncHandler(async (req, res) => {
  const d = prep(taskCreate.parse(req.body));
  d.reporter_id = me(req).userId;
  if (d.status === "done") d.completed_at = new Date();
  const [row] = await db("os_tasks").insert(d).returning("*");
  if (row.assignee_id && row.assignee_id !== me(req).userId) {
    await db("notifications").insert({ user_id: row.assignee_id, type: "task", title: "Nouvelle tâche assignée", message: row.title, entity_type: "task", entity_id: row.id });
  }
  await audit(req, "task.create", "task", row.id);
  ok(res, row, 201);
});

export const taskUpdateH = asyncHandler(async (req, res) => {
  const patch = prep(taskUpdate.parse(req.body));
  const prev = await db("os_tasks").where({ id: req.params.id }).first();
  if (!prev) throw notFound();
  patch.updated_at = new Date();
  if (patch.status) patch.completed_at = patch.status === "done" ? prev.completed_at ?? new Date() : null;
  const [row] = await db("os_tasks").where({ id: prev.id }).update(patch).returning("*");
  if (patch.assignee_id && patch.assignee_id !== prev.assignee_id && patch.assignee_id !== me(req).userId) {
    await db("notifications").insert({ user_id: patch.assignee_id, type: "task", title: "Tâche assignée", message: row.title, entity_type: "task", entity_id: row.id });
  }
  await audit(req, "task.update", "task", row.id, { fields: Object.keys(patch) });
  ok(res, row);
});

export const tasksReorder = asyncHandler(async (req, res) => {
  const d = z.object({ items: z.array(z.object({ id: uuid, status: z.enum(["backlog", "todo", "in_progress", "review", "done"]), position: z.number().int() })).max(500) }).parse(req.body);
  await db.transaction(async (trx) => {
    for (const it of d.items) {
      await trx("os_tasks").where({ id: it.id }).update({ status: it.status, position: it.position, updated_at: new Date(), completed_at: it.status === "done" ? trx.raw("COALESCE(completed_at, now())") : null });
    }
  });
  res.json({ success: true });
});

export const taskDelete = asyncHandler(async (req, res) => {
  const n = await db("os_tasks").where({ id: req.params.id }).delete();
  if (!n) throw notFound();
  await audit(req, "task.delete", "task", req.params.id as string);
  res.json({ success: true });
});

export const taskComment = asyncHandler(async (req, res) => {
  const { body } = z.object({ body: z.string().min(1).max(4000) }).parse(req.body);
  const [row] = await db("os_task_comments").insert({ task_id: req.params.id, author_id: me(req).userId, body }).returning("*");
  ok(res, { ...row, author_name: me(req).full_name }, 201);
});

/* ───────────────────────── Temps ───────────────────────── */
export const timeList = asyncHandler(async (req, res) => {
  const { from, to, user_id, project_id } = req.query as Record<string, string>;
  let q = db("os_time_entries").leftJoin("users", "os_time_entries.user_id", "users.id").leftJoin("projects", "os_time_entries.project_id", "projects.id").leftJoin("os_tasks", "os_time_entries.task_id", "os_tasks.id")
    .select("os_time_entries.*", "users.full_name as user_name", "projects.title as project_title", "os_tasks.title as task_title").orderBy("os_time_entries.date", "desc").limit(1000);
  if (me(req).role !== "admin") q = q.where("os_time_entries.user_id", me(req).userId);
  else if (user_id) q = q.where("os_time_entries.user_id", user_id);
  if (from) q = q.where("os_time_entries.date", ">=", from);
  if (to) q = q.where("os_time_entries.date", "<=", to);
  if (project_id) q = q.where("os_time_entries.project_id", project_id);
  ok(res, await q);
});
export const timeCreate = asyncHandler(async (req, res) => {
  const d = z.object({ task_id: optUuid, project_id: optUuid, date: isoDate, minutes: z.number().int().min(1).max(1440), note: z.string().max(500).optional(), billable: z.boolean().default(true) }).parse(req.body);
  const [row] = await db("os_time_entries").insert({ ...prep(d), user_id: me(req).userId }).returning("*");
  ok(res, row, 201);
});
export const timeDelete = asyncHandler(async (req, res) => {
  const e = await db("os_time_entries").where({ id: req.params.id }).first();
  if (!e) throw notFound();
  if (e.user_id !== me(req).userId && me(req).role !== "admin") throw forbidden();
  await db("os_time_entries").where({ id: e.id }).delete();
  res.json({ success: true });
});

/* ───────────────────────── Présences ───────────────────────── */
const today = () => new Date().toISOString().slice(0, 10);

export const attendanceList = asyncHandler(async (req, res) => {
  const { from, to, user_id } = req.query as Record<string, string>;
  let q = db("os_attendance").leftJoin("users", "os_attendance.user_id", "users.id").select("os_attendance.*", "users.full_name as user_name", "users.job_title").orderBy("os_attendance.date", "desc").limit(1000);
  if (me(req).role !== "admin") q = q.where("os_attendance.user_id", me(req).userId);
  else if (user_id) q = q.where("os_attendance.user_id", user_id);
  if (from) q = q.where("os_attendance.date", ">=", from);
  if (to) q = q.where("os_attendance.date", "<=", to);
  ok(res, await q);
});

/** Équipe aujourd'hui : visible par tout le personnel. */
export const attendanceToday = asyncHandler(async (_req, res) => {
  const team = await db("users").whereIn("role", ["admin", "staff"]).whereNull("deleted_at").select("id", "full_name", "job_title", "avatar_url");
  const rows = await db("os_attendance").where({ date: today() });
  const leaves = await db("os_leaves").where({ status: "approved" }).where("start_date", "<=", today()).where("end_date", ">=", today());
  ok(res, team.map((u) => {
    const a = rows.find((r) => r.user_id === u.id);
    const l = leaves.find((r) => r.user_id === u.id);
    return { ...u, status: l ? "leave" : a ? (a.clock_out ? "done" : "present") : "absent", clock_in: a?.clock_in ?? null, clock_out: a?.clock_out ?? null };
  }));
});

export const clockIn = asyncHandler(async (req, res) => {
  const existing = await db("os_attendance").where({ user_id: me(req).userId, date: today() }).first();
  if (existing) throw badRequest("Déjà pointé aujourd'hui");
  const { note } = z.object({ note: z.string().max(255).optional() }).parse(req.body ?? {});
  const [row] = await db("os_attendance").insert({ user_id: me(req).userId, date: today(), clock_in: new Date(), note }).returning("*");
  ok(res, row, 201);
});

export const clockOut = asyncHandler(async (req, res) => {
  const [row] = await db("os_attendance").where({ user_id: me(req).userId, date: today() }).whereNull("clock_out").update({ clock_out: new Date() }).returning("*");
  if (!row) throw badRequest("Aucun pointage ouvert");
  ok(res, row);
});

/* ───────────────────────── Congés ───────────────────────── */
export const leavesList = asyncHandler(async (req, res) => {
  const { status } = req.query as Record<string, string>;
  let q = db("os_leaves").leftJoin("users", "os_leaves.user_id", "users.id").select("os_leaves.*", "users.full_name as user_name").orderBy("os_leaves.start_date", "desc").limit(500);
  if (me(req).role !== "admin") q = q.where((b) => b.where("os_leaves.user_id", me(req).userId).orWhere("os_leaves.status", "approved"));
  if (status) q = q.where("os_leaves.status", status);
  ok(res, await q);
});
export const leaveCreate = asyncHandler(async (req, res) => {
  const d = z.object({ type: z.enum(["annual", "sick", "unpaid", "other"]).default("annual"), start_date: isoDate, end_date: isoDate, reason: z.string().max(500).optional() }).parse(req.body);
  if (d.end_date < d.start_date) throw badRequest("La date de fin précède la date de début");
  const [row] = await db("os_leaves").insert({ ...d, user_id: me(req).userId }).returning("*");
  const admins = await db("users").where({ role: "admin" }).whereNull("deleted_at").select("id");
  if (admins.length) await db("notifications").insert(admins.map((a) => ({ user_id: a.id, type: "leave", title: "Demande de congé", message: `${me(req).full_name} : ${d.start_date} → ${d.end_date}`, entity_type: "leave", entity_id: row.id })));
  ok(res, row, 201);
});
export const leaveReview = asyncHandler(async (req, res) => {
  if (me(req).role !== "admin") throw forbidden("Administrateur requis");
  const { status } = z.object({ status: z.enum(["approved", "rejected", "pending"]) }).parse(req.body);
  const [row] = await db("os_leaves").where({ id: req.params.id }).update({ status, reviewed_by: me(req).userId, reviewed_at: new Date() }).returning("*");
  if (!row) throw notFound();
  await db("notifications").insert({ user_id: row.user_id, type: "leave", title: status === "approved" ? "Congé approuvé" : "Congé refusé", message: `${row.start_date} → ${row.end_date}`, entity_type: "leave", entity_id: row.id });
  await audit(req, `leave.${status}`, "leave", row.id);
  ok(res, row);
});
export const leaveCancel = asyncHandler(async (req, res) => {
  const l = await db("os_leaves").where({ id: req.params.id }).first();
  if (!l) throw notFound();
  if (l.user_id !== me(req).userId && me(req).role !== "admin") throw forbidden();
  if (l.status !== "pending" && me(req).role !== "admin") throw badRequest("Seules les demandes en attente peuvent être annulées");
  await db("os_leaves").where({ id: l.id }).delete();
  res.json({ success: true });
});

export const expenseReview = asyncHandler(async (req, res) => {
  if (me(req).role !== "admin") throw forbidden("Administrateur requis");
  const { status } = z.object({ status: z.enum(["pending", "approved", "rejected", "paid"]) }).parse(req.body);
  const [row] = await db("os_expenses").where({ id: req.params.id }).update({ status }).returning("*");
  if (!row) throw notFound();
  if (row.submitted_by) await db("notifications").insert({ user_id: row.submitted_by, type: "expense", title: "Dépense mise à jour", message: `${row.label} : ${status}`, entity_type: "expense", entity_id: row.id });
  await audit(req, `expense.${status}`, "expense", row.id);
  ok(res, row);
});

/* ───────────────────────── Messagerie ───────────────────────── */
async function canSee(userId: string, channelId: string) {
  const ch = await db("os_channels").where({ id: channelId }).first();
  if (!ch) return null;
  if (ch.type === "public" || ch.type === "announcement") return ch;
  const m = await db("os_channel_members").where({ channel_id: channelId, user_id: userId }).first();
  return m ? ch : null;
}

export const channelsList = asyncHandler(async (req, res) => {
  const uid = me(req).userId;
  const rows = await db("os_channels")
    .leftJoin("os_channel_members as m", function () { this.on("m.channel_id", "os_channels.id").andOn("m.user_id", db.raw("?", [uid])); })
    .where((b) => b.whereIn("os_channels.type", ["public", "announcement"]).orWhereNotNull("m.user_id"))
    .select("os_channels.*", "m.last_read_at")
    .orderBy("os_channels.name");
  const out = await Promise.all(rows.map(async (c) => {
    const since = c.last_read_at ?? new Date(0);
    const unread = await db("os_messages").where({ channel_id: c.id }).whereNull("deleted_at").where("created_at", ">", since).whereNot("author_id", uid).count("id as n").first();
    let label = c.name as string;
    let peer: { id: string; full_name: string } | null = null;
    if (c.type === "dm") {
      peer = await db("os_channel_members").join("users", "users.id", "os_channel_members.user_id").where("os_channel_members.channel_id", c.id).whereNot("os_channel_members.user_id", uid).first("users.id", "users.full_name") ?? null;
      label = peer?.full_name ?? "Message direct";
    }
    return { ...c, label, peer, unread: Number(unread?.n || 0) };
  }));
  ok(res, out);
});

export const channelCreate = asyncHandler(async (req, res) => {
  const d = z.object({ name: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/, "minuscules, chiffres et tirets"), description: z.string().max(255).optional(), type: z.enum(["public", "private"]).default("public"), members: z.array(uuid).default([]) }).parse(req.body);
  const [ch] = await db("os_channels").insert({ name: d.name, description: d.description, type: d.type, created_by: me(req).userId }).returning("*");
  const members = Array.from(new Set([me(req).userId, ...d.members]));
  await db("os_channel_members").insert(members.map((u) => ({ channel_id: ch.id, user_id: u })));
  ok(res, ch, 201);
});

export const dmOpen = asyncHandler(async (req, res) => {
  const { user_id } = z.object({ user_id: uuid }).parse(req.body);
  const uid = me(req).userId;
  if (user_id === uid) throw badRequest("Impossible de s'écrire à soi-même");
  const name = `dm-${[uid, user_id].sort().join("-")}`.slice(0, 80);
  let ch = await db("os_channels").where({ name }).first();
  if (!ch) {
    [ch] = await db("os_channels").insert({ name, type: "dm", created_by: uid }).returning("*");
    await db("os_channel_members").insert([{ channel_id: ch.id, user_id: uid }, { channel_id: ch.id, user_id }]);
  }
  ok(res, ch);
});

export const messagesList = asyncHandler(async (req, res) => {
  const ch = await canSee(me(req).userId, req.params.id as string);
  if (!ch) throw notFound("Canal introuvable");
  const { after } = req.query as Record<string, string>;
  let q = db("os_messages").leftJoin("users", "os_messages.author_id", "users.id").where("os_messages.channel_id", ch.id).whereNull("os_messages.deleted_at")
    .select("os_messages.*", "users.full_name as author_name", "users.avatar_url as author_avatar", "users.job_title as author_title");
  if (after) q = q.where("os_messages.created_at", ">", after);
  const rows = after ? await q.orderBy("os_messages.created_at", "asc").limit(200) : (await q.orderBy("os_messages.created_at", "desc").limit(100)).reverse();
  await db("os_channel_members").insert({ channel_id: ch.id, user_id: me(req).userId, last_read_at: new Date() }).onConflict(["channel_id", "user_id"]).merge({ last_read_at: new Date() });
  ok(res, { channel: ch, messages: rows });
});

export const messageCreate = asyncHandler(async (req, res) => {
  const ch = await canSee(me(req).userId, req.params.id as string);
  if (!ch) throw notFound("Canal introuvable");
  if (ch.type === "announcement" && me(req).role !== "admin") throw forbidden("Seuls les administrateurs publient dans ce canal");
  const { body } = z.object({ body: z.string().min(1).max(5000) }).parse(req.body);
  const [row] = await db("os_messages").insert({ channel_id: ch.id, author_id: me(req).userId, body }).returning("*");
  if (ch.type === "dm") {
    const peers = await db("os_channel_members").where({ channel_id: ch.id }).whereNot({ user_id: me(req).userId });
    if (peers.length) await db("notifications").insert(peers.map((p) => ({ user_id: p.user_id, type: "message", title: `Message de ${me(req).full_name}`, message: body.slice(0, 140), entity_type: "channel", entity_id: ch.id })));
  }
  ok(res, { ...row, author_name: me(req).full_name }, 201);
});

export const messageEdit = asyncHandler(async (req, res) => {
  const { body } = z.object({ body: z.string().min(1).max(5000) }).parse(req.body);
  const m = await db("os_messages").where({ id: req.params.id }).first();
  if (!m) throw notFound();
  if (m.author_id !== me(req).userId) throw forbidden();
  const [row] = await db("os_messages").where({ id: m.id }).update({ body, edited_at: new Date() }).returning("*");
  ok(res, row);
});

export const messageDelete = asyncHandler(async (req, res) => {
  const m = await db("os_messages").where({ id: req.params.id }).first();
  if (!m) throw notFound();
  if (m.author_id !== me(req).userId && me(req).role !== "admin") throw forbidden();
  await db("os_messages").where({ id: m.id }).update({ deleted_at: new Date() });
  res.json({ success: true });
});

/* ───────────────────────── Services & supervision ───────────────────────── */
const serviceCreate = z.object({ name: z.string().min(1).max(120), url: z.string().url().max(500).optional().or(z.literal("")), kind: z.enum(["web", "api", "database", "server", "other"]).default("web"), environment: z.enum(["production", "staging", "development"]).default("production"), owner_id: optUuid, notes: z.string().max(500).optional() });
export const services = crud({ table: "os_services", entity: "service", filters: ["environment", "status", "kind"], search: ["name", "url"], order: ["name", "asc"], create: serviceCreate });

const PRIVATE = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1\]?$|.*\.internal$|.*\.local$)/i;

async function runCheck(service: { id: string; url: string | null }) {
  if (!service.url) return { status: "unknown" as const, latency_ms: null, status_code: null };
  const u = new URL(service.url);
  if (!/^https?:$/.test(u.protocol) || PRIVATE.test(u.hostname)) throw badRequest("Adresse non autorisée pour la supervision");
  const t0 = Date.now();
  try {
    const r = await fetch(u, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(8000), headers: { "user-agent": "SCHEMACKOZO-OS-Monitor/1.0" } });
    const latency = Date.now() - t0;
    const status = r.status >= 500 ? "down" : r.status >= 400 || latency > 2500 ? "degraded" : "up";
    return { status: status as "up" | "degraded" | "down", latency_ms: latency, status_code: r.status };
  } catch {
    return { status: "down" as const, latency_ms: Date.now() - t0, status_code: null };
  }
}

export const serviceCheck = asyncHandler(async (req, res) => {
  const s = await db("os_services").where({ id: req.params.id }).first();
  if (!s) throw notFound();
  const result = await runCheck(s);
  await db("os_service_checks").insert({ service_id: s.id, ...result });
  const [row] = await db("os_services").where({ id: s.id }).update({ status: result.status, latency_ms: result.latency_ms, last_checked_at: new Date() }).returning("*");
  ok(res, row);
});

export const serviceChecks = asyncHandler(async (req, res) => {
  ok(res, await db("os_service_checks").where({ service_id: req.params.id }).orderBy("checked_at", "desc").limit(60));
});

/* ───────────────────────── Paramètres ───────────────────────── */
const DEFAULTS: Record<string, unknown> = {
  company: { name: "SCHEMACKOZO", email: "info@schemackozo.com", phone: "", address: "Yaoundé, Cameroun", currency: "XAF", timezone: "Africa/Douala" },
  workspace: { work_start: "08:00", work_end: "18:00", annual_leave_days: 24, default_language: "fr" },
  billing: { invoice_prefix: "INV", payment_terms_days: 15, vat_rate: 19.25, payment_methods: ["Orange Money", "MTN MoMo", "Virement bancaire", "Carte"] },
  plans: [
    { id: "starter", name: "Starter", mrr: 49000 },
    { id: "growth", name: "Growth", mrr: 149000 },
    { id: "enterprise", name: "Enterprise", mrr: 399000 },
  ],
  notifications: { new_lead: true, new_ticket: true, invoice_overdue: true, weekly_digest: false },
};

export const settingsGet = asyncHandler(async (_req, res) => {
  const rows = await db("app_settings").select("key", "value");
  const out: Record<string, unknown> = { ...DEFAULTS };
  for (const r of rows) out[r.key] = r.value;
  ok(res, out);
});

export const settingsSet = asyncHandler(async (req, res) => {
  if (me(req).role !== "admin") throw forbidden("Administrateur requis");
  const key = req.params.key as string;
  if (!(key in DEFAULTS)) throw badRequest("Section inconnue");
  const value = z.record(z.string(), z.any()).or(z.array(z.any())).parse(req.body);
  await db("app_settings").insert({ key, value: JSON.stringify(value), updated_by: me(req).userId, updated_at: new Date() }).onConflict("key").merge();
  await audit(req, "settings.update", "settings", key);
  ok(res, value);
});

/* ───────────────────────── Audit ───────────────────────── */
export const auditList = asyncHandler(async (req, res) => {
  const { user_id, action, entity_type, search } = req.query as Record<string, string>;
  let q = db("os_audit_logs").orderBy("created_at", "desc").limit(500);
  if (user_id) q = q.where({ user_id });
  if (entity_type) q = q.where({ entity_type });
  if (action) q = q.whereILike("action", `${action}%`);
  if (search) q = q.where((b) => b.whereILike("action", `%${search}%`).orWhereILike("user_name", `%${search}%`));
  ok(res, await q);
});

/* ───────────────────────── Accueil & rapports ───────────────────────── */
export const overview = asyncHandler(async (req, res) => {
  const uid = me(req).userId;
  const [myTasks, dueSoon, attendance, events, channels, docsPinned, openTickets, newLeads] = await Promise.all([
    db("os_tasks").where({ assignee_id: uid }).whereNot("status", "done").count("id as n").first(),
    db("os_tasks").leftJoin("projects", "projects.id", "os_tasks.project_id").where({ "os_tasks.assignee_id": uid }).whereNot("os_tasks.status", "done").whereNotNull("os_tasks.due_date").orderBy("os_tasks.due_date", "asc").limit(6).select("os_tasks.id", "os_tasks.title", "os_tasks.due_date", "os_tasks.priority", "os_tasks.status", "projects.title as project_title"),
    db("os_attendance").where({ user_id: uid, date: today() }).first(),
    db("os_events").where("starts_at", ">=", new Date(Date.now() - 3600_000)).where("starts_at", "<", new Date(Date.now() + 7 * 86400_000)).orderBy("starts_at", "asc").limit(6),
    db("os_channels").whereIn("type", ["public", "announcement"]).count("id as n").first(),
    db("os_docs").where({ pinned: true }).orderBy("updated_at", "desc").limit(4).select("id", "title", "slug", "category", "updated_at"),
    db("tickets").whereIn("status", ["open", "in_progress"]).count("id as n").first(),
    db("leads").where({ status: "new" }).count("id as n").first(),
  ]);
  const projects = await db("projects").whereNull("deleted_at").where({ status: "active" }).orderBy("due_date", "asc").limit(6).select("id", "title", "stage", "progress", "due_date");
  const announcements = await db("os_messages").join("os_channels", "os_channels.id", "os_messages.channel_id").leftJoin("users", "users.id", "os_messages.author_id").where("os_channels.type", "announcement").whereNull("os_messages.deleted_at").orderBy("os_messages.created_at", "desc").limit(3).select("os_messages.id", "os_messages.body", "os_messages.created_at", "users.full_name as author_name");
  ok(res, { myOpenTasks: Number(myTasks?.n || 0), dueSoon, attendance: attendance ?? null, events, channels: Number(channels?.n || 0), pinnedDocs: docsPinned, openTickets: Number(openTickets?.n || 0), newLeads: Number(newLeads?.n || 0), projects, announcements });
});

export const reports = asyncHandler(async (_req, res) => {
  const d90 = new Date(Date.now() - 90 * 86400_000);
  const [tasksByStatus, projectsByStage, ticketsByStatus, leadsByStatus, expensesByCat, revenue, hoursByProject, workload] = await Promise.all([
    db("os_tasks").select("status").count("id as n").groupBy("status"),
    db("projects").whereNull("deleted_at").select("stage").count("id as n").groupBy("stage"),
    db("tickets").select("status").count("id as n").groupBy("status"),
    db("leads").select("status").count("id as n").groupBy("status"),
    db("os_expenses").whereIn("status", ["approved", "paid"]).select("category").sum("amount as total").groupBy("category"),
    db("invoices").where({ status: "paid" }).where("paid_at", ">=", new Date(Date.now() - 365 * 86400_000)).select(db.raw("TO_CHAR(paid_at, 'YYYY-MM') as month")).sum("amount as total").groupByRaw("TO_CHAR(paid_at, 'YYYY-MM')").orderByRaw("1"),
    db("os_time_entries").leftJoin("projects", "projects.id", "os_time_entries.project_id").where("os_time_entries.date", ">=", d90.toISOString().slice(0, 10)).select(db.raw("COALESCE(projects.title, 'Sans projet') as project")).sum("os_time_entries.minutes as minutes").groupByRaw("1").orderByRaw("2 desc").limit(8),
    db("os_tasks").leftJoin("users", "users.id", "os_tasks.assignee_id").whereNot("os_tasks.status", "done").select(db.raw("COALESCE(users.full_name, 'Non assigné') as name")).count("os_tasks.id as n").groupByRaw("1").orderByRaw("2 desc"),
  ]);
  const expenseByMonth = await db("os_expenses").whereIn("status", ["approved", "paid"]).where("date", ">=", new Date(Date.now() - 365 * 86400_000).toISOString().slice(0, 10)).select(db.raw("TO_CHAR(date, 'YYYY-MM') as month")).sum("amount as total").groupByRaw("TO_CHAR(date, 'YYYY-MM')").orderByRaw("1");
  const num = (rows: any[], key: string) => rows.map((r) => ({ ...r, [key]: Number(r[key]) }));
  ok(res, {
    tasksByStatus: num(tasksByStatus, "n"), projectsByStage: num(projectsByStage, "n"), ticketsByStatus: num(ticketsByStatus, "n"), leadsByStatus: num(leadsByStatus, "n"),
    expensesByCategory: num(expensesByCat, "total"), revenueByMonth: num(revenue, "total"), expensesByMonth: num(expenseByMonth, "total"),
    hoursByProject: hoursByProject.map((r: any) => ({ project: r.project, hours: Math.round((Number(r.minutes) / 60) * 10) / 10 })), workload: num(workload, "n"),
  });
});

/* ───────────────────────── Fichiers de projet ───────────────────────── */
async function projectScope(req: Request, projectId: string) {
  const u = me(req);
  const p = await db("projects").where({ id: projectId }).whereNull("deleted_at").first();
  if (!p) throw notFound("Projet introuvable");
  if (u.role === "client") {
    const c = await db("clients").where({ user_id: u.userId }).first();
    if (!c || c.id !== p.client_id) throw forbidden();
  }
  return p;
}

export const filesList = asyncHandler(async (req, res) => {
  const u = me(req);
  const { project_id } = req.query as Record<string, string>;
  let q = db("project_files").join("projects", "projects.id", "project_files.project_id").whereNull("projects.deleted_at")
    .select("project_files.id", "project_files.project_id", "project_files.name", "project_files.url", "project_files.kind", "project_files.visible_to_client", "project_files.mime", "project_files.size_bytes", "project_files.created_at", "projects.title as project_title", db.raw("(project_files.storage_path is not null) as is_upload")).orderBy("project_files.created_at", "desc").limit(500);
  if (project_id) { await projectScope(req, project_id); q = q.where("project_files.project_id", project_id); }
  if (u.role === "client") {
    const c = await db("clients").where({ user_id: u.userId }).first();
    q = q.where("projects.client_id", c?.id ?? null).where("project_files.visible_to_client", true);
  }
  ok(res, await q);
});

export const fileCreate = asyncHandler(async (req, res) => {
  const d = z.object({ project_id: uuid, name: z.string().min(1).max(255), url: z.string().url().max(1000), kind: z.enum(["livrable", "document", "maquette", "contrat", "autre"]).default("livrable"), visible_to_client: z.boolean().default(true) }).parse(req.body);
  const p = await projectScope(req, d.project_id);
  const [row] = await db("project_files").insert({ ...d, uploaded_by: me(req).userId }).returning("*");
  if (d.visible_to_client) {
    const c = await db("clients").where({ id: p.client_id }).first();
    if (c) await db("notifications").insert({ user_id: c.user_id, type: "file", title: "Nouveau document", message: `${d.name} (${p.title})`, entity_type: "project", entity_id: p.id });
  }
  await audit(req, "file.create", "file", row.id);
  ok(res, row, 201);
});

export const fileDelete = asyncHandler(async (req, res) => {
  const row = await db("project_files").where({ id: req.params.id }).first();
  if (!row) throw notFound();
  await db("project_files").where({ id: row.id }).delete();
  if (row.storage_path) await fs.promises.unlink(path.join(uploadRoot(), row.storage_path)).catch(() => undefined);
  await audit(req, "file.delete", "file", req.params.id as string);
  res.json({ success: true });
});

/* ───────────────────────── Fichiers hébergés ───────────────────────── */
export const uploadRoot = () => path.resolve(env.UPLOAD_DIR, "project-files");
export const ALLOWED_EXT = [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".csv", ".zip", ".fig"];

export const fileUpload = asyncHandler(async (req, res) => {
  const file = (req as any).file as { path: string; filename: string; originalname: string; mimetype: string; size: number } | undefined;
  if (!file) throw badRequest("Aucun fichier reçu");
  const discard = () => fs.promises.unlink(file.path).catch(() => undefined);
  try {
    const d = z.object({ project_id: uuid, name: z.string().max(255).optional(), kind: z.enum(["livrable", "document", "maquette", "contrat", "autre"]).default("livrable"), visible_to_client: z.enum(["true", "false"]).default("true") }).parse(req.body);
    const p = await projectScope(req, d.project_id);
    const id = crypto.randomUUID();
    const visible = d.visible_to_client === "true";
    const [row] = await db("project_files").insert({
      id, project_id: d.project_id, name: (d.name || file.originalname).slice(0, 255), url: `/api/files/${id}/download`, kind: d.kind, visible_to_client: visible,
      storage_path: file.filename, mime: file.mimetype, size_bytes: file.size, uploaded_by: me(req).userId,
    }).returning(["id", "project_id", "name", "url", "kind", "visible_to_client", "mime", "size_bytes", "created_at"]);
    if (visible) {
      const c = await db("clients").where({ id: p.client_id }).first();
      if (c) await db("notifications").insert({ user_id: c.user_id, type: "file", title: "Nouveau document", message: `${row.name} (${p.title})`, entity_type: "project", entity_id: p.id });
    }
    await audit(req, "file.upload", "file", row.id);
    ok(res, { ...row, is_upload: true }, 201);
  } catch (e) {
    await discard();
    throw e;
  }
});

export const fileDownload = asyncHandler(async (req, res) => {
  const row = await db("project_files").where({ id: req.params.id }).first();
  if (!row || !row.storage_path) throw notFound("Fichier introuvable");
  const u = me(req);
  const p = await projectScope(req, row.project_id);
  if (u.role === "client" && !row.visible_to_client) throw forbidden();
  void p;
  const full = path.join(uploadRoot(), path.basename(row.storage_path));
  if (!fs.existsSync(full)) throw notFound("Fichier introuvable");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.download(full, row.name.replace(/[\r\n"]/g, "_") + (path.extname(row.name) ? "" : path.extname(row.storage_path)));
});
