# Schemackozo Backend

## Prerequisites
- Node.js >= 20
- PostgreSQL >= 14 (or use Docker)

## Setup

1. **Install dependencies**
```bash
npm install
```

2. **Create `.env` file**
```bash
cp .env.example .env
```
Then edit `.env` with your database credentials and secrets.

3. **Start PostgreSQL** (if not using Docker)
```bash
# Using Docker
docker-compose up db -d

# Or use local PostgreSQL and update DATABASE_URL in .env
```

4. **Run migrations**
```bash
npm run db:migrate
```

5. **Run seeds**
```bash
npm run db:seed
```

6. **Start development server**
```bash
npm run dev
```

Server runs on `http://localhost:5000`

## API Base URL
All routes prefixed with `/api`:
- Auth: `POST /api/auth/login`, `POST /api/auth/register`, etc.
- Users: `GET /api/users`
- Clients: `GET /api/clients`
- Projects: `GET /api/projects`
- Tickets: `GET /api/tickets`
- Invoices: `GET /api/invoices`
- Leads: `GET /api/leads`
- Portfolio: `GET /api/portfolio`
- Dashboard: `GET /api/dashboard/admin`, `GET /api/dashboard/client`

## Default Admin Account
After seeding, login with:
- Email: `admin@schemackozo.com`
- Password: `admin123`

## Scripts
- `npm run dev` — Start dev server with hot reload
- `npm run build` — Compile TypeScript
- `npm run start` — Run compiled server
- `npm run db:migrate` — Run latest migrations
- `npm run db:rollback` — Rollback last migration batch
- `npm run db:seed` — Run seed data
- `npm run db:make <name>` — Create new migration
- `npm run type-check` — Check TypeScript without emitting

