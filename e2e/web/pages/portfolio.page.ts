import type { Locator, Page } from "@playwright/test";

/** The portfolio page (`/portfolio`). */
export class PortfolioPage {
  readonly heading: Locator;
  readonly items: Locator;
  readonly nameField: Locator;
  readonly create: Locator;
  readonly alert: Locator;
  readonly confirmation: Locator;
  readonly confirmDelete: Locator;
  readonly empty: Locator;

  constructor(private readonly page: Page) {
    const main = page.getByRole("main");
    this.heading = main.getByRole("heading", { name: "Portfolios", level: 1 });
    this.items = main.getByTestId("portfolio-row");
    this.nameField = main.getByLabel("Portfolio name");
    this.create = main.getByRole("button", { name: "Create portfolio" });
    // Scoped to the page content: Next adds its own empty alert for route changes.
    this.alert = main.getByRole("alert");
    this.confirmation = main.getByRole("alertdialog");
    this.confirmDelete = this.confirmation.getByRole("button", { name: "Delete portfolio" });
    this.empty = main.getByText("You have no portfolios yet.");
  }

  async goto() {
    await this.page.goto("/portfolio");
  }

  /** The rows showing exactly this name (not while being renamed). */
  item(name: string): Locator {
    return this.items.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async createPortfolio(name: string) {
    await this.nameField.fill(name);
    await this.create.click();
  }

  renameField(name: string): Locator {
    return this.page.getByRole("textbox", { name: `New name for ${name}`, exact: true });
  }

  async startRename(name: string) {
    await this.item(name).getByRole("button", { name: "Rename" }).click();
  }

  async saveRename(name: string, newName: string) {
    await this.renameField(name).fill(newName);
    await this.items.getByRole("button", { name: "Save" }).click();
  }

  async cancelRename() {
    await this.items.getByRole("button", { name: "Cancel" }).click();
  }

  async delete(name: string) {
    await this.item(name).getByRole("button", { name: "Delete", exact: true }).click();
  }
}
