const db = require('../db/knex');

async function listCategories(req, res) {
  const categories = await db('categories').select('id', 'name', 'color').orderBy('id');
  res.json(categories);
}

module.exports = { listCategories };
