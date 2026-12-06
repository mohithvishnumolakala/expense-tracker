const { request } = require('@playwright/test');
const { API_URL, DEMO_USER } = require('./testData');

async function resetDatabase() {
  const context = await request.newContext({ baseURL: API_URL });
  const res = await context.post('/api/test/reset');
  if (!res.ok()) throw new Error(`Reset failed with status ${res.status()}`);
  await context.dispose();
}

async function loginViaApi(apiContext, user = DEMO_USER) {
  const res = await apiContext.post(`${API_URL}/api/auth/login`, {
    data: { email: user.email, password: user.password },
  });
  return (await res.json()).token;
}

module.exports = { resetDatabase, loginViaApi };
