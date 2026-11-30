/**
 * Database setup script for Sweety.
 *
 * - Checks PostgreSQL availability
 * - Verifies DATABASE_URL is configured
 * - Runs Prisma migrations (deploy for non-dev, migrate for first-time)
 * - Generates Prisma Client
 *
 * Does NOT drop or recreate existing databases.
 * Does NOT run seed automatically (use npm run db:seed).
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

const root = path.resolve(__dirname, '..');
const envPath = path.join(root, '.env');

if (!fs.existsSync(envPath)) {
  console.error('Missing server/.env file.');
  console.error('Copy server/.env.example to server/.env and update DATABASE_URL.');
  process.exit(1);
}

dotenv.config({ path: envPath });

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set in server/.env');
  process.exit(1);
}

function run(command, options = {}) {
  console.log(`\n> ${command}`);
  execSync(command, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
    ...options,
  });
}

async function checkPostgres() {
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('PostgreSQL connection: OK');
    return true;
  } catch (err) {
    console.error('PostgreSQL connection failed.');
    console.error(err.message);
    console.error('');
    console.error('Troubleshooting:');
    console.error('  1. Ensure PostgreSQL is running locally, or start Docker:');
    console.error('       docker compose up -d');
    console.error('  2. Create the database if it does not exist:');
    console.error('       createdb sweety_db');
    console.error('     Or with psql:');
    console.error("       psql -U postgres -c \"CREATE DATABASE sweety_db;\"");
    console.error('  3. Verify DATABASE_URL in server/.env matches your credentials.');
    return false;
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

async function main() {
  console.log('=== Sweety database setup ===');
  console.log(`Using DATABASE_URL host from .env`);

  // Generate client first so PrismaClient is available for the connection check
  try {
    run('npx prisma generate');
  } catch {
    console.error('prisma generate failed. Install dependencies with: npm install');
    process.exit(1);
  }

  const ok = await checkPostgres();
  if (!ok) {
    process.exit(1);
  }

  // Prefer migrate deploy for repeatable, non-destructive upgrades.
  // If no migrations have been applied and migrate deploy finds migrations, it applies them.
  // For local first-time development with an empty migrations folder name already present,
  // migrate deploy is the safe default.
  try {
    run('npx prisma migrate deploy');
  } catch {
    console.error('');
    console.error('migrate deploy failed. If this is a brand-new local database and you need');
    console.error('to create the initial migration interactively, run:');
    console.error('  npm run db:migrate');
    console.error('');
    console.error('Never use prisma db push as the production migration mechanism.');
    process.exit(1);
  }

  console.log('');
  console.log('Database setup complete.');
  console.log('Next steps:');
  console.log('  npm run db:seed   # load demo user and sample readings');
  console.log('  npm start         # start the API server (from server/)');
}

main();
