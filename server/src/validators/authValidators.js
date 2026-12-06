const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validateRegister(body = {}) {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = cleanEmail(body.email);
  const password = body.password;

  if (name.length === 0) {
    errors.push({ field: 'name', message: 'Name is required' });
  } else if (name.length > 50) {
    errors.push({ field: 'name', message: 'Name must be at most 50 characters' });
  }

  if (email.length === 0) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.push({ field: 'email', message: 'Email must be a valid email address' });
  }

  const passwordOk =
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 72 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password);
  if (!passwordOk) {
    errors.push({
      field: 'password',
      message: 'Password must be 8-72 characters and include a letter and a number',
    });
  }

  return { errors, data: { name, email, password } };
}

function validateLogin(body = {}) {
  const errors = [];
  const email = cleanEmail(body.email);
  const password = body.password;

  if (email.length === 0) {
    errors.push({ field: 'email', message: 'Email is required' });
  }
  if (typeof password !== 'string' || password.length === 0) {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  return { errors, data: { email, password } };
}

module.exports = { validateRegister, validateLogin };
