// Date helpers that always use the local calendar, like the app does.
// offset 0 = current month, -1 = previous month.

function pad(n) {
  return String(n).padStart(2, '0');
}

function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function today() {
  return toISODate(new Date());
}

function monthStart(offset = 0) {
  const now = new Date();
  return toISODate(new Date(now.getFullYear(), now.getMonth() + offset, 1));
}

function monthEnd(offset = 0) {
  const now = new Date();
  // day 0 of the next month is the last day of the wanted month
  return toISODate(new Date(now.getFullYear(), now.getMonth() + offset + 1, 0));
}

function monthLabel(offset = 0) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

module.exports = { toISODate, today, monthStart, monthEnd, monthLabel };
