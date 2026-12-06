const base = require('@playwright/test');
const { NavBar } = require('../pages/NavBar');
const { LoginPage } = require('../pages/LoginPage');
const { RegisterPage } = require('../pages/RegisterPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { ExpensesPage } = require('../pages/ExpensesPage');
const { SettingsPage } = require('../pages/SettingsPage');

// Every page object becomes a fixture, so tests just ask for what they need.
const test = base.test.extend({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  registerPage: async ({ page }, use) => { await use(new RegisterPage(page)); },
  dashboardPage: async ({ page }, use) => { await use(new DashboardPage(page)); },
  expensesPage: async ({ page }, use) => { await use(new ExpensesPage(page)); },
  settingsPage: async ({ page }, use) => { await use(new SettingsPage(page)); },
  navBar: async ({ page }, use) => { await use(new NavBar(page)); },
});

module.exports = { test, expect: base.expect };
