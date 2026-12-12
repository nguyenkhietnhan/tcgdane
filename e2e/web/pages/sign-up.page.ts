import type { Locator, Page } from "@playwright/test";

/** The sign-up page (`/sign-up`). */
export class SignUpPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel("Email");
    this.password = page.getByLabel("Password");
    this.submit = page.getByRole("button", { name: "Create account" });
    this.emailError = page.locator("#email-error");
    this.passwordError = page.locator("#password-error");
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
