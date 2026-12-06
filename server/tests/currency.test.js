const { app, db, request, resetDatabase, loginAsDemo } = require('./helpers');

let token;

beforeEach(async () => {
  await resetDatabase();
  token = await loginAsDemo();
});
afterAll(() => db.destroy());

const putCurrency = (body, authToken = token) =>
  request(app).put('/api/auth/me/currency').set('Authorization', `Bearer ${authToken}`).send(body);

describe('PUT /api/auth/me/currency', () => {
  it('defaults new and seeded users to USD', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.body.user.currency).toBe('USD');
  });

  it('switches the currency to INR and persists it', async () => {
    const res = await putCurrency({ currency: 'INR' });
    expect(res.status).toBe(200);
    expect(res.body.user.currency).toBe('INR');

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.body.user.currency).toBe('INR');
  });

  it('rejects an unsupported currency', async () => {
    const res = await putCurrency({ currency: 'EUR' });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toEqual(['currency']);
  });

  it('rejects a missing currency', async () => {
    const res = await putCurrency({});
    expect(res.status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await request(app).put('/api/auth/me/currency').send({ currency: 'INR' });
    expect(res.status).toBe(401);
  });
});
