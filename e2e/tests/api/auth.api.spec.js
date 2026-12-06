const { test, expect } = require('@playwright/test');
const { resetDatabase, loginViaApi } = require('../../utils/api');
const { API_URL, DEMO_USER, uniqueEmail } = require('../../utils/testData');

test.beforeAll(async () => {
  await resetDatabase();
});

test('register returns a token and the user without the password hash', async ({ request }) => {
  const res = await request.post(`${API_URL}/api/auth/register`, {
    data: { name: 'Jane Tester', email: uniqueEmail('api'), password: 'Secret123' },
  });
  expect(res.status()).toBe(201);
  const body = await res.json();
  expect(body.token).toBeTruthy();
  expect(body.user).toMatchObject({ name: 'Jane Tester' });
  expect(body.user).not.toHaveProperty('password_hash');
});

test('register with an existing email returns 409', async ({ request }) => {
  const res = await request.post(`${API_URL}/api/auth/register`, {
    data: { name: 'Copy Cat', email: DEMO_USER.email, password: 'Secret123' },
  });
  expect(res.status()).toBe(409);
});

test('register with an invalid body returns 400 with field details', async ({ request }) => {
  const res = await request.post(`${API_URL}/api/auth/register`, {
    data: { name: '', email: 'not-an-email', password: 'short' },
  });
  expect(res.status()).toBe(400);
  const { details } = await res.json();
  const fields = details.map((d) => d.field);
  expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
});

test('login works for the demo user and fails for a wrong password', async ({ request }) => {
  const ok = await request.post(`${API_URL}/api/auth/login`, {
    data: { email: DEMO_USER.email, password: DEMO_USER.password },
  });
  expect(ok.status()).toBe(200);
  expect((await ok.json()).token).toBeTruthy();

  const bad = await request.post(`${API_URL}/api/auth/login`, {
    data: { email: DEMO_USER.email, password: 'WrongPassword1' },
  });
  expect(bad.status()).toBe(401);
  expect(await bad.json()).toEqual({ error: 'Invalid email or password' });
});

test('GET /api/auth/me requires a valid token', async ({ request }) => {
  const token = await loginViaApi(request);

  const withToken = await request.get(`${API_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(withToken.status()).toBe(200);
  expect((await withToken.json()).user.email).toBe(DEMO_USER.email);

  const noToken = await request.get(`${API_URL}/api/auth/me`);
  expect(noToken.status()).toBe(401);

  const badToken = await request.get(`${API_URL}/api/auth/me`, {
    headers: { Authorization: 'Bearer invalid' },
  });
  expect(badToken.status()).toBe(401);
});
