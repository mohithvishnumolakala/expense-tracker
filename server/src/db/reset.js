const db = require('./knex');

// Drops every table, recreates them and re-seeds. Dropping tables also resets
// auto-increment counters, so ids are the same after every reset (demo user = 1).
async function resetDatabase() {
  await db.migrate.rollback(undefined, true);
  await db.migrate.latest();
  await db.seed.run();
}

module.exports = { resetDatabase };
