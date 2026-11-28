const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { parseDateOnly, formatDateOnly, todayDateOnly } = require('../src/utils/dateHelpers');

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@sweety.app';
const DEMO_PASSWORD = 'Sweety@123';
const DEMO_NAME = 'Sweety Demo';

const SLOTS = ['MORNING', 'AFTER_BREAKFAST', 'AFTER_LUNCH', 'AFTER_DINNER'];

/**
 * Deterministic-ish glucose values that stay within 40–600.
 */
function sampleValue(seed, slotIndex) {
  const base = [95, 130, 125, 140][slotIndex];
  const variance = ((seed * 17 + slotIndex * 13) % 41) - 20;
  return Math.min(600, Math.max(40, base + variance));
}

function dateOnlyFromParts(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return parseDateOnly(`${year}-${m}-${d}`);
}

function shiftDays(baseDate, days) {
  const d = new Date(baseDate.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

async function upsertDemoUser() {
  const hashed = await bcrypt.hash(DEMO_PASSWORD, 12);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {
      name: DEMO_NAME,
      // Keep existing password hash if user already exists — do not overwrite
    },
    create: {
      name: DEMO_NAME,
      email: DEMO_EMAIL,
      password: hashed,
    },
  });

  return user;
}

async function upsertReading(userId, date, slot, value) {
  await prisma.reading.upsert({
    where: {
      user_date_slot_unique: {
        userId,
        date,
        slot,
      },
    },
    update: {
      value,
    },
    create: {
      userId,
      date,
      slot,
      value,
    },
  });
}

async function seedReadingsForDay(userId, date, daySeed, slotCount = 4) {
  const count = Math.min(4, Math.max(1, slotCount));
  for (let i = 0; i < count; i += 1) {
    await upsertReading(userId, date, SLOTS[i], sampleValue(daySeed, i));
  }
}

async function seed() {
  console.log('Seeding Sweety demo data...');

  const user = await upsertDemoUser();
  console.log(`Demo user ready: ${user.email}`);

  const today = todayDateOnly();
  let createdOrUpdated = 0;

  // Last 14 days (including today) — varying slot counts
  for (let i = 0; i < 14; i += 1) {
    const day = shiftDays(today, -i);
    const slotCount = (i % 4) + 1;
    await seedReadingsForDay(user.id, day, i + 1, slotCount);
    createdOrUpdated += slotCount;
  }

  // Current month — fill several additional days with full sets
  const y = today.getUTCFullYear();
  const m = today.getUTCMonth();
  const daysInCurrent = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  for (let d = 1; d <= Math.min(daysInCurrent, 10); d += 1) {
    const day = dateOnlyFromParts(y, m, d);
    if (day.getTime() > today.getTime()) continue;
    await seedReadingsForDay(user.id, day, d + 100, 4);
    createdOrUpdated += 4;
  }

  // Previous month — sample across the month
  const prev = shiftDays(dateOnlyFromParts(y, m, 1), -1);
  const py = prev.getUTCFullYear();
  const pm = prev.getUTCMonth();
  const daysInPrev = new Date(Date.UTC(py, pm + 1, 0)).getUTCDate();
  for (let d = 1; d <= daysInPrev; d += 3) {
    const day = dateOnlyFromParts(py, pm, d);
    const slotCount = (d % 4) + 1;
    await seedReadingsForDay(user.id, day, d + 200, slotCount);
    createdOrUpdated += slotCount;
  }

  // Two months ago — a few days for history
  const twoStart = dateOnlyFromParts(py, pm - 1, 1);
  const ty = twoStart.getUTCFullYear();
  const tm = twoStart.getUTCMonth();
  for (let d = 5; d <= 20; d += 5) {
    const day = dateOnlyFromParts(ty, tm, d);
    await seedReadingsForDay(user.id, day, d + 300, 3);
    createdOrUpdated += 3;
  }

  console.log(`Sample readings upserted (approx ${createdOrUpdated} operations).`);
  console.log(`Date range includes today (${formatDateOnly(today)}) plus prior months.`);
  console.log('');
  console.log('========================================');
  console.log('  Demo credentials');
  console.log('----------------------------------------');
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log('========================================');
  console.log('');
  console.log('Seed completed successfully. Safe to re-run (idempotent).');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
