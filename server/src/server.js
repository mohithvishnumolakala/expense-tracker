const config = require('./config');
const db = require('./db/knex');
const { createApp } = require('./app');

db.migrate.latest()
  .then(() => {
    createApp().listen(config.port, () => {
      console.log(`Server listening on http://localhost:${config.port} (${config.env})`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
