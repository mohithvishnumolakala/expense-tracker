const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const shared = {
  migrations: { directory: path.join(__dirname, 'src/db/migrations') },
  seeds: { directory: path.join(__dirname, 'src/db/seeds') },
};

// SQLite does not enforce foreign keys unless this pragma is enabled per connection.
const enableForeignKeys = (conn, done) => {
  conn.pragma('foreign_keys = ON');
  done();
};

module.exports = {
  development: {
    client: 'better-sqlite3',
    connection: { filename: path.resolve(__dirname, process.env.DB_FILE || 'data/dev.sqlite3') },
    useNullAsDefault: true,
    pool: { afterCreate: enableForeignKeys },
    ...shared,
  },
  test: {
    client: 'better-sqlite3',
    connection: { filename: ':memory:' },
    useNullAsDefault: true,
    // One connection only: every new in-memory connection would be a new, empty database.
    pool: { min: 1, max: 1, afterCreate: enableForeignKeys },
    ...shared,
  },
  production: {
    client: 'pg',
    connection: {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
    },
    pool: { min: 2, max: 10 },
    ...shared,
  },
};
