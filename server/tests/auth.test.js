const { app, db, request, resetDatabase, loginAsDemo, DEMO } = require('./helpers');

beforeEach(resetDatabase);
afterAll(() => db.destroy());

const newUser = { name: 'Jane Tester', email: 'jane@example.com', password: 'Secret123' };

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token without the password hash', async () => {
    const res = await request(app).post('/api/auth/register').send(newUser);
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), name: 'Jane Tester', email: 'jane@example.com', currency: 'USD' });
    expect(res.body.user.password_hash).toBeUndefined();
  });

  it('stores the email in lowercase', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, email: '  Jane@Example.COM ' });
    expect(res.status).toBe(201);
    const row = await db('users').where({ id: res.body.user.id }).first();
    expect(row.email).toBe('jane@example.com');
  });

  it('rejects a duplicate email with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...newUser, email: DEMO.email });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Email is already registered');
  });

  it('rejects an invalid body with details for each field', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(['name', 'email', 'password']);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in the demo user', async () => {
    const res = await request(app).post('/api/auth/login').send(DEMO);
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(DEMO.email);
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ ...DEMO, password: 'Wrong@123' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  it('rejects an unknown email with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ ...DEMO, email: 'nobody@example.com' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  it('rejects missing fields with 400', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toEqual(['email', 'password']);
  });
});

describe('GET /api/auth/me', () => {
  it('returns the current user for a valid token', async () => {
    const token = await loginAsDemo();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: 1, name: 'Demo User', email: DEMO.email, currency: 'USD' });
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Authentication required');
  });

  it('returns 401 with a garbage token', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer garbage');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid or expired token');
  });
});

describe('malformed JSON', () => {
  it('returns 400 Invalid JSON body', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid JSON body');
  });
});
