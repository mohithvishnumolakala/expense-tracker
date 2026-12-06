const { test, expect } = require('../fixtures/test');
const { resetDatabase } = require('../utils/api');
const { SEEDED } = require('../utils/testData');
const { today } = require('../utils/dates');

test.beforeEach(async () => {
  await resetDatabase();
});

test('seeded state is under budget', async ({ dashboardPage }) => {
  await dashboardPage.goto();
  await expect(dashboardPage.total).toHaveText(SEEDED.currentMonthTotal);
  await expect(dashboardPage.budget).toHaveText(SEEDED.budget);
  await expect(dashboardPage.budgetWarning).toBeHidden();
});

test('a budget below spending shows the warning', async ({ settingsPage, dashboardPage }) => {
  await settingsPage.goto();
  await settingsPage.setBudget(100);
  await expect(settingsPage.success).toHaveText('Budget saved');
  await expect(settingsPage.current).toHaveText('Current budget: $100.00');

  await dashboardPage.goto();
  await expect(dashboardPage.budgetWarning).toBeVisible();
  await expect(dashboardPage.budgetWarning).toContainText('$120.50');
  await expect(dashboardPage.budgetWarning).toContainText('$100.00');
  await expect(dashboardPage.remaining).toHaveText('-$20.50');
});

test('adding an expense can push the total over the budget', async ({ settingsPage, expensesPage, dashboardPage }) => {
  await settingsPage.goto();
  await settingsPage.setBudget(150);
  await dashboardPage.goto();
  await expect(dashboardPage.budgetWarning).toBeHidden();

  await expensesPage.goto();
  await expensesPage.addExpense({ amount: '50.00', category: 'Food', date: today(), note: 'Over budget dinner' });

  await dashboardPage.goto();
  await expect(dashboardPage.total).toHaveText('$170.50');
  await expect(dashboardPage.budgetWarning).toBeVisible();
});

test('removing the budget clears the warning', async ({ settingsPage, dashboardPage }) => {
  await settingsPage.goto();
  await settingsPage.removeBudget();
  await expect(settingsPage.current).toHaveText('No budget set');

  await dashboardPage.goto();
  await expect(dashboardPage.budget).toHaveText('Not set');
  await expect(dashboardPage.budgetWarning).toBeHidden();
});
