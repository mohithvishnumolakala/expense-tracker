import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency } from '../utils/format.js';

// Returns a formatter bound to the logged-in user's currency preference.
export function useCurrency() {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';
  return { currency, formatCurrency: (amount) => formatCurrency(amount, currency) };
}
