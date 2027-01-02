import type { Locator, Page } from "@playwright/test";

/** The card page (/cards/<id>). Locators and actions only. */
export class CardPage {
  readonly main: Locator;
  readonly name: Locator;
  readonly image: Locator;
  readonly setLink: Locator;
  /** The printing tiles, and the finish (and grade) written on each. */
  readonly variants: Locator;
  readonly variantNames: Locator;
  /** The price box of the chosen printing, and its lines. */
  readonly priceBox: Locator;
  readonly price: Locator;
  readonly priceUpdated: Locator;
  readonly priceSource: Locator;
  readonly notFoundHeading: Locator;
  /** The price history chart (SCRUM-28, SCRUM-138) and its parts. */
  readonly chart: Locator;
  readonly chartText: Locator;
  readonly chartReadout: Locator;
  /** The drawing, and the line in it. A level line has no height, so look for the drawing to see it. */
  readonly chartDrawing: Locator;
  readonly chartLine: Locator;
  /** A checked day with no checked neighbour (SCRUM-86). */
  readonly chartDots: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole("main");
    this.name = this.main.getByRole("heading", { level: 1 });
    this.image = this.main.getByRole("img");
    // Inside the card itself; the add dialog has links of its own, shown only while it is open.
    this.setLink = this.main.getByRole("article").getByRole("link");
    this.variants = this.main.getByTestId("variant");
    this.variantNames = this.main.getByTestId("variant-name");
    this.priceBox = this.main.getByTestId("price-box");
    this.price = this.priceBox.getByTestId("price");
    this.priceUpdated = this.priceBox.getByTestId("price-updated");
    this.priceSource = this.priceBox.getByTestId("price-source");
    this.notFoundHeading = page.getByRole("heading", { name: "Page not found" });
    this.chart = this.main.getByTestId("price-chart");
    // The summary under the line, or "not enough history".
    this.chartText = this.chart.getByTestId("chart-summary");
    this.chartReadout = this.chart.getByTestId("chart-readout");
    this.chartDrawing = this.chart.locator("svg");
    this.chartLine = this.chart.locator("svg polyline");
    this.chartDots = this.chart.locator("svg circle");
  }

  /** A range's radio button, for its state. Choose one with `pickRange`. */
  range(key: string): Locator {
    return this.chart.getByRole("radio", { name: key, exact: true });
  }

  async pickRange(key: string) {
    await this.chart.getByText(key, { exact: true }).click();
  }

  /** A printing's radio button, by the name on its tile. */
  printing(name: string): Locator {
    return this.variants.filter({ has: this.page.getByText(name, { exact: true }) }).getByRole("radio");
  }

  async pickPrinting(name: string) {
    await this.variants.filter({ has: this.page.getByText(name, { exact: true }) }).click();
  }

  /** Waits until the chart reacts to input: before that, a pick is lost. */
  async chartReady() {
    await this.page.waitForFunction(() => {
      const radio = document.querySelector('[data-testid="price-chart"] input');
      return radio !== null && Object.keys(radio).some((key) => key.startsWith("__reactProps"));
    });
  }

  async open(id: number | string) {
    await this.page.goto(`/cards/${id}`);
  }
}
