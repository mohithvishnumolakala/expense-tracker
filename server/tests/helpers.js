const request = require('supertest');
const { createApp } = require('../src/app');
const db = require('../src/db/knex');
const { resetDatabase } = require('../src/db/reset');

const app = createApp();
const DEMO = { email: 'demo@example.com', password: 'Demo@123' };

async function loginAsDemo() {
  const res = await request(app).post('/api/auth/login').send(DEMO);
  return res.body.token;
}

module.exports = { app, db, request, resetDatabase, loginAsDemo, DEMO };
