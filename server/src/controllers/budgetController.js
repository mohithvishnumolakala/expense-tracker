const db = require('../db/knex');
const HttpError = require('../utils/HttpError');
const { toCents, fromCents } = require('../utils/money');
const { validateBudget } = require('../validators/budgetValidators');

// monthly_budget_cents is null when no budget is set.
const toBudgetResponse = (cents) => ({
  monthlyBudget: cents === null ? null : fromCents(cents),
});

async function getBudget(req, res) {
  const user = await db('users').where({ id: req.userId }).first();
  res.json(toBudgetResponse(user.monthly_budget_cents));
}

async function updateBudget(req, res) {
  const { errors, data } = validateBudget(req.body);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  const cents = data.monthlyBudget === null ? null : toCents(data.monthlyBudget);
  await db('users')
    .where({ id: req.userId })
    .update({ monthly_budget_cents: cents, updated_at: db.fn.now() });

  res.json(toBudgetResponse(cents));
}

module.exports = { getBudget, updateBudget };
