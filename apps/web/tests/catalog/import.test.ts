import { describe, expect, it } from "vitest";
import { runImport } from "../../src/lib/catalog/import.ts";
import type { CardRow, SetRow } from "../../src/lib/catalog/map.ts";
import type { CardDetail, CatalogSource, SetDetail } from "../../src/lib/catalog/tcgdex.ts";
import type { CatalogWriter, Outcome } from "../../src/lib/catalog/writer.ts";

type World = { sets: SetDetail[]; cards: Record<string, CardDetail>; failCards?: Set<string> };

function sourceOf(world: World, options: { listFails?: boolean } = {}): CatalogSource {
  return {
    async listSets() {
      if (options.listFails) throw new Error("source down");
      return world.sets.map((s) => ({ id: s.id, name: s.name }));
    },
    async getSet(id) {
      const found = world.sets.find((s) => s.id === id);
      if (!found) throw new Error("not found");
      return found;
    },
    async getCard(id) {
      if (world.failCards?.has(id)) throw new Error("card request failed");
      return world.cards[id];
    },
  };
}

/** Stores rows like the database function does, and says what changed. */
function fakeDatabase() {
  const sets = new Map<string, SetRow>();
  const cards = new Map<string, CardRow>();
  const writer: CatalogWriter = {
    async writeSet(row) {
      const old = sets.get(row.code);
      sets.set(row.code, row);
      return outcome(old, row);
    },
    async writeCard(row) {
      const old = cards.get(row.key);
      cards.set(row.key, row);
      return outcome(old, row);
    },
  };
  return { sets, cards, writer };
}

function outcome(old: unknown, row: unknown): Outcome {
  if (!old) return "added";
  return JSON.stringify(old) === JSON.stringify(row) ? "unchanged" : "updated";
}

const card = (id: string, extra: Partial<CardDetail> = {}): CardDetail => ({
  id,
  localId: id.split("-")[1],
  name: `Card ${id}`,
  image: `https://img/${id}`,
  rarity: "Common",
  variants: { normal: true, reverse: true },
  pricing: { tcgplayer: { normal: { productId: 10 }, "reverse-holofoil": { productId: 10 } } },
  ...extra,
});

const physicalSet = (id: string, cardIds: string[]): SetDetail => ({
  id,
  name: `Set ${id}`,
  releaseDate: "2026-01-01",
  serie: { id: "sv" },
  cards: cardIds.map((cardId) => ({ id: cardId, localId: cardId.split("-")[1], name: cardId })),
});

function baseWorld(): World {
  return {
    sets: [physicalSet("a", ["a-1", "a-2"]), physicalSet("b", ["b-1"])],
    cards: { "a-1": card("a-1"), "a-2": card("a-2"), "b-1": card("b-1") },
  };
}

describe("catalog import run", () => {
  it("writes every physical set and card and counts them", async () => {
    const db = fakeDatabase();
    const world = baseWorld();
    world.sets.push({ id: "p1", name: "Pocket", serie: { id: "tcgp" }, cards: [] });
    const summary = await runImport({ source: sourceOf(world), writer: db.writer });
    expect(summary.sets).toEqual({ added: 2, updated: 0, unchanged: 0 });
    expect(summary.cards).toEqual({ added: 3, updated: 0, unchanged: 0 });
    expect(summary.variants).toBe(6);
    expect(summary.skippedSets).toEqual(["p1"]);
    expect(db.sets.has("p1")).toBe(false);
    expect(summary.failures).toEqual([]);
  });

  it("counts cards without image, rarity or product ID but does not fail", async () => {
    const db = fakeDatabase();
    const world = baseWorld();
    world.cards["a-1"] = card("a-1", { image: null, rarity: null, pricing: null });
    const summary = await runImport({ source: sourceOf(world), writer: db.writer });
    expect(summary.withoutImage).toBe(1);
    expect(summary.withoutRarity).toBe(1);
    expect(summary.variantsWithoutProductId).toBe(2);
    expect(summary.failures).toEqual([]);
    expect(db.cards.get("a-1")?.imageUrl).toBeNull();
  });

  it("limits the run to the chosen sets", async () => {
    const db = fakeDatabase();
    const summary = await runImport({ source: sourceOf(baseWorld()), writer: db.writer, setIds: ["b"] });
    expect([...db.sets.keys()]).toEqual(["b"]);
    expect(summary.cards.added).toBe(1);
  });

  it("reports a chosen set the source does not list", async () => {
    const summary = await runImport({
      source: sourceOf(baseWorld()),
      writer: fakeDatabase().writer,
      setIds: ["zzz"],
    });
    expect(summary.failures[0].what).toBe("set zzz");
  });

  it("a second run on unchanged data reports only unchanged", async () => {
    const db = fakeDatabase();
    const source = sourceOf(baseWorld());
    await runImport({ source, writer: db.writer });
    const second = await runImport({ source, writer: db.writer });
    expect(second.sets).toEqual({ added: 0, updated: 0, unchanged: 2 });
    expect(second.cards).toEqual({ added: 0, updated: 0, unchanged: 3 });
    expect(db.cards.size).toBe(3);
  });

  it("a new set is the only addition on the next run", async () => {
    const db = fakeDatabase();
    const world = baseWorld();
    await runImport({ source: sourceOf(world), writer: db.writer });
    world.sets.push(physicalSet("c", ["c-1"]));
    world.cards["c-1"] = card("c-1");
    const next = await runImport({ source: sourceOf(world), writer: db.writer });
    expect(next.sets).toEqual({ added: 1, updated: 0, unchanged: 2 });
    expect(next.cards).toEqual({ added: 1, updated: 0, unchanged: 3 });
  });

  it("a changed rarity is one update", async () => {
    const db = fakeDatabase();
    const world = baseWorld();
    await runImport({ source: sourceOf(world), writer: db.writer });
    world.cards["a-2"] = card("a-2", { rarity: "Rare" });
    const next = await runImport({ source: sourceOf(world), writer: db.writer });
    expect(next.cards).toEqual({ added: 0, updated: 1, unchanged: 2 });
    expect(db.cards.get("a-2")?.rarity).toBe("Rare");
  });

  it("a run stopped halfway and repeated equals one full run", async () => {
    const world = baseWorld();
    const whole = fakeDatabase();
    await runImport({ source: sourceOf(world), writer: whole.writer });

    const resumed = fakeDatabase();
    await runImport({ source: sourceOf(world), writer: resumed.writer, setIds: ["a"] }); // stopped after set a
    await runImport({ source: sourceOf(world), writer: resumed.writer });
    expect([...resumed.cards.entries()]).toEqual(
      [...whole.cards.entries()].sort(([x], [y]) => x.localeCompare(y)),
    );
    expect(resumed.sets.size).toBe(2);
  });

  it("a failing card is listed and the rest continue", async () => {
    const db = fakeDatabase();
    const world = baseWorld();
    world.failCards = new Set(["a-1"]);
    const summary = await runImport({ source: sourceOf(world), writer: db.writer });
    expect(summary.failures).toEqual([{ what: "card a-1", reason: "card request failed" }]);
    expect(db.cards.has("a-1")).toBe(false);
    expect(db.cards.has("a-2")).toBe(true);
    expect(db.cards.has("b-1")).toBe(true);
    expect(summary.perSet[0].failed).toBe(1);
  });

  it("a card the database refuses is listed and the rest continue", async () => {
    const db = fakeDatabase();
    const writer: CatalogWriter = {
      writeSet: db.writer.writeSet,
      writeCard: async (row) => {
        if (row.key === "a-2") throw new Error("invalid value");
        return db.writer.writeCard(row);
      },
    };
    const summary = await runImport({ source: sourceOf(baseWorld()), writer });
    expect(summary.failures[0]).toEqual({ what: "card a-2", reason: "invalid value" });
    expect(db.cards.has("b-1")).toBe(true);
  });

  it("the source failing for the set list ends the run with a failure and writes nothing", async () => {
    const db = fakeDatabase();
    const summary = await runImport({ source: sourceOf(baseWorld(), { listFails: true }), writer: db.writer });
    expect(summary.failures).toEqual([{ what: "set list", reason: "source down" }]);
    expect(db.sets.size + db.cards.size).toBe(0);
  });
});
