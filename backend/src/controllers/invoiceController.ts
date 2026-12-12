import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound, badRequest } from "../utils/ApiError.js";
import { sendInvoiceEmail } from "../services/email.js";
import { langOf, type Lang } from "../i18n/messages.js";

const createInvoiceSchema = z.object({
  client_id: z.string().uuid(),
  number: z.string().min(1),
  description: z.string().optional(),
  amount: z.number().int().min(0),
  status: z.enum(["draft", "sent", "paid", "overdue"]).default("draft"),
  due_date: z.string().optional(),
  items: z.array(z.object({
    label: z.string().min(1),
    description: z.string().optional(),
    quantity: z.number().int().min(1).default(1),
    unit_amount: z.number().int().min(0),
    amount: z.number().int().min(0),
  })).default([]),
});

const updateInvoiceSchema = z.object({
  description: z.string().optional(),
  amount: z.number().int().min(0).optional(),
  status: z.enum(["draft", "sent", "paid", "overdue"]).optional(),
  due_date: z.string().optional(),
  items: z.array(z.object({
    label: z.string().min(1),
    description: z.string().optional(),
    quantity: z.number().int().min(1).default(1),
    unit_amount: z.number().int().min(0),
    amount: z.number().int().min(0),
  })).optional(),
});

export const listInvoices = asyncHandler(async (req: Request, res: Response) => {
  const { client_id, status } = req.query as Record<string, string>;
  const authReq = req as any;

  let query = db("invoices").orderBy("created_at", "desc");

  if (authReq.user.role === "client") {
    const client = await db("clients").where({ user_id: authReq.user.userId }).first();
    if (client) query = query.where("client_id", client.id);
  }

  if (client_id) query = query.where("client_id", client_id);
  if (status) query = query.where("status", status);

  const invoices = await query;
  res.json({ success: true, data: invoices });
});

export const getInvoice = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const invoice = await db("invoices").where({ id }).first();
  if (!invoice) throw notFound("Invoice not found");

  const items = await db("invoice_items").where({ invoice_id: id });
  res.json({ success: true, data: { ...invoice, items } });
});

export const createInvoice = asyncHandler(async (req: Request, res: Response) => {
  const data = createInvoiceSchema.parse(req.body);

  const client = await db("clients").where({ id: data.client_id }).first();
  if (!client) throw badRequest("Client not found");

  const existing = await db("invoices").where({ number: data.number }).first();
  if (existing) throw badRequest("Invoice number already exists");

  const [invoice] = await db("invoices")
    .insert({
      client_id: data.client_id,
      number: data.number,
      description: data.description || null,
      amount: data.amount,
      status: data.status,
      due_date: data.due_date ? new Date(data.due_date) : null,
    })
    .returning("*");

  if (data.items.length > 0) {
    await db("invoice_items").insert(
      data.items.map((item) => ({ ...item, invoice_id: invoice.id }))
    );
  }

  res.status(201).json({ success: true, data: invoice });
});

export const updateInvoice = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = updateInvoiceSchema.parse(req.body);

  const invoice = await db("invoices").where({ id }).first();
  if (!invoice) throw notFound("Invoice not found");

  const updates: any = { updated_at: new Date() };
  if (data.description !== undefined) updates.description = data.description;
  if (data.amount !== undefined) updates.amount = data.amount;
  if (data.status !== undefined) {
    updates.status = data.status;
    if (data.status === "paid") updates.paid_at = new Date();
  }
  if (data.due_date !== undefined) updates.due_date = new Date(data.due_date);

  // Update items if provided
  if (data.items !== undefined) {
    // Delete old items
    await db("invoice_items").where({ invoice_id: id }).del();
    // Insert new items
    if (data.items.length > 0) {
      await db("invoice_items").insert(
        data.items.map((item) => ({ ...item, invoice_id: id }))
      );
    }
    // Recalculate total if items changed
    if (data.amount === undefined) {
      const totalAmount = data.items.reduce((sum, item) => sum + item.amount, 0);
      updates.amount = totalAmount;
    }
  }

  const [updated] = await db("invoices").where({ id }).update(updates).returning("*");
  res.json({ success: true, data: updated });
});

export const downloadInvoice = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const invoice = await db("invoices").where({ id }).first();
  if (!invoice) throw notFound("Invoice not found");

  const client = await db("clients").where({ id: invoice.client_id }).first();
  const items = await db("invoice_items").where({ invoice_id: id });

  // Langue : en-tête Accept-Language, sinon ?lang=en|fr, sinon français.
  const lang: Lang = langOf(req) ?? (String(req.query.lang) === "en" ? "en" : "fr");
  const t = (fr: string, en: string) => (lang === "fr" ? fr : en);
  const loc = lang === "fr" ? "fr-FR" : "en-GB";
  const cur = lang === "fr" ? "FCFA" : "XAF";
  const num = (n: unknown) => Number(n ?? 0).toLocaleString(loc).replace(/[\u202f\u00a0]/g, " ");
  const day = (d: unknown) => (d ? new Date(d as string).toLocaleDateString(loc) : "—");
  const e = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${t("Facture", "Invoice")} ${e(invoice.number)}</title>
  <style>
    body { font-family: Inter, Arial, sans-serif; margin: 40px; color: #0B1B33; }
    .header { text-align: center; border-bottom: 2px solid #0872C8; padding-bottom: 20px; margin-bottom: 30px; }
    .company { font-size: 24px; font-weight: 800; color: #0872C8; letter-spacing: .04em; }
    .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
    th, td { border: 1px solid #DCE6F2; padding: 8px; text-align: left; }
    th { background-color: #F4F8FC; }
    .total { text-align: right; font-size: 18px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <div class="company">SCHEMACKOZO</div>
    <div>${t("Génie logiciel, IA et cybersécurité", "Software engineering, AI and cybersecurity")}</div>
  </div>
  <div class="invoice-details">
    <div><h3>${t("Facturé à", "Bill to")} :</h3><p>${e(client?.company_name)}</p></div>
    <div>
      <h3>${t("Détails de la facture", "Invoice details")} :</h3>
      <p>${t("Facture n°", "Invoice #")} ${e(invoice.number)}</p>
      <p>${t("Date", "Date")} : ${day(invoice.created_at)}</p>
      <p>${t("Échéance", "Due date")} : ${day(invoice.due_date)}</p>
    </div>
  </div>
  <table>
    <thead><tr><th>${t("Description", "Description")}</th><th>${t("Quantité", "Quantity")}</th><th>${t("Prix unitaire", "Unit price")}</th><th>${t("Montant", "Amount")}</th></tr></thead>
    <tbody>
      ${items.map((item) => `<tr><td>${e(item.label)}${item.description ? `<br><small>${e(item.description)}</small>` : ""}</td><td>${item.quantity}</td><td>${num(item.unit_amount)} ${cur}</td><td>${num(item.amount)} ${cur}</td></tr>`).join("")}
    </tbody>
  </table>
  <div class="total">${t("Total", "Total")} : ${num(invoice.amount)} ${cur}</div>
  <div style="margin-top: 40px; text-align: center; color: #6B7A90;">
    <p>${t("Merci de votre confiance.", "Thank you for your business.")}</p>
    <p>${t("Conditions de paiement", "Payment terms")} : ${invoice.due_date ? `${t("à régler avant le", "due by")} ${day(invoice.due_date)}` : t("à réception", "upon receipt")}</p>
  </div>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.number}.html"`);
  res.send(html);
});

export const sendInvoice = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const invoice = await db("invoices").where({ id }).first();
  if (!invoice) throw notFound("Invoice not found");

  const client = await db("clients").where({ id: invoice.client_id }).first();
  const user = await db("users").where({ id: client.user_id }).first();
  
  // Send actual email
  try {
    const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
    const downloadUrl = `${clientUrl}/dashboard/billing`;
    
    await sendInvoiceEmail(
      user.email,
      invoice.number,
      invoice.amount,
      invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : "N/A",
      downloadUrl
    );
    
    console.log(`Invoice email sent to ${user.email}`);
  } catch (emailError) {
    console.error("Failed to send invoice email:", emailError);
    // Continue even if email fails
  }
  
  // Update status to sent
  await db("invoices").where({ id }).update({ status: "sent", updated_at: new Date() });
  
  res.json({ success: true, message: "Invoice sent successfully" });
});

export const deleteInvoice = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const invoice = await db("invoices").where({ id }).first();
  if (!invoice) throw notFound("Invoice not found");

  await db("invoice_items").where({ invoice_id: id }).del();
  await db("invoices").where({ id }).del();
  res.json({ success: true, message: "Invoice deleted" });
});


const paySchema = z.object({
  payment_method: z.string().min(1).max(60),
  payment_reference: z.string().max(120).optional(),
});

/** Enregistre un paiement manuel (Orange Money, MTN MoMo, virement, carte). */
export const markInvoicePaid = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = paySchema.parse(req.body);
  const invoice = await db("invoices").where({ id }).first();
  if (!invoice) throw notFound("Invoice not found");
  const [updated] = await db("invoices")
    .where({ id })
    .update({ status: "paid", paid_at: new Date(), payment_method: data.payment_method, payment_reference: data.payment_reference ?? null, updated_at: new Date() })
    .returning("*");
  const client = await db("clients").where({ id: invoice.client_id }).first();
  if (client) {
    await db("notifications").insert({ user_id: client.user_id, type: "invoice", title: "Paiement reçu", message: `Facture ${invoice.number}`, entity_type: "invoice", entity_id: invoice.id });
  }
  res.json({ success: true, data: updated });
});
