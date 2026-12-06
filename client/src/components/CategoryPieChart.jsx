import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { useCurrency } from '../hooks/useCurrency.js';

export default function CategoryPieChart({ data }) {
  const { formatCurrency } = useCurrency();
  if (data.length === 0) {
    return <p data-testid="category-chart-empty">No expenses for this month</p>;
  }
  return (
    <div data-testid="category-chart">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={data} dataKey="total" nameKey="name" outerRadius={100} label>
            {data.map((entry) => (
              <Cell key={entry.categoryId} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
