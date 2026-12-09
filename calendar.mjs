export function localDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function parseCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

function addCalendarMonths(date, months) {
  const start = new Date(date);
  start.setUTCDate(1);
  start.setUTCMonth(start.getUTCMonth() + months);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  start.setUTCDate(Math.min(date.getUTCDate(), end.getUTCDate()));
  return start;
}

export function monthsUntil(startDate, endDate) {
  const start = parseCalendarDate(startDate);
  const end = parseCalendarDate(endDate);
  if (!start || !end || end < start) return null;

  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
  let anchor = addCalendarMonths(start, months);
  if (anchor > end) {
    months -= 1;
    anchor = addCalendarMonths(start, months);
  }

  const next = addCalendarMonths(start, months + 1);
  return months + (end - anchor) / (next - anchor);
}
