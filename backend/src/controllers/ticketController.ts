import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound, badRequest } from "../utils/ApiError.js";
import { sendTicketReplyEmail } from "../services/email.js";

const createTicketSchema = z.object({
  subject: z.string().min(1),
  message: z.string().min(1),
  project_id: z.string().uuid().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
});

const updateTicketSchema = z.object({
  subject: z.string().min(1).optional(),
  message: z.string().min(1).optional(),
  status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  assigned_to: z.string().uuid().optional().or(z.literal("")),
});

const replySchema = z.object({
  message: z.string().min(1),
  is_internal: z.boolean().default(false),
});

export const listTickets = asyncHandler(async (req: Request, res: Response) => {
  const { status, priority, project_id, search } = req.query as Record<string, string>;
  const authReq = req as any;

  let query = db("tickets").orderBy("created_at", "desc");

  if (authReq.user.role === "client") {
    const client = await db("clients").where({ user_id: authReq.user.userId }).first();
    if (client) query = query.where("client_id", client.id);
  }

  if (status) query = query.where("status", status);
  if (priority) query = query.where("priority", priority);
  if (project_id) query = query.where("project_id", project_id);
  if (search) query = query.whereILike("subject", `%${search}%`);

  const tickets = await query;
  res.json({ success: true, data: tickets });
});

export const getTicket = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const ticket = await db("tickets").where({ id }).first();
  if (!ticket) throw notFound("Ticket not found");

  const replies = await db("ticket_replies")
    .where({ ticket_id: id })
    .orderBy("created_at", "asc");

  const project = ticket.project_id
    ? await db("projects").where({ id: ticket.project_id }).first("title")
    : null;

  res.json({ success: true, data: { ...ticket, replies, project_name: project?.title || null } });
});

export const createTicket = asyncHandler(async (req: Request, res: Response) => {
  const data = createTicketSchema.parse(req.body);
  const authReq = req as any;

  const client = await db("clients").where({ user_id: authReq.user.userId }).first();
  if (!client) throw badRequest("Client record not found");

  const [ticket] = await db("tickets")
    .insert({
      client_id: client.id,
      project_id: data.project_id || null,
      subject: data.subject,
      message: data.message,
      priority: data.priority,
    })
    .returning("*");

  res.status(201).json({ success: true, data: ticket });
});

export const updateTicket = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updateTicketSchema.parse(req.body);

  const ticket = await db("tickets").where({ id }).first();
  if (!ticket) throw notFound("Ticket not found");

  const updates: any = { ...data, updated_at: new Date() };
  if (data.status === "resolved") updates.resolved_at = new Date();
  if (data.assigned_to === "") updates.assigned_to = null;

  const [updated] = await db("tickets").where({ id }).update(updates).returning("*");
  res.json({ success: true, data: updated });
});

export const addReply = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = replySchema.parse(req.body);
  const authReq = req as any;

  const ticket = await db("tickets").where({ id }).first();
  if (!ticket) throw notFound("Ticket not found");

  const [reply] = await db("ticket_replies")
    .insert({
      ticket_id: id,
      author_id: authReq.user.userId,
      author_name: authReq.user.full_name,
      author_role: authReq.user.role,
      author_job_title: authReq.user.job_title || null,
      message: data.message,
      is_internal: data.is_internal,
    })
    .returning("*");

  // Send email notification to client (only if not internal note)
  if (!data.is_internal) {
    try {
      // Get client email from the ticket
      const ticketWithClient = await db("tickets")
        .join("clients", "tickets.client_id", "clients.id")
        .join("users", "clients.user_id", "users.id")
        .where("tickets.id", id)
        .select("users.email", "tickets.subject")
        .first();

      if (ticketWithClient) {
        // Fire and forget - don't block the response on email sending
        sendTicketReplyEmail(
          ticketWithClient.email,
          ticketWithClient.subject,
          data.message,
          authReq.user.full_name,
          String(id)
        ).catch((err) => {
          console.error("Failed to send ticket reply email:", err);
        });
      }
    } catch (emailError) {
      console.error("Failed to send ticket reply email:", emailError);
      // Don't fail the request if email fails
    }
  }

  res.status(201).json({ success: true, data: reply });
});

export const deleteTicket = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const ticket = await db("tickets").where({ id }).first();
  if (!ticket) throw notFound("Ticket not found");

  await db("tickets").where({ id }).del();
  res.json({ success: true, message: "Ticket deleted" });
});

