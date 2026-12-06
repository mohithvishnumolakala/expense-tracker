// Creates a showcase account with 6 months of realistic expenses via the REST API.
// Usage (server must be running on :5000):  node scripts/seed-showcase.js
const API = process.env.API_URL || 'http://localhost:5000/api';
// Override with env vars, e.g. SEED_NAME=Mohith SEED_EMAIL=mohith@example.com SEED_PASSWORD=Mohith@2026 SEED_CURRENCY=INR
const USER = {
  name: process.env.SEED_NAME || 'Alex Morgan',
  email: process.env.SEED_EMAIL || 'alex.morgan@example.com',
  password: process.env.SEED_PASSWORD || 'Expense@2026',
};
// SEED_CURRENCY=INR switches to the rupee profile (Indian amounts, stays under budget every month).
const CURRENCY = process.env.SEED_CURRENCY === 'INR' ? 'INR' : 'USD';

// Categories: 1 Food, 2 Transport, 3 Shopping, 4 Bills, 5 Entertainment, 6 Health, 7 Education, 8 Other
const PROFILES = {
  USD: {
    budget: 1000, // December goes over this on purpose, to show the warning banner
    decimals: 2,
    recurring: [
      { day: 1, categoryId: 4, amount: 650, note: 'Apartment rent' },
      { day: 3, categoryId: 4, amount: 45.99, note: 'Internet bill' },
      { day: 5, categoryId: 4, amount: 29.5, note: 'Mobile recharge' },
      { day: 2, categoryId: 5, amount: 15.49, note: 'Netflix subscription' },
      { day: 4, categoryId: 6, amount: 35, note: 'Gym membership' },
    ],
    variable: [
      [1, 'Groceries - weekly shop', 40, 95], [1, 'Lunch with team', 12, 28], [1, 'Coffee & snacks', 4, 11],
      [1, 'Dinner out', 25, 60], [1, 'Food delivery', 14, 32], [2, 'Metro card top-up', 20, 40],
      [2, 'Cab to office', 8, 22], [2, 'Fuel', 30, 55], [3, 'Clothes', 30, 120],
      [3, 'Electronics accessory', 15, 80], [3, 'Household items', 10, 45], [5, 'Movie tickets', 12, 30],
      [5, 'Weekend outing', 25, 70], [6, 'Pharmacy', 8, 40], [7, 'Online course (Udemy)', 12, 20],
      [7, 'Programming book', 20, 45], [8, 'Gift for a friend', 20, 60],
    ],
  },
  INR: {
    budget: 50000, // Sep and Nov go over this because of the one-off expenses below
    decimals: 0,
    recurring: [
      { day: 1, categoryId: 4, amount: 15000, note: 'House rent' },
      { day: 3, categoryId: 4, amount: 799, note: 'Broadband bill' },
      { day: 5, categoryId: 4, amount: 399, note: 'Mobile recharge' },
      { day: 7, categoryId: 4, amount: 1250, note: 'Electricity bill' },
      { day: 2, categoryId: 5, amount: 649, note: 'Netflix subscription' },
      { day: 4, categoryId: 6, amount: 1500, note: 'Gym membership' },
    ],
    variable: [
      [1, 'Groceries - BigBasket', 1200, 2800], [1, 'Lunch at office canteen', 120, 300], [1, 'Chai & snacks', 40, 150],
      [1, 'Dinner with friends', 600, 1600], [1, 'Swiggy order', 250, 650], [2, 'Metro card recharge', 300, 600],
      [2, 'Auto / Ola ride', 100, 350], [2, 'Petrol', 800, 1800], [3, 'Clothes - Myntra', 800, 2500],
      [3, 'Mobile accessory', 300, 1500], [3, 'Household items', 200, 900], [5, 'Movie tickets', 300, 700],
      [5, 'Weekend outing', 700, 2000], [6, 'Medicines - pharmacy', 150, 700], [7, 'Udemy course', 449, 799],
      [7, 'Programming book', 300, 800], [8, 'Gift for a friend', 500, 1500],
    ],
    // Big one-off spends that push two months over budget, so past months show the warning
    oneOffs: [
      { monthsAgo: 3, day: 12, categoryId: 2, amount: 8900, note: 'Goa trip - flight tickets' },
      { monthsAgo: 3, day: 13, categoryId: 8, amount: 7400, note: 'Goa trip - hotel stay' },
      { monthsAgo: 3, day: 15, categoryId: 5, amount: 5200, note: 'Goa trip - food & activities' },
      { monthsAgo: 1, day: 8, categoryId: 3, amount: 9500, note: 'Diwali shopping - clothes' },
      { monthsAgo: 1, day: 9, categoryId: 8, amount: 6800, note: 'Diwali gifts & sweets' },
    ],
  },
};
const { budget: MONTHLY_BUDGET, decimals: DECIMALS, recurring: RECURRING, variable: VARIABLE, oneOffs: ONE_OFFS = [] } = PROFILES[CURRENCY];

// Deterministic pseudo-random so re-runs give the same data
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const money = (min, max) => { const f = 10 ** DECIMALS; return Math.round((min + rand() * (max - min)) * f) / f; };
const iso = (d) => d.toISOString().slice(0, 10);

async function call(method, path, body, token) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  return { status: res.status, data };
}

async function main() {
  let r = await call('POST', '/auth/register', USER);
  if (r.status === 409) r = await call('POST', '/auth/login', { email: USER.email, password: USER.password });
  if (!r.data?.token) throw new Error(`Auth failed: ${JSON.stringify(r.data)}`);
  const token = r.data.token;

  // Clear existing expenses for this account so the script can be re-run safely
  const existing = await call('GET', '/expenses', null, token);
  for (const e of existing.data.expenses ?? existing.data) await call('DELETE', `/expenses/${e.id}`, null, token);

  const today = new Date();
  const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const expenses = [];
  for (let m = 5; m >= 0; m--) {
    const year = todayUTC.getUTCFullYear();
    const month = todayUTC.getUTCMonth() - m;
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const lastDay = m === 0 ? todayUTC.getUTCDate() : daysInMonth;
    const dateFor = (day) => iso(new Date(Date.UTC(year, month, Math.min(day, lastDay))));

    for (const rec of RECURRING) if (rec.day <= lastDay) expenses.push({ ...rec, date: dateFor(rec.day) });
    const count = m === 0 ? Math.max(4, lastDay) : 14 + Math.floor(rand() * 6);
    for (let i = 0; i < count; i++) {
      const [categoryId, note, min, max] = pick(VARIABLE);
      expenses.push({ categoryId, note, amount: money(min, max), date: dateFor(1 + Math.floor(rand() * lastDay)) });
    }
  }
  for (const { monthsAgo, day, ...rest } of ONE_OFFS) {
    expenses.push({ ...rest, date: iso(new Date(Date.UTC(todayUTC.getUTCFullYear(), todayUTC.getUTCMonth() - monthsAgo, day))) });
  }

  let ok = 0;
  for (const { day, ...e } of expenses) {
    const res = await call('POST', '/expenses', e, token);
    if (res.status === 201) ok++;
    else console.warn('Failed:', e, res.data);
  }
  await call('PUT', '/budget', { monthlyBudget: MONTHLY_BUDGET }, token);
  await call('PUT', '/auth/me/currency', { currency: CURRENCY }, token);
  const summary = await call('GET', '/summary', null, token);

  console.log(`Created ${ok}/${expenses.length} expenses for ${USER.email}`);
  console.log('Current month summary:', JSON.stringify(summary.data));
}

main().catch((err) => { console.error(err); process.exit(1); });
