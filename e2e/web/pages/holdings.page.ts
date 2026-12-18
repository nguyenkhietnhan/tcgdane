import type { Locator, Page } from "@playwright/test";

/** One portfolio's page (`/portfolio/<id>`, SCRUM-31). Locators and actions only. */
export class HoldingsPage {
  readonly main: Locator;
  readonly heading: Locator;
  readonly items: Locator;
  readonly total: Locator;
  readonly notFound: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole("main");
    this.heading = this.main.getByRole("heading", { level: 1 });
    this.items = this.main.getByTestId("holding");
    this.total = this.main.getByTestId("portfolio-total");
    this.notFound = page.getByRole("heading", { name: "Page not found" });
  }

  async open(portfolioId: string) {
    await this.page.goto(`/portfolio/${portfolioId}`);
  }
}
