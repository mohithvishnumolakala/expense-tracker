exports.up = (knex) =>
  knex.schema.createTable('categories', (t) => {
    t.increments('id').primary();
    t.string('name', 30).notNullable().unique();
    t.string('color', 7).notNullable(); // hex, e.g. #f97316
  });

exports.down = (knex) => knex.schema.dropTable('categories');
