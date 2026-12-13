import type { Locator, Page } from "@playwright/test";

/** The forgot-password page (`/forgot-password`). */
export class ForgotPasswordPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly submit: Locator;
  readonly confirmation: Locator;

  constructor(page: Page) {
    // After a client-side navigation Next keeps the previous page in the DOM, hidden.
    // Role queries skip hidden elements, so scope to the visible main to avoid its fields.
    const main = page.getByRole("main");
    this.heading = page.getByRole("heading", { name: "Reset your password" });
    this.email = main.getByLabel("Email");
    this.submit = main.getByRole("button", { name: "Send reset link" });
    this.confirmation = main.getByRole("status");
  }

  async fillAndSubmit(email: string) {
    await this.email.fill(email);
    await this.submit.click();
  }
}
