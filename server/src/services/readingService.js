const { Prisma } = require('@prisma/client');
const { prisma } = require('../config/database');
const AppError = require('../utils/AppError');
const { getSlotLabel } = require('../utils/slotLabels');
const {
  parseDateOnly,
  formatDateOnly,
  isFutureDate,
  getMonthBounds,
  parseMonthParam,
} = require('../utils/dateHelpers');

function serializeReading(reading) {
  return {
    id: reading.id,
    userId: reading.userId,
    date: formatDateOnly(reading.date),
    slot: reading.slot,
    slotLabel: getSlotLabel(reading.slot),
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
}

async function assertOwnership(readingId, userId) {
  const reading = await prisma.reading.findFirst({
    where: { id: readingId, userId },
  });

  if (!reading) {
    throw new AppError('Reading not found.', 404);
  }

  return reading;
}

/**
 * Concurrency-safe create using a transaction with advisory lock
 * keyed by user+date to enforce max 4 readings/day.
 */
async function createReading(userId, { date: dateStr, slot, value }) {
  const date = parseDateOnly(dateStr);
  if (!date) {
    throw new AppError('Invalid date.', 400, [
      { field: 'date', message: 'Date must be in YYYY-MM-DD format.' },
    ]);
  }

  if (isFutureDate(date)) {
    throw new AppError('Date cannot be in the future.', 400, [
      { field: 'date', message: 'Date cannot be in the future.' },
    ]);
  }

  try {
    const reading = await prisma.$transaction(async (tx) => {
      // Advisory lock scoped to user+date to serialize concurrent inserts for the same day
      const lockKey = `${userId}:${dateStr}`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

      const existingSameSlot = await tx.reading.findFirst({
        where: { userId, date, slot },
      });

      if (existingSameSlot) {
        throw new AppError(
          `You already have an ${getSlotLabel(slot)} reading for this date.`,
          409,
          [
            {
              field: 'slot',
              message: `You already have an ${getSlotLabel(slot)} reading for this date.`,
            },
          ]
        );
      }

      const count = await tx.reading.count({
        where: { userId, date },
      });

      if (count >= 4) {
        throw new AppError('You can add only 4 readings per day.', 409, [
          { field: 'date', message: 'You can add only 4 readings per day.' },
        ]);
      }

      return tx.reading.create({
        data: { userId, date, slot, value },
      });
    });

    return serializeReading(reading);
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new AppError(
        `You already have an ${getSlotLabel(slot)} reading for this date.`,
        409,
        [
          {
            field: 'slot',
            message: `You already have an ${getSlotLabel(slot)} reading for this date.`,
          },
        ]
      );
    }
    throw err;
  }
}

async function updateReading(userId, readingId, { date: dateStr, slot, value }) {
  await assertOwnership(readingId, userId);

  const date = parseDateOnly(dateStr);
  if (!date) {
    throw new AppError('Invalid date.', 400, [
      { field: 'date', message: 'Date must be in YYYY-MM-DD format.' },
    ]);
  }

  if (isFutureDate(date)) {
    throw new AppError('Date cannot be in the future.', 400, [
      { field: 'date', message: 'Date cannot be in the future.' },
    ]);
  }

  try {
    const reading = await prisma.$transaction(async (tx) => {
      const lockKey = `${userId}:${dateStr}`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

      const duplicate = await tx.reading.findFirst({
        where: {
          userId,
          date,
          slot,
          NOT: { id: readingId },
        },
      });

      if (duplicate) {
        throw new AppError(
          `You already have an ${getSlotLabel(slot)} reading for this date.`,
          409,
          [
            {
              field: 'slot',
              message: `You already have an ${getSlotLabel(slot)} reading for this date.`,
            },
          ]
        );
      }

      // Count other readings on the target date (exclude current)
      const otherCount = await tx.reading.count({
        where: {
          userId,
          date,
          NOT: { id: readingId },
        },
      });

      if (otherCount >= 4) {
        throw new AppError('You can add only 4 readings per day.', 409, [
          { field: 'date', message: 'You can add only 4 readings per day.' },
        ]);
      }

      return tx.reading.update({
        where: { id: readingId },
        data: { date, slot, value },
      });
    });

    return serializeReading(reading);
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new AppError(
        `You already have an ${getSlotLabel(slot)} reading for this date.`,
        409,
        [
          {
            field: 'slot',
            message: `You already have an ${getSlotLabel(slot)} reading for this date.`,
          },
        ]
      );
    }
    throw err;
  }
}

async function deleteReading(userId, readingId) {
  await assertOwnership(readingId, userId);
  await prisma.reading.delete({ where: { id: readingId } });
  return { id: readingId };
}

async function getReadingById(userId, readingId) {
  const reading = await assertOwnership(readingId, userId);
  return serializeReading(reading);
}

async function listReadings(userId, query = {}) {
  const { date: dateStr, month, from: fromStr, to: toStr, page = 1, limit = 20 } = query;
  const where = { userId };

  if (dateStr) {
    const date = parseDateOnly(dateStr);
    if (!date) {
      throw new AppError('Invalid date filter.', 400);
    }
    where.date = date;
  } else if (fromStr && toStr) {
    const from = parseDateOnly(fromStr);
    const to = parseDateOnly(toStr);
    if (!from || !to) {
      throw new AppError('Invalid date range filter.', 400);
    }
    if (from.getTime() > to.getTime()) {
      throw new AppError('From date cannot be after to date.', 400, [
        { field: 'from', message: 'From date cannot be after to date.' },
      ]);
    }
    where.date = { gte: from, lte: to };
  } else if (month) {
    const monthDate = parseMonthParam(month);
    if (!monthDate) {
      throw new AppError('Invalid month filter.', 400);
    }
    const { start, end } = getMonthBounds(monthDate);
    where.date = { gte: start, lte: end };
  }

  const skip = (page - 1) * limit;

  const [total, readings] = await Promise.all([
    prisma.reading.count({ where }),
    prisma.reading.findMany({
      where,
      orderBy: [{ date: 'desc' }, { slot: 'asc' }],
      skip,
      take: limit,
    }),
  ]);

  return {
    readings: readings.map(serializeReading),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

module.exports = {
  createReading,
  updateReading,
  deleteReading,
  getReadingById,
  listReadings,
  serializeReading,
};
