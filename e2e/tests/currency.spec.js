const { test, expect } = require('../fixtures/test');
const { resetDatabase } = require('../utils/api');
const { SEEDED } = require('../utils/testData');

test.beforeEach(async () => {
  await resetDatabase();
});

test('defaults to US dollars', async ({ settingsPage, dashboardPage }) => {
  await settingsPage.goto();
  await expect(settingsPage.currencyCurrent).toHaveText('Amounts are shown in USD');
  await dashboardPage.goto();
  await expect(dashboardPage.total).toHaveText(SEEDED.currentMonthTotal);
});

test('switching to Indian rupees updates amounts across the app', async ({ settingsPage, dashboardPage, expensesPage, page }) => {
  await settingsPage.goto();
  await settingsPage.setCurrency('INR');
  await expect(settingsPage.currencySuccess).toHaveText('Currency saved');
  await expect(settingsPage.currencyCurrent).toHaveText('Amounts are shown in INR');
  await expect(settingsPage.current).toHaveText('Current budget: ₹1,000.00');

  await dashboardPage.goto();
  await expect(dashboardPage.total).toHaveText('₹120.50');
  await expect(dashboardPage.budget).toHaveText('₹1,000.00');

  // The preference is stored on the server, so it survives a reload.
  await expensesPage.goto();
  await page.reload();
  await expect(page.getByTestId('expense-row-amount').first()).toContainText('₹');
});
