class SettingsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByTestId('settings-heading');
    this.current = page.getByTestId('budget-current');
    this.input = page.getByTestId('budget-input');
    this.saveButton = page.getByTestId('budget-save');
    this.clearButton = page.getByTestId('budget-clear');
    this.success = page.getByTestId('budget-success');
    this.error = page.getByTestId('budget-error');
    this.currencyCurrent = page.getByTestId('currency-current');
    this.currencySelect = page.getByTestId('currency-select');
    this.currencySave = page.getByTestId('currency-save');
    this.currencySuccess = page.getByTestId('currency-success');
  }

  async goto() {
    await this.page.goto('/settings');
    await this.heading.waitFor();
  }

  async setBudget(amount) {
    await this.input.fill(String(amount));
    await this.saveButton.click();
    await this.success.waitFor();
  }

  async setCurrency(code) {
    await this.currencySelect.selectOption(code);
    await this.currencySave.click();
    await this.currencySuccess.waitFor();
  }

  async removeBudget() {
    await this.clearButton.click();
    await this.success.waitFor();
  }
}

module.exports = { SettingsPage };
