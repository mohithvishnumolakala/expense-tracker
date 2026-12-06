import { useEffect, useState } from 'react';
import { getCategories } from '../api/categoriesApi.js';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../api/expensesApi.js';
import { useCurrency } from '../hooks/useCurrency.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ExpenseFilters from '../components/ExpenseFilters.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseTable from '../components/ExpenseTable.jsx';

const EMPTY_FILTERS = { from: '', to: '', categoryId: '' };

export default function ExpensesPage() {
  const { formatCurrency } = useCurrency();
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [count, setCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [editingExpense, setEditingExpense] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [filterError, setFilterError] = useState(null);

  // Loads the list for the given filters. Returns true on success.
  async function loadExpenses(activeFilters) {
    try {
      const data = await getExpenses(activeFilters);
      setExpenses(data.expenses);
      setCount(data.count);
      setTotal(data.total);
      setError(null);
      setFilterError(null);
      return true;
    } catch (err) {
      // 400 means the filters were invalid; anything else is a general load error.
      if (err.status === 400) setFilterError(err);
      else setError(err);
      return false;
    }
  }

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(setError);
    loadExpenses(EMPTY_FILTERS);
  }, []);

  async function handleApply(newFilters) {
    if (await loadExpenses(newFilters)) setFilters(newFilters);
  }

  async function handleClear() {
    setFilters(EMPTY_FILTERS);
    await loadExpenses(EMPTY_FILTERS);
  }

  function handleAdd() {
    setEditingExpense(null);
    setShowForm(true);
  }

  function handleEdit(expense) {
    setEditingExpense(expense);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingExpense(null);
  }

  // Errors are thrown on purpose: ExpenseForm catches them and shows them.
  async function handleSave(data) {
    if (editingExpense) await updateExpense(editingExpense.id, data);
    else await createExpense(data);
    closeForm();
    await loadExpenses(filters);
  }

  async function handleDelete(expense) {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpense(expense.id);
      await loadExpenses(filters);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 data-testid="expenses-heading">Expenses</h1>
        <button type="button" className="btn" onClick={handleAdd} data-testid="add-expense-button">
          Add expense
        </button>
      </div>

      <ErrorMessage error={error} testId="expenses-error" />

      <ExpenseFilters
        categories={categories}
        filters={filters}
        onApply={handleApply}
        onClear={handleClear}
        error={filterError}
      />

      {showForm && (
        <ExpenseForm
          // key makes React start a fresh form when switching between add and edit
          key={editingExpense ? editingExpense.id : 'new'}
          categories={categories}
          initialExpense={editingExpense}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      <p className="summary-line">
        <span data-testid="expenses-count">{count} {count === 1 ? 'expense' : 'expenses'}</span>
        {' '}
        <span data-testid="expenses-total">Total: {formatCurrency(total)}</span>
      </p>

      <ExpenseTable expenses={expenses} onEdit={handleEdit} onDelete={handleDelete} />
    </div>
  );
}
