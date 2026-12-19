import type { Locator, Page } from "@playwright/test";

/** The dashboard at the top of `/portfolio` (SCRUM-37). Locators and actions only. */
export class DashboardPage {
  readonly region: Locator;
  readonly total: Locator;
  readonly gain: Locator;
  readonly setsLink: Locator;
  readonly chart: Locator;
  /** The summary under the line, or "not enough history". */
  readonly chartText: Locator;
  readonly chartDrawing: Locator;
  readonly chartLines: Locator;

  constructor(private readonly page: Page) {
    this.region = page.getByRole("main").getByRole("region", { name: "Your collection" });
    this.total = this.region.getByTestId("dashboard-total");
    this.gain = this.region.getByTestId("dashboard-gain");
    this.setsLink = this.region.getByRole("link", { name: "Browse sets" });
    this.chart = this.region.getByTestId("dashboard-chart");
    this.chartText = this.chart.locator("p");
    this.chartDrawing = this.chart.locator("svg");
    this.chartLines = this.chart.locator("svg polyline");
  }

  range(key: string): Locator {
    return this.chart.getByRole("radio", { name: key, exact: true });
  }

  /** Waits until the chart reacts to input: before that, a pick is lost. */
  async chartReady() {
    await this.page.waitForFunction(() => {
      const input = document.querySelector('[data-testid="dashboard-chart"] input');
      return input !== null && Object.keys(input).some((key) => key.startsWith("__reactProps"));
    });
  }

  async open() {
    await this.page.goto("/portfolio");
  }
}
