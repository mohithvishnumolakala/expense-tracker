const DEMO_USER = { name: 'Demo User', email: 'demo@example.com', password: 'Demo@123' };
const API_URL = 'http://localhost:5000';

// Values produced by server/src/db/seeds
const SEEDED = {
  expenseCount: 17,
  currentMonthTotal: '$120.50',
  previousMonthTotal: '$175.99',
  previousMonthCount: 3,
  billsCount: 3,
  budget: '$1,000.00',
  billsCategoryId: 4,
};

function uniqueEmail(prefix = 'user') {
  return `${prefix}.${Date.now()}@example.com`;
}

module.exports = { DEMO_USER, API_URL, SEEDED, uniqueEmail };
