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
    this.heading = page.getByRole("heading", { name: "Sign in" });
    this.email = page.getByLabel("Email");
    this.password = page.getByLabel("Password");
    this.submit = page.getByRole("button", { name: "Sign in" });
    this.forgotPassword = page.getByRole("link", { name: "Forgot your password?" });
    this.emailError = page.locator("#email-error");
    this.passwordError = page.locator("#password-error");
    // The message above the form for a wrong password or a service failure.
    // Scoped to the page content: Next adds its own empty alert for route changes.
    this.formError = page.locator("main").getByRole("alert");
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
