const bcrypt = require('bcryptjs');

exports.seed = async (knex) => {
  const passwordHash = await bcrypt.hash('Demo@123', 10);
  await knex('users').insert({
    name: 'Demo User',
    email: 'demo@example.com',
    password_hash: passwordHash,
    monthly_budget_cents: 100000, // $1,000.00
  });
};
