import type { Page, Route } from "@playwright/test";

/** One card as `/api/search` returns it. */
export type FakeCard = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  imageUrl: string | null;
  setName: string;
  setCode: string;
};

export const PIKACHU: FakeCard = {
  id: 1,
  name: "Pikachu",
  number: "025",
  rarity: "Common",
  imageUrl: "/favicon.ico",
  setName: "Base Set",
  setCode: "base1",
};

export const CHARIZARD: FakeCard = {
  id: 2,
  name: "Charizard",
  number: "004",
  rarity: "Rare Holo",
  imageUrl: "/favicon.ico",
  setName: "Base Set",
  setCode: "base1",
};

/** What the fake answers for a query: cards, or `"fail"` for a server error. */
export type FakeAnswer = FakeCard[] | "fail";

/**
 * Answers `/api/search` in the browser, so the test controls the catalog and the timing.
 * Returns the list of queries the page sent, in order. A request the page has already
 * cancelled is ignored.
 */
export async function fakeSearchApi(
  page: Page,
  answer: (q: string) => FakeAnswer | Promise<FakeAnswer>,
): Promise<string[]> {
  const sent: string[] = [];
  await page.route("**/api/search?*", async (route: Route) => {
    const q = new URL(route.request().url()).searchParams.get("q") ?? "";
    sent.push(q);
    try {
      const result = await answer(q);
      if (result === "fail") {
        await route.fulfill({ status: 500, json: { error: "search_failed" } });
      } else {
        await route.fulfill({ json: { results: result } });
      }
    } catch {
      // The page cancelled this request before the answer was ready.
    }
  });
  return sent;
}
