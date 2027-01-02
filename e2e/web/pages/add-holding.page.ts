import type { Locator, Page } from "@playwright/test";

/** The card page's "Add to portfolio" button and the form in its dialog (SCRUM-31, SCRUM-138). */
export class AddHoldingForm {
  readonly opener: Locator;
  readonly region: Locator;
  readonly portfolio: Locator;
  readonly variant: Locator;
  readonly condition: Locator;
  readonly quantity: Locator;
  readonly date: Locator;
  readonly cost: Locator;
  readonly currency: Locator;
  readonly submit: Locator;
  readonly status: Locator;
  readonly alerts: Locator;
  readonly viewPortfolio: Locator;

  constructor(private readonly page: Page) {
    this.opener = page.getByRole("main").getByTestId("price-box").getByRole("button", { name: "Add to portfolio" });
    this.region = page.getByRole("dialog").getByRole("region", { name: "Add to portfolio" });
    this.portfolio = this.region.getByLabel("Portfolio", { exact: true });
    this.variant = this.region.getByLabel("Variant");
    this.condition = this.region.getByLabel("Condition");
    this.quantity = this.region.getByLabel("Quantity");
    this.date = this.region.getByLabel("Purchase date");
    this.cost = this.region.getByLabel("Cost per unit (optional)");
    this.currency = this.region.getByLabel("Cost currency");
    this.submit = this.region.getByRole("button", { name: "Add to portfolio" });
    this.status = this.region.getByRole("status");
    this.alerts = this.region.getByRole("alert");
    this.viewPortfolio = this.status.getByRole("link", { name: "View portfolio" });
  }

  /** Opens the card and its add form, and waits until the form takes input. */
  async open(cardId: number) {
    await this.page.goto(`/cards/${cardId}`);
    await this.opener.click();
    await this.ready();
  }

  async ready() {
    await this.page.waitForFunction(() => {
      const button = document.querySelector('dialog button[type="submit"]');
      return button !== null && !(button as HTMLButtonElement).disabled;
    });
  }

  /** Fills what is given and saves. */
  async add(values: { quantity?: string; date?: string; cost?: string; currency?: string } = {}) {
    if (values.quantity !== undefined) await this.quantity.fill(values.quantity);
    if (values.date !== undefined) await this.date.fill(values.date);
    if (values.cost !== undefined) await this.cost.fill(values.cost);
    if (values.currency !== undefined) await this.currency.selectOption(values.currency);
    await this.submit.click();
  }
}
