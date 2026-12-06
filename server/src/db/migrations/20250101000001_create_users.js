exports.up = (knex) =>
  knex.schema.createTable('users', (t) => {
    t.increments('id').primary();
    t.string('name', 50).notNullable();
    t.string('email', 254).notNullable().unique();
    t.string('password_hash', 100).notNullable();
    t.integer('monthly_budget_cents').nullable();
    t.timestamps(true, true); // created_at, updated_at default now
  });

exports.down = (knex) => knex.schema.dropTable('users');
