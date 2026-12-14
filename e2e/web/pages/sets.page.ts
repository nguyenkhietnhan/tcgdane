import type { Locator, Page } from "@playwright/test";

/** The Sets page and a set page. Locators and actions only. */
export class SetsPage {
  readonly main: Locator;
  /** The page heading (the set name on a set page). */
  readonly heading: Locator;
  /** The set links on /sets, one per set. */
  readonly setLinks: Locator;
  /** The card links on a set page, one per card. */
  readonly cardLinks: Locator;
  readonly nextLink: Locator;
  readonly previousLink: Locator;
  readonly pageText: Locator;
  readonly notFoundHeading: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole("main");
    this.heading = this.main.getByRole("heading", { level: 1 });
    this.setLinks = this.main.getByRole("list").getByRole("link");
    this.cardLinks = this.main.getByRole("list").getByRole("link");
    this.nextLink = this.main.getByRole("link", { name: "Next" });
    this.previousLink = this.main.getByRole("link", { name: "Previous" });
    this.pageText = this.main.getByText(/^Page \d+ of \d+$/);
    this.notFoundHeading = page.getByRole("heading", { name: "Page not found" });
  }

  async openSets(query = "") {
    await this.page.goto(`/sets${query}`);
  }

  async openSet(gameSlug: string, code: string, query = "") {
    await this.page.goto(`/sets/${gameSlug}/${code}${query}`);
  }

  /** The text of every set link on the page, in order. */
  setNames(): Promise<string[]> {
    return this.setLinks.allInnerTexts();
  }

  /** The text of every card link on the page, in order. */
  cardTexts(): Promise<string[]> {
    return this.cardLinks.allInnerTexts();
  }
}
