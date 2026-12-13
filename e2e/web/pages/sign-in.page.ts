import type { Locator, Page } from "@playwright/test";

/** The sign-in page (`/sign-in`). */
export class SignInPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly forgotPassword: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly formError: Locator;

  constructor(private readonly page: Page) {
    // After a client-side navigation Next keeps the previous page in the DOM, hidden.
    // Role queries skip hidden elements, so scope to the visible main to avoid its fields.
    const main = page.getByRole("main");
    this.heading = page.getByRole("heading", { name: "Sign in" });
    this.email = main.getByLabel("Email");
    this.password = main.getByLabel("Password");
    this.submit = main.getByRole("button", { name: "Sign in" });
    this.forgotPassword = main.getByRole("link", { name: "Forgot your password?" });
    this.emailError = main.locator("#email-error");
    this.passwordError = main.locator("#password-error");
    // The message above the form for a wrong password or a service failure.
    // Scoped to the page content: Next adds its own empty alert for route changes.
    this.formError = main.getByRole("alert");
  }

  async goto() {
    await this.page.goto("/sign-in");
  }

  async fillAndSubmit(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
