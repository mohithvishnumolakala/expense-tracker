const path = require('path');
const { test: setup, expect } = require('../fixtures/test');
const { resetDatabase } = require('../utils/api');
const { DEMO_USER } = require('../utils/testData');

const AUTH_FILE = path.join(__dirname, '..', '.auth', 'user.json');

setup('authenticate as demo user', async ({ page, loginPage, dashboardPage }) => {
  await resetDatabase();
  await loginPage.goto();
  await loginPage.login(DEMO_USER.email, DEMO_USER.password);
  await expect(dashboardPage.heading).toBeVisible();
  await page.context().storageState({ path: AUTH_FILE });
});
