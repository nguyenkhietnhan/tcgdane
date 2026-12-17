import type { Locator, Page } from "@playwright/test";

/** The card page (/cards/<id>). Locators and actions only. */
export class CardPage {
  readonly main: Locator;
  readonly name: Locator;
  readonly image: Locator;
  readonly setLink: Locator;
  readonly variants: Locator;
  readonly pricesHeading: Locator;
  readonly pricesSection: Locator;
  readonly priceLines: Locator;
  readonly notFoundHeading: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole("main");
    this.name = this.main.getByRole("heading", { level: 1 });
    this.image = this.main.getByRole("img");
    this.setLink = this.main.getByRole("link");
    this.variants = this.main.getByTestId("variant");
    this.pricesHeading = this.main.getByRole("heading", { name: "Prices" });
    this.pricesSection = this.main.getByRole("region", { name: "Prices" });
    this.priceLines = this.main.getByTestId("price-line");
    this.notFoundHeading = page.getByRole("heading", { name: "Page not found" });
  }

  async open(id: number | string) {
    await this.page.goto(`/cards/${id}`);
  }
}
