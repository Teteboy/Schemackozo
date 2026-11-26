import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound, badRequest } from "../utils/ApiError.js";

const createProjectSchema = z.object({
  client_id: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().optional(),
  stage: z.enum(["kickoff", "design", "development", "testing", "launch"]).default("kickoff"),
  status: z.enum(["active", "paused", "completed", "cancelled"]).default("active"),
  progress: z.number().int().min(0).max(100).default(0),
  budget: z.string().optional(),
  spent: z.string().optional(),
  start_date: z.string().optional(),
  due_date: z.string().optional(),
  tech_stack: z.array(z.string()).default([]),
  team: z.array(z.string()).default([]),
  collaborators: z.array(z.string()).default([]),
  screenshots: z.array(z.string().url()).default([]),
  thumbnail_url: z.string().url().optional().or(z.literal("")),
  video_url: z.string().url().optional().or(z.literal("")),
  video_type: z.string().default("youtube"),
  featured: z.boolean().default(false),
  add_to_portfolio: z.boolean().default(false),
});

const updateProjectSchema = z.object({
  client_id: z.string().uuid().optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  stage: z.enum(["kickoff", "design", "development", "testing", "launch"]).optional(),
  status: z.enum(["active", "paused", "completed", "cancelled"]).optional(),
  progress: z.number().int().min(0).max(100).optional(),
  budget: z.string().optional(),
  spent: z.string().optional(),
  start_date: z.string().optional(),
  due_date: z.string().optional(),
  tech_stack: z.array(z.string()).optional(),
  team: z.array(z.string()).optional(),
  collaborators: z.array(z.string()).optional(),
  screenshots: z.array(z.string().url()).optional(),
  thumbnail_url: z.string().url().optional().or(z.literal("")),
  video_url: z.string().url().optional().or(z.literal("")),
  video_type: z.string().optional(),
  featured: z.boolean().optional(),
  add_to_portfolio: z.boolean().optional(),
});

const addUpdateSchema = z.object({
  message: z.string().min(1),
});

function buildPortfolioItemData(project: any, client: any) {
  const techStack = Array.isArray(project.tech_stack) ? project.tech_stack : [];
  const team = Array.isArray(project.team) ? project.team : [];
  const screenshots = Array.isArray(project.screenshots) ? project.screenshots : [];

  let duration = null;
  if (project.start_date && project.due_date) {
    const start = new Date(project.start_date);
    const due = new Date(project.due_date);
    const diffTime = Math.abs(due.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 30) {
      duration = `${diffDays} days`;
    } else {
      const months = Math.floor(diffDays / 30);
      duration = `${months} month${months > 1 ? "s" : ""}`;
    }
  }

  return {
    title: project.title,
    category: project.stage || "Project",
    description: project.description || "",
    thumbnail_url: project.thumbnail_url || null,
    video_url: project.video_url || null,
    video_type: project.video_type || "youtube",
    tech_stack: JSON.stringify(techStack),
    featured: false,
    year: project.created_at ? new Date(project.created_at).getFullYear().toString() : null,
    client_name: client?.company_name || null,
    duration,
    team_size: team.length.toString(),
    overview: project.description || null,
    challenge: null,
    solution: null,
    results: JSON.stringify([]),
    gallery: JSON.stringify(screenshots),
    tech_breakdown: JSON.stringify([]),
    live_url: null,
    project_id: project.id,
  };
}

export const listProjects = asyncHandler(async (req: Request, res: Response) => {
  const { client_id, status, search } = req.query as Record<string, string>;
  const authReq = req as any;

  let query = db("projects").whereNull("deleted_at");

  if (authReq.user.role === "client") {
    const client = await db("clients").where({ user_id: authReq.user.userId }).first();
    if (client) query = query.where("client_id", client.id);
  }

  if (authReq.user.role === "staff") {
    query = query.whereRaw("? = ANY(team)", [authReq.user.full_name]);
  }

  if (client_id) query = query.where("client_id", client_id);
  if (status) query = query.where("status", status);
  if (search) query = query.whereILike("title", `%${search}%`);

  const projects = await query.orderBy("created_at", "desc");

  const projectIds = projects.map((p) => p.id);
  const linkedPortfolioItems = await db("portfolio_items")
    .whereIn("project_id", projectIds)
    .select("project_id");
  const linkedProjectIds = new Set(linkedPortfolioItems.map((p) => p.project_id));

  const data = projects.map((p) => ({
    ...p,
    add_to_portfolio: linkedProjectIds.has(p.id),
  }));

  res.json({ success: true, data });
});

export const getProject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const project = await db("projects").where({ id }).whereNull("deleted_at").first();
  if (!project) throw notFound("Project not found");

  const updates = await db("project_updates")
    .where({ project_id: id })
    .orderBy("created_at", "desc");

  const client = await db("clients")
    .join("users", "clients.user_id", "users.id")
    .where("clients.id", project.client_id)
    .first("clients.company_name", "users.full_name");

  const portfolioItem = await db("portfolio_items").where({ project_id: id }).first();

  res.json({ success: true, data: { ...project, updates, client, add_to_portfolio: !!portfolioItem } });
});

export const getPublicProject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const project = await db("projects").where({ id }).whereNull("deleted_at").first();
  if (!project) throw notFound("Project not found");

  const updates = await db("project_updates")
    .where({ project_id: id })
    .orderBy("created_at", "desc");

  const client = await db("clients")
    .join("users", "clients.user_id", "users.id")
    .where("clients.id", project.client_id)
    .first("clients.company_name", "users.full_name");

  const portfolioItem = await db("portfolio_items").where({ project_id: id }).first();

  res.json({ success: true, data: { ...project, updates, client, add_to_portfolio: !!portfolioItem } });
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  const data = createProjectSchema.parse(req.body);

  const client = await db("clients").where({ id: data.client_id }).first();
  if (!client) throw badRequest("Client not found");

  const [project] = await db("projects")
    .insert({
      client_id: data.client_id,
      title: data.title,
      description: data.description || null,
      stage: data.stage,
      status: data.status,
      progress: data.progress,
      budget: data.budget || null,
      spent: data.spent || null,
      start_date: data.start_date || null,
      due_date: data.due_date || null,
      tech_stack: data.tech_stack,
      team: data.team,
      collaborators: JSON.stringify(data.collaborators || []),
      screenshots: JSON.stringify(data.screenshots || []),
      thumbnail_url: data.thumbnail_url || null,
      video_url: data.video_url || null,
      video_type: data.video_type,
      featured: data.featured,
    })
    .returning("*");

  if (data.add_to_portfolio) {
    await db("portfolio_items").insert(buildPortfolioItemData(project, client));
  }

  res.status(201).json({ success: true, data: { ...project, add_to_portfolio: data.add_to_portfolio } });
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updateProjectSchema.parse(req.body);

  const project = await db("projects").where({ id }).whereNull("deleted_at").first();
  if (!project) throw notFound("Project not found");

  const updatePayload: Record<string, unknown> = {
    ...data,
    updated_at: new Date(),
  };

  // Convert empty strings to null for URL fields to allow clearing
  if ("thumbnail_url" in updatePayload && updatePayload.thumbnail_url === "") {
    updatePayload.thumbnail_url = null;
  }
  if ("video_url" in updatePayload && updatePayload.video_url === "") {
    updatePayload.video_url = null;
  }

  // Keep project columns consistent with storage types.
  // - tech_stack: stored as a Postgres text[] (ARRAY) in migrations, so pass a real JS array.
  // - collaborators: stored as JSON/JSONB, so stringify.
  if ("tech_stack" in updatePayload) {
    updatePayload.tech_stack = (data.tech_stack ?? []) as string[];
  }
  if ("collaborators" in updatePayload) {
    updatePayload.collaborators = JSON.stringify((data.collaborators ?? []) as string[]);
  }
  if ("screenshots" in updatePayload) {
    updatePayload.screenshots = JSON.stringify((data.screenshots ?? []) as string[]);
  }

  // add_to_portfolio is handled separately, not a column on the projects table.
  delete updatePayload.add_to_portfolio;

  const [updated] = await db("projects")
    .where({ id })
    .update(updatePayload)
    .returning("*");

  const client = await db("clients").where({ id: updated.client_id }).first();
  const existingPortfolio = await db("portfolio_items").where({ project_id: id }).first();

  if ("add_to_portfolio" in data) {
    if (data.add_to_portfolio) {
      const portfolioItemData = buildPortfolioItemData(updated, client);
      if (existingPortfolio) {
        await db("portfolio_items").where({ id: existingPortfolio.id }).update(portfolioItemData);
      } else {
        await db("portfolio_items").insert(portfolioItemData);
      }
    } else if (existingPortfolio) {
      await db("portfolio_items").where({ project_id: id }).del();
    }
  }

  res.json({
    success: true,
    data: {
      ...updated,
      add_to_portfolio: data.add_to_portfolio ?? !!existingPortfolio,
    },
  });
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const project = await db("projects").where({ id }).whereNull("deleted_at").first();
  if (!project) throw notFound("Project not found");

  await db("projects").where({ id }).update({ deleted_at: new Date() });
  res.json({ success: true, message: "Project deleted" });
});

export const listFeaturedProjects = asyncHandler(async (req: Request, res: Response) => {
  const projects = await db("projects")
    .where({ featured: true, status: "completed" })
    .whereNull("deleted_at")
    .orderBy("created_at", "desc");

  res.json({ success: true, data: projects });
});

export const listPublicProjects = asyncHandler(async (req: Request, res: Response) => {
  // Return ongoing projects (not completed)
  const projects = await db("projects")
    .whereNot({ status: "completed" })
    .whereNull("deleted_at")
    .orderBy("created_at", "desc");

  res.json({ success: true, data: projects });
});

export const addProjectUpdate = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = addUpdateSchema.parse(req.body);
  const authReq = req as any;

  const project = await db("projects").where({ id }).whereNull("deleted_at").first();
  if (!project) throw notFound("Project not found");

  const [update] = await db("project_updates")
    .insert({
      project_id: id,
      author_id: authReq.user.userId,
      author_name: authReq.user.full_name,
      author_role: authReq.user.role,
      author_job_title: authReq.user.job_title || null,
      message: data.message,
    })
    .returning("*");

  res.status(201).json({ success: true, data: update });
});

