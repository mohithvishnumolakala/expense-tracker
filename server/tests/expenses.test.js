const { app, db, request, resetDatabase, loginAsDemo } = require('./helpers');
const { dateInMonth, monthRange, currentMonth, previousMonths } = require('../src/utils/dates');

let token;

beforeEach(async () => {
  await resetDatabase();
  token = await loginAsDemo();
});
afterAll(() => db.destroy());

const auth = (req) => req.set('Authorization', `Bearer ${token}`);
const validExpense = { amount: 12.34, categoryId: 1, date: dateInMonth(0, 1), note: 'Lunch' };

describe('GET /api/expenses', () => {
  it('returns all 17 seeded expenses with count and total', async () => {
    const res = await auth(request(app).get('/api/expenses'));
    expect(res.status).toBe(200);
    expect(res.body.expenses).toHaveLength(17);
    expect(res.body.count).toBe(17);
    expect(res.body.total).toBe(889.79);
  });

  it('filters by categoryId', async () => {
    const res = await auth(request(app).get('/api/expenses?categoryId=4'));
    expect(res.body.count).toBe(3);
    expect(res.body.expenses.every((e) => e.categoryName === 'Bills')).toBe(true);
  });

  it('filters by a date range (previous month)', async () => {
    const { start, end } = monthRange(previousMonths(currentMonth(), 2)[0]);
    const res = await auth(request(app).get(`/api/expenses?from=${start}&to=${end}`));
    expect(res.body.count).toBe(3);
    expect(res.body.total).toBe(175.99);
  });

  it('rejects from after to with 400', async () => {
    const res = await auth(request(app).get('/api/expenses?from=2026-12-10&to=2026-12-01'));
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('to');
  });

  it('does not show the demo expenses to another user', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane Tester', email: 'jane@example.com', password: 'Secret123' });
    const res = await request(app)
      .get('/api/expenses')
      .set('Authorization', `Bearer ${reg.body.token}`);
    expect(res.body.count).toBe(0);
    expect(res.body.total).toBe(0);
  });
});

describe('POST /api/expenses', () => {
  it('creates an expense and stores the amount in cents', async () => {
    const res = await auth(request(app).post('/api/expenses')).send(validExpense);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(Number),
      amount: 12.34,
      categoryId: 1,
      categoryName: 'Food',
      categoryColor: '#f97316',
      date: validExpense.date,
      note: 'Lunch',
    });
    const row = await db('expenses').where({ id: res.body.id }).first();
    expect(row.amount_cents).toBe(1234);
  });

  it('rejects an invalid body with details', async () => {
    const res = await auth(request(app).post('/api/expenses')).send({ amount: -1, date: '2026-02-31' });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toEqual(['amount', 'categoryId', 'date']);
  });

  it('rejects a numeric string amount', async () => {
    const res = await auth(request(app).post('/api/expenses')).send({ ...validExpense, amount: '12.50' });
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('amount');
  });

  it('rejects a category that does not exist', async () => {
    const res = await auth(request(app).post('/api/expenses')).send({ ...validExpense, categoryId: 999 });
    expect(res.status).toBe(400);
    expect(res.body.details[0].message).toBe('Category does not exist');
  });
});

describe('GET /api/expenses/:id', () => {
  it('returns one expense', async () => {
    const res = await auth(request(app).get('/api/expenses/1'));
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await auth(request(app).get('/api/expenses/9999'));
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Expense not found');
  });

  it('returns 404 when the expense belongs to another user', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane Tester', email: 'jane@example.com', password: 'Secret123' });
    const res = await request(app)
      .get('/api/expenses/1')
      .set('Authorization', `Bearer ${reg.body.token}`);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/expenses/:id', () => {
  it('updates an expense', async () => {
    const res = await auth(request(app).put('/api/expenses/1')).send({
      ...validExpense,
      amount: 99.99,
      categoryId: 2,
      note: 'Changed',
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 1, amount: 99.99, categoryName: 'Transport', note: 'Changed' });
  });

  it('returns 404 for an unknown id', async () => {
    const res = await auth(request(app).put('/api/expenses/9999')).send(validExpense);
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/expenses/:id', () => {
  it('deletes an expense, then it cannot be found', async () => {
    const del = await auth(request(app).delete('/api/expenses/1'));
    expect(del.status).toBe(204);
    const get = await auth(request(app).get('/api/expenses/1'));
    expect(get.status).toBe(404);
  });
});
