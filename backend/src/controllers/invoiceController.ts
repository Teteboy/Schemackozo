import { Request, Response } from "express";
import { z } from "zod";
import db from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notFound, badRequest } from "../utils/ApiError.js";
import { sendInvoiceEmail } from "../services/email.js";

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

  // Simple HTML template for invoice
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice ${invoice.number}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .company { font-size: 24px; font-weight: bold; }
        .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .total { text-align: right; font-size: 18px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company">SCHEMACKOZO</div>
        <div>Professional SaaS Development</div>
      </div>

      <div class="invoice-details">
        <div>
          <h3>Bill To:</h3>
          <p>${client.company_name}</p>
        </div>
        <div>
          <h3>Invoice Details:</h3>
          <p>Invoice #: ${invoice.number}</p>
          <p>Date: ${new Date(invoice.created_at).toLocaleDateString()}</p>
          <p>Due Date: ${invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : 'N/A'}</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(item => `
            <tr>
              <td>${item.label}${item.description ? `<br><small>${item.description}</small>` : ''}</td>
              <td>${item.quantity}</td>
              <td>${item.unit_amount.toLocaleString()} FCFA</td>
              <td>${item.amount.toLocaleString()} FCFA</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="total">
        Total: ${invoice.amount.toLocaleString()} FCFA
      </div>

      <div style="margin-top: 40px; text-align: center; color: #666;">
        <p>Thank you for your business!</p>
        <p>Payment terms: ${invoice.due_date ? `Due by ${new Date(invoice.due_date).toLocaleDateString()}` : 'Upon receipt'}</p>
      </div>
    </body>
    </html>
  `;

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
