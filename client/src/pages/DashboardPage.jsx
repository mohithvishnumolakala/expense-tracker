import { useEffect, useState } from 'react';
import { getSummary } from '../api/summaryApi.js';
import { currentMonth, shiftMonth } from '../utils/dates.js';
import { formatMonthLabel } from '../utils/format.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loading from '../components/Loading.jsx';
import BudgetBanner from '../components/BudgetBanner.jsx';
import SummaryCards from '../components/SummaryCards.jsx';
import CategoryPieChart from '../components/CategoryPieChart.jsx';
import CategoryBreakdown from '../components/CategoryBreakdown.jsx';
import MonthlyBarChart from '../components/MonthlyBarChart.jsx';

export default function DashboardPage() {
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false; // ignore a slow response if the month changed meanwhile
    setError(null);
    getSummary(month)
      .then((data) => !cancelled && setSummary(data))
      .catch((err) => !cancelled && setError(err));
    return () => {
      cancelled = true;
    };
  }, [month]);

  return (
    <div>
      <h1 data-testid="dashboard-heading">Dashboard</h1>

      <div className="month-nav">
        <button type="button" className="btn btn-secondary" onClick={() => setMonth(shiftMonth(month, -1))} data-testid="dashboard-prev-month">
          Previous
        </button>
        <span className="month-label" data-testid="dashboard-month">{formatMonthLabel(month)}</span>
        <button type="button" className="btn btn-secondary" onClick={() => setMonth(shiftMonth(month, 1))} data-testid="dashboard-next-month">
          Next
        </button>
      </div>

      <ErrorMessage error={error} testId="dashboard-error" />

      {!summary && !error && <Loading />}

      {summary && (
        <>
          <BudgetBanner summary={summary} />
          <SummaryCards summary={summary} />
          <div className="charts">
            <section className="panel">
              <h2>Spending by category</h2>
              <CategoryPieChart data={summary.byCategory} />
              <CategoryBreakdown data={summary.byCategory} />
            </section>
            <section className="panel">
              <h2>Last 6 months</h2>
              <MonthlyBarChart data={summary.monthly} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
