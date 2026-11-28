# Blood-Glucose-Tracker (Sweety)

A production-style full-stack web app where a diabetes patient records up to 4 blood glucose readings a day and views daily and monthly reports.

**Product name:** Sweety  
**Tagline:** Your daily companion for healthier habits.

This repository contains the complete Sweety application — React frontend, Express/PostgreSQL backend, Prisma migrations, demo seed data, and backend tests.

---

## Project objectives

- Deliver a complete, maintainable monorepo that a hiring manager can clone, configure, run, and test without assistance
- Enforce glucose business rules on both frontend and backend
- Keep user data isolated with JWT cookie authentication and ownership checks
- Provide daily, month-to-date, and previous-month reports with correct calendar math
- Prefer safe database migrations over destructive schema shortcuts

---

## Features

- User registration and login with bcrypt password hashing
- JWT authentication stored in HTTP-only cookies
- CSRF protection for cookie-authenticated state-changing requests
- Full CRUD for glucose readings (date, slot, value)
- Validation: required value, 40–600 integer range, one reading per slot/day, max four readings/day, no future dates
- Reading history with date/month filters and pagination
- Daily, month-to-date, and previous-month reports
- Monthly glucose trend chart (Recharts)
- Responsive dashboard with desktop sidebar and mobile navigation
- Idempotent demo seed script
- Backend test suite (Jest + Supertest)

---

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React (Vite), JavaScript, Tailwind CSS, React Router, Axios, React Hook Form, Recharts, Lucide React, React Hot Toast, date-fns |
| Backend | Node.js, Express, PostgreSQL, Prisma ORM, JWT, bcrypt, Zod, Helmet, CORS, express-rate-limit |
| Testing | Jest, Supertest |
| Tooling | Docker Compose (PostgreSQL), concurrently |

---

## Application architecture

```
Client (React)  --HTTPS/cookies-->  Express API  -->  Prisma  -->  PostgreSQL
```

- **Controllers** stay thin and map HTTP to service calls
- **Services** own business rules (validation edge cases, ownership, advisory locks for daily limits)
- **Validators** use Zod schemas for request bodies/queries
- **Middleware** handles auth, CSRF, rate limiting, and centralized errors
- Frontend talks to `/api` with `withCredentials` and sends `X-CSRF-Token` on mutating requests

---

## Folder structure

```
sweety/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── context/
│       └── ...
├── server/                 # Express API
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── validators/
│   │   └── ...
│   └── tests/
├── docker-compose.yml
├── package.json
└── README.md
```

---

## Prerequisites

- Node.js 18+ (tested with Node 22)
- npm 9+
- Docker Desktop **or** a local PostgreSQL 14+ instance
- Git (optional)

---

## PostgreSQL setup

### Option A — Docker Compose (recommended)

Docker Compose starts Postgres 16 and creates `sweety_db`.

**Important:** this project maps the container to host port **5433** by default so it does not collide with an existing local PostgreSQL service on 5432.

**macOS / Linux / Windows PowerShell:**

```bash
cd sweety
docker compose up -d
```

Verify:

```bash
docker compose ps
```

### Option B — Local PostgreSQL

Create the database manually:

**PowerShell:**

```powershell
$env:PGPASSWORD="your_password"
psql -h 127.0.0.1 -U postgres -c "CREATE DATABASE sweety_db;"
```

**macOS / Linux:**

```bash
createdb sweety_db
# or
psql -U postgres -c "CREATE DATABASE sweety_db;"
```

Then set `DATABASE_URL` in `server/.env` to match your credentials and port.

---

## Environment configuration

### Backend

```bash
# from sweety/server
cp .env.example .env
```

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

Key variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Signing secret (min 16 characters) |
| `JWT_EXPIRES_IN` | Token lifetime (default `1d`) |
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | Frontend origin for CORS/cookies |
| `BCRYPT_SALT_ROUNDS` | Password hash work factor (default `12`) |
| `COOKIE_SECURE` | `true` in production HTTPS |
| `COOKIE_SAME_SITE` | Cookie SameSite policy (`lax` for local) |

Default Docker URL:

```env
DATABASE_URL="postgresql://postgres:password@127.0.0.1:5433/sweety_db?schema=public"
```

### Frontend

```bash
cp client/.env.example client/.env
```

```env
VITE_API_URL=http://localhost:5000
```

`.env` files are gitignored. Never commit real secrets.

---

## Installation

From the `sweety/` directory:

**PowerShell / macOS / Linux:**

```bash
cd sweety
npm install --prefix server
npm install --prefix client
```

Or install from each package folder:

```bash
cd server && npm install
cd ../client && npm install
```

---

## Database migrations

This project uses **Prisma Migrate**. It does **not** use `prisma db push` as the normal migration path.

### Development / first setup

```bash
cd server
npm run db:setup
```

`db:setup` will:

1. Generate Prisma Client
2. Verify PostgreSQL connectivity
3. Apply pending migrations with `prisma migrate deploy`
4. Leave existing data intact

### Create new schema changes (developers)

```bash
npm run db:migrate
```

This creates a new migration file from schema changes (interactive in development).

### Production / CI deploy

```bash
npm run db:deploy
```

Applies pending migrations only. Never drops the database.

### Reset (development only — destructive)

```bash
npm run db:reset
```

Drops and recreates the schema, re-applies migrations, and runs the seed. **Do not use in production.**

### Other scripts

| Script | Description |
| --- | --- |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:seed` | Run idempotent demo seed |

---

## Seed script (demo data)

```bash
cd server
npm run db:seed
```

Creates / updates:

- **Name:** Sweety Demo
- **Email:** `demo@sweety.app`
- **Password:** `Sweety@123`

Also upserts sample readings across recent days, the current month, and the previous month.

Safe to run multiple times — it will not create duplicate demo users or duplicate readings.

---

## Running the application

### Backend

```bash
cd server
npm run dev
```

API: `http://localhost:5000`  
Health check: `GET http://localhost:5000/api/health`

### Frontend

```bash
cd client
npm run dev
```

App: `http://localhost:5173`

### From repo root (optional)

```bash
cd sweety
npm install
npm run dev
```

---

## Demo credentials

| Field | Value |
| --- | --- |
| Email | `demo@sweety.app` |
| Password | `Sweety@123` |

---

## API overview

All JSON responses follow:

```json
{ "success": true, "message": "...", "data": {} }
```

```json
{ "success": false, "message": "...", "errors": [] }
```

### Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login, set HTTP-only cookie |
| POST | `/api/auth/logout` | Yes | Clear auth cookie |
| GET | `/api/auth/me` | Yes | Current user |

### Readings

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/readings` | List (`date`, `month`, `page`, `limit`) |
| GET | `/api/readings/:id` | Get one (owner only) |
| POST | `/api/readings` | Create |
| PUT | `/api/readings/:id` | Update (owner only) |
| DELETE | `/api/readings/:id` | Delete (owner only) |

### Reports

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Selected day |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Month start → selected date |
| GET | `/api/reports/monthly?date=YYYY-MM-DD` | Entire previous calendar month |
| GET | `/api/reports/chart?date=YYYY-MM-DD` | Chart series for selected month |

---

## Authentication and security

- Passwords hashed with bcrypt (default 12 rounds)
- Password hashes never returned in API responses
- JWT stored in HTTP-only cookie (`token`)
- Readable CSRF cookie + `X-CSRF-Token` header for mutating requests
- Helmet security headers
- CORS restricted to `CLIENT_URL` with credentials
- Rate limiting on auth and global routes
- Ownership enforced in every reading/report query
- Composite unique index `(userId, date, slot)`
- DB check constraint on glucose range `40–600`
- Cascade delete: removing a user removes their readings
- Daily four-reading limit enforced in a transaction with `pg_advisory_xact_lock`

---

## Validation rules

| Rule | Message |
| --- | --- |
| Value required | Please enter a glucose value. |
| Integer 40–600 | Value must be between 40 and 600 mg/dl. |
| Duplicate slot/day | You already have an {Slot} reading for this date. |
| Max 4 / day | You can add only 4 readings per day. |
| No future date | Date cannot be in the future. |

Slots: Morning (Fasting), After Breakfast, After Lunch, After Dinner.

---

## Report calculation logic

- Statistics are computed from the authenticated user’s readings only
- Average is rounded to **one decimal place** (`Math.round(avg * 10) / 10`)
- Empty datasets return `empty: true` with null highest/lowest/average and count `0`
- Dates use date-only UTC semantics to avoid timezone day-shifts
- Previous-month report uses full previous calendar month relative to the selected date
- Month-to-date uses the 1st of the selected month through the selected date (inclusive)

---

## Testing

Uses a **separate** database (`sweety_test_db`) so development data is never wiped.

1. Ensure Postgres is running (Docker Compose recommended)
2. Create the test database once:

```powershell
$env:PGPASSWORD="password"
psql -h 127.0.0.1 -p 5433 -U postgres -c "CREATE DATABASE sweety_test_db;"
```

```bash
PGPASSWORD=password psql -h 127.0.0.1 -p 5433 -U postgres -c "CREATE DATABASE sweety_test_db;"
```

3. Copy test env and migrate:

```bash
cd server
cp .env.test.example .env.test   # adjust if needed
# PowerShell: Copy-Item .env.test.example .env.test
$env:DATABASE_URL="postgresql://postgres:password@127.0.0.1:5433/sweety_test_db?schema=public"
npx prisma migrate deploy
```

4. Run tests:

```bash
npm test
```

Coverage includes authentication, reading validation, authorization (IDOR), and report statistics.

---

## Common troubleshooting

| Issue | Fix |
| --- | --- |
| `password authentication failed` on 5432 | Local Postgres is likely occupying 5432. Use Docker on **5433** (default in this repo) or update `DATABASE_URL`. |
| `Missing required environment variables` | Copy `server/.env.example` → `server/.env` and fill values. |
| CSRF / 403 on API writes | Ensure the browser sends cookies (`withCredentials`) and the `csrfToken` cookie exists after login. |
| CORS errors | Confirm `CLIENT_URL` matches the Vite origin (`http://localhost:5173`). |
| Prisma client not found | Run `npm run db:generate` inside `server/`. |
| Docker not running | Start Docker Desktop, then `docker compose up -d`. |
| Port already in use | Change `PORT` / Vite port, or stop the conflicting process. |

---

## Assumptions and design decisions

1. **Host port 5433 for Docker Postgres** — avoids conflicts with existing local PostgreSQL installs on Windows.
2. **Date-only UTC storage** — readings store calendar dates without time-of-day; formatting uses UTC getters to prevent off-by-one day bugs.
3. **Custom double-submit CSRF** — avoids deprecated `csurf` while protecting cookie-authenticated mutations; register/login are exempt so sessions can be established.
4. **CSRF disabled in `NODE_ENV=test`** — keeps Supertest suites focused on business logic.
5. **Max four readings/day** — enforced in a transaction with PostgreSQL advisory locks; the four-slot enum + unique constraint also makes a fifth reading impossible.
6. **Edit flows exclude the current reading** from duplicate/slot checks.
7. **No localStorage tokens** — auth state is cookie-based; the React app only stores the user profile in memory/context after `/api/auth/me`.

---

## Known limitations

- No password reset / email verification flow
- No multi-unit support (mg/dL only)
- No export (CSV/PDF)
- Frontend unit tests were not added (backend suite is complete)
- Profile page is view/logout only (no profile edit)

---

## Future improvements

- Password reset and email verification
- Exportable report PDFs
- Target ranges and clinician notes
- Progressive Web App / offline capture
- Role-based access for caregivers
- CI pipeline running migrations + tests against ephemeral Postgres

---

## License

Prepared as a technical assessment submission. All rights reserved by the author unless otherwise agreed with the hiring organization.
