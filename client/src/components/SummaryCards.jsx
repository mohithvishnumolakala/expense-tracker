import { useCurrency } from '../hooks/useCurrency.js';

export default function SummaryCards({ summary }) {
  const { formatCurrency } = useCurrency();
  const { total, budget, remaining } = summary;
  return (
    <div className="cards">
      <div className="card">
        <h3>Spent this month</h3>
        <p className="card-value" data-testid="summary-total">{formatCurrency(total)}</p>
      </div>
      <div className="card">
        <h3>Monthly budget</h3>
        <p className="card-value" data-testid="summary-budget">
          {budget === null ? 'Not set' : formatCurrency(budget)}
        </p>
      </div>
      <div className="card">
        <h3>Remaining</h3>
        <p className="card-value" data-testid="summary-remaining">
          {remaining === null ? '-' : formatCurrency(remaining)}
        </p>
      </div>
    </div>
  );
}
