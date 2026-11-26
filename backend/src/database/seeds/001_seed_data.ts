import type { Knex } from "knex";
import { env } from "../../config/env.ts";
import { hashPassword } from "../../utils/password.ts";

export async function seed(knex: Knex): Promise<void> {
  for (const t of ["notifications","invoice_items","invoices","subscriptions","project_updates","ticket_replies","tickets","projects","clients","leads","portfolio_items","sessions","users"]) {
    await knex(t).del();
  }

  const adminHash = await hashPassword(env.ADMIN_PASSWORD);
  const staffHash = await hashPassword("staff123");
  const clientHash = await hashPassword("client123");

  const [adminUser] = await knex("users").insert({ email: env.ADMIN_EMAIL, password_hash: adminHash, full_name: env.ADMIN_NAME, role: "admin", job_title: "CTO and Lead Engineer", avatar_url: null }).returning("id");
  const [staffUser] = await knex("users").insert({ email: "staff@schemackozo.com", password_hash: staffHash, full_name: "Sarah Chen", role: "staff", job_title: "Project Manager", avatar_url: null }).returning("id");
  const [staffUser2] = await knex("users").insert({ email: "marcus@schemackozo.com", password_hash: staffHash, full_name: "Marcus Williams", role: "staff", job_title: "Senior Backend Engineer", avatar_url: null }).returning("id");
  const [clientUser] = await knex("users").insert({ email: "client@demo.com", password_hash: clientHash, full_name: "David Okafor", role: "client", avatar_url: null }).returning("id");
  const [clientUser2] = await knex("users").insert({ email: "emma@tradecore.io", password_hash: clientHash, full_name: "Emma Larsson", role: "client", avatar_url: null }).returning("id");
  const [clientUser3] = await knex("users").insert({ email: "kwame.s@synapse.ai", password_hash: clientHash, full_name: "Kwame Asante", role: "client", avatar_url: null }).returning("id");

  const [client1] = await knex("clients").insert({ user_id: clientUser.id, company_name: "NexaPay Inc.", industry: "Fintech", plan: "growth", status: "active", mrr: 149 }).returning("id");
  const [client2] = await knex("clients").insert({ user_id: clientUser2.id, company_name: "TradeCore Capital", industry: "Trading", plan: "enterprise", status: "active", mrr: 499 }).returning("id");
  const [client3] = await knex("clients").insert({ user_id: clientUser3.id, company_name: "Synapse Labs", industry: "AI", plan: "growth", status: "active", mrr: 149 }).returning("id");

  const [project1] = await knex("projects").insert({ 
    client_id: client1.id, 
    title: "NexaPay Fintech Platform", 
    description: "Full-stack payment processing platform with multi-currency support.", 
    stage: "development", 
    status: "active", 
    progress: 62, 
    budget: 48000, 
    spent: 29760, 
    start_date: "2025-01-15", 
    due_date: "2025-07-15", 
    tech_stack: knex.raw("ARRAY['Node.js','React','PostgreSQL','Stripe','Redis']::text[]"),
    team: knex.raw("ARRAY['Alex Johnson','Sarah Chen','Marcus Williams']::text[]"),
    screenshots: knex.raw("'[]'::jsonb") 
  }).returning("id");

  const [project2] = await knex("projects").insert({ 
    client_id: client2.id, 
    title: "TradeCore Algo Trading", 
    description: "High-frequency algorithmic trading platform with real-time market data feeds and backtesting engine.", 
    stage: "testing", 
    status: "active", 
    progress: 85, 
    budget: 62000, 
    spent: 52700, 
    start_date: "2024-10-01", 
    due_date: "2025-06-30", 
    tech_stack: knex.raw("ARRAY['Python','WebSocket','TimescaleDB','React','Docker']::text[]"),
    team: knex.raw("ARRAY['Marcus Williams','Alex Johnson']::text[]"),
    screenshots: knex.raw("'[]'::jsonb") 
  }).returning("id");

  const [project3] = await knex("projects").insert({ 
    client_id: client3.id, 
    title: "Synapse AI LLM Platform", 
    description: "Enterprise AI agent orchestration platform with full observability and multi-model support.", 
    stage: "launch", 
    status: "completed", 
    progress: 100, 
    budget: 35000, 
    spent: 33200, 
    start_date: "2024-06-01", 
    due_date: "2024-11-30", 
    tech_stack: knex.raw("ARRAY['Python','LangChain','OpenAI','React','FastAPI']::text[]"),
    team: knex.raw("ARRAY['Alex Johnson','Sarah Chen']::text[]"),
    screenshots: knex.raw("'[]'::jsonb") 
  }).returning("id");

  await knex("project_updates").insert([
    { project_id: project1.id, author_id: adminUser.id, author_name: "Alex Johnson", author_role: "Lead Engineer", message: "Payment gateway integration complete. Moving to KYC module next week." },
    { project_id: project1.id, author_id: staffUser.id, author_name: "Sarah Chen", author_role: "Project Manager", message: "Design review approved by client. Development sprint 4 starting Monday." },
    { project_id: project2.id, author_id: staffUser2.id, author_name: "Marcus Williams", author_role: "Backend Engineer", message: "Load testing complete. System handles 10,000 concurrent orders with less than 45ms latency." },
    { project_id: project3.id, author_id: adminUser.id, author_name: "Alex Johnson", author_role: "Lead Engineer", message: "Project successfully launched. All 1,200+ agents deployed and running." },
  ]);

  const [inv1] = await knex("invoices").insert({ client_id: client1.id, number: "INV-2025-042", description: "NexaPay Development Sprint 4", amount: 4250, status: "sent", due_date: new Date(Date.now() + 7 * 86400000) }).returning("id");
  const [inv2] = await knex("invoices").insert({ client_id: client1.id, number: "INV-2025-038", description: "NexaPay Development Sprint 1-3", amount: 8500, status: "paid", due_date: new Date(Date.now() - 7 * 86400000), paid_at: new Date(Date.now() - 5 * 86400000) }).returning("id");
  const [inv3] = await knex("invoices").insert({ client_id: client1.id, number: "INV-2025-031", description: "Project Kickoff and Discovery", amount: 2500, status: "paid", due_date: new Date(Date.now() - 120 * 86400000), paid_at: new Date(Date.now() - 112 * 86400000) }).returning("id");

  await knex("invoice_items").insert([
    { invoice_id: inv1.id, label: "Backend Development (80hrs)", quantity: 1, unit_amount: 3200, amount: 3200 },
    { invoice_id: inv1.id, label: "UI/UX Design (20hrs)", quantity: 1, unit_amount: 800, amount: 800 },
    { invoice_id: inv1.id, label: "DevOps and Deployment", quantity: 1, unit_amount: 250, amount: 250 },
    { invoice_id: inv2.id, label: "Full Stack Development (200hrs)", quantity: 1, unit_amount: 8000, amount: 8000 },
    { invoice_id: inv2.id, label: "Project Management", quantity: 1, unit_amount: 500, amount: 500 },
    { invoice_id: inv3.id, label: "Discovery and Architecture", quantity: 1, unit_amount: 2000, amount: 2000 },
    { invoice_id: inv3.id, label: "Technical Specification", quantity: 1, unit_amount: 500, amount: 500 },
  ]);

  await knex("subscriptions").insert([
    { client_id: client1.id, plan: "growth", status: "active", billing_cycle: "monthly", amount: 149, current_period_end: new Date(Date.now() + 15 * 86400000) },
    { client_id: client2.id, plan: "enterprise", status: "active", billing_cycle: "annual", amount: 499, current_period_end: new Date(Date.now() + 180 * 86400000) },
    { client_id: client3.id, plan: "growth", status: "active", billing_cycle: "monthly", amount: 149, current_period_end: new Date(Date.now() + 10 * 86400000) },
  ]);

  const [ticket1] = await knex("tickets").insert({ client_id: client1.id, project_id: project1.id, subject: "API rate limiting issue on payment endpoint", message: "We are seeing 429 errors on the payments endpoint during peak hours.", status: "in_progress", priority: "high" }).returning("id");
  /* const [ticket2] = */ await knex("tickets").insert({ client_id: client1.id, project_id: project1.id, subject: "Request: Add CSV export to transaction history", message: "Our finance team needs to export transaction data to CSV for monthly reconciliation.", status: "open", priority: "medium" });
  const [ticket3] = await knex("tickets").insert({ client_id: client2.id, project_id: project2.id, subject: "Backtesting engine returning incorrect PnL calculations", message: "The backtesting results show a 12 percent discrepancy compared to our manual calculations.", status: "resolved", priority: "urgent" }).returning("id");

  await knex("ticket_replies").insert([
    { ticket_id: ticket1.id, author_id: staffUser2.id, author_name: "Marcus Williams", author_role: "Support Engineer", message: "We have identified the issue. The rate limiter config was set too conservatively. We are increasing the limit to 200 req/min for your account and deploying the fix now. ETA: 30 minutes." },
    { ticket_id: ticket1.id, author_name: "David Okafor", author_role: "Client", message: "Thanks for the quick response. We are still seeing some 429s - has the deployment gone through yet?" },
    { ticket_id: ticket3.id, author_id: adminUser.id, author_name: "Alex Johnson", author_role: "Lead Engineer", message: "Found the bug - slippage calculation was using bid price instead of mid price. Fixed and redeployed to staging. Please verify." },
  ]);

  await knex("leads").insert([
    { name: "Chidi Nwosu", email: "chidi@techstartup.ng", phone: "+234 801 234 5678", company: "TechStartup NG", service_interest: "SaaS Application", message: "We need a multi-tenant SaaS platform for our logistics business.", status: "new" },
    { name: "Fatima Al-Hassan", email: "fatima@fintechco.ae", phone: "+971 50 123 4567", company: "FinTech Co UAE", service_interest: "Fintech Integration", message: "Looking for payment gateway integration with local UAE banks.", status: "contacted", assigned_to: adminUser.id },
    { name: "Tobias Mueller", email: "tobi as@automate.de", phone: "+49 30 1234 5678", company: "Automate GmbH", service_interest: "Automation System", message: "Need to automate our invoice processing and ERP integration.", status: "proposal", assigned_to: staffUser.id },
    { name: "Aisha Kamara", email: "aisha@aiventures.com", phone: "+1 415 555 0123", company: "AI Ventures", service_interest: "AI Tools", message: "Building an AI-powered customer service agent for our e-commerce platform.", status: "won", assigned_to: adminUser.id },
    { name: "Ravi Patel", email: "ravi@tradingfirm.in", phone: "+91 98765 43210", company: "Alpha Trading", service_interest: "Trading System", message: "Need a backtesting platform for our quant strategies.", status: "lost", assigned_to: staffUser2.id },
    { name: "Ngozi Eze", email: "ngozi@healthtech.ng", phone: "+234 802 345 6789", company: "HealthTech NG", service_interest: "Web and Mobile App", message: "Patient management app for our chain of clinics across Nigeria.", status: "new" },
  ]);

  await knex("portfolio_items").insert([
    {
      title: "NexaPay Fintech Platform",
      category: "Fintech",
      description: "A full-stack payment processing platform with multi-currency support, KYC verification, and real-time transaction monitoring for 50,000+ daily users.",
      thumbnail_url: "https://readdy.ai/api/search-image?query=modern+fintech+dashboard+interface+dark+theme&width=800&height=500&seq=portfolio-001",
      tech_stack: knex.raw(`'["Node.js","React","PostgreSQL","Stripe","Redis"]'::jsonb`),
      featured: true,
      year: "2025",
      client_name: "NexaPay Inc.",
      duration: "6 months",
      team_size: "8 engineers",
      overview: "NexaPay needed a production-grade payment infrastructure capable of handling 50,000+ daily transactions across 40+ currencies.",
      challenge: "The core challenge was building a system that could process high-frequency transactions with zero downtime while satisfying strict PCI-DSS compliance requirements.",
      solution: "We architected a microservices-based system with event-driven communication via Redis Streams. Each service was independently deployable with circuit breakers and fallback strategies.",
      results: knex.raw(`'[{"metric": "Daily Transactions", "value": "50,000+", "description": "Processed reliably at peak load"}, {"metric": "API Response Time", "value": "<180ms", "description": "P99 latency under full load"}, {"metric": "Fraud Detection", "value": "99.2%", "description": "Accuracy on transaction screening"}, {"metric": "Uptime", "value": "99.97%", "description": "Over 12 months post-launch"}]'::jsonb`),
      gallery: knex.raw("'[]'::jsonb"),
      tech_breakdown: knex.raw(`'[{"layer": "Frontend", "tools": ["React 18", "TypeScript", "Tailwind CSS"]}, {"layer": "Backend", "tools": ["Node.js", "Express", "PostgreSQL", "Redis"]}]'::jsonb`),
      live_url: "https://nexapay.example.com"
    },
    {
      title: "TradeCore Algo Trading",
      category: "Trading",
      description: "High-frequency algorithmic trading platform with real-time market data feeds, backtesting engine, and risk management.",
      thumbnail_url: "https://readdy.ai/api/search-image?query=algorithmic+trading+platform+dark+interface&width=800&height=500&seq=portfolio-002",
      tech_stack: knex.raw(`'["Python","WebSocket","TimescaleDB","React","Docker"]'::jsonb`),
      featured: true,
      year: "2025",
      client_name: "TradeCore Capital",
      duration: "9 months",
      team_size: "10 engineers",
      overview: "TradeCore Capital required a sophisticated algorithmic trading platform capable of executing strategies across equities, crypto, and forex markets simultaneously.",
      challenge: "The primary challenge was achieving the required execution latency while maintaining data integrity across multiple exchanges with different API protocols.",
      solution: "We built a custom event-driven trading engine in Python using asyncio for concurrent exchange connections. TimescaleDB was chosen for its superior time-series query performance.",
      results: knex.raw(`'[{"metric": "Execution Latency", "value": "<45ms", "description": "Order-to-fill round trip"}, {"metric": "Backtesting Speed", "value": "10yr data", "description": "Processed in under 3 minutes"}, {"metric": "Concurrent Strategies", "value": "200+", "description": "Running simultaneously"}, {"metric": "Exchange Integrations", "value": "8", "description": "Across equities, crypto, forex"}]'::jsonb`),
      gallery: knex.raw("'[]'::jsonb"),
      tech_breakdown: knex.raw(`'[{"layer": "Trading Engine", "tools": ["Python", "asyncio", "aiohttp"]}, {"layer": "Data Layer", "tools": ["TimescaleDB", "Redis Streams", "Apache Kafka"]}]'::jsonb`),
      live_url: "https://tradecore.example.com"
    },
    {
      title: "Synapse AI LLM Platform",
      category: "AI Tools",
      description: "Enterprise AI agent orchestration platform enabling businesses to deploy, monitor, and scale custom LLM workflows with full observability.",
      thumbnail_url: "https://readdy.ai/api/search-image?query=AI+artificial+intelligence+platform+dark+futuristic+interface&width=800&height=500&seq=portfolio-003",
      tech_stack: knex.raw(`'["Python","LangChain","OpenAI","React","FastAPI"]'::jsonb`),
      featured: true,
      year: "2024",
      client_name: "Synapse Labs",
      duration: "5 months",
      team_size: "6 engineers",
      overview: "Synapse Labs needed a platform that would allow enterprise clients to build, deploy, and monitor custom AI agent workflows without deep ML expertise.",
      challenge: "LLM-based systems are notoriously difficult to debug and monitor. The challenge was building an observability layer that could capture every step of an agent's reasoning process, token usage, and tool calls in real-time.",
      solution: "We built a custom agent runtime on top of LangChain with a structured tracing layer that captured every LLM call, tool invocation, and memory operation. A visual flow builder allowed non-technical users to compose agent workflows using a drag-and-drop interface.",
      results: knex.raw(`'[{"metric": "Agent Deployments", "value": "1,200+", "description": "Active agents across all clients"}, {"metric": "Token Cost Reduction", "value": "38%", "description": "Via intelligent caching and routing"}, {"metric": "Avg Task Completion", "value": "94%", "description": "Success rate across agent types"}, {"metric": "Observability Latency", "value": "<5ms", "description": "Tracing overhead per LLM call"}]'::jsonb`),
      gallery: knex.raw("'[]'::jsonb"),
      tech_breakdown: knex.raw(`'[{"layer": "AI/ML", "tools": ["LangChain", "OpenAI GPT-4", "Anthropic Claude", "Pinecone"]}, {"layer": "Backend", "tools": ["Python", "FastAPI", "PostgreSQL", "Redis", "Celery"]}]'::jsonb`),
      live_url: "https://synapse.example.com"
    }
  ]);
}

