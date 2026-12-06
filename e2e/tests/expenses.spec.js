const { test, expect } = require('../fixtures/test');
const { resetDatabase } = require('../utils/api');
const { today } = require('../utils/dates');

test.beforeEach(async ({ expensesPage }) => {
  await resetDatabase();
  await expensesPage.goto();
});

test('lists the seeded expenses', async ({ expensesPage }) => {
  await expect(expensesPage.count).toHaveText('17 expenses');
});

test('adds an expense', async ({ expensesPage }) => {
  const note = `E2E lunch ${Date.now()}`;
  await expensesPage.addExpense({ amount: '12.34', category: 'Food', date: today(), note });

  const row = expensesPage.rowByNote(note);
  await expect(row).toBeVisible();
  await expect(row.getByTestId('expense-row-amount')).toHaveText('$12.34');
  await expect(expensesPage.count).toHaveText('18 expenses');
});

test('edits an expense', async ({ expensesPage }) => {
  await expensesPage.editExpense('Movie night', { amount: '55.00' });
  await expect(expensesPage.rowByNote('Movie night').getByTestId('expense-row-amount')).toHaveText('$55.00');
});

test('deletes an expense', async ({ expensesPage }) => {
  await expensesPage.deleteExpense('Concert ticket');
  await expect(expensesPage.rowByNote('Concert ticket')).toHaveCount(0);
  await expect(expensesPage.count).toHaveText('16 expenses');
});

test('shows validation errors for an empty form', async ({ expensesPage }) => {
  await expensesPage.addButton.click();
  await expensesPage.amount.fill('');
  await expensesPage.saveButton.click();

  await expect(expensesPage.fieldError('amount')).toBeVisible();
  await expect(expensesPage.fieldError('categoryId')).toBeVisible();
  await expect(expensesPage.form).toBeVisible();
});

test('cancel closes the form', async ({ expensesPage }) => {
  await expensesPage.addButton.click();
  await expect(expensesPage.form).toBeVisible();
  await expensesPage.cancelButton.click();
  await expect(expensesPage.form).toBeHidden();
});
