const { test, expect } = require('../fixtures/test');
const { resetDatabase } = require('../utils/api');
const { SEEDED } = require('../utils/testData');
const { monthStart, monthEnd } = require('../utils/dates');

test.beforeEach(async ({ expensesPage }) => {
  await resetDatabase();
  await expensesPage.goto();
});

test('filters by category', async ({ expensesPage }) => {
  await expensesPage.applyFilters({ category: 'Bills' });
  await expect(expensesPage.rows).toHaveCount(SEEDED.billsCount);
  for (const category of await expensesPage.rows.getByTestId('expense-row-category').all()) {
    await expect(category).toHaveText('Bills');
  }
});

test('filters by the previous month', async ({ expensesPage }) => {
  await expensesPage.applyFilters({ from: monthStart(-1), to: monthEnd(-1) });
  await expect(expensesPage.rows).toHaveCount(SEEDED.previousMonthCount);
  await expect(expensesPage.total).toHaveText(`Total: ${SEEDED.previousMonthTotal}`);
});

test('combines a date range with a category', async ({ expensesPage }) => {
  await expensesPage.applyFilters({ from: monthStart(-1), to: monthEnd(-1), category: 'Food' });
  await expect(expensesPage.rows).toHaveCount(1);
  await expect(expensesPage.rows.getByTestId('expense-row-amount')).toHaveText('$60.00');
});

test('clear resets the filters', async ({ expensesPage }) => {
  await expensesPage.applyFilters({ category: 'Bills' });
  await expect(expensesPage.rows).toHaveCount(SEEDED.billsCount);

  await expensesPage.clearFilters();
  await expect(expensesPage.count).toHaveText(`${SEEDED.expenseCount} expenses`);
  await expect(expensesPage.filterFrom).toHaveValue('');
  await expect(expensesPage.filterTo).toHaveValue('');
});

test('rejects a From date after the To date', async ({ expensesPage }) => {
  await expensesPage.applyFilters({ from: '2026-12-10', to: '2026-12-01' });
  await expect(expensesPage.fieldError('to')).toHaveText('From date must be on or before To date');
});
