import type { Locator, Page } from "@playwright/test";

/** The controls of the top bar that several tests use. Locators and actions only. */
export class TopBarPage {
  readonly currency: Locator;
  readonly accountButton: Locator;
  readonly menuButton: Locator;
  readonly signOut: Locator;

  constructor(private readonly page: Page) {
    this.currency = page.getByRole("combobox", { name: "Currency" });
    this.accountButton = page.getByRole("button", { name: "Account" });
    this.menuButton = page.getByRole("button", { name: "Menu" });
    this.signOut = page.getByRole("button", { name: "Sign out" });
  }

  /** Picks a currency and waits until the server has saved it. */
  async chooseCurrency(currency: "USD" | "VND") {
    const saved = this.page.waitForResponse(
      (response) => response.request().method() === "POST" && "next-action" in response.request().headers(),
    );
    // Waits for the selector to be enabled, which it is once the page is interactive.
    await this.currency.selectOption(currency);
    await (await saved).finished();
  }
}
