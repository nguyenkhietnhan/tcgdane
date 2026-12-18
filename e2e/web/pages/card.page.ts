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
  /** The price history chart (SCRUM-28) and its parts. */
  readonly chart: Locator;
  readonly variantSelect: Locator;
  readonly chartText: Locator;
  /** The drawing, and the line in it. A level line has no height, so look for the drawing to see it. */
  readonly chartDrawing: Locator;
  readonly chartLine: Locator;
  /** A checked day with no checked neighbour (SCRUM-86). */
  readonly chartDots: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole("main");
    this.name = this.main.getByRole("heading", { level: 1 });
    this.image = this.main.getByRole("img");
    // Inside the card itself: the add form below it (SCRUM-31) has links of its own.
    this.setLink = this.main.getByRole("article").getByRole("link");
    this.variants = this.main.getByTestId("variant");
    this.pricesHeading = this.main.getByRole("heading", { name: "Prices" });
    this.pricesSection = this.main.getByRole("region", { name: "Prices" });
    this.priceLines = this.main.getByTestId("price-line");
    this.notFoundHeading = page.getByRole("heading", { name: "Page not found" });
    this.chart = this.main.getByTestId("price-chart");
    this.variantSelect = this.chart.getByRole("combobox", { name: "Variant" });
    // The summary under the line, or "not enough history".
    this.chartText = this.chart.locator("p");
    this.chartDrawing = this.chart.locator("svg");
    this.chartLine = this.chart.locator("svg polyline");
    this.chartDots = this.chart.locator("svg circle");
  }

  range(key: string): Locator {
    return this.chart.getByRole("radio", { name: key, exact: true });
  }

  /** Waits until the chart reacts to input: before that, a pick is lost. */
  async chartReady() {
    await this.page.waitForFunction(() => {
      const select = document.querySelector('[data-testid="price-chart"] select');
      return select !== null && Object.keys(select).some((key) => key.startsWith("__reactProps"));
    });
  }

  async open(id: number | string) {
    await this.page.goto(`/cards/${id}`);
  }
}
