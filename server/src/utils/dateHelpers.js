/**
 * Date-only helpers using UTC calendar dates to avoid timezone shifts
 * when storing and comparing YYYY-MM-DD values in PostgreSQL DATE columns.
 */

function parseDateOnly(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    return null;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }

  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));

  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }

  return date;
}

function formatDateOnly(date) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Today's calendar date in the server's local timezone, as a UTC date-only Date. */
function todayDateOnly() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function isFutureDate(date) {
  return date.getTime() > todayDateOnly().getTime();
}

function getMonthBounds(date) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const start = new Date(Date.UTC(y, m, 1));
  const end = new Date(Date.UTC(y, m + 1, 0));
  return { start, end };
}

function getPreviousMonthBounds(date) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 0));
  return { start, end };
}

function getMonthToDateBounds(date) {
  const { start } = getMonthBounds(date);
  return { start, end: date };
}

function parseMonthParam(monthStr) {
  if (!monthStr || !/^\d{4}-\d{2}$/.test(monthStr)) {
    return null;
  }
  return parseDateOnly(`${monthStr}-01`);
}

module.exports = {
  parseDateOnly,
  formatDateOnly,
  todayDateOnly,
  isFutureDate,
  getMonthBounds,
  getPreviousMonthBounds,
  getMonthToDateBounds,
  parseMonthParam,
};
