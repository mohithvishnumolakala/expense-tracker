const { resetDatabase } = require('../db/reset');

async function reset(req, res) {
  await resetDatabase();
  res.json({ message: 'Database reset' });
}

module.exports = { reset };
