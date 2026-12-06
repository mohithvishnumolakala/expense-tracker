exports.seed = async (knex) => {
  // Clear tables in foreign-key-safe order (children first).
  await knex('expenses').del();
  await knex('users').del();
  await knex('categories').del();

  await knex('categories').insert([
    { name: 'Food', color: '#f97316' },
    { name: 'Transport', color: '#3b82f6' },
    { name: 'Shopping', color: '#ec4899' },
    { name: 'Bills', color: '#ef4444' },
    { name: 'Entertainment', color: '#8b5cf6' },
    { name: 'Health', color: '#10b981' },
    { name: 'Education', color: '#eab308' },
    { name: 'Other', color: '#6b7280' },
  ]);
};
