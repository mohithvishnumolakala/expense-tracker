class DashboardPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByTestId('dashboard-heading');
    this.month = page.getByTestId('dashboard-month');
    this.prevMonth = page.getByTestId('dashboard-prev-month');
    this.nextMonth = page.getByTestId('dashboard-next-month');
    this.total = page.getByTestId('summary-total');
    this.budget = page.getByTestId('summary-budget');
    this.remaining = page.getByTestId('summary-remaining');
    this.budgetWarning = page.getByTestId('budget-warning');
    this.categoryChart = page.getByTestId('category-chart');
    this.categoryChartEmpty = page.getByTestId('category-chart-empty');
    this.monthlyChart = page.getByTestId('monthly-chart');
    this.breakdownItems = page.getByTestId('category-breakdown-item');
  }

  async goto() {
    await this.page.goto('/');
    await this.heading.waitFor();
  }
}

module.exports = { DashboardPage };
