const { isValidMonth, currentMonth } = require('../utils/dates');

function validateSummaryQuery(query = {}) {
  const errors = [];
  let month = currentMonth();

  if (query.month !== undefined) {
    if (isValidMonth(query.month)) {
      month = query.month;
    } else {
      errors.push({ field: 'month', message: 'Month must be in YYYY-MM format' });
    }
  }

  return { errors, data: { month } };
}

module.exports = { validateSummaryQuery };
