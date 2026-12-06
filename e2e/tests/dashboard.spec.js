const { test, expect } = require('../fixtures/test');
const { resetDatabase } = require('../utils/api');
const { SEEDED } = require('../utils/testData');
const { monthLabel } = require('../utils/dates');

test.beforeEach(async ({ dashboardPage }) => {
  await resetDatabase();
  await dashboardPage.goto();
});

test('shows the current month and both charts', async ({ dashboardPage }) => {
  await expect(dashboardPage.month).toHaveText(monthLabel(0));
  await expect(dashboardPage.categoryChart).toBeVisible();
  await expect(dashboardPage.monthlyChart).toBeVisible();
});

test('lists the category breakdown in order of spending', async ({ page, dashboardPage }) => {
  await expect(dashboardPage.breakdownItems).toHaveCount(3);
  await expect(page.getByTestId('category-breakdown-name')).toHaveText(['Entertainment', 'Food', 'Transport']);
  await expect(page.getByTestId('category-breakdown-amount')).toHaveText(['$50.00', '$45.50', '$25.00']);
});

test('previous month shows last month totals', async ({ dashboardPage }) => {
  await dashboardPage.prevMonth.click();
  await expect(dashboardPage.month).toHaveText(monthLabel(-1));
  await expect(dashboardPage.total).toHaveText(SEEDED.previousMonthTotal);
});
