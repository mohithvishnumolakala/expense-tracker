import { formatDate } from '../utils/format.js';
import { useCurrency } from '../hooks/useCurrency.js';

export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  const { formatCurrency } = useCurrency();
  if (expenses.length === 0) {
    return <p data-testid="expenses-empty">No expenses found</p>;
  }
  return (
    <div className="table-wrap">
      <table data-testid="expenses-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Category</th>
            <th>Note</th>
            <th className="num">Amount</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id} data-testid="expense-row" data-expense-id={expense.id}>
              <td data-testid="expense-row-date">{formatDate(expense.date)}</td>
              <td data-testid="expense-row-category">
                <span className="dot" style={{ backgroundColor: expense.categoryColor }} />
                {expense.categoryName}
              </td>
              <td data-testid="expense-row-note">{expense.note}</td>
              <td className="num" data-testid="expense-row-amount">{formatCurrency(expense.amount)}</td>
              <td className="actions">
                <button type="button" className="btn btn-small" onClick={() => onEdit(expense)} data-testid="expense-edit-button">
                  Edit
                </button>
                <button type="button" className="btn btn-small btn-danger" onClick={() => onDelete(expense)} data-testid="expense-delete-button">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
