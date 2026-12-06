class NavBar {
  constructor(page) {
    this.page = page;
    this.userName = page.getByTestId('nav-user-name');
    this.logoutButton = page.getByTestId('logout-button');
    this.dashboardLink = page.getByTestId('nav-dashboard');
    this.expensesLink = page.getByTestId('nav-expenses');
    this.settingsLink = page.getByTestId('nav-settings');
  }

  async logout() {
    await this.logoutButton.click();
  }
}

module.exports = { NavBar };
