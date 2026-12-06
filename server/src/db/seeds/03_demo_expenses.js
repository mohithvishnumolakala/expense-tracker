const { dateInMonth } = require('../../utils/dates');
const { toCents } = require('../../utils/money');

// [monthsAgo, day, category, amount, note]
const demoExpenses = [
  [0, 1, 'Food', 45.5, 'Groceries'],
  [0, 1, 'Transport', 25.0, 'Metro card'],
  [0, 1, 'Entertainment', 50.0, 'Movie night'],
  [1, 3, 'Food', 60.0, 'Groceries'],
  [1, 12, 'Bills', 80.0, 'Electricity bill'],
  [1, 20, 'Shopping', 35.99, 'T-shirt'],
  [2, 3, 'Food', 52.25, 'Groceries'],
  [2, 12, 'Bills', 80.0, 'Electricity bill'],
  [2, 20, 'Health', 40.0, 'Pharmacy'],
  [3, 3, 'Food', 48.0, 'Groceries'],
  [3, 12, 'Transport', 30.0, 'Taxi'],
  [3, 20, 'Shopping', 120.0, 'New shoes'],
  [4, 3, 'Food', 55.75, 'Groceries'],
  [4, 12, 'Bills', 80.0, 'Electricity bill'],
  [5, 3, 'Food', 47.3, 'Groceries'],
  [5, 12, 'Entertainment', 25.0, 'Concert ticket'],
  [5, 20, 'Other', 15.0, 'Gift wrap'],
];

exports.seed = async (knex) => {
  const user = await knex('users').where({ email: 'demo@example.com' }).first();

  // Build a { name: id } lookup, e.g. { Food: 1, Transport: 2, ... }
  const categories = await knex('categories').select('id', 'name');
  const categoryIds = {};
  categories.forEach((c) => {
    categoryIds[c.name] = c.id;
  });

  const rows = demoExpenses.map(([monthsAgo, day, category, amount, note]) => ({
    user_id: user.id,
    category_id: categoryIds[category],
    amount_cents: toCents(amount),
    date: dateInMonth(monthsAgo, day),
    note,
  }));

  await knex('expenses').insert(rows);
};
