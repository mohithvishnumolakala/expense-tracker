// At most 2 decimals: 12.34 * 100 is 1234 (give or take float noise), so compare with a tiny tolerance.
function isValidAmount(value, max) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= max &&
    Math.abs(value * 100 - Math.round(value * 100)) < 1e-6
  );
}

const toCents = (amount) => Math.round(amount * 100);

// Number() because PostgreSQL returns SUM() as a string.
const fromCents = (cents) => Number(cents) / 100;

module.exports = { isValidAmount, toCents, fromCents };
