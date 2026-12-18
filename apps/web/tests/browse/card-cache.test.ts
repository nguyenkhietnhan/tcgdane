import { beforeEach, describe, expect, it, vi } from "vitest";

// Outside a request React's `cache` passes straight through, so stand in a memoizing one keyed on the argument.
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    cache: <A, R>(fn: (arg: A) => R) => {
      const seen = new Map<A, R>();
      return (arg: A) => {
        if (!seen.has(arg)) seen.set(arg, fn(arg));
        return seen.get(arg) as R;
      };
    },
  };
});

const maybeSingle = vi.fn();
const from = vi.fn(() => ({
  select: () => ({ eq: () => ({ eq: () => ({ order: () => ({ maybeSingle }) }) }) }),
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ from }) }));

const row = {
  id: 5,
  name: "Pikachu",
  number: "25",
  rarity: "Common",
  image_url: null,
  card_set: { code: "base1", name: "Base Set", game: { slug: "pokemon" } },
  variant: [],
};

beforeEach(() => {
  vi.resetModules();
  from.mockClear();
  maybeSingle.mockReset();
});

async function load() {
  return (await import("@/lib/browse/card")).getCard;
}

describe("getCard", () => {
  it("runs one query for two calls with the same id", async () => {
    maybeSingle.mockResolvedValue({ data: row, error: null });
    const getCard = await load();
    const [a, b] = await Promise.all([getCard(5), getCard(5)]);
    expect(from).toHaveBeenCalledTimes(1);
    expect(a?.name).toBe("Pikachu");
    expect(b).toBe(a);
  });

  it("runs another query for a different id", async () => {
    maybeSingle.mockResolvedValue({ data: row, error: null });
    const getCard = await load();
    await getCard(5);
    await getCard(6);
    expect(from).toHaveBeenCalledTimes(2);
  });

  it("returns null for an unknown id", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    const getCard = await load();
    expect(await getCard(7)).toBeNull();
  });

  it("rejects on every call when the read fails", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: new Error("db down") });
    const getCard = await load();
    await expect(getCard(5)).rejects.toThrow("db down");
    await expect(getCard(5)).rejects.toThrow("db down");
    expect(from).toHaveBeenCalledTimes(1);
  });
});
