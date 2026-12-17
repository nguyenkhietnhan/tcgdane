import { expect, test } from "@playwright/test";
import { TopBarPage } from "../../pages/top-bar.page";

test("SCRUM-27 TC-019: an unknown saved value means USD", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "currency", value: "EUR", url: baseURL as string }]);
  const topBar = new TopBarPage(page);
  await test.step("1. Open a page", async () => {
    await page.goto("/");
    await expect(topBar.currency).toBeEnabled();
    await expect(topBar.currency).toHaveValue("USD");
  });
});
