const { prisma } = require('../config/database');
const AppError = require('../utils/AppError');
const { getSlotLabel, SLOT_ORDER } = require('../utils/slotLabels');
const {
  parseDateOnly,
  formatDateOnly,
  getMonthToDateBounds,
  getPreviousMonthBounds,
  getMonthBounds,
} = require('../utils/dateHelpers');

function computeStats(readings) {
  if (!readings || readings.length === 0) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  const values = readings.map((r) => r.value);
  const sum = values.reduce((acc, v) => acc + v, 0);
  const average = Math.round((sum / values.length) * 10) / 10;

  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average,
    count: values.length,
  };
}

function serializeForReport(reading) {
  return {
    id: reading.id,
    date: formatDateOnly(reading.date),
    slot: reading.slot,
    slotLabel: getSlotLabel(reading.slot),
    value: reading.value,
  };
}

async function fetchReadingsInRange(userId, start, end) {
  return prisma.reading.findMany({
    where: {
      userId,
      date: { gte: start, lte: end },
    },
    orderBy: [{ date: 'asc' }, { slot: 'asc' }],
  });
}

async function getDailyReport(userId, dateStr) {
  const date = parseDateOnly(dateStr);
  if (!date) {
    throw new AppError('Invalid date.', 400, [
      { field: 'date', message: 'Date must be in YYYY-MM-DD format.' },
    ]);
  }

  const readings = await prisma.reading.findMany({
    where: { userId, date },
    orderBy: { slot: 'asc' },
  });

  // Sort by domain slot order
  readings.sort(
    (a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)
  );

  const stats = computeStats(readings);

  return {
    type: 'daily',
    period: {
      date: formatDateOnly(date),
      label: formatDateOnly(date),
    },
    statistics: stats,
    readings: readings.map(serializeForReport),
    empty: readings.length === 0,
  };
}

async function getMonthToDateReport(userId, dateStr) {
  const date = parseDateOnly(dateStr);
  if (!date) {
    throw new AppError('Invalid date.', 400, [
      { field: 'date', message: 'Date must be in YYYY-MM-DD format.' },
    ]);
  }

  const { start, end } = getMonthToDateBounds(date);
  const readings = await fetchReadingsInRange(userId, start, end);
  const stats = computeStats(readings);

  return {
    type: 'month-to-date',
    period: {
      start: formatDateOnly(start),
      end: formatDateOnly(date),
      label: `${formatDateOnly(start)} to ${formatDateOnly(date)}`,
    },
    statistics: stats,
    readings: readings.map(serializeForReport),
    empty: readings.length === 0,
  };
}

async function getPreviousMonthReport(userId, dateStr) {
  const date = parseDateOnly(dateStr);
  if (!date) {
    throw new AppError('Invalid date.', 400, [
      { field: 'date', message: 'Date must be in YYYY-MM-DD format.' },
    ]);
  }

  const { start, end } = getPreviousMonthBounds(date);
  const readings = await fetchReadingsInRange(userId, start, end);
  const stats = computeStats(readings);

  return {
    type: 'previous-month',
    period: {
      start: formatDateOnly(start),
      end: formatDateOnly(end),
      label: `${formatDateOnly(start)} to ${formatDateOnly(end)}`,
    },
    statistics: stats,
    readings: readings.map(serializeForReport),
    empty: readings.length === 0,
  };
}

async function getMonthlyChartData(userId, { date: dateStr, from: fromStr, to: toStr } = {}) {
  let start;
  let end;

  if (fromStr && toStr) {
    start = parseDateOnly(fromStr);
    end = parseDateOnly(toStr);
    if (!start || !end) {
      throw new AppError('Invalid chart date range.', 400);
    }
    if (start.getTime() > end.getTime()) {
      throw new AppError('From date cannot be after to date.', 400, [
        { field: 'from', message: 'From date cannot be after to date.' },
      ]);
    }
  } else {
    const date = parseDateOnly(dateStr);
    if (!date) {
      throw new AppError('Invalid date.', 400);
    }
    ({ start, end } = getMonthBounds(date));
  }

  const readings = await fetchReadingsInRange(userId, start, end);

  // Group by date with daily average for chart
  const byDate = {};
  for (const reading of readings) {
    const key = formatDateOnly(reading.date);
    if (!byDate[key]) {
      byDate[key] = [];
    }
    byDate[key].push(reading.value);
  }

  const chartData = Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, values]) => ({
      date: day,
      average: Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10,
      highest: Math.max(...values),
      lowest: Math.min(...values),
      count: values.length,
    }));

  return {
    period: {
      start: formatDateOnly(start),
      end: formatDateOnly(end),
    },
    data: chartData,
  };
}

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
  getMonthlyChartData,
  computeStats,
};
