export type UserRole = "admin" | "staff" | "client";

export interface User {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  full_name: string;
  avatar_url: string | null;
  phone: string | null;
  job_title: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

export interface Session {
  id: string;
  user_id: string;
  refresh_token_hash: string;
  user_agent: string | null;
  ip_address: string | null;
  expires_at: Date;
  created_at: Date;
}

export interface Client {
  id: string;
  user_id: string;
  company_name: string;
  industry: string | null;
  website: string | null;
  plan: string;
  status: "active" | "paused" | "inactive";
  mrr: number;
  created_at: Date;
  updated_at: Date;
}

export type ProjectStage = "kickoff" | "design" | "development" | "testing" | "launch";
export type ProjectStatus = "active" | "paused" | "completed" | "cancelled";

export interface Project {
  id: string;
  client_id: string;
  title: string;
  description: string | null;
  stage: ProjectStage;
  status: ProjectStatus;
  progress: number;
  budget: string | null;
  spent: string | null;
  start_date: string | null;
  due_date: string | null;
  tech_stack: string[];
  team: string[];
  screenshots: string[];
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

export interface ProjectUpdate {
  id: string;
  project_id: string;
  author_id: string | null;
  author_name: string;
  author_role: string;
  message: string;
  created_at: Date;
}

export interface Subscription {
  id: string;
  client_id: string;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
  plan: string;
  status: "active" | "cancelled" | "past_due" | "trialing";
  billing_cycle: "monthly" | "annual";
  amount: number;
  current_period_start: Date | null;
  current_period_end: Date | null;
  cancel_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface Invoice {
  id: string;
  client_id: string;
  stripe_invoice_id: string | null;
  number: string;
  description: string | null;
  amount: number;
  status: "draft" | "sent" | "paid" | "overdue";
  due_date: Date | null;
  paid_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  label: string;
  description: string | null;
  quantity: number;
  unit_amount: number;
  amount: number;
  created_at: Date;
}

export type LeadStatus = "new" | "contacted" | "proposal" | "won" | "lost";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interest: string | null;
  message: string | null;
  budget: string | null;
  status: LeadStatus;
  assigned_to: string | null;
  converted_client_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "urgent";

export interface Ticket {
  id: string;
  client_id: string;
  project_id: string | null;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to: string | null;
  resolved_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface TicketReply {
  id: string;
  ticket_id: string;
  author_id: string | null;
  author_name: string;
  author_role: string;
  message: string;
  is_internal: boolean;
  created_at: Date;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  description: string;
  thumbnail_url: string | null;
  video_url: string | null;
  video_type: string;
  tech_stack: { layer: string; tools: string[] }[] | string[];
  featured: boolean;
  year: string | null;
  client_name: string | null;
  duration: string | null;
  team_size: string | null;
  overview: string | null;
  challenge: string | null;
  solution: string | null;
  results: { metric: string; value: string; description: string }[];
  gallery: string[];
  tech_breakdown: { layer: string; tools: string[] }[];
  live_url: string | null;
  project_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  entity_type: string | null;
  entity_id: string | null;
  read: boolean;
  created_at: Date;
}

