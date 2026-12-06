exports.up = (knex) =>
  knex.schema.createTable('expenses', (t) => {
    t.increments('id').primary();
    t.integer('user_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.integer('category_id').unsigned().notNullable()
      .references('id').inTable('categories').onDelete('RESTRICT');
    t.integer('amount_cents').notNullable();
    t.string('date', 10).notNullable(); // 'YYYY-MM-DD'
    t.string('note', 200).notNullable().defaultTo('');
    t.timestamps(true, true);
    t.index(['user_id', 'date']);
  });

exports.down = (knex) => knex.schema.dropTable('expenses');
