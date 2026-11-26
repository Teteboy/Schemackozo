import { z } from "zod";
import dotenv from "dotenv";

// Load .env in local dev/test.
// In Docker/production we rely on process.env injected by docker-compose.
// If compose only sets NODE_ENV=production and still provides DATABASE_URL,
// this will work. For non-Docker runs without NODE_ENV, NODE_ENV defaults to development.
if (process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test") {
  dotenv.config({ path: ".env" });
}


const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().transform(Number).default("5000"),
  API_URL: z.string().url().default("http://localhost:5000"),
  CLIENT_URL: z.string().url().default("https://schemackozo.com"),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRY: z.string().default("15m"),
  JWT_REFRESH_EXPIRY: z.string().default("7d"),
  SMTP_HOST: z.string().default("smtp.gmail.com"),
  SMTP_PORT: z.string().transform(Number).default("587"),
  SMTP_USER: z.string().default(""),
  SMTP_PASS: z.string().default(""),
  EMAIL_FROM: z.string().default("Schemackozo <info@schemackozo.com>"),
  STRIPE_SECRET_KEY: z.string().default(""),
  STRIPE_WEBHOOK_SECRET: z.string().default(""),
  STRIPE_PUBLISHABLE_KEY: z.string().default(""),
  UPLOAD_DIR: z.string().default("uploads"),
  MAX_FILE_SIZE: z.string().transform(Number).default("10485760"),
  ADMIN_EMAIL: z.string().email().default("admin@schemackozo.com"),
  ADMIN_PASSWORD: z.string().min(1).default("admin123"),
  ADMIN_NAME: z.string().default("System Admin"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;


