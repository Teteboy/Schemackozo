export interface Ticket {
  id: string;
  client_id: string;
  project_id: string | null;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  assigned_to: string | null;
  resolved_at: string | null;
  created_at: string;  // Required by TicketResolutionChart
  updated_at: string;
}

export interface AdminStats {
  totalClients: number;
  activeProjects: number;
  totalRevenue: number;
  mrr: number;
  newLeads: number;
  openTickets: number;
  urgentTickets: number;
  revenueByMonth: { month: string; revenue: number }[];
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string | null;
  service_interest: string | null;
  status: string;
  created_at: string;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  stage: string;
  status: string;
  progress: number;
  budget?: string;
  spent?: string;
  start_date?: string;
  due_date?: string;
  tech_stack: string[];
  team: string[];
  screenshots?: string[];
  thumbnail_url?: string;
  video_url?: string;
  video_type?: string;
  featured?: boolean;
  add_to_portfolio?: boolean;
  client_id: string;
  created_at: string;
  updated_at: string;
}
