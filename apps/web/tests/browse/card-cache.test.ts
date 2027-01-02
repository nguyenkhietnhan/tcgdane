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

const read = vi.fn();
vi.mock("@/lib/db", () => ({
  readAsVisitor: (run: (query: typeof read) => unknown) => Promise.resolve(run(read)),
}));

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
  read.mockReset();
});

async function load() {
  return (await import("@/lib/browse/card")).getCard;
}

describe("getCard", () => {
  it("runs one query for two calls with the same id", async () => {
    read.mockResolvedValue([row]);
    const getCard = await load();
    const [a, b] = await Promise.all([getCard(5), getCard(5)]);
    expect(read).toHaveBeenCalledTimes(1);
    expect(a?.name).toBe("Pikachu");
    expect(b).toBe(a);
  });

  it("runs another query for a different id", async () => {
    read.mockResolvedValue([row]);
    const getCard = await load();
    await getCard(5);
    await getCard(6);
    expect(read).toHaveBeenCalledTimes(2);
  });

  it("returns null for an unknown id", async () => {
    read.mockResolvedValue([]);
    const getCard = await load();
    expect(await getCard(7)).toBeNull();
  });

  it("rejects on every call when the read fails", async () => {
    read.mockRejectedValue(new Error("db down"));
    const getCard = await load();
    await expect(getCard(5)).rejects.toThrow("db down");
    await expect(getCard(5)).rejects.toThrow("db down");
    expect(read).toHaveBeenCalledTimes(1);
  });
});
