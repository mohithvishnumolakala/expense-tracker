const pad = (n) => String(n).padStart(2, '0');

function isValidDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  // 2026-02-31 would roll over to March, so the parts must round-trip.
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

function isValidMonth(str) {
  return typeof str === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(str);
}

// Local YYYY-MM-DD (toISOString would give the UTC date).
function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dateInMonth(monthsAgo, day) {
  const now = new Date();
  return toISODate(new Date(now.getFullYear(), now.getMonth() - monthsAgo, day));
}

function currentMonth() {
  return toISODate(new Date()).slice(0, 7);
}

function monthRange(month) {
  const [y, m] = month.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  return { start: `${month}-01`, end: `${month}-${pad(lastDay)}` };
}

// previousMonths('2026-12', 3) -> ['2026-10', '2026-11', '2026-12']
function previousMonths(month, count) {
  const [y, m] = month.split('-').map(Number);
  const months = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(y, m - 1 - i, 1);
    months.push(`${date.getFullYear()}-${pad(date.getMonth() + 1)}`);
  }
  return months;
}

module.exports = {
  isValidDate,
  isValidMonth,
  toISODate,
  dateInMonth,
  currentMonth,
  monthRange,
  previousMonths,
};
