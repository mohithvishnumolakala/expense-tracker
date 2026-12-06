const { app, db, request, resetDatabase, loginAsDemo } = require('./helpers');

let token;

beforeEach(async () => {
  await resetDatabase();
  token = await loginAsDemo();
});
afterAll(() => db.destroy());

const putBudget = (value) =>
  request(app).put('/api/budget').set('Authorization', `Bearer ${token}`).send({ monthlyBudget: value });

describe('GET /api/budget', () => {
  it('returns the demo budget of 1000', async () => {
    const res = await request(app).get('/api/budget').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ monthlyBudget: 1000 });
  });
});

describe('PUT /api/budget', () => {
  it('sets a new budget', async () => {
    const res = await putBudget(250.5);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ monthlyBudget: 250.5 });
  });

  it('removes the budget with null', async () => {
    const res = await putBudget(null);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ monthlyBudget: null });
  });

  it('rejects a negative number', async () => {
    const res = await putBudget(-5);
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('monthlyBudget');
  });

  it('rejects a string', async () => {
    const res = await putBudget('abc');
    expect(res.status).toBe(400);
  });
});
