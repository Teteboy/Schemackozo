import { Request, Response } from "express";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getAdminStats = asyncHandler(async (_req: Request, res: Response) => {
  const totalClients = await db("clients")
    .join("users", "clients.user_id", "users.id")
    .where({ "clients.status": "active" })
    .whereNull("users.deleted_at")
    .count("clients.id as count")
    .first();
  const activeProjects = await db("projects")
    .where({ status: "active" })
    .whereNull("deleted_at")
    .count("id as count")
    .first();
  const totalRevenue = await db("invoices").where({ status: "paid" }).sum("amount as sum").first();
  const mrr = await db("clients")
    .join("users", "clients.user_id", "users.id")
    .where({ "clients.status": "active" })
    .whereNull("users.deleted_at")
    .sum("clients.mrr as sum")
    .first();
  const newLeads = await db("leads")
    .where("created_at", ">", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
    .count("id as count")
    .first();
  const openTickets = await db("tickets")
    .whereIn("status", ["open", "in_progress"])
    .count("id as count")
    .first();
  const urgentTickets = await db("tickets").where({ priority: "urgent" }).count("id as count").first();

  const revenueByMonth = await db("invoices")
    .where({ status: "paid" })
    .where("paid_at", ">=", new Date(Date.now() - 365 * 24 * 60 * 60 * 1000))
    .select(db.raw("TO_CHAR(paid_at, 'Mon') as month"))
    .sum("amount as revenue")
    .groupByRaw("TO_CHAR(paid_at, 'Mon'), EXTRACT(MONTH FROM paid_at)")
    .orderByRaw("EXTRACT(MONTH FROM paid_at)");

  res.json({
    success: true,
    data: {
      totalClients: Number(totalClients?.count || 0),
      activeProjects: Number(activeProjects?.count || 0),
      totalRevenue: Number(totalRevenue?.sum || 0),
      mrr: Number(mrr?.sum || 0),
      newLeads: Number(newLeads?.count || 0),
      openTickets: Number(openTickets?.count || 0),
      urgentTickets: Number(urgentTickets?.count || 0),
      revenueByMonth: revenueByMonth.map((r: any) => ({ month: r.month, revenue: Number(r.revenue) })),
    },
  });
});

export const getClientDashboard = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;

  // Handle staff users - show their assigned projects
  if (authReq.user.role === "staff") {
    const projects = await db("projects")
      .whereRaw("? = ANY(team)", [authReq.user.full_name])
      .whereNull("deleted_at")
      .orderBy("created_at", "desc");

    return res.json({
      success: true,
      data: { projects, tickets: [], invoices: [], subscription: null },
    });
  }

  const client = await db("clients").where({ user_id: authReq.user.userId }).first();
  if (!client) {
    return res.json({ success: true, data: { projects: [], tickets: [], invoices: [], subscription: null } });
  }

  const projects = await db("projects")
    .where({ client_id: client.id })
    .whereNull("deleted_at")
    .orderBy("created_at", "desc");

  const tickets = await db("tickets")
    .where({ client_id: client.id })
    .orderBy("created_at", "desc")
    .limit(5);

  const invoices = await db("invoices")
    .where({ client_id: client.id })
    .orderBy("created_at", "desc")
    .limit(5);

  const subscription = await db("subscriptions").where({ client_id: client.id }).first();

  return res.json({
    success: true,
    data: { projects, tickets, invoices, subscription },
  });
});

