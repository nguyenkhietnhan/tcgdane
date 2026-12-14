import type { Locator, Page } from "@playwright/test";

/** The sign-up page (`/sign-up`). */
export class SignUpPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly checkEmailHeading: Locator;

  constructor(private readonly page: Page) {
    // After a client-side navigation Next keeps the previous page in the DOM, hidden.
    // Scope to the visible main so the fields of that page are not matched.
    const main = page.getByRole("main");
    this.heading = page.getByRole("heading", { name: "Create your account" });
    this.email = main.getByLabel("Email");
    this.password = main.getByLabel("Password");
    this.submit = main.getByRole("button", { name: "Create account" });
    this.emailError = main.locator("#email-error");
    this.passwordError = main.locator("#password-error");
    this.checkEmailHeading = page.getByRole("heading", { name: "Check your email" });
  }

  async goto() {
    await this.page.goto("/sign-up");
  }

  async fillAndSubmit(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
