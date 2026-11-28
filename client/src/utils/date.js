import { format, parseISO, isValid, startOfDay, isAfter } from 'date-fns';

export function todayISO() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  if (!isValid(date)) return String(dateStr);
  return format(date, 'MMM d, yyyy');
}

export function formatLongDate(date = new Date()) {
  return format(date, 'EEEE, MMMM d, yyyy');
}

export function isFutureDateString(dateStr) {
  const date = parseISO(dateStr);
  if (!isValid(date)) return true;
  return isAfter(startOfDay(date), startOfDay(new Date()));
}

export function firstName(fullName = '') {
  return fullName.trim().split(/\s+/)[0] || 'there';
}

export function monthParam(dateStr) {
  return dateStr?.slice(0, 7) || format(new Date(), 'yyyy-MM');
}
