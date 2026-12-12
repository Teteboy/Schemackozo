import type { Lang } from "../i18n/messages.js";
import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: env.SMTP_USER && env.SMTP_PASS
    ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
    : undefined,
  tls: {
    rejectUnauthorized: false
  },
  connectionTimeout: 60000,
  timeout: 60000,
  greetingTimeout: 60000,
} as nodemailer.TransportOptions);

export const sendEmail = async (options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) => {
  const isProduction = env.SMTP_USER && env.SMTP_PASS;

  // Always send a copy to admin
  const bcc = env.ADMIN_EMAIL || undefined;

  if (!isProduction) {
    console.log("[Email mock] Would send email to:", options.to, "Subject:", options.subject);
    if (bcc) console.log("[Email mock] BCC:", bcc);
    return { messageId: "mock" };
  }

  // Generate a proper Message-ID using your real domain to avoid Gmail spam filters
  const emailDomain = env.EMAIL_FROM.match(/<([^>]+)>/)?.[1]?.split('@')[1] || 'schemackozo.com';
  const customMessageId = `<${Date.now()}-${Math.random().toString(36).substring(2)}@${emailDomain}>`;

  return transporter.sendMail({
    from: env.EMAIL_FROM,
    to: options.to,
    bcc: bcc,
    subject: options.subject,
    text: options.text,
    html: options.html,
    headers: {
      'Message-ID': customMessageId,
    },
  });
};

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

type Copy = { subject: string; title: string; paras: string[]; cta?: { label: string; url: string }; note?: string };

/** Un bloc de courriel dans une langue. */
const block = (c: Copy) => `
  <h1 style="margin:0 0 14px;font-size:22px;line-height:1.25;color:#0B1B33;">${c.title}</h1>
  ${c.paras.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#33415C;">${p}</p>`).join("")}
  ${c.cta ? `<p style="margin:22px 0;"><a href="${esc(c.cta.url)}" style="display:inline-block;background:#0872C8;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 24px;border-radius:8px;">${c.cta.label}</a></p>` : ""}
  ${c.note ? `<p style="margin:0;font-size:13px;line-height:1.5;color:#6B7A90;">${c.note}</p>` : ""}`;

/** Gabarit clair de la marque. Langue connue : un seul bloc ; sinon français puis anglais. */
const compose = (fr: Copy, en: Copy, lang?: Lang) => {
  const blocks = lang === "fr" ? [fr] : lang === "en" ? [en] : [fr, en];
  const html = `<div style="background:#F4F8FC;padding:24px 12px;font-family:Inter,Arial,sans-serif;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #DCE6F2;border-radius:14px;overflow:hidden;">
      <div style="padding:18px 28px;border-bottom:1px solid #DCE6F2;font-weight:800;letter-spacing:.04em;color:#0872C8;">SCHEMACKOZO</div>
      <div style="padding:28px;">${blocks.map(block).join('<hr style="border:none;border-top:1px solid #DCE6F2;margin:26px 0;" />')}</div>
      <div style="padding:16px 28px;background:#F4F8FC;font-size:12px;color:#6B7A90;">SCHEMACKOZO · Yaoundé, Cameroun · info@schemackozo.com</div>
    </div></div>`;
  const stripped = (c: Copy) => [c.title, ...c.paras, c.cta ? `${c.cta.label}: ${c.cta.url}` : "", c.note ?? ""].filter(Boolean).join("\n").replace(/<[^>]+>/g, "");
  return { subject: blocks.map((b) => b.subject).join(" / "), html, text: blocks.map(stripped).join("\n\n---\n\n") };
};

export const sendWelcomeEmail = async (to: string, name: string, _otp?: string, lang?: Lang) => {
  const url = `${env.CLIENT_URL || "https://schemackozo.com"}/login`;
  const n = esc(name);
  const m = compose(
    { subject: "Bienvenue chez SCHEMACKOZO", title: "Bienvenue chez SCHEMACKOZO", paras: [`Bonjour ${n},`, "Votre compte a bien été créé. Il sera activé par notre équipe avec votre projet ; vous recevrez alors vos accès."], cta: { label: "Accéder à mon espace", url } },
    { subject: "Welcome to SCHEMACKOZO", title: "Welcome to SCHEMACKOZO", paras: [`Hello ${n},`, "Your account has been created. Our team will activate it with your project, and you will then receive your access."], cta: { label: "Go to my space", url } },
    lang,
  );
  return sendEmail({ to, ...m });
};

export const sendPasswordResetEmail = async (to: string, name: string, resetUrl: string, lang?: Lang) => {
  const n = esc(name);
  const m = compose(
    { subject: "Réinitialisation du mot de passe", title: "Réinitialiser votre mot de passe", paras: [`Bonjour ${n},`, "Nous avons reçu une demande de réinitialisation de votre mot de passe. Ce lien est valable 1 heure."], cta: { label: "Choisir un nouveau mot de passe", url: resetUrl }, note: "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message." },
    { subject: "Password reset", title: "Reset your password", paras: [`Hello ${n},`, "We received a request to reset your password. This link is valid for 1 hour."], cta: { label: "Choose a new password", url: resetUrl }, note: "If you did not request this, you can ignore this message." },
    lang,
  );
  return sendEmail({ to, ...m });
};

export const sendTicketReplyEmail = async (to: string, ticketSubject: string, replyMessage: string, authorName: string, _ticketId: string, lang?: Lang) => {
  const url = `${env.CLIENT_URL || "https://schemackozo.com"}/dashboard/tickets`;
  const a = esc(authorName), s = esc(ticketSubject), r = esc(replyMessage).replace(/\n/g, "<br/>");
  const m = compose(
    { subject: `Re : ${ticketSubject}`, title: "Réponse à votre ticket", paras: [`<strong>${a}</strong> a répondu à votre ticket « ${s} » :`, `<span style="display:block;border-left:4px solid #0872C8;background:#F4F8FC;padding:12px 14px;border-radius:6px;">${r}</span>`], cta: { label: "Voir le ticket", url } },
    { subject: `Re: ${ticketSubject}`, title: "Reply to your ticket", paras: [`<strong>${a}</strong> replied to your ticket "${s}":`, `<span style="display:block;border-left:4px solid #0872C8;background:#F4F8FC;padding:12px 14px;border-radius:6px;">${r}</span>`], cta: { label: "View ticket", url } },
    lang,
  );
  return sendEmail({ to, ...m });
};

export const sendInvoiceEmail = async (to: string, invoiceNumber: string, amount: number, dueDate: string, downloadUrl: string, lang?: Lang) => {
  const num = esc(invoiceNumber), due = esc(dueDate);
  const fcfa = `${Number(amount).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")} FCFA`;
  const m = compose(
    { subject: `Facture ${invoiceNumber} — SCHEMACKOZO`, title: "Votre facture est disponible", paras: [`Facture <strong>${num}</strong> : ${fcfa}, échéance ${due}.`], cta: { label: "Voir et régler la facture", url: downloadUrl } },
    { subject: `Invoice ${invoiceNumber} — SCHEMACKOZO`, title: "Your invoice is ready", paras: [`Invoice <strong>${num}</strong>: ${fcfa.replace("FCFA", "XAF")}, due ${due}.`], cta: { label: "View and pay the invoice", url: downloadUrl } },
    lang,
  );
  return sendEmail({ to, ...m });
};
