import { useCurrency } from '../hooks/useCurrency.js';

export default function BudgetBanner({ summary }) {
  const { formatCurrency } = useCurrency();
  if (!summary.budgetExceeded) return null;
  return (
    <div role="alert" className="warning" data-testid="budget-warning">
      Budget exceeded: you have spent {formatCurrency(summary.total)} of your{' '}
      {formatCurrency(summary.budget)} monthly budget.
    </div>
  );
}
