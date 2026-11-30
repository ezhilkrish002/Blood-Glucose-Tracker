# Blood-Glucose-Tracker (Sweety)

A full-stack web app where a diabetes patient records up to 4 blood glucose readings a day and views daily and monthly reports.

**Product name:** Sweety  
**Tagline:** Your daily companion for healthier habits.

This repository contains the Sweety application — React frontend, Express/PostgreSQL backend, Prisma migrations, demo seed data, and backend tests.

**Scripts cheat sheet:** [SCRIPTS.md](./SCRIPTS.md)

---

## Features

- User registration and login with bcrypt password hashing
- JWT authentication stored in HTTP-only cookies
- CSRF protection for cookie-authenticated state-changing requests
- Full CRUD for glucose readings (date, slot, value)
- Validation: required value, 40–600 integer range, one reading per slot/day, max four readings/day, no future dates
- Reading history with date/month/from–to filters and pagination
- Daily, month-to-date, and previous-month reports
- Monthly glucose trend chart (Recharts)
- Loading states and paginated lists across patient and doctor views
- Responsive dashboard with desktop sidebar and mobile navigation
- Doctor role with patient assignment and read-only patient reports
- Pagination on readings and patient search (`page`, `limit`)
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
Blood-Glucose-Tracker/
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
├── scripts/
│   └── setup.js            # Clone / first-run helper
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

## Clone and start (recommended)

For a fresh clone on another machine:

1. Install **Node.js 18+** and start **Docker Desktop**
2. From the project root:

```bash
npm run setup
```

`npm run setup` will:

1. Copy env example files if missing
2. Start Postgres with Docker Compose (`sweety-postgres` on host port **5433**)
3. Wait until the database healthcheck is **healthy**
4. Install server + client dependencies
5. Run migrations and seed demo data

Then start the app:

```bash
npm run dev
```

Or in two terminals: `cd server && npm start` and `cd client && npm run dev`.

- App: `http://localhost:5173`
- API health: `http://localhost:5000/api/health`

If Docker is not ready yet, start Docker Desktop, wait until it is running, then re-run `npm run setup`.

---

## PostgreSQL setup

### Option A — Docker Compose (recommended)

Docker Compose starts Postgres 16 and creates `sweety_db`.

**Important:** this project maps the container to host port **5433** by default so it does not collide with an existing local PostgreSQL service on 5432.

```bash
npm run docker:up
# or
docker compose up -d
```

Verify:

```bash
npm run docker:ps
# or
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
# from project root
cp server/.env.example server/.env
```

**PowerShell:**

```powershell
Copy-Item server\.env.example server\.env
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

From the project root (or use `npm run setup`, which does this for you):

```bash
npm run install:all
```

Or:

```bash
npm install --prefix server
npm install --prefix client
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

Creates / updates demo users (shared password `Sweety@123`):

| Role | Name | Email |
| --- | --- | --- |
| Patient | Sweety Demo | `demo@sweety.app` |
| Patient | Alex Rivera | `alex@sweety.app` |
| Patient | Jordan Lee | `jordan@sweety.app` |
| Doctor | Dr. Priya Sharma | `doctor@sweety.app` |

Alex and Jordan are pre-assigned to the doctor account. Sample readings are seeded for patients.

Safe to run multiple times — it will not create duplicate demo users or duplicate readings.

For a scripts-only reference, see [SCRIPTS.md](./SCRIPTS.md).

---

## Running the application

After `npm run setup` (or manual Docker + migrate + seed):

### Backend

```bash
cd server
npm start
```

API: `http://localhost:5000`  
Health check: `GET http://localhost:5000/api/health`

### Frontend

```bash
cd client
npm run dev
```

App: `http://localhost:5173`

### From repo root

```bash
npm run dev          # API + Vite together
# or
npm start            # backend only
npm run dev:client   # frontend (separate terminal)
```

---

## Demo credentials

Password for all demo accounts: `Sweety@123`

| Role | Name | Email |
| --- | --- | --- |
| Patient | Sweety Demo | `demo@sweety.app` |
| Patient | Alex Rivera | `alex@sweety.app` |
| Patient | Jordan Lee | `jordan@sweety.app` |
| Doctor | Dr. Priya Sharma | `doctor@sweety.app` |

### Doctor access

- Doctors can assign patients and view only those patients’ readings/reports
- Patient self-service pages (dashboard / readings / reports) stay patient-only
- Doctor portal entry: `/patients`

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
| --- | --- |
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login, set HTTP-only cookie |
| POST | `/api/auth/logout` | Yes | Clear auth cookie |
| GET | `/api/auth/me` | Yes | Current user |

### Readings

| Method | Endpoint | Description |
| --- | --- |
| GET | `/api/readings` | List (`date`, `month`, `from`, `to`, `page`, `limit`; default `limit=20`) |
| GET | `/api/readings/:id` | Get one (owner only) |
| POST | `/api/readings` | Create |
| PUT | `/api/readings/:id` | Update (owner only) |
| DELETE | `/api/readings/:id` | Delete (owner only) |

### Reports

| Method | Endpoint | Description |
| --- | --- |
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Selected day |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Month start → selected date |
| GET | `/api/reports/monthly?date=YYYY-MM-DD` | Entire previous calendar month |
| GET | `/api/reports/chart?date=YYYY-MM-DD` | Chart series for selected month |
| GET | `/api/reports/chart?from=YYYY-MM-DD&to=YYYY-MM-DD` | Chart series for a custom date range |

### Doctor (role `DOCTOR` required)

| Method | Endpoint | Description |
| --- | --- |
| GET | `/api/doctor/patients` | Assigned patients |
| GET | `/api/doctor/patients/search` | Search unassigned patients (`q`, `page`, `limit`) |
| POST | `/api/doctor/patients/:patientId/assign` | Assign patient |
| DELETE | `/api/doctor/patients/:patientId` | Unassign patient |
| GET | `/api/doctor/patients/:patientId` | Patient summary |
| GET | `/api/doctor/patients/:patientId/readings` | Patient readings (`page`, `limit`, filters) |
| GET | `/api/doctor/patients/:patientId/reports/*` | Patient daily / MTD / monthly / chart reports |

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
- Doctor access limited to assigned patients only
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

Uses a **separate** database (`sweety_test`) so development data is never wiped.

1. Ensure Postgres is running (Docker Compose recommended)
2. Create the test database once:

```powershell
$env:PGPASSWORD="password"
psql -h 127.0.0.1 -p 5433 -U postgres -c "CREATE DATABASE sweety_test;"
```

```bash
PGPASSWORD=password psql -h 127.0.0.1 -p 5433 -U postgres -c "CREATE DATABASE sweety_test;"
```

3. Copy test env and migrate:

```bash
cd server
cp .env.test.example .env.test   # adjust if needed
# PowerShell: Copy-Item .env.test.example .env.test
$env:DATABASE_URL="postgresql://postgres:password@127.0.0.1:5433/sweety_test?schema=public"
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
| Docker not running / `Can't reach database server at 127.0.0.1:5433` | Start **Docker Desktop**, wait until it is ready, then run `docker compose up -d` (or `docker start sweety-postgres`). After Postgres is healthy, run `cd server && npm start`. |
| Port already in use (`EADDRINUSE :::5000`) | Another process is using port 5000. Stop it, then run `cd server && npm start` again. |

---

## Notes

### Assumptions

- Users track glucose in **mg/dL** with up to **4 fixed daily slots** (morning fasting, after breakfast, after lunch, after dinner)
- Dates are treated as calendar days (date-only) to avoid timezone day-shift bugs
- A doctor may view reports only for patients they explicitly assign
- Local development expects **Docker Desktop** for Postgres on host port **5433**, or an equivalent local Postgres URL in `server/.env`
- Demo accounts and seed data are for development/demo only, not production readiness
- The app is a personal tracking / clinician review tool — not a medical device and not clinical advice

### With more time

Features and improvements that would be natural next steps:

- **Account lifecycle** — email verification, password reset, and editable profile (name, preferences)
- **Units & targets** — optional mmol/L, per-user target ranges, and out-of-range highlights on dashboard/charts
- **Alerts & reminders** — missed-slot reminders, high/low threshold notifications (email or push)
- **Exports & sharing** — CSV/PDF report export; optional shareable period summary for caregivers
- **Richer doctor workflow** — notes on patient visits, assignment requests, and audit log of who viewed what
- **Insights** — weekly summaries, streak tracking, and smarter trend annotations on the chart
- **Quality & ops** — frontend tests (Vitest/RTL), CI pipeline, production Docker image for API + DB, structured logging/monitoring
- **UX polish** — offline-friendly draft readings, bulk import from meter CSVs, accessibility pass, and darker/high-contrast theme

### Current product limits

- No password reset / email verification flow
- No multi-unit support (mg/dL only)
- No export (CSV/PDF)
- Frontend unit tests were not added (backend suite is complete)
- Profile page is view/logout only (no profile edit)

---

## License

Private project. All rights reserved.
