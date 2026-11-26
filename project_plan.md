# Schemackozo — SaaS Platform

## 1. Project Description
Schemackozo is a SaaS product engineering company that delivers SaaS apps, web/mobile apps, automation systems, fintech integrations, trading systems, and AI tools. The platform serves three roles: admin, staff, and client. The public-facing website showcases services, portfolio, and pricing, while the full platform manages users, projects, subscriptions, invoices, leads, tickets, and notifications.

## 2. Page Structure
- `/` — Landing Page (Hero, Services, Portfolio Preview, Stats, Pricing Preview, CTA)
- `/portfolio` — Portfolio Grid with filters
- `/pricing` — Pricing Plans with Stripe checkout
- `/contact` — Lead/Contact Form
- `/login` — Authentication
- `/register` — Registration
- `/forgot-password` — Password Reset
- `/dashboard` — Client Dashboard (protected)
- `/dashboard/projects` — Client Projects
- `/dashboard/projects/:id` — Project Detail
- `/dashboard/tickets` — Support Tickets
- `/dashboard/billing` — Billing & Invoices
- `/dashboard/profile` — Profile Settings
- `/admin` — Admin Panel (protected, admin only)
- `/admin/projects` — Projects CRUD
- `/admin/leads` — Leads CRM + Kanban
- `/admin/clients` — Clients Management
- `/admin/invoices` — Invoices
- `/admin/team` — Team Management
- `/admin/portfolio` — Portfolio Management
- `/admin/settings` — Platform Settings

## 3. Core Features
- [x] Public landing page with services, portfolio preview, pricing
- [x] Portfolio page with grid and category filters
- [x] Pricing page with plan comparison
- [ ] Contact/Lead form
- [ ] Authentication (login, register, forgot/reset password)
- [ ] Client dashboard (projects, tickets, billing, profile)
- [ ] Admin panel (analytics, projects, leads, invoices, clients, team, portfolio)
- [ ] Realtime notifications via Socket.io
- [ ] Stripe subscription and invoice management
- [ ] File uploads (images, videos, documents)
- [ ] Email notifications (welcome, reset, invoice, ticket, project update)

## 4. Data Model Design
(Backend — Node.js + PostgreSQL)

### users
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| email | varchar | Unique, indexed |
| password_hash | varchar | bcrypt 12 rounds |
| role | enum | admin/staff/client |
| full_name | varchar | Display name |
| avatar_url | varchar | Profile image |
| created_at | timestamp | Auto |
| updated_at | timestamp | Auto |
| deleted_at | timestamp | Soft delete |

### sessions
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | FK users |
| refresh_token | varchar | Hashed token |
| expires_at | timestamp | 7 days |
| created_at | timestamp | Auto |

### clients
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | FK users |
| company_name | varchar | Business name |
| industry | varchar | Industry type |
| created_at | timestamp | Auto |

### projects
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| client_id | uuid | FK clients |
| title | varchar | Project name |
| description | text | Details |
| stage | enum | discovery/design/development/testing/launch |
| status | enum | active/paused/completed/cancelled |
| created_at | timestamp | Auto |
| deleted_at | timestamp | Soft delete |

### subscriptions
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| client_id | uuid | FK clients |
| stripe_subscription_id | varchar | Stripe ref |
| plan | varchar | Plan name |
| status | enum | active/cancelled/past_due |
| current_period_end | timestamp | Renewal date |

### invoices
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| client_id | uuid | FK clients |
| stripe_invoice_id | varchar | Stripe ref |
| amount | decimal | Amount in cents |
| status | enum | draft/sent/paid/overdue |
| due_date | timestamp | Due date |

### leads
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| name | varchar | Lead name |
| email | varchar | Contact email |
| company | varchar | Company |
| service_interest | varchar | Service type |
| message | text | Inquiry |
| status | enum | new/contacted/qualified/converted/lost |
| assigned_to | uuid | FK users (staff) |

### tickets
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| client_id | uuid | FK clients |
| project_id | uuid | FK projects (nullable) |
| subject | varchar | Ticket title |
| status | enum | open/in_progress/resolved/closed |
| priority | enum | low/medium/high/urgent |

### portfolio_items
| Field | Type | Description |
|-------|------|-------------|
| id | uuid | Primary key |
| title | varchar | Project title |
| category | varchar | Service category |
| description | text | Details |
| thumbnail_url | varchar | Cover image |
| video_url | varchar | Demo video |
| tech_stack | jsonb | Technologies used |
| featured | boolean | Show on landing |

## 5. Backend / Third-party Integration Plan
- **Backend**: Node.js + Express + PostgreSQL (pg + Knex) — not yet connected (Readdy frontend only for now)
- **Stripe**: Subscription plans, invoice checkout, webhook verification
- **Nodemailer**: Transactional emails
- **Socket.io**: Realtime events
- **Multer**: File uploads
- **JWT**: Auth with access/refresh tokens

## 6. Development Phase Plan

### Phase 1: Public Frontend (Current)
- Goal: Build the full public-facing website
- Deliverable: Landing, Portfolio, Pricing pages with dark futuristic design

### Phase 2: Authentication Pages
- Goal: Login, Register, Forgot/Reset Password UI
- Deliverable: Auth pages with form validation and routing

### Phase 3: Client Dashboard
- Goal: Client-facing dashboard with projects, tickets, billing
- Deliverable: Protected dashboard layout and pages

### Phase 4: Admin Panel
- Goal: Full admin panel with analytics, CRUD, Kanban
- Deliverable: Admin layout and all management pages

### Phase 5: Backend Integration
- Goal: Connect frontend to Node.js/Express/PostgreSQL backend
- Deliverable: API services, Axios interceptors, realtime Socket.io
