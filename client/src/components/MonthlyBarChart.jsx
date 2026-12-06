import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar } from 'recharts';
import { formatShortMonth } from '../utils/format.js';
import { useCurrency } from '../hooks/useCurrency.js';

export default function MonthlyBarChart({ data }) {
  const { formatCurrency } = useCurrency();
  const chartData = data.map((m) => ({ label: formatShortMonth(m.month), total: m.total }));
  return (
    <div data-testid="monthly-chart">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Bar dataKey="total" fill="#4f46e5" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
