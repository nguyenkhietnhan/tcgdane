import type { Locator, Page } from "@playwright/test";

/** One portfolio's page (`/portfolio/<id>`, SCRUM-31). Locators and actions only. */
export class HoldingsPage {
  readonly main: Locator;
  readonly heading: Locator;
  readonly items: Locator;
  readonly total: Locator;
  /** The portfolio's total gain or loss (SCRUM-34). */
  readonly gain: Locator;
  readonly notFound: Locator;
  readonly alerts: Locator;
  readonly quantity: Locator;
  readonly condition: Locator;
  readonly cost: Locator;
  readonly costCurrency: Locator;
  /** The collector's own price per unit (SCRUM-36). */
  readonly price: Locator;
  readonly priceCurrency: Locator;
  readonly save: Locator;
  readonly cancel: Locator;
  readonly confirmation: Locator;
  readonly confirmRemove: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole("main");
    this.heading = this.main.getByRole("heading", { level: 1 });
    this.items = this.main.getByTestId("holding");
    this.total = this.main.getByTestId("portfolio-total");
    this.gain = this.main.getByTestId("portfolio-gain");
    this.notFound = page.getByRole("heading", { name: "Page not found" });
    this.alerts = this.main.getByRole("alert");
    this.quantity = this.main.getByLabel("Quantity", { exact: true });
    this.condition = this.main.getByLabel("Condition", { exact: true });
    this.cost = this.main.getByLabel("Cost per unit (optional)");
    this.costCurrency = this.main.getByLabel("Cost currency");
    this.price = this.main.getByLabel("Your price per unit (optional)");
    this.priceCurrency = this.main.getByLabel("Price currency");
    this.save = this.main.getByRole("button", { name: "Save" });
    this.cancel = this.main.getByRole("button", { name: "Cancel" });
    this.confirmation = this.main.getByRole("alertdialog");
    this.confirmRemove = this.main.getByRole("button", { name: "Remove holding" });
  }

  async open(portfolioId: string) {
    await this.page.goto(`/portfolio/${portfolioId}`);
  }

  /** The holding whose text contains `text`; the only one when left out. */
  item(text?: string): Locator {
    return text === undefined ? this.items : this.items.filter({ hasText: text });
  }

  async edit(text?: string) {
    await this.item(text).getByRole("button", { name: "Edit" }).click();
  }

  /** Opens Edit, types the manual price and saves. An empty amount clears it. */
  async setPrice(amount: string, currency: "USD" | "VND" = "USD", text?: string) {
    await this.edit(text);
    await this.price.fill(amount);
    await this.priceCurrency.selectOption(currency);
    await this.save.click();
  }

  async remove(text?: string) {
    await this.item(text).getByRole("button", { name: "Remove", exact: true }).click();
  }
}
