const SUPPORTED_CURRENCIES = ['USD', 'INR'];

function validateCurrency(body = {}) {
  const errors = [];
  const { currency } = body;

  if (!SUPPORTED_CURRENCIES.includes(currency)) {
    errors.push({ field: 'currency', message: `Currency must be one of: ${SUPPORTED_CURRENCIES.join(', ')}` });
  }

  return { errors, data: { currency } };
}

module.exports = { SUPPORTED_CURRENCIES, validateCurrency };
