import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';

const EMPTY_FILTERS = { from: '', to: '', categoryId: '' };

export default function ExpenseFilters({ categories, filters, onApply, onClear, error }) {
  const [form, setForm] = useState(filters);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();
    onApply(form);
  }

  function handleClear() {
    setForm(EMPTY_FILTERS);
    onClear();
  }

  return (
    <form className="filters" onSubmit={handleSubmit} noValidate data-testid="filter-form">
      <label>
        From
        <input type="date" name="from" value={form.from} onChange={handleChange} data-testid="filter-from" />
      </label>
      <label>
        To
        <input type="date" name="to" value={form.to} onChange={handleChange} data-testid="filter-to" />
      </label>
      <label>
        Category
        <select name="categoryId" value={form.categoryId} onChange={handleChange} data-testid="filter-category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <div className="form-actions">
        <button type="submit" className="btn" data-testid="filter-apply">Apply</button>
        <button type="button" className="btn btn-secondary" onClick={handleClear} data-testid="filter-clear">
          Clear
        </button>
      </div>
      <ErrorMessage error={error} testId="filter-error" />
    </form>
  );
}
