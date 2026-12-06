const { app, db, request, resetDatabase, loginAsDemo } = require('./helpers');

beforeEach(resetDatabase);
afterAll(() => db.destroy());

describe('GET /api/categories', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(401);
  });

  it('returns the 8 categories in id order', async () => {
    const token = await loginAsDemo();
    const res = await request(app).get('/api/categories').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(8);
    expect(res.body[0]).toEqual({ id: 1, name: 'Food', color: '#f97316' });
    expect(res.body.map((c) => c.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
