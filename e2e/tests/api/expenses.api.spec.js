const { test, expect } = require('@playwright/test');
const { resetDatabase, loginViaApi } = require('../../utils/api');
const { API_URL, SEEDED, uniqueEmail } = require('../../utils/testData');

let authHeaders;

test.beforeEach(async ({ request }) => {
  await resetDatabase();
  const token = await loginViaApi(request);
  authHeaders = { Authorization: `Bearer ${token}` };
});

test('GET /api/expenses returns the seeded expenses', async ({ request }) => {
  const res = await request.get(`${API_URL}/api/expenses`, { headers: authHeaders });
  expect(res.status()).toBe(200);
  expect((await res.json()).count).toBe(SEEDED.expenseCount);
});

test('GET /api/expenses without a token returns 401', async ({ request }) => {
  const res = await request.get(`${API_URL}/api/expenses`);
  expect(res.status()).toBe(401);
});

test('POST creates an expense', async ({ request }) => {
  const res = await request.post(`${API_URL}/api/expenses`, {
    headers: authHeaders,
    data: { amount: 12.34, categoryId: 1, date: '2026-12-06', note: 'Lunch' },
  });
  expect(res.status()).toBe(201);
  expect(await res.json()).toMatchObject({ amount: 12.34, categoryId: 1, categoryName: 'Food' });
});

test('POST with invalid data returns 400 with field details', async ({ request }) => {
  const res = await request.post(`${API_URL}/api/expenses`, {
    headers: authHeaders,
    data: { amount: -1, categoryId: null, date: '2026-02-30' },
  });
  expect(res.status()).toBe(400);
  const fields = (await res.json()).details.map((d) => d.field);
  expect(fields).toEqual(expect.arrayContaining(['amount', 'categoryId', 'date']));
});

test('PUT updates an expense', async ({ request }) => {
  const { expenses } = await (await request.get(`${API_URL}/api/expenses`, { headers: authHeaders })).json();
  const id = expenses[0].id;

  const put = await request.put(`${API_URL}/api/expenses/${id}`, {
    headers: authHeaders,
    data: { amount: 99.99, categoryId: 2, date: '2026-12-01', note: 'Updated' },
  });
  expect(put.status()).toBe(200);

  const get = await request.get(`${API_URL}/api/expenses/${id}`, { headers: authHeaders });
  expect(await get.json()).toMatchObject({ amount: 99.99, categoryId: 2, date: '2026-12-01', note: 'Updated' });
});

test('DELETE removes an expense', async ({ request }) => {
  const { expenses } = await (await request.get(`${API_URL}/api/expenses`, { headers: authHeaders })).json();
  const id = expenses[0].id;

  const del = await request.delete(`${API_URL}/api/expenses/${id}`, { headers: authHeaders });
  expect(del.status()).toBe(204);

  const get = await request.get(`${API_URL}/api/expenses/${id}`, { headers: authHeaders });
  expect(get.status()).toBe(404);
});

test("another user cannot see the demo user's expense", async ({ request }) => {
  const { expenses } = await (await request.get(`${API_URL}/api/expenses`, { headers: authHeaders })).json();

  const register = await request.post(`${API_URL}/api/auth/register`, {
    data: { name: 'Other User', email: uniqueEmail('other'), password: 'Secret123' },
  });
  const { token } = await register.json();

  const res = await request.get(`${API_URL}/api/expenses/${expenses[0].id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.status()).toBe(404);
});

test('filters by category and lists categories', async ({ request }) => {
  const filtered = await request.get(`${API_URL}/api/expenses?categoryId=${SEEDED.billsCategoryId}`, { headers: authHeaders });
  expect((await filtered.json()).count).toBe(SEEDED.billsCount);

  const categories = await request.get(`${API_URL}/api/categories`, { headers: authHeaders });
  expect(await categories.json()).toHaveLength(8);
});

test('a budget below spending marks the summary as exceeded', async ({ request }) => {
  const put = await request.put(`${API_URL}/api/budget`, { headers: authHeaders, data: { monthlyBudget: 100 } });
  expect(put.status()).toBe(200);

  const res = await request.get(`${API_URL}/api/summary`, { headers: authHeaders });
  const summary = await res.json();
  expect(summary.budgetExceeded).toBe(true);
  expect(summary.total).toBe(120.5);
});
