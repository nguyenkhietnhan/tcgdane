import { expect, type Locator } from "@playwright/test";

/**
 * A click made before the page has hydrated does nothing, so open a menu
 * by clicking until its button reports it is expanded.
 */
export async function openMenu(button: Locator) {
  await expect(async () => {
    if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass();
}
