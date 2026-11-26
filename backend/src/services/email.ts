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

export const sendWelcomeEmail = async (to: string, name: string, otp?: string) => {
  const clientUrl = env.CLIENT_URL || "https://schemackozo.com";

  return sendEmail({
    to,
    subject: "Welcome to Schemackozo!",
    html: `
      <div style="font-family: 'Space Grotesk', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%); border-radius: 16px; overflow: hidden;">
        <div style="padding: 40px 30px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #00E5FF; font-size: 28px; font-weight: 700; margin: 0 0 10px 0; letter-spacing: -0.5px;">Welcome to Schemackozo</h1>
            <div style="width: 60px; height: 2px; background: linear-gradient(90deg, #00E5FF, #00B4D8); margin: 0 auto;"></div>
          </div>
          
          <p style="color: #a0a0b0; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">Hi ${name},</p>
          <p style="color: #c0c0d0; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">Thank you for joining Schemackozo. Your account has been created successfully.</p>
          <p style="color: #c0c0d0; font-size: 15px; line-height: 1.6; margin: 0 0 30px 0;">Your account is currently pending activation. You will receive your login credentials once your project is activated by our team.</p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${clientUrl}/login"
               style="display: inline-block; background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); color: #0a0a0f; padding: 14px 32px;
                      text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 20px rgba(0, 229, 255, 0.3);">
              Log in to your account
            </a>
          </div>

          <div style="border-top: 1px solid rgba(255, 255, 255, 0.1); margin-top: 40px; padding-top: 30px; text-align: center;">
            <p style="color: #808090; font-size: 13px; margin: 0;">We're excited to have you on board!</p>
            <p style="color: #606070; font-size: 12px; margin: 8px 0 0 0;">The Schemackozo Team</p>
          </div>
        </div>
      </div>
    `,
    text: `Hi ${name}, Welcome to Schemackozo! Your account has been created successfully. Your account is pending activation. Log in at: ${clientUrl}/login`,
  });
};

export const sendPasswordResetEmail = async (to: string, name: string, resetUrl: string) => {
  return sendEmail({
    to,
    subject: "Password Reset Request",
    html: `
      <div style="font-family: 'Space Grotesk', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%); border-radius: 16px; overflow: hidden;">
        <div style="padding: 40px 30px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #00E5FF; font-size: 28px; font-weight: 700; margin: 0 0 10px 0; letter-spacing: -0.5px;">Password Reset</h1>
            <div style="width: 60px; height: 2px; background: linear-gradient(90deg, #00E5FF, #00B4D8); margin: 0 auto;"></div>
          </div>
          
          <p style="color: #a0a0b0; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">Hi ${name},</p>
          <p style="color: #c0c0d0; font-size: 15px; line-height: 1.6; margin: 0 0 30px 0;">We received a request to reset your password. Click the button below to set a new password:</p>
        
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="display: inline-block; background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); color: #0a0a0f; padding: 14px 32px; 
                      text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 20px rgba(0, 229, 255, 0.3);">
              Reset Password
            </a>
          </div>
        
          <p style="color: #808090; font-size: 14px; text-align: center; margin: 30px 0;">This link will expire in 1 hour for security reasons.</p>
        
          <div style="border-top: 1px solid rgba(255, 255, 255, 0.1); margin-top: 30px; padding-top: 25px; text-align: center;">
            <p style="color: #606070; font-size: 12px; margin: 0;">If you didn't request this, you can safely ignore this email.</p>
          </div>
        </div>
      </div>
    `,
    text: `Hi ${name}, Reset your password here: ${resetUrl} (expires in 1 hour)`,
  });
};

export const sendTicketReplyEmail = async (
  to: string,
  ticketSubject: string,
  replyMessage: string,
  authorName: string,
  ticketId: string
) => {
  const clientUrl = env.CLIENT_URL || "https://schemackozo.com";
  const ticketUrl = `${clientUrl}/dashboard/tickets`;

  return sendEmail({
    to,
    subject: `Re: ${ticketSubject}`,
    html: `
      <div style="font-family: 'Space Grotesk', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%); border-radius: 16px; overflow: hidden;">
        <div style="padding: 40px 30px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #00E5FF; font-size: 28px; font-weight: 700; margin: 0 0 10px 0; letter-spacing: -0.5px;">Ticket Updated</h1>
            <div style="width: 60px; height: 2px; background: linear-gradient(90deg, #00E5FF, #00B4D8); margin: 0 auto;"></div>
          </div>
          
          <p style="color: #a0a0b0; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">Hi there,</p>
          <p style="color: #c0c0d0; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;"><strong style="color: #00E5FF;">${authorName}</strong> has replied to your ticket: <strong style="color: #ffffff;">${ticketSubject}</strong></p>
        
          <div style="background: rgba(0, 229, 255, 0.08); padding: 20px; border-left: 4px solid #00E5FF; border-radius: 8px; margin: 25px 0;">
            <p style="margin: 0; color: #c0c0d0; font-size: 15px; line-height: 1.6;">${replyMessage}</p>
          </div>
        
          <p style="color: #c0c0d0; font-size: 15px; line-height: 1.6; margin: 0 0 25px 0;">You can view the full conversation here:</p>
          
          <div style="text-align: center; margin: 25px 0;">
            <a href="${ticketUrl}" style="display: inline-block; background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); color: #0a0a0f; padding: 14px 32px; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 20px rgba(0, 229, 255, 0.3);">
              View Ticket
            </a>
          </div>
        
          <div style="border-top: 1px solid rgba(255, 255, 255, 0.1); margin-top: 30px; padding-top: 25px; text-align: center;">
            <p style="color: #606070; font-size: 12px; margin: 0;">This is an automated notification from Schemackozo.</p>
          </div>
        </div>
      </div>
    `,
    text: `${authorName} replied to your ticket "${ticketSubject}":\n\n${replyMessage}\n\nView it here: ${ticketUrl}`,
  });
};

export const sendInvoiceEmail = async (
  to: string, 
  invoiceNumber: string, 
  amount: number,
  dueDate: string,
  downloadUrl: string
) => {
  return sendEmail({
    to,
    subject: `Invoice ${invoiceNumber} from Schemackozo`,
    html: `
      <div style="font-family: 'Space Grotesk', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%); border-radius: 16px; overflow: hidden;">
        <div style="padding: 40px 30px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #00E5FF; font-size: 28px; font-weight: 700; margin: 0 0 10px 0; letter-spacing: -0.5px;">Invoice Ready</h1>
            <div style="width: 60px; height: 2px; background: linear-gradient(90deg, #00E5FF, #00B4D8); margin: 0 auto;"></div>
          </div>
          
          <p style="color: #a0a0b0; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">Hi there,</p>
          <p style="color: #c0c0d0; font-size: 15px; line-height: 1.6; margin: 0 0 30px 0;">Your invoice <strong style="color: #ffffff;">${invoiceNumber}</strong> has been generated.</p>
        
          <div style="background: rgba(0, 229, 255, 0.08); padding: 25px; border-radius: 12px; margin: 25px 0; border: 1px solid rgba(0, 229, 255, 0.2);">
            <p style="margin: 0 0 12px 0; color: #a0a0b0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Invoice Details</p>
            <p style="margin: 8px 0; color: #c0c0d0; font-size: 15px;"><strong style="color: #00E5FF;">Invoice Number:</strong> ${invoiceNumber}</p>
            <p style="margin: 8px 0; color: #c0c0d0; font-size: 15px;"><strong style="color: #00E5FF;">Amount Due:</strong> ${amount.toLocaleString()} FCFA</p>
            <p style="margin: 8px 0; color: #c0c0d0; font-size: 15px;"><strong style="color: #00E5FF;">Due Date:</strong> ${dueDate}</p>
          </div>
        
          <div style="text-align: center; margin: 30px 0;">
            <a href="${downloadUrl}" 
               style="display: inline-block; background: linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%); color: #0a0a0f; padding: 14px 32px; 
                      text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 20px rgba(0, 229, 255, 0.3);">
              Download Invoice
            </a>
          </div>
        
          <div style="border-top: 1px solid rgba(255, 255, 255, 0.1); margin-top: 30px; padding-top: 25px; text-align: center;">
            <p style="color: #808090; font-size: 13px; margin: 0;">Thank you for your business!</p>
            <p style="color: #606070; font-size: 12px; margin: 8px 0 0 0;">Schemackozo Team</p>
          </div>
        </div>
      </div>
    `,
    text: `Your invoice ${invoiceNumber} for ${amount.toLocaleString()} FCFA is due on ${dueDate}.\nDownload: ${downloadUrl}`,
  });
};

