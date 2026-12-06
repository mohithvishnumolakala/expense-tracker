// All helpers use local time. toISOString() would give the UTC date.
const pad = (n) => String(n).padStart(2, '0');

export function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function currentMonth() {
  return todayISO().slice(0, 7);
}

// shiftMonth('2026-12', -1) -> '2026-11'
export function shiftMonth(month, offset) {
  const [year, m] = month.split('-').map(Number);
  const date = new Date(year, m - 1 + offset, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}
