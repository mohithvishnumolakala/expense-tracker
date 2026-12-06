const db = require('../db/knex');
const HttpError = require('../utils/HttpError');
const { fromCents } = require('../utils/money');
const { monthRange, previousMonths } = require('../utils/dates');
const { validateSummaryQuery } = require('../validators/summaryValidators');

const round2 = (x) => Math.round(x * 100) / 100;

async function getSummary(req, res) {
  const { errors, data } = validateSummaryQuery(req.query);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  const { month } = data;
  const { start, end } = monthRange(month);

  // Spending per category for the chosen month, biggest first.
  const categoryRows = await db('expenses as e')
    .join('categories as c', 'c.id', 'e.category_id')
    .where('e.user_id', req.userId)
    .whereBetween('e.date', [start, end])
    .groupBy('c.id', 'c.name', 'c.color')
    .select('c.id as categoryId', 'c.name', 'c.color')
    .sum({ totalCents: 'e.amount_cents' })
    .orderBy('totalCents', 'desc');

  const byCategory = categoryRows.map((row) => ({
    categoryId: row.categoryId,
    name: row.name,
    color: row.color,
    total: fromCents(row.totalCents),
  }));
  const totalCents = categoryRows.reduce((sum, row) => sum + Number(row.totalCents), 0);

  // Totals for the 6 months ending at `month`.
  const months = previousMonths(month, 6);
  const monthRows = await db('expenses')
    .where('user_id', req.userId)
    .whereBetween('date', [monthRange(months[0]).start, end])
    .select(db.raw('substr(date, 1, 7) as month'))
    .sum({ totalCents: 'amount_cents' })
    .groupByRaw('substr(date, 1, 7)');

  // Months without expenses are missing from the query result, so fill them with 0.
  const centsByMonth = {};
  monthRows.forEach((row) => {
    centsByMonth[row.month] = row.totalCents;
  });
  const monthly = months.map((m) => ({ month: m, total: fromCents(centsByMonth[m] || 0) }));

  const user = await db('users').where({ id: req.userId }).first();
  const total = fromCents(totalCents);
  const budget = user.monthly_budget_cents === null ? null : fromCents(user.monthly_budget_cents);

  res.json({
    month,
    total,
    budget,
    remaining: budget === null ? null : round2(budget - total),
    budgetExceeded: budget !== null && total > budget,
    byCategory,
    monthly,
  });
}

module.exports = { getSummary };
