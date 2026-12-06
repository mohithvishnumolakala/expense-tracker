export const CURRENCIES = [
  { code: 'USD', label: 'US Dollar ($)', locale: 'en-US' },
  { code: 'INR', label: 'Indian Rupee (₹)', locale: 'en-IN' },
];

const formatters = {};

// formatCurrency(1500, 'INR') -> '₹1,500.00'; Indian locale groups lakhs: ₹1,50,000.00
export function formatCurrency(amount, currency = 'USD') {
  if (!formatters[currency]) {
    const { locale } = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];
    formatters[currency] = new Intl.NumberFormat(locale, { style: 'currency', currency });
  }
  return formatters[currency].format(amount);
}

// '2026-12' -> 'December 2026'
export function formatMonthLabel(month) {
  const [year, m] = month.split('-').map(Number);
  return new Date(year, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

// '2026-12' -> 'Dec'
export function formatShortMonth(month) {
  const [year, m] = month.split('-').map(Number);
  return new Date(year, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

// Dates stay as YYYY-MM-DD in the UI for predictability.
export const formatDate = (date) => date;
