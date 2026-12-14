import { expect, type Locator, type Page } from "@playwright/test";

/** The top bar's search box and the panel under it. Locators and actions only. */
export class SearchPage {
  readonly box: Locator;
  readonly panel: Locator;
  readonly results: Locator;
  readonly loadingRows: Locator;
  readonly recentItems: Locator;
  readonly clearButton: Locator;
  readonly retryButton: Locator;
  readonly noResultsTip: Locator;
  readonly browseSetsLink: Locator;

  constructor(private readonly page: Page) {
    this.box = page.getByRole("searchbox", { name: "Search" });
    this.panel = page.getByTestId("search-panel");
    this.results = this.panel.getByTestId("search-result");
    this.loadingRows = this.panel.getByTestId("loading-row");
    this.recentItems = this.panel.getByRole("listitem");
    this.clearButton = this.panel.getByRole("button", { name: "Clear" });
    this.retryButton = this.panel.getByRole("button", { name: "Try again" });
    this.noResultsTip = this.panel.getByText("Try a shorter name or check the spelling");
    this.browseSetsLink = this.panel.getByRole("link", { name: "Browse sets" });
  }

  /**
   * Open a page and wait until the search box works. The panel opens when the box gets
   * focus, and only a hydrated page does that, so focus it until the panel shows.
   */
  async open(path = "/") {
    await this.page.goto(path);
    await this.waitUntilReady();
  }

  async waitUntilReady() {
    await expect(async () => {
      await this.box.blur();
      await this.box.focus();
      await expect(this.panel).toBeVisible({ timeout: 1000 });
    }).toPass();
  }

  /** Replace the text in the box without pressing Enter. */
  async type(text: string) {
    await this.box.fill(text);
  }

  /** Replace the text and press Enter, which saves the search to recent searches. */
  async search(text: string) {
    await this.box.fill(text);
    await this.box.press("Enter");
  }

  async clearBox() {
    await this.box.fill("");
  }
}
