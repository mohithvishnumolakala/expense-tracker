class RegisterPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByTestId('register-heading');
    this.name = page.getByTestId('register-name');
    this.email = page.getByTestId('register-email');
    this.password = page.getByTestId('register-password');
    this.submit = page.getByTestId('register-submit');
    this.error = page.getByTestId('register-error');
  }

  async goto() {
    await this.page.goto('/register');
  }

  async register({ name, email, password }) {
    await this.name.fill(name);
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  fieldError(field) {
    return this.page.getByTestId(`field-error-${field}`);
  }
}

module.exports = { RegisterPage };
