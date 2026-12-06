const { isValidAmount } = require('../utils/money');
const { isValidDate } = require('../utils/dates');

const DATE_MESSAGE = 'Date must be a valid date in YYYY-MM-DD format';
const MAX_AMOUNT = 1000000;

// Used for both POST and PUT (full replacement).
function validateExpense(body = {}) {
  const errors = [];
  const { amount, categoryId, date } = body;

  if (typeof amount === 'number' && Number.isFinite(amount) && amount > MAX_AMOUNT) {
    errors.push({ field: 'amount', message: `Amount must not exceed ${MAX_AMOUNT}` });
  } else if (!isValidAmount(amount, MAX_AMOUNT)) {
    errors.push({
      field: 'amount',
      message: 'Amount must be a positive number with at most 2 decimal places',
    });
  }

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    errors.push({ field: 'categoryId', message: 'Category is required' });
  }

  if (!isValidDate(date)) {
    errors.push({ field: 'date', message: DATE_MESSAGE });
  }

  let note = '';
  if (body.note !== undefined && body.note !== null) {
    if (typeof body.note === 'string' && body.note.trim().length <= 200) {
      note = body.note.trim();
    } else {
      errors.push({ field: 'note', message: 'Note must be at most 200 characters' });
    }
  }

  return { errors, data: { amount, categoryId, date, note } };
}

// Validates the ?from=&to=&categoryId= query string of GET /api/expenses.
function validateExpenseQuery(query = {}) {
  const errors = [];
  const { from, to, categoryId } = query;

  if (from !== undefined && !isValidDate(from)) {
    errors.push({ field: 'from', message: DATE_MESSAGE });
  }
  if (to !== undefined && !isValidDate(to)) {
    errors.push({ field: 'to', message: DATE_MESSAGE });
  }
  if (from !== undefined && to !== undefined && isValidDate(from) && isValidDate(to) && from > to) {
    errors.push({ field: 'to', message: 'From date must be on or before To date' });
  }
  if (categoryId !== undefined && !/^[1-9]\d*$/.test(categoryId)) {
    errors.push({ field: 'categoryId', message: 'Category must be a positive integer' });
  }

  return {
    errors,
    data: { from, to, categoryId: categoryId === undefined ? undefined : Number(categoryId) },
  };
}

module.exports = { validateExpense, validateExpenseQuery };
