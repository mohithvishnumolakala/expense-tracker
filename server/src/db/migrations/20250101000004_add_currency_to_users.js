// Each user picks the currency the app displays amounts in (no conversion; amounts are entered in that currency).
exports.up = (knex) =>
  knex.schema.alterTable('users', (t) => {
    t.string('currency', 3).notNullable().defaultTo('USD');
  });

exports.down = (knex) =>
  knex.schema.alterTable('users', (t) => {
    t.dropColumn('currency');
  });
