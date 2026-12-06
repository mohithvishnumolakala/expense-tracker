import { useEffect, useState } from 'react';
import { getBudget, updateBudget } from '../api/budgetApi.js';
import { useCurrency } from '../hooks/useCurrency.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CURRENCIES } from '../utils/format.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loading from '../components/Loading.jsx';

export default function SettingsPage() {
  const { currency, formatCurrency } = useCurrency();
  const { updateCurrency } = useAuth();
  const [currencyInput, setCurrencyInput] = useState(currency);
  const [currencySuccess, setCurrencySuccess] = useState('');
  const [currencyError, setCurrencyError] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [budget, setBudget] = useState(null);
  const [input, setInput] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    getBudget()
      .then((data) => {
        setBudget(data.monthlyBudget);
        setInput(data.monthlyBudget === null ? '' : String(data.monthlyBudget));
      })
      .catch(setError)
      .finally(() => setLoaded(true));
  }, []);

  async function save(value, message) {
    setError(null);
    setSuccess('');
    try {
      const data = await updateBudget(value);
      setBudget(data.monthlyBudget);
      setInput(data.monthlyBudget === null ? '' : String(data.monthlyBudget));
      setSuccess(message);
    } catch (err) {
      setError(err);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    save(input === '' ? null : Number(input), 'Budget saved');
  }

  async function handleCurrencySubmit(e) {
    e.preventDefault();
    setCurrencyError(null);
    setCurrencySuccess('');
    try {
      await updateCurrency(currencyInput);
      setCurrencySuccess('Currency saved');
    } catch (err) {
      setCurrencyError(err);
    }
  }

  if (!loaded) return <Loading />;

  return (
    <div>
      <h1 data-testid="settings-heading">Settings</h1>
      <section className="panel">
        <h2>Monthly budget</h2>
        <p data-testid="budget-current">
          {budget === null ? 'No budget set' : `Current budget: ${formatCurrency(budget)}`}
        </p>
        <form className="form-panel" onSubmit={handleSubmit} noValidate data-testid="budget-form">
          <label>
            Monthly budget
            <input
              type="number"
              step="0.01"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              data-testid="budget-input"
            />
          </label>
          <ErrorMessage error={error} testId="budget-error" />
          {success && <p className="success" data-testid="budget-success">{success}</p>}
          <div className="form-actions">
            <button type="submit" className="btn" data-testid="budget-save">Save budget</button>
            {budget !== null && (
              <button type="button" className="btn btn-secondary" onClick={() => save(null, 'Budget removed')} data-testid="budget-clear">
                Remove budget
              </button>
            )}
          </div>
        </form>
      </section>
      <section className="panel">
        <h2>Currency</h2>
        <p data-testid="currency-current">Amounts are shown in {currency}</p>
        <form className="form-panel" onSubmit={handleCurrencySubmit} data-testid="currency-form">
          <label>
            Display currency
            <select value={currencyInput} onChange={(e) => setCurrencyInput(e.target.value)} data-testid="currency-select">
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </label>
          <ErrorMessage error={currencyError} testId="currency-error" />
          {currencySuccess && <p className="success" data-testid="currency-success">{currencySuccess}</p>}
          <div className="form-actions">
            <button type="submit" className="btn" data-testid="currency-save">Save currency</button>
          </div>
        </form>
      </section>
    </div>
  );
}
