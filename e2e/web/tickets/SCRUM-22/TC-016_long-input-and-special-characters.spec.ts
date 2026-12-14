import { expect, test } from "@playwright/test";
import { fakeSearchApi } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-016: very long input and special characters are treated as plain text", async ({ page }) => {
  const search = new SearchPage(page);
  const sent = await fakeSearchApi(page, () => []);
  await search.open("/");
  const errorPage = page.getByRole("heading", { name: "Something went wrong" });

  await test.step("1. Type a very long text", async () => {
    await search.type("a".repeat(500));
    await expect.poll(() => sent.at(-1)?.length).toBe(64);
    await expect(search.panel).toBeVisible();
    await expect(errorPage).toHaveCount(0);
  });

  await test.step("2. Type a wildcard character", async () => {
    await search.type("%");
    await expect(search.results).toHaveCount(0);
    await expect(errorPage).toHaveCount(0);
    expect(sent).not.toContain("%");
  });

  await test.step("3. Type an underscore with a letter", async () => {
    await search.type("_i");
    await expect(search.noResultsTip).toBeVisible();
    await expect(search.results).toHaveCount(0);
    expect(sent.at(-1)).toBe("_i");
    await expect(errorPage).toHaveCount(0);
  });
});
