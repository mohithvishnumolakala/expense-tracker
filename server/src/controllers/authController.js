const bcrypt = require('bcryptjs');
const db = require('../db/knex');
const HttpError = require('../utils/HttpError');
const { signToken } = require('../utils/token');
const { validateRegister, validateLogin } = require('../validators/authValidators');
const { validateCurrency } = require('../validators/currencyValidators');

// Never expose password_hash.
const toPublicUser = (user) => ({ id: user.id, name: user.name, email: user.email, currency: user.currency });

async function register(req, res) {
  const { errors, data } = validateRegister(req.body);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  const existing = await db('users').where({ email: data.email }).first();
  if (existing) throw new HttpError(409, 'Email is already registered');

  const passwordHash = await bcrypt.hash(data.password, 10);
  const [{ id }] = await db('users')
    .insert({ name: data.name, email: data.email, password_hash: passwordHash })
    .returning('id');

  const user = await db('users').where({ id }).first();
  res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
}

async function login(req, res) {
  const { errors, data } = validateLogin(req.body);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  const user = await db('users').where({ email: data.email }).first();
  // Same message for unknown email and wrong password, so attackers cannot probe for emails.
  const passwordMatches = user && (await bcrypt.compare(data.password, user.password_hash));
  if (!passwordMatches) throw new HttpError(401, 'Invalid email or password');

  res.json({ token: signToken(user), user: toPublicUser(user) });
}

async function me(req, res) {
  const user = await db('users').where({ id: req.userId }).first();
  if (!user) throw new HttpError(401, 'Invalid or expired token');

  res.json({ user: toPublicUser(user) });
}

async function updateCurrency(req, res) {
  const { errors, data } = validateCurrency(req.body);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);

  await db('users').where({ id: req.userId }).update({ currency: data.currency, updated_at: db.fn.now() });
  const user = await db('users').where({ id: req.userId }).first();
  res.json({ user: toPublicUser(user) });
}

module.exports = { register, login, me, updateCurrency };
