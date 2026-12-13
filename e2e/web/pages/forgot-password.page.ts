import type { Locator, Page } from "@playwright/test";

/** The forgot-password page (`/forgot-password`). */
export class ForgotPasswordPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly submit: Locator;
  readonly confirmation: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole("heading", { name: "Reset your password" });
    this.email = page.getByLabel("Email");
    this.submit = page.getByRole("button", { name: "Send reset link" });
    this.confirmation = page.getByRole("status");
  }

  async fillAndSubmit(email: string) {
    await this.email.fill(email);
    await this.submit.click();
  }
}
