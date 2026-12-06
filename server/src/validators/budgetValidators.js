const { isValidAmount } = require('../utils/money');

function validateBudget(body = {}) {
  const errors = [];
  const { monthlyBudget } = body;

  if (monthlyBudget !== null && !isValidAmount(monthlyBudget, 10000000)) {
    errors.push({
      field: 'monthlyBudget',
      message: 'Monthly budget must be a positive number with at most 2 decimal places, or null',
    });
  }

  return { errors, data: { monthlyBudget } };
}

module.exports = { validateBudget };
