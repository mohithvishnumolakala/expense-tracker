const { app, db, request, resetDatabase, loginAsDemo } = require('./helpers');
const { currentMonth, previousMonths } = require('../src/utils/dates');

let token;

beforeEach(async () => {
  await resetDatabase();
  token = await loginAsDemo();
});
afterAll(() => db.destroy());

const getSummary = (query = '') =>
  request(app).get(`/api/summary${query}`).set('Authorization', `Bearer ${token}`);

describe('GET /api/summary', () => {
  it('returns the current month total and budget numbers', async () => {
    const res = await getSummary();
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      month: currentMonth(),
      total: 120.5,
      budget: 1000,
      remaining: 879.5,
      budgetExceeded: false,
    });
  });

  it('orders categories by amount, biggest first', async () => {
    const res = await getSummary();
    expect(res.body.byCategory.map((c) => c.name)).toEqual(['Entertainment', 'Food', 'Transport']);
    expect(res.body.byCategory[0].total).toBe(50);
  });

  it('returns 6 months ending with the current month', async () => {
    const res = await getSummary();
    expect(res.body.monthly).toHaveLength(6);
    expect(res.body.monthly.map((m) => m.month)).toEqual(previousMonths(currentMonth(), 6));
    expect(res.body.monthly[5]).toEqual({ month: currentMonth(), total: 120.5 });
  });

  it('flags the budget as exceeded when spending is higher', async () => {
    await request(app)
      .put('/api/budget')
      .set('Authorization', `Bearer ${token}`)
      .send({ monthlyBudget: 100 });
    const res = await getSummary();
    expect(res.body.budgetExceeded).toBe(true);
    expect(res.body.remaining).toBe(-20.5);
  });

  it('returns the previous month total', async () => {
    const [previous] = previousMonths(currentMonth(), 2);
    const res = await getSummary(`?month=${previous}`);
    expect(res.body.total).toBe(175.99);
  });

  it('rejects an invalid month with 400', async () => {
    const res = await getSummary('?month=2026-13');
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('month');
  });

  it('returns zeros for a new user', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane Tester', email: 'jane@example.com', password: 'Secret123' });
    const res = await request(app)
      .get('/api/summary')
      .set('Authorization', `Bearer ${reg.body.token}`);
    expect(res.body.total).toBe(0);
    expect(res.body.budget).toBeNull();
    expect(res.body.remaining).toBeNull();
    expect(res.body.byCategory).toEqual([]);
  });
});
