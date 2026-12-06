import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';
import { todayISO } from '../utils/dates.js';
import { useCurrency } from '../hooks/useCurrency.js';

export default function ExpenseForm({ categories, initialExpense, onSubmit, onCancel }) {
  const { currency } = useCurrency();
  const [amount, setAmount] = useState(initialExpense ? String(initialExpense.amount) : '');
  const [categoryId, setCategoryId] = useState(initialExpense ? String(initialExpense.categoryId) : '');
  const [date, setDate] = useState(initialExpense ? initialExpense.date : todayISO());
  const [note, setNote] = useState(initialExpense ? initialExpense.note : '');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        amount: amount === '' ? null : Number(amount),
        categoryId: categoryId === '' ? null : Number(categoryId),
        date,
        note,
      });
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit} noValidate data-testid="expense-form">
      <h2 data-testid="expense-form-title">{initialExpense ? 'Edit expense' : 'Add expense'}</h2>
      <label>
        Amount ({currency})
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          data-testid="expense-amount"
        />
      </label>
      <label>
        Category
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} data-testid="expense-category">
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} data-testid="expense-date" />
      </label>
      <label>
        Note
        <input type="text" value={note} onChange={(e) => setNote(e.target.value)} data-testid="expense-note" />
      </label>
      <ErrorMessage error={error} testId="expense-form-error" />
      <div className="form-actions">
        <button type="submit" className="btn" disabled={submitting} data-testid="expense-submit">Save</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} data-testid="expense-cancel">
          Cancel
        </button>
      </div>
    </form>
  );
}
