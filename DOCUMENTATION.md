# Schemackozo Platform — Full Project Documentation

> This document covers every part of the Schemackozo platform. It is written for someone who has never seen the codebase before. Read it top to bottom for a complete understanding.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Environment Variables](#4-environment-variables)
5. [Running the Project Locally](#5-running-the-project-locally)
6. [Running with Docker](#6-running-with-docker)
7. [Frontend — Public Website](#7-frontend--public-website)
8. [Frontend — Authentication](#8-frontend--authentication)
9. [Frontend — Client Dashboard](#9-frontend--client-dashboard)
10. [Frontend — Admin Panel](#10-frontend--admin-panel)
11. [Backend — API Server](#11-backend--api-server)
12. [Backend — Authentication & Security](#12-backend--authentication--security)
13. [Backend — API Endpoints Reference](#13-backend--api-endpoints-reference)
14. [Database — Models & Schema](#14-database--models--schema)
15. [Database — Migrations & Seeds](#15-database--migrations--seeds)
16. [Real-Time Notifications (Socket.io)](#16-real-time-notifications-socketio)
17. [Frontend State & Data Fetching](#17-frontend-state--data-fetching)
18. [Role-Based Access Control](#18-role-based-access-control)
19. [Key Utilities & Helpers](#19-key-utilities--helpers)
20. [Deployment Architecture](#20-deployment-architecture)
21. [Files Changed Reference](#21-files-changed-reference)

---

## 1. Project Overview

**Schemackozo** is a full-stack SaaS company platform consisting of:

- A **public marketing website** for visitors to learn about the company, services, portfolio, and pricing.
- A **client dashboard** where paying clients log in to track their projects, raise support tickets, and view invoices.
- An **admin panel** where the internal team manages clients, projects, portfolio items, leads, invoices, and team members.
- A **REST API backend** that serves all data, handles authentication, sends emails, and manages the database.

The system has three user roles:
- **`admin`** — Full access to everything including team management and settings.
- **`staff`** — Access to all admin features except team and settings.
- **`client`** — Access only to their own projects, tickets, and invoices via the client dashboard.

---

## 2. Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool and dev server |
| React Router v7 | Client-side routing |
| TailwindCSS | Utility-first styling |
| Axios | HTTP API calls |
| Recharts | Charts and graphs |
| Lucide React | Icon library |
| i18next | Internationalisation (i18n) |
| Socket.io Client | Real-time notifications |

### Backend
| Technology | Purpose |
|---|---|
| Node.js 20 | Runtime |
| Express.js | HTTP server and routing |
| TypeScript (tsx) | Type safety, run directly with tsx |
| Knex.js | SQL query builder and migration runner |
| PostgreSQL 16 | Relational database |
| JWT (jsonwebtoken) | Access and refresh token auth |
| bcryptjs | Password hashing |
| Zod | Request validation and env validation |
| Nodemailer | Email sending (SMTP) |
| Stripe | Payment processing |
| Socket.io | Real-time WebSocket events |
| Helmet | HTTP security headers |
| express-rate-limit | Rate limiting (200 req / 15 min) |

### Infrastructure
| Technology | Purpose |
|---|---|
| Docker | Containerisation |
| Docker Compose | Multi-container orchestration |
| Nginx (inside container) | Serves the built React app |

---

## 3. Project Structure

```
Schemackozo_site/               ← Root (Frontend)
├── src/
│   ├── pages/                  ← All page components
│   │   ├── home/               ← Landing page
│   │   ├── about/              ← About/team page
│   │   ├── services/           ← Services listing page
│   │   ├── portfolio/          ← Public portfolio gallery + detail
│   │   ├── projects/           ← Public projects listing + detail
│   │   ├── pricing/            ← Pricing page
│   │   ├── contact/            ← Contact form page
│   │   ├── auth/               ← Login, Register, Forgot/Reset Password
│   │   ├── dashboard/          ← Client dashboard pages
│   │   └── admin/              ← Admin panel pages
│   ├── layouts/
│   │   ├── AdminLayout.tsx     ← Sidebar + header wrapper for admin pages
│   │   ├── DashboardLayout.tsx ← Sidebar + header wrapper for client pages
│   │   └── ProtectedRoute.tsx  ← Route guard (checks login + role)
│   ├── components/
│   │   ├── feature/            ← Navbar, Footer, etc.
│   │   └── base/               ← Reusable UI: Toast, Modal, StageTracker, ThemeToggle
│   ├── hooks/
│   │   ├── useApi.ts           ← Generic GET data fetching hook
│   │   └── useMutation.ts      ← Generic POST/PATCH/DELETE hook
│   ├── services/
│   │   └── api.ts              ← Axios instance with token + auto-refresh logic
│   ├── context/
│   │   ├── AuthContext.tsx     ← Global auth state (user, login, logout)
│   │   ├── ThemeContext.tsx    ← Light/dark mode toggle
│   │   └── NotificationContext.tsx ← Toast notifications + bell alerts
│   ├── utils/
│   │   └── convertDriveLink.ts ← Converts Google Drive share links to direct image URLs
│   └── router/
│       ├── config.tsx          ← All route definitions
│       └── index.ts            ← Router entry point
├── Dockerfile.frontend         ← Frontend Docker build file
├── nginx.conf                  ← Nginx SPA config (used inside container)
├── docker-compose.yml          ← Orchestrates db + backend + frontend
├── vite.config.ts              ← Vite build configuration
└── package.json                ← Frontend dependencies

backend/
├── src/
│   ├── server.ts               ← Entry point, starts HTTP + Socket.io server
│   ├── app.ts                  ← Express app setup, middleware, routes registration
│   ├── socket.ts               ← Socket.io initialisation and emit helpers
│   ├── config/
│   │   ├── env.ts              ← Reads and validates all environment variables
│   │   └── db.ts               ← Knex database connection instance
│   ├── routes/                 ← One file per resource (auth, users, projects, etc.)
│   ├── controllers/            ← Business logic for each route
│   ├── middleware/
│   │   ├── authMiddleware.ts   ← JWT verification + role authorisation
│   │   └── errorMiddleware.ts  ← Global error handler
│   ├── database/
│   │   ├── migrations/         ← Knex migration files (table creation history)
│   │   └── seeds/              ← Seed data (initial admin user, sample records)
│   ├── services/               ← Email service, Stripe service
│   ├── types/
│   │   └── index.ts            ← All TypeScript interfaces for every model
│   └── utils/
│       ├── jwt.ts              ← Token sign/verify helpers
│       ├── ApiError.ts         ← Standard error factory functions
│       └── asyncHandler.ts     ← Wraps async route handlers to catch errors
├── docker-entrypoint.sh        ← Runs DB migrations before starting the server
├── Dockerfile                  ← Backend Docker build file
├── knexfile.ts                 ← Knex configuration (DB connection + migration paths)
└── package.json                ← Backend dependencies
```

---

## 4. Environment Variables

### Root `.env` (used by both Docker and frontend build)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | ✅ | Full URL to the backend API e.g. `https://api.schemackozo.com/api` |
| `POSTGRES_USER` | ✅ | PostgreSQL username |
| `POSTGRES_PASSWORD` | ✅ | PostgreSQL password |
| `POSTGRES_DB` | ✅ | PostgreSQL database name |

### Backend `.env` (inside `backend/` or passed via Docker)

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | ✅ | `development` | `development` or `production` |
| `PORT` | ✅ | `5000` | Port the backend listens on |
| `DATABASE_URL` | ✅ | — | Full PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | ✅ | — | Secret for signing access tokens (min 32 chars) |
| `JWT_REFRESH_SECRET` | ✅ | — | Secret for signing refresh tokens (min 32 chars) |
| `JWT_ACCESS_EXPIRY` | — | `15m` | How long access tokens live |
| `JWT_REFRESH_EXPIRY` | — | `7d` | How long refresh tokens live |
| `SMTP_HOST` | — | `smtp.gmail.com` | Email server host |
| `SMTP_PORT` | — | `587` | Email server port |
| `SMTP_USER` | — | — | Email login username |
| `SMTP_PASS` | — | — | Email login password |
| `EMAIL_FROM` | — | `Schemackozo <info@schemackozo.com>` | From address |
| `STRIPE_SECRET_KEY` | — | — | Stripe backend secret key |
| `STRIPE_WEBHOOK_SECRET` | — | — | Stripe webhook verification secret |
| `STRIPE_PUBLISHABLE_KEY` | — | — | Stripe frontend publishable key |
| `ADMIN_EMAIL` | — | `admin@schemackozo.com` | Default admin account email |
| `ADMIN_PASSWORD` | — | `admin123` | Default admin account password |
| `ADMIN_NAME` | — | `System Admin` | Default admin display name |

> ⚠️ **Never commit real secrets to version control.** Always use `.env` files that are listed in `.gitignore`.

---

## 5. Running the Project Locally

### Prerequisites
- Node.js 20+
- PostgreSQL 16 running locally
- npm

### Frontend (dev server)
```bash
# From project root
npm install
npm run dev
# Runs at http://localhost:5173
```

### Backend (dev server)
```bash
# From backend/
npm install

# Create backend/.env with your DATABASE_URL and JWT secrets
# Then run migrations
npm run db:migrate

# (Optional) Seed initial data
npm run db:seed

# Start the server
npm run dev
# Runs at http://localhost:7000
```

The frontend dev server will proxy API calls to the backend via `VITE_API_URL`.

---

## 6. Running with Docker

The entire stack (database, backend, frontend) runs with a single command.

### Setup
1. Copy `.env.example` to `.env` and fill in all values.
2. Make sure `VITE_API_URL` is set to your server's public API URL.

### Start all services
```bash
docker compose up --build
```

### What happens:
1. **`db`** — PostgreSQL 16 starts and waits until healthy.
2. **`backend`** — Waits for `db` to be healthy, then runs `docker-entrypoint.sh`:
   - Runs `npx tsx knex migrate:latest` to apply any pending database migrations.
   - Starts the API server with `npx tsx src/server.ts` on port `7000`.
3. **`frontend`** — Builds the React app with `VITE_API_URL` baked in, then serves it via Nginx on port `4000`.

### Ports
| Service | Host Port | Container Port |
|---|---|---|
| PostgreSQL | 5433 | 5432 |
| Backend API | 7000 | 7000 |
| Frontend | 4000 | 80 |

### Rebuild after code changes
```bash
docker compose build --no-cache
docker compose up
```

---

## 7. Frontend — Public Website

These pages are accessible to anyone without logging in.

### `/` — Home Page
The landing page. Contains:
- **Hero section** with a call-to-action.
- **Services section** — a preview of the services offered.
- **Featured projects** — pulled live from the API (`/api/projects/featured`).
- **Stats section** — company metrics.
- **CTA section** — links to pricing and contact.

### `/services` — Services Page
A detailed breakdown of every service offered. Each service card shows:
- Title, icon, description, capabilities list, tech stack tags, deliverables, and timeline.
- Clicking a card expands a full detail modal.

Services include: SaaS Applications, Web & Mobile Apps, Automation Systems, Fintech Integrations, Trading Platforms, AI Tools, Cloud & DevOps, IT Support, Server Management, Networking Services, Logo & Flyer Design, and Hardware Reprogramming.

### `/about` — About Page
Company information including:
- Mission, Vision, and Approach.
- Core values cards.
- **Team section** — all 6 leadership members with name, role, bio, skill tags, and social links.
- Company stats (projects delivered, satisfaction rate, countries served, etc.).

### `/portfolio` — Portfolio Page
A gallery of completed work items fetched from `/api/portfolio`.
- **Dynamic category filter buttons** built from the actual categories in the database.
- **Fuzzy token matching** — clicking "Web App" will also show items tagged "Web Development" because they share the token "web".
- Each card links to a full detail page.

### `/portfolio/:id` — Portfolio Detail Page
Full case study for one portfolio item. Shows:
- Thumbnail, video embed, tech stack, client info, year, duration, team size.
- Overview, Challenge, Solution sections.
- Results metrics.
- Gallery (screenshot modal/lightbox with next/prev navigation — images open in a popup, not a new tab).
- Tech breakdown by layer.
- Collaborators list.
- Links to live URL and user manual.

### `/projects` — Public Projects Page
Shows ongoing/active projects that are not yet in the portfolio. Filtered by a text search box.

### `/projects/:id` — Project Detail Page
Full detail of one public project including screenshots (modal lightbox), tech stack, stage, and project updates feed.

### `/pricing` — Pricing Page
Displays available service tiers and packages.

### `/contact` — Contact Page
A contact form that submits a lead to `/api/leads` (public endpoint, no login needed).

---

## 8. Frontend — Authentication

Auth pages are at `/login`, `/register`, `/forgot-password`, and `/reset-password`.

### How it works
1. User enters credentials on `/login`.
2. Frontend calls `POST /api/auth/login`.
3. Backend returns an `accessToken` (15 min expiry) and a `refreshToken` (7 days expiry).
4. Both tokens are stored in `localStorage` under keys `schm_access_token` and `schm_refresh_token`.
5. Every API request automatically attaches the access token as `Authorization: Bearer <token>`.
6. If the backend returns a `401 Unauthorized`, the frontend **automatically** calls `POST /api/auth/refresh` with the refresh token to get a new access token — the original request is then retried transparently.
7. If the refresh also fails (token expired), the user is logged out and redirected to `/login`.

### Password Reset Flow
1. User submits email at `/forgot-password`.
2. Backend sends a reset link to the email via SMTP.
3. User clicks the link, lands at `/reset-password?token=...`.
4. User enters new password, backend validates token and updates the password.

### Protected Routes
All dashboard and admin routes use a `ProtectedRoute` wrapper component that:
- Checks if the user is logged in (token exists in localStorage).
- Checks if the user's role matches the allowed roles for that route.
- Redirects to `/login` if not authenticated, or shows a 403 error if not authorised.

---

## 9. Frontend — Client Dashboard

Accessible at `/dashboard` for users with role `client`, `staff`, or `admin`.

### Pages

| Route | Description |
|---|---|
| `/dashboard` | Overview — welcome card, project summary, recent activity |
| `/dashboard/projects` | List of all projects assigned to the client |
| `/dashboard/projects/:id` | Full project detail — stage tracker, screenshots modal, updates feed |
| `/dashboard/tickets` | Support tickets list — create new, view replies |
| `/dashboard/billing` | Invoices and subscription/payment history |
| `/dashboard/profile` | Edit profile, change password, upload avatar |

### Layout
Wrapped by `DashboardLayout.tsx` which provides:
- A collapsible sidebar with navigation links.
- A header with the user's name, notification bell, theme toggle, and logout.
- A toast notification system for success/error feedback.

---

## 10. Frontend — Admin Panel

Accessible at `/admin` for users with role `admin` or `staff` (team management and settings require `admin` only).

### Pages

| Route | Roles | Description |
|---|---|---|
| `/admin` | admin, staff | Overview dashboard — stats, recent activity charts |
| `/admin/clients` | admin, staff | Manage all clients — create, edit, view details |
| `/admin/projects` | admin, staff | Manage all projects — create, edit, update stage/progress, add updates |
| `/admin/tickets` | admin, staff | View and respond to all support tickets |
| `/admin/leads` | admin, staff | Manage incoming leads — update status, convert to client |
| `/admin/invoices` | admin, staff | Create, edit, send, and download invoices as PDF |
| `/admin/portfolio` | admin, staff | Manage portfolio items — add/edit/delete with full detail fields |
| `/admin/team` | admin only | Manage team members — create staff accounts, change roles |
| `/admin/settings` | admin only | Platform settings |

### Layout
Wrapped by `AdminLayout.tsx` which provides:
- A collapsible sidebar with all admin nav links.
- A header with new project shortcut, notification bell, theme toggle, and logout.
- A confirmation dialog system for destructive actions (delete).

### Portfolio Management
The portfolio admin page (`/admin/portfolio`) allows:
- **Creating** a new portfolio item with a modal form — all fields are optional.
- **Editing** an existing item.
- **Deleting** (admin only).
- **Filtering** by category using fuzzy token matching.
- **Featured toggle** — marks items to appear on the homepage featured section.
- Fields: title, category, description, thumbnail URL, video URL, tech stack, year, client name, duration, team size, overview, challenge, solution, results metrics, gallery images, tech breakdown layers, collaborators, live URL, user manual URL.

---

## 11. Backend — API Server

### Entry Point
`backend/src/server.ts` — Creates an HTTP server from the Express app, initialises Socket.io, and starts listening.

### Express App (`backend/src/app.ts`)
Registers all middleware and routes:
- **`helmet()`** — Sets secure HTTP headers.
- **`cors()`** — Allows cross-origin requests (configured for the frontend URL).
- **`express-rate-limit`** — Limits each IP to 200 requests per 15 minutes.
- **`express.json()`** — Parses JSON request bodies up to 10MB.
- **`/health`** — A simple health check endpoint that returns `{ status: "ok" }`.

---

## 12. Backend — Authentication & Security

### JWT Tokens
- **Access Token** — Short-lived (15 min). Sent in the `Authorization: Bearer` header on every request.
- **Refresh Token** — Long-lived (7 days). Stored hashed in the `sessions` table. Used to get a new access token when the current one expires.

### Password Hashing
Passwords are hashed with `bcryptjs` (salt rounds: 12) before storage. Plain-text passwords are never stored.

### `authenticate` Middleware
Applied to all protected routes. It:
1. Reads the `Authorization` header.
2. Verifies the JWT access token signature and expiry.
3. Looks up the user in the database (checks they haven't been soft-deleted).
4. Attaches the user object to `req.user` for use in controllers.

### `authorize(...roles)` Middleware
Applied after `authenticate` on routes that need role checks. Rejects the request with `403 Forbidden` if the user's role is not in the allowed list.

---

## 13. Backend — API Endpoints Reference

All endpoints are prefixed with `/api`.

### Auth — `/api/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | Public | Create a new account |
| POST | `/login` | Public | Login, returns access + refresh tokens |
| POST | `/refresh` | Public | Exchange refresh token for new access token |
| POST | `/logout` | Public | Invalidate the refresh token session |
| POST | `/forgot-password` | Public | Send password reset email |
| POST | `/reset-password` | Public | Reset password with token from email |
| GET | `/me` | Auth | Get the currently logged-in user's profile |

### Users — `/api/users`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | admin | List all users |
| GET | `/:id` | Auth | Get a user by ID |
| PATCH | `/:id` | Auth | Update a user's profile |
| DELETE | `/:id` | admin | Soft-delete a user |

### Clients — `/api/clients`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | admin, staff | List all clients |
| GET | `/:id` | admin, staff | Get a client by ID |
| POST | `/` | admin, staff | Create a new client |
| PATCH | `/:id` | admin, staff | Update a client |
| DELETE | `/:id` | admin | Delete a client |

### Projects — `/api/projects`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/featured` | Public | List featured projects for homepage |
| GET | `/public` | Public | List all public/visible projects |
| GET | `/public/:id` | Public | Get a single public project |
| GET | `/` | Auth | List all projects (admin/staff sees all; client sees their own) |
| GET | `/:id` | Auth | Get a single project |
| POST | `/` | admin, staff | Create a new project |
| PATCH | `/:id` | admin, staff | Update a project |
| DELETE | `/:id` | admin, staff | Delete a project |
| POST | `/:id/updates` | admin, staff | Add a progress update to a project |

### Portfolio — `/api/portfolio`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Public | List all portfolio items (includes featured projects) |
| GET | `/:id` | Public | Get one portfolio item |
| POST | `/` | admin, staff | Create a portfolio item |
| PATCH | `/:id` | admin, staff | Update a portfolio item |
| PUT | `/:id` | admin, staff | Update a portfolio item (backward compat) |
| DELETE | `/:id` | admin | Delete a portfolio item |

### Tickets — `/api/tickets`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Auth | List tickets (admin/staff sees all; client sees own) |
| GET | `/:id` | Auth | Get a ticket with its replies |
| POST | `/` | Auth | Create a new ticket |
| PATCH | `/:id` | Auth | Update ticket status/priority |
| POST | `/:id/replies` | Auth | Add a reply to a ticket |
| DELETE | `/:id` | admin, staff | Delete a ticket |

### Invoices — `/api/invoices`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Auth | List invoices |
| GET | `/:id` | Auth | Get a single invoice |
| GET | `/:id/pdf` | Auth | Download invoice as PDF |
| POST | `/:id/send` | Auth | Send invoice to client via email |
| POST | `/` | admin, staff | Create an invoice |
| PATCH | `/:id` | admin, staff | Update an invoice |
| DELETE | `/:id` | admin | Delete an invoice |

### Leads — `/api/leads`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | admin, staff | List all leads |
| GET | `/:id` | admin, staff | Get a single lead |
| POST | `/` | **Public** | Submit a contact/lead form (from contact page) |
| PATCH | `/:id` | admin, staff | Update lead status |
| DELETE | `/:id` | admin | Delete a lead |
| POST | `/:id/convert` | admin, staff | Convert a lead into a full client account |

### Dashboard — `/api/dashboard`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/stats` | admin, staff | Returns aggregate stats for the overview page |

### Notifications — `/api/notifications`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Auth | List notifications for the current user |
| PATCH | `/:id/read` | Auth | Mark a notification as read |
| PATCH | `/read-all` | Auth | Mark all notifications as read |

---

## 14. Database — Models & Schema

The database is PostgreSQL. All tables use UUID primary keys. Timestamps (`created_at`, `updated_at`) are on every table. Soft deletes (`deleted_at`) are used on `users` and `projects`.

### `users`
Stores all accounts (admin, staff, client).

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `email` | string | Unique |
| `password_hash` | string | bcrypt hash |
| `role` | enum | `admin`, `staff`, `client` |
| `full_name` | string | |
| `avatar_url` | string | Optional |
| `phone` | string | Optional |
| `job_title` | string | Optional |
| `deleted_at` | timestamp | Soft delete |

### `sessions`
Tracks active refresh token sessions (one per device/browser).

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `user_id` | UUID | FK → users |
| `refresh_token_hash` | string | Hashed refresh token |
| `user_agent` | string | Browser info |
| `ip_address` | string | Client IP |
| `expires_at` | timestamp | When the session expires |

### `clients`
Represents a company/client account linked to a user.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `user_id` | UUID | FK → users |
| `company_name` | string | |
| `industry` | string | Optional |
| `website` | string | Optional |
| `plan` | string | e.g. `starter`, `pro` |
| `status` | enum | `active`, `paused`, `inactive` |
| `mrr` | number | Monthly recurring revenue |

### `projects`
Work being done for a client.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `client_id` | UUID | FK → clients |
| `title` | string | |
| `description` | text | Optional |
| `stage` | enum | `kickoff`, `design`, `development`, `testing`, `launch` |
| `status` | enum | `active`, `paused`, `completed`, `cancelled` |
| `progress` | integer | 0–100 |
| `budget` | string | Optional |
| `spent` | string | Optional |
| `start_date` | string | Optional |
| `due_date` | string | Optional |
| `tech_stack` | string[] | Array of technologies |
| `team` | string[] | Team member names |
| `screenshots` | string[] | Image URLs |
| `deleted_at` | timestamp | Soft delete |

### `project_updates`
Progress messages posted on a project.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `project_id` | UUID | FK → projects |
| `author_name` | string | |
| `author_role` | string | |
| `message` | text | |

### `portfolio_items`
Completed work items shown on the public portfolio page.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `title` | string | |
| `category` | string | e.g. `SaaS`, `Web App` |
| `description` | text | |
| `thumbnail_url` | string | Optional |
| `video_url` | string | Optional |
| `video_type` | string | `youtube`, `vimeo`, `direct` |
| `tech_stack` | string[] | |
| `featured` | boolean | Show on homepage |
| `year` | string | Optional |
| `client_name` | string | Optional |
| `duration` | string | Optional |
| `team_size` | string | Optional |
| `overview` | text | Optional |
| `challenge` | text | Optional |
| `solution` | text | Optional |
| `results` | JSON | Array of `{ metric, value, description }` |
| `gallery` | string[] | Array of image URLs |
| `tech_breakdown` | JSON | Array of `{ layer, tools[] }` |
| `live_url` | string | Optional |
| `user_manual_url` | string | Optional |
| `project_id` | UUID | FK → projects (optional link) |
| `collaborators` | string | JSON-encoded array of names |

### `invoices`
Billing records for clients.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `client_id` | UUID | FK → clients |
| `stripe_invoice_id` | string | Optional Stripe reference |
| `number` | string | Invoice number e.g. `INV-001` |
| `description` | text | Optional |
| `amount` | number | Total amount |
| `status` | enum | `draft`, `sent`, `paid`, `overdue` |
| `due_date` | timestamp | Optional |
| `paid_at` | timestamp | Optional |

### `invoice_items`
Line items belonging to an invoice.

| Column | Type | Notes |
|---|---|---|
| `invoice_id` | UUID | FK → invoices |
| `label` | string | Item name |
| `quantity` | number | |
| `unit_amount` | number | |
| `amount` | number | quantity × unit_amount |

### `tickets`
Support requests raised by clients.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `client_id` | UUID | FK → clients |
| `project_id` | UUID | FK → projects (optional) |
| `subject` | string | |
| `message` | text | Initial message |
| `status` | enum | `open`, `in_progress`, `resolved`, `closed` |
| `priority` | enum | `low`, `medium`, `high`, `urgent` |
| `assigned_to` | UUID | FK → users (optional) |

### `ticket_replies`
Threaded replies on a ticket.

| Column | Type | Notes |
|---|---|---|
| `ticket_id` | UUID | FK → tickets |
| `author_name` | string | |
| `author_role` | string | |
| `message` | text | |
| `is_internal` | boolean | Internal notes not shown to client |

### `leads`
Contact form submissions and sales leads.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `name` | string | |
| `email` | string | |
| `phone` | string | Optional |
| `company` | string | Optional |
| `service_interest` | string | Optional |
| `message` | text | Optional |
| `budget` | string | Optional |
| `status` | enum | `new`, `contacted`, `proposal`, `won`, `lost` |
| `assigned_to` | UUID | FK → users (optional) |
| `converted_client_id` | UUID | Set when lead is converted to client |

### `notifications`
In-app notification records.

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `user_id` | UUID | FK → users |
| `type` | string | e.g. `project_update`, `ticket_reply` |
| `title` | string | Short heading |
| `message` | string | Full message |
| `entity_type` | string | Optional — `project`, `ticket`, etc. |
| `entity_id` | string | Optional — ID of the related entity |
| `read` | boolean | Whether the user has seen it |

---

## 15. Database — Migrations & Seeds

### What are migrations?
Migrations are version-controlled SQL changes. Each migration file creates or alters a database table. They run in order. Knex tracks which ones have already been applied in the `knex_migrations` table so they never run twice.

### Migration files location
```
backend/src/database/migrations/
```

### Running migrations
```bash
# Locally
cd backend
npm run db:migrate

# Inside Docker (runs automatically via docker-entrypoint.sh)
```

### Rolling back
```bash
cd backend
npm run db:rollback
```

### Seed data
Seeds populate the database with initial data. The seed file at `backend/src/database/seeds/001_seed_data.ts` creates:
- A default admin user using the `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` env vars.
- Sample clients, projects, and portfolio items for development.

```bash
cd backend
npm run db:seed
```

> ⚠️ Only run seeds in development. Running seeds in production will attempt to re-insert sample data.

---

## 16. Real-Time Notifications (Socket.io)

The backend uses Socket.io to push real-time events to the browser without the user needing to refresh.

### How it works
1. When the frontend loads and a user is logged in, it connects to the Socket.io server.
2. It emits a `join` event with the user's ID.
3. The server places that socket connection into a private room named `user_<userId>`.
4. When a backend event happens (e.g. a ticket reply is added, a project is updated), the controller calls `emitToUser(userId, eventName, data)` which sends the event to that user's room only.
5. Admin-wide events use `emitToAdmins(eventName, data)` which broadcasts to all connected sockets.
6. The frontend listens for these events and updates the notification bell count and toast messages in real time.

---

## 17. Frontend State & Data Fetching

### `useApi<T>(url)` hook
Used for read-only data fetching (GET requests). Returns `{ data, loading, error, refetch }`.

```tsx
const { data: projects, loading } = useApi<Project[]>("/projects");
```

### `useMutation(method, url)` hook
Used for write operations (POST, PATCH, DELETE). Returns `{ mutate, loading, error }`.

```tsx
const { mutate } = useMutation("patch", `/projects/${id}`);
await mutate({ status: "completed" });
```

### `api` service (`src/services/api.ts`)
A pre-configured Axios instance that:
- Sets the base URL from `VITE_API_URL` environment variable.
- Automatically attaches the access token to every request.
- Automatically refreshes the access token using the refresh token if a 401 is received.
- Redirects to `/login` if the refresh also fails.

### Contexts
- **`AuthContext`** — Stores the logged-in user object. Used throughout the app to check role, display name, etc.
- **`ThemeContext`** — Stores `light`/`dark` mode preference. Persisted to localStorage.
- **`NotificationContext`** — Provides `showToast(type, message)` for showing success/error/info popups, and manages the notification bell data.

---

## 18. Role-Based Access Control

### Three roles

| Role | Who | Access Level |
|---|---|---|
| `admin` | Internal team leaders | Full access — everything including team management, settings, delete operations |
| `staff` | Internal team members | Admin panel access except team management (`/admin/team`) and settings (`/admin/settings`). Cannot delete records in most cases |
| `client` | Paying customers | Only their own dashboard — their projects, tickets, invoices, profile |

### How it is enforced

**Backend:** Every sensitive route uses the `authenticate` middleware (verifies JWT token) and optionally `authorize("admin", "staff")` (checks role). If the check fails, the API returns 401 or 403.

**Frontend:** The `ProtectedRoute` component wraps every private route in `router/config.tsx`. It checks the stored user's role against `allowedRoles`. If the user is not logged in they go to `/login`. If their role is wrong, they see an access denied message.

---

## 19. Key Utilities & Helpers

### `convertDriveLink(url)` — `src/utils/convertDriveLink.ts`
Google Drive shareable links (`/file/d/FILE_ID/view`) do not work as `<img src>` directly. This utility converts them to the thumbnail format (`https://drive.google.com/thumbnail?id=FILE_ID&sz=w2000`) which browsers can load as an image. Used in the portfolio, projects, and admin pages.

### `asyncHandler(fn)` — `backend/src/utils/asyncHandler.ts`
Wraps every async Express controller so that if it throws an error, it automatically gets passed to the error middleware. This avoids writing `try/catch` in every single controller.

### `ApiError` helpers — `backend/src/utils/ApiError.ts`
Factory functions for standard HTTP errors: `unauthorized()`, `forbidden()`, `notFound()`, `badRequest()`. They create error objects with the right HTTP status code that the error middleware formats into a consistent JSON response.

### `jwt.ts` — `backend/src/utils/jwt.ts`
Thin wrappers around `jsonwebtoken` for signing and verifying access tokens and refresh tokens. Uses the secrets from environment variables.

### `matchesCategory(item, filter)` — Portfolio Pages
A fuzzy category matching function used on the portfolio pages. It:
1. First checks for an exact match or if one string contains the other.
2. If that fails, splits both strings into word tokens (minimum 3 characters each).
3. Returns `true` if any token from the filter matches any token from the item category.

This means clicking "Web App" will match items tagged "Web Development", "Web Services", etc.

---

## 20. Deployment Architecture

```
Internet
    │
    ▼
External Nginx (on your server)
    │  Handles HTTPS, domain routing, SSL termination
    │
    ├──► schemackozo.com     → Frontend container (port 4000)
    │                           Nginx inside container serves built React app
    │                           SPA fallback: all routes → index.html
    │
    └──► api.schemackozo.com → Backend container (port 7000)
                                Express API server (tsx)
                                Connects to → PostgreSQL container (port 5433)
```

### Frontend container (`Dockerfile.frontend`)
- Stage 1: Node 20 Alpine — installs dependencies, runs `vite build`, bakes `VITE_API_URL` into the JS bundle.
- Stage 2: Nginx Alpine — copies the built `out/` folder, writes the nginx config with `try_files` SPA fallback.

### Backend container (`backend/Dockerfile`)
- Single stage: Node 20 Alpine — installs dependencies, copies source.
- Entry point `docker-entrypoint.sh` runs DB migrations first, then starts the server with `npx tsx src/server.ts`.

### Why `try_files` matters in Nginx
React Router handles URLs like `/admin/portfolio` entirely in JavaScript. When the browser first loads `/admin/portfolio` it asks Nginx for that file. Without the fallback, Nginx looks for a folder called `admin/portfolio/` on disk, finds nothing, and returns a 404. The `try_files $uri $uri/ /index.html;` rule tells Nginx to always serve `index.html` if the file doesn't exist on disk, letting React Router take over.

---

## 21. Files Changed Reference

This section lists every file that has been meaningfully modified or created, useful for knowing which files to copy to your server after changes.

### Frontend Source Files
| File | What changed |
|---|---|
| `src/pages/services/page.tsx` | Added new services (Logo, Flyer, IT Support, Server Management, Networking, Hardware); updated service images |
| `src/pages/portfolio/page.tsx` | Made category filter buttons dynamic; added fuzzy token category matching |
| `src/pages/admin/portfolio/page.tsx` | Added fuzzy category matching |
| `src/pages/admin/portfolio/components/PortfolioModal.tsx` | Made all fields optional; removed `required` from title and category |
| `src/pages/about/page.tsx` | Updated all 6 team member bios to match real roles; fixed typos |
| `src/pages/portfolio/detail/page.tsx` | Screenshots open in a modal lightbox instead of new tab |
| `src/pages/dashboard/projects/detail/page.tsx` | Screenshots open in a modal lightbox |
| `src/layouts/AdminLayout.tsx` | Added ThemeToggle to header; increased logo size |
| `src/layouts/DashboardLayout.tsx` | Added ThemeToggle to header; increased logo size |
| `src/utils/convertDriveLink.ts` | Utility for converting Google Drive share links to image URLs |
| `src/pages/home/components/ServicesSection.tsx` | Updated with new service entries |

### Backend Source Files
| File | What changed |
|---|---|
| `backend/src/controllers/portfolioController.ts` | Made title, category, description optional in Zod schema |

### Infrastructure / Config Files
| File | What changed |
|---|---|
| `Dockerfile.frontend` | Multi-stage build with inline nginx SPA config; uses `npm install` instead of `npm ci` |
| `nginx.conf` | Nginx config with `try_files` SPA fallback |
| `backend/Dockerfile` | Single-stage build using `tsx` directly; uses `docker-entrypoint.sh` |
| `backend/docker-entrypoint.sh` | Runs `knex migrate:latest` before starting the server |
| `docker-compose.yml` | Passes `VITE_API_URL` as a build arg to the frontend service |

---

*Documentation last updated: June 2026*
