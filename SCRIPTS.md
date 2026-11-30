# Scripts

Commands and usage only. Run from the project root unless a `cd` is shown.

---

## Clone / first run

| Command | Usage |
| --- | --- |
| `npm run setup` | Copy env files, start Docker Postgres, wait healthy, install deps, migrate, seed |

After setup:

```bash
npm run dev
```

Or:

```bash
cd server && npm start
```

```bash
cd client && npm run dev
```

---

## Root

| Command | Usage |
| --- | --- |
| `npm run setup` | Full first-run / clone setup (Docker + install + migrate + seed) |
| `npm run install:all` | Install server and client dependencies |
| `npm install` | Install root workspace dependencies |
| `npm run docker:up` | Start Postgres (`docker compose up -d`) |
| `npm run docker:down` | Stop Docker Compose services |
| `npm run docker:ps` | Show Docker Compose status |
| `npm run dev` | Start API (`npm start`) + Vite frontend together |
| `npm start` / `npm run start:server` | Start backend API only (`http://localhost:5000`) |
| `npm run dev:server` | Same as start server (`npm start` in `server/`) |
| `npm run dev:client` | Start frontend only (`http://localhost:5173`) |
| `npm run db:setup` | Generate Prisma client, check DB, apply migrations |
| `npm run db:migrate` | Create/apply a new Prisma migration (dev) |
| `npm run db:deploy` | Apply pending migrations only |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:seed` | Seed demo users and sample readings |
| `npm run db:reset` | Reset DB, re-apply migrations, seed (**destructive**) |
| `npm test` | Run backend Jest tests |
| `npm run test:server` | Same as `npm test` |
| `npm run build` | Build the React client for production |

---

## Server (`cd server`)

| Command | Usage |
| --- | --- |
| `npm start` | Start the backend API (`http://localhost:5000`) |
| `npm run dev` | Start API with nodemon (auto-reload) |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Interactive Prisma migrate (dev) |
| `npm run db:deploy` | Deploy pending migrations |
| `npm run db:seed` | Run `prisma/seed.js` (idempotent) |
| `npm run db:reset` | Drop schema, migrate, seed (**destructive**) |
| `npm run db:setup` | Generate client + connectivity check + migrate deploy |
| `npm test` | Run Jest suite once |
| `npm run test:watch` | Run Jest in watch mode |

---

## Client (`cd client`)

| Command | Usage |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Docker

| Command | Usage |
| --- | --- |
| `npm run docker:up` / `docker compose up -d` | Start Postgres on host port **5433** (`sweety_db`) |
| `npm run docker:ps` / `docker compose ps` | Show container status |
| `npm run docker:down` / `docker compose down` | Stop containers (keeps volume) |

---

## Typical first-run sequence

Preferred:

```bash
npm run setup
npm run dev
```

Manual equivalent:

```bash
docker compose up -d
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
npm run install:all
npm run db:setup
npm run db:seed
cd server
npm start
```

In another terminal:

```bash
cd client
npm run dev
```
