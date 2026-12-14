import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-52 TC-010: a code with special characters stays correctly encoded in links", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a set whose code has a space and an ampersand.
  const seed = await seedSets(tag, [
    { slug: "odd", code: `e2e-${tag} a&b`, name: `E2E ${tag} Odd Code`, releaseDate: "2099-08-01" },
  ]);
  try {
    await test.step("1. Open the sets list and select that set", async () => {
      await sets.openSets();
      await sets.main.getByRole("link", { name: `E2E ${tag} Odd Code` }).click();
      await expect(page).toHaveURL(new RegExp(`/sets/${seed.gameSlug}/e2e-${tag}%20a%26b$`));
    });

    await test.step("2. Read the heading", async () => {
      await expect(sets.setHeading(`E2E ${tag} Odd Code`)).toBeVisible();
    });
  } finally {
    await removeSets(seed);
  }
});
