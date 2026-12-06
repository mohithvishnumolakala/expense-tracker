const db = require('../db/knex');
const HttpError = require('../utils/HttpError');
const { toCents, fromCents } = require('../utils/money');
const { validateExpense, validateExpenseQuery } = require('../validators/expenseValidators');

// Base query: joins the category and scopes everything to the logged-in user.
function expenseQuery(userId) {
  return db('expenses as e')
    .join('categories as c', 'c.id', 'e.category_id')
    .where('e.user_id', userId)
    .select(
      'e.id',
      'e.amount_cents',
      'e.category_id',
      'c.name as category_name',
      'c.color as category_color',
      'e.date',
      'e.note'
    );
}

const toExpenseResponse = (row) => ({
  id: row.id,
  amount: fromCents(row.amount_cents),
  categoryId: row.category_id,
  categoryName: row.category_name,
  categoryColor: row.category_color,
  date: row.date,
  note: row.note,
});

// Validates the body and checks the category exists. Throws a 400 on any problem.
async function validateBody(body) {
  const { errors, data } = validateExpense(body);

  if (errors.length === 0) {
    const category = await db('categories').where({ id: data.categoryId }).first();
    if (!category) errors.push({ field: 'categoryId', message: 'Category does not exist' });
  }

  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);
  return data;
}

// Finds one expense of the current user, or throws 404 (also for other users' expenses).
async function findExpense(userId, id) {
  const row = /^\d+$/.test(id) ? await expenseQuery(userId).where('e.id', Number(id)).first() : null;
  if (!row) throw new HttpError(404, 'Expense not found');
  return row;
}

async function listExpenses(req, res) {
  const { errors, data } = validateExpenseQuery(req.query);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  const query = expenseQuery(req.userId).orderBy([
    { column: 'e.date', order: 'desc' },
    { column: 'e.id', order: 'desc' },
  ]);
  if (data.from) query.where('e.date', '>=', data.from);
  if (data.to) query.where('e.date', '<=', data.to);
  if (data.categoryId) query.where('e.category_id', data.categoryId);

  const rows = await query;
  const totalCents = rows.reduce((sum, row) => sum + row.amount_cents, 0);

  res.json({
    expenses: rows.map(toExpenseResponse),
    count: rows.length,
    total: fromCents(totalCents),
  });
}

async function getExpense(req, res) {
  const row = await findExpense(req.userId, req.params.id);
  res.json(toExpenseResponse(row));
}

async function createExpense(req, res) {
  const data = await validateBody(req.body);

  const [{ id }] = await db('expenses')
    .insert({
      user_id: req.userId,
      category_id: data.categoryId,
      amount_cents: toCents(data.amount),
      date: data.date,
      note: data.note,
    })
    .returning('id');

  const row = await findExpense(req.userId, String(id));
  res.status(201).json(toExpenseResponse(row));
}

async function updateExpense(req, res) {
  await findExpense(req.userId, req.params.id); // 404 first if it is not ours
  const data = await validateBody(req.body);

  await db('expenses')
    .where({ id: Number(req.params.id), user_id: req.userId })
    .update({
      category_id: data.categoryId,
      amount_cents: toCents(data.amount),
      date: data.date,
      note: data.note,
      updated_at: db.fn.now(),
    });

  const row = await findExpense(req.userId, req.params.id);
  res.json(toExpenseResponse(row));
}

async function deleteExpense(req, res) {
  await findExpense(req.userId, req.params.id);
  await db('expenses').where({ id: Number(req.params.id), user_id: req.userId }).del();
  res.status(204).end();
}

module.exports = { listExpenses, getExpense, createExpense, updateExpense, deleteExpense };
