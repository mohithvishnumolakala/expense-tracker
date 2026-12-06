const { test, expect } = require('../fixtures/test');
const { resetDatabase } = require('../utils/api');
const { DEMO_USER, uniqueEmail } = require('../utils/testData');

// These tests start logged out
test.use({ storageState: { cookies: [], origins: [] } });

test.beforeEach(async () => {
  await resetDatabase();
});

test('redirects an unauthenticated visitor to the login page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
});

test('demo user can log in', async ({ loginPage, dashboardPage, navBar }) => {
  await loginPage.goto();
  await loginPage.login(DEMO_USER.email, DEMO_USER.password);
  await expect(dashboardPage.heading).toBeVisible();
  await expect(navBar.userName).toHaveText('Demo User');
});

test('shows an error for a wrong password', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.login(DEMO_USER.email, 'WrongPassword1');
  await expect(loginPage.error).toContainText('Invalid email or password');
  await expect(page).toHaveURL(/\/login$/);
});

test('a new user can register and sees an empty dashboard', async ({ registerPage, dashboardPage, navBar }) => {
  await registerPage.goto();
  await registerPage.register({ name: 'Jane Tester', email: uniqueEmail('jane'), password: 'Secret123' });
  await expect(dashboardPage.heading).toBeVisible();
  await expect(navBar.userName).toHaveText('Jane Tester');
  await expect(dashboardPage.total).toHaveText('$0.00');
  await expect(dashboardPage.budget).toHaveText('Not set');
  await expect(dashboardPage.categoryChartEmpty).toBeVisible();
});

test('rejects registration with an email that already exists', async ({ registerPage }) => {
  await registerPage.goto();
  await registerPage.register({ name: 'Copy Cat', email: DEMO_USER.email, password: 'Secret123' });
  await expect(registerPage.error).toContainText('Email is already registered');
});

test('shows a field error for a short password', async ({ registerPage }) => {
  await registerPage.goto();
  await registerPage.register({ name: 'Jane Tester', email: uniqueEmail('short'), password: 'short' });
  await expect(registerPage.fieldError('password')).toBeVisible();
});

test('logout returns to login and clears the token', async ({ page, loginPage, dashboardPage, navBar }) => {
  await loginPage.goto();
  await loginPage.login(DEMO_USER.email, DEMO_USER.password);
  await expect(dashboardPage.heading).toBeVisible();

  await navBar.logout();
  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);

  const token = await page.evaluate(() => localStorage.getItem('expense_tracker_token'));
  expect(token).toBeNull();
});
