const { app, db, request, resetDatabase, loginAsDemo } = require('./helpers');
const { createApp } = require('../src/app');

beforeEach(resetDatabase);
afterAll(() => db.destroy());

describe('POST /api/test/reset', () => {
  it('restores the seed data', async () => {
    const token = await loginAsDemo();
    await request(app).delete('/api/expenses/1').set('Authorization', `Bearer ${token}`);
    expect(await db('expenses').count({ n: '*' }).first()).toEqual({ n: 16 });

    const res = await request(app).post('/api/test/reset');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Database reset' });
    expect(await db('expenses').count({ n: '*' }).first()).toEqual({ n: 17 });
  });

  it('does not exist when test routes are disabled', async () => {
    const res = await request(createApp({ enableTestRoutes: false })).post('/api/test/reset');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });
});
