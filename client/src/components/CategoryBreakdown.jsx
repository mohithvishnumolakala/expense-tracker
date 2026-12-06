import { useCurrency } from '../hooks/useCurrency.js';

export default function CategoryBreakdown({ data }) {
  const { formatCurrency } = useCurrency();
  return (
    <ul className="breakdown" data-testid="category-breakdown">
      {data.map((item) => (
        <li key={item.categoryId} data-testid="category-breakdown-item">
          <span className="dot" style={{ backgroundColor: item.color }} />
          <span data-testid="category-breakdown-name">{item.name}</span>
          <span className="breakdown-amount" data-testid="category-breakdown-amount">
            {formatCurrency(item.total)}
          </span>
        </li>
      ))}
    </ul>
  );
}
