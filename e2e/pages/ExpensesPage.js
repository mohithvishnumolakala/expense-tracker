class ExpensesPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByTestId('expenses-heading');
    this.addButton = page.getByTestId('add-expense-button');
    this.rows = page.getByTestId('expense-row');
    this.count = page.getByTestId('expenses-count');
    this.total = page.getByTestId('expenses-total');
    this.empty = page.getByTestId('expenses-empty');

    // Add / edit form
    this.form = page.getByTestId('expense-form');
    this.formTitle = page.getByTestId('expense-form-title');
    this.amount = page.getByTestId('expense-amount');
    this.category = page.getByTestId('expense-category');
    this.date = page.getByTestId('expense-date');
    this.note = page.getByTestId('expense-note');
    this.saveButton = page.getByTestId('expense-submit');
    this.cancelButton = page.getByTestId('expense-cancel');
    this.formError = page.getByTestId('expense-form-error');

    // Filters
    this.filterFrom = page.getByTestId('filter-from');
    this.filterTo = page.getByTestId('filter-to');
    this.filterCategory = page.getByTestId('filter-category');
    this.applyButton = page.getByTestId('filter-apply');
    this.clearButton = page.getByTestId('filter-clear');
    this.filterError = page.getByTestId('filter-error');
  }

  async goto() {
    await this.page.goto('/expenses');
    await this.heading.waitFor();
  }

  // Fills only the keys that were provided. category is the visible label.
  async fillForm({ amount, category, date, note }) {
    if (amount !== undefined) await this.amount.fill(amount);
    if (category !== undefined) await this.category.selectOption({ label: category });
    if (date !== undefined) await this.date.fill(date);
    if (note !== undefined) await this.note.fill(note);
  }

  async addExpense(data) {
    await this.addButton.click();
    await this.fillForm(data);
    await this.saveButton.click();
    await this.form.waitFor({ state: 'hidden' });
  }

  rowByNote(note) {
    return this.rows.filter({ hasText: note });
  }

  async editExpense(note, data) {
    await this.rowByNote(note).getByTestId('expense-edit-button').click();
    await this.fillForm(data);
    await this.saveButton.click();
    await this.form.waitFor({ state: 'hidden' });
  }

  async deleteExpense(note) {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.rowByNote(note).getByTestId('expense-delete-button').click();
    await this.rowByNote(note).waitFor({ state: 'detached' });
  }

  async applyFilters({ from, to, category } = {}) {
    if (from !== undefined) await this.filterFrom.fill(from);
    if (to !== undefined) await this.filterTo.fill(to);
    if (category !== undefined) await this.filterCategory.selectOption({ label: category });
    await this.applyButton.click();
  }

  async clearFilters() {
    await this.clearButton.click();
  }

  fieldError(field) {
    return this.page.getByTestId(`field-error-${field}`);
  }
}

module.exports = { ExpensesPage };
