import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound } from "../utils/ApiError.js";

const createPortfolioSchema = z.object({
  title: z.string().optional().default(""),
  category: z.string().optional().default(""),
  description: z.string().optional().default(""),
  thumbnail_url: z.string().optional(),
  video_url: z.string().optional(),
  video_type: z.string().default("youtube"),
  tech_stack: z.array(z.any()).default([]),
  featured: z.boolean().default(false),
  year: z.string().optional(),
  client_name: z.string().optional(),
  duration: z.string().optional(),
  team_size: z.string().optional(),
  overview: z.string().optional(),
  challenge: z.string().optional(),
  solution: z.string().optional(),
  results: z.array(z.any()).default([]),
  gallery: z.array(z.string()).default([]),
  tech_breakdown: z.array(z.any()).default([]),
  collaborators: z.string().default("[]"),
  live_url: z.string().optional(),
  user_manual_url: z.string().optional(),
  project_id: z.string().uuid().optional().nullable(),
});

const updatePortfolioSchema = createPortfolioSchema.partial();


export const listPortfolio = asyncHandler(async (req: Request, res: Response) => {
  const { category, featured } = req.query as Record<string, string>;

  let portfolioItems = await db("portfolio_items").orderBy("created_at", "desc");

  if (category && category !== "All") portfolioItems = portfolioItems.filter(item => item.category === category);
  if (featured === "true") portfolioItems = portfolioItems.filter(item => item.featured);

  // Include featured projects that are not already represented by a linked portfolio item
  const featuredProjects = await db("projects")
    .where({ featured: true })
    .whereNull("deleted_at")
    .whereNotExists(
      db("portfolio_items").whereRaw("portfolio_items.project_id = projects.id")
    )
    .orderBy("created_at", "desc");

  // Convert projects to portfolio-like format
  const projectItems = featuredProjects.map(project => ({
    id: `project-${project.id}`,
    title: project.title,
    category: project.stage, // Use stage as category
    description: project.description || "",
    thumbnail_url: project.thumbnail_url,
    tech_stack: Array.isArray(project.tech_stack) ? project.tech_stack : [],
    featured: true,
    year: null,
    client_name: null,
  }));

  const allItems = [...portfolioItems, ...projectItems];
  res.json({ success: true, data: allItems });
});

export const getPortfolioItem = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id === 'string' && id.startsWith("project-")) {
    const projectId = id.replace("project-", "");
    const project = await db("projects").where({ id: projectId, featured: true }).whereNull("deleted_at").first();
    if (!project) throw notFound("Project not found");

    // Fetch client info
    const client = await db("clients").where({ id: project.client_id }).first("company_name");

    // Calculate duration if dates available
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
        duration = `${months} month${months > 1 ? 's' : ''}`;
      }
    }

    // Convert to portfolio-like format
    const item = {
      id: `project-${project.id}`,
      title: project.title,
      category: project.stage,
      description: project.description || "",
      thumbnail_url: project.thumbnail_url,
      video_url: project.video_url,
      video_type: project.video_type,
      tech_stack: Array.isArray(project.tech_stack) ? project.tech_stack : [],
      featured: true,
      year: project.created_at ? new Date(project.created_at).getFullYear().toString() : null,
      client_name: client?.company_name || null,
      duration: duration,
      team_size: (Array.isArray(project.team) ? project.team : []).length.toString(),
      overview: project.description,
      challenge: null,
      solution: null,
      results: [],
      gallery: [],
      tech_breakdown: [],
      live_url: null,
    };
    res.json({ success: true, data: item });
  } else {
    const item = await db("portfolio_items").where({ id }).first();
    if (!item) throw notFound("Portfolio item not found");
    res.json({ success: true, data: item });
  }
});

export const createPortfolioItem = asyncHandler(async (req: Request, res: Response) => {
  const data = createPortfolioSchema.parse(req.body);

  const [item] = await db("portfolio_items")
    .insert({
      ...data,
      thumbnail_url: data.thumbnail_url || null,
      video_url: data.video_url || null,
      live_url: data.live_url || null,
      user_manual_url: (data as any).user_manual_url || null,
      tech_stack: JSON.stringify(data.tech_stack),
      results: JSON.stringify(data.results),
      gallery: JSON.stringify(data.gallery),
      tech_breakdown: JSON.stringify(data.tech_breakdown),
      collaborators: data.collaborators,
    })

    .returning("*");

  res.status(201).json({ success: true, data: item });
});

export const updatePortfolioItem = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updatePortfolioSchema.parse(req.body);

  const item = await db("portfolio_items").where({ id }).first();
  if (!item) throw notFound("Portfolio item not found");

  const updatePayload: Record<string, unknown> = {
    ...data,
    updated_at: new Date(),
  };

  // Convert empty strings to null for URL fields to allow clearing
  if (updatePayload.thumbnail_url === "") {
    updatePayload.thumbnail_url = null;
  }
  if (updatePayload.video_url === "") {
    updatePayload.video_url = null;
  }
  if ((updatePayload as any).live_url === "") {
    (updatePayload as any).live_url = null;
  }
  if ((updatePayload as any).user_manual_url === "") {
    (updatePayload as any).user_manual_url = null;
  }

  // Only stringify and update if provided
  if ("tech_stack" in data) {
    updatePayload.tech_stack = JSON.stringify(data.tech_stack);
  }
  if ("results" in data) {
    updatePayload.results = JSON.stringify(data.results);
  }
  if ("gallery" in data) {
    updatePayload.gallery = JSON.stringify(data.gallery);
  }
  if ("tech_breakdown" in data) {
    updatePayload.tech_breakdown = JSON.stringify(data.tech_breakdown);
  }
  // collaborators is already a string, no need to stringify again

  const [updated] = await db("portfolio_items")
    .where({ id })
    .update(updatePayload)
    .returning("*");

  res.json({ success: true, data: updated });
});

export const deletePortfolioItem = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const item = await db("portfolio_items").where({ id }).first();
  if (!item) throw notFound("Portfolio item not found");

  await db("portfolio_items").where({ id }).del();
  res.json({ success: true, message: "Portfolio item deleted" });
});

