import { describe, expect, it, vi } from "vitest";
import type { Storage } from "../../src/lib/storage/storage.ts";
import { databaseHost, isWrongStorage, parseArgs } from "../../src/lib/storage/takedown-cli.ts";
import { removeImage, restoreImage, type Holder, type TakedownStore, type Target } from "../../src/lib/storage/takedown.ts";

const URL_A = "https://assets.tcgdex.net/en/a.webp";
const KEY_A = "tcgdex/en/a.webp";
const card = (id: number, over: Partial<Holder> = {}): Holder => ({
  table: "product",
  id,
  label: `card ${id}`,
  key: KEY_A,
  removedKey: null,
  removed: false,
  sourceUrl: URL_A,
  ...over,
});
const target: Target = { kind: "card", id: 1 };

function fakes(found: Holder | null, others: Holder[] = []) {
  const steps: string[] = [];
  const store: TakedownStore = {
    find: async () => found,
    holding: async () => others,
    mark: async (h, key) => void steps.push(`mark ${h.id} ${key}`),
    clear: async (h) => void steps.push(`clear ${h.id}`),
  };
  const remove = vi.fn(async (key: string) => void steps.push(`delete ${key}`));
  const storage: Storage = { put: async () => {}, has: async () => true, url: (k) => k, delete: remove };
  return { store, storage, steps, remove };
}

describe("removeImage", () => {
  it("marks every holder of the file before deleting it", async () => {
    const { store, storage, steps } = fakes(card(1), [card(1), card(2)]);
    const removal = await removeImage(store, storage, target);
    expect(steps).toEqual([`mark 1 ${KEY_A}`, `mark 2 ${KEY_A}`, `delete ${KEY_A}`]);
    expect(removal?.holders.map((h) => h.id)).toEqual([1, 2]);
    expect(removal?.failures).toEqual([]);
  });

  it("follows the files of every holder found, so none is left pointing at a deleted one", async () => {
    const next = "tcgdex/en/b.webp";
    const second = card(2, { sourceUrl: "https://assets.tcgdex.net/en/b.webp" });
    const third = card(3, { key: next, sourceUrl: null });
    const { store, storage, steps } = fakes(card(1));
    store.holding = async (keys) => (keys.includes(next) ? [second, third] : [second]);
    const removal = await removeImage(store, storage, target);
    expect(removal?.holders.map((h) => h.id)).toEqual([1, 2, 3]);
    expect(steps).toContain(`delete ${next}`);
  });

  it("marks a card that has no copy yet, so it is never copied", async () => {
    const { store, storage, steps } = fakes(card(1, { key: null }));
    await removeImage(store, storage, target);
    expect(steps).toEqual([`mark 1 ${KEY_A}`, `delete ${KEY_A}`]);
  });

  it("deletes by the recorded key on a second run", async () => {
    const found = card(1, { key: null, removed: true, removedKey: "tcgdex/en/old.webp", sourceUrl: null });
    const { store, storage, remove } = fakes(found);
    await removeImage(store, storage, target);
    expect(remove).toHaveBeenCalledWith("tcgdex/en/old.webp");
  });

  it("reports a file that could not be deleted", async () => {
    const { store, storage, remove } = fakes(card(1));
    remove.mockRejectedValueOnce(new Error("HTTP 403"));
    const removal = await removeImage(store, storage, target);
    expect(removal?.failures).toEqual([{ key: KEY_A, reason: "HTTP 403" }]);
    expect(removal?.deleted).toEqual([]);
  });

  it("marks a set even without a copy of its logo", async () => {
    const { store, storage, steps } = fakes(card(5, { table: "card_set", key: null, sourceUrl: null }));
    await removeImage(store, storage, { kind: "set-logo", code: "s1" });
    expect(steps).toEqual(["mark 5 null"]);
  });

  it("changes nothing for an unknown card or one without a picture", async () => {
    for (const found of [null, card(1, { key: null, sourceUrl: null })]) {
      const { store, storage, steps } = fakes(found);
      expect(await removeImage(store, storage, target)).toBeNull();
      expect(steps).toEqual([]);
    }
  });
});

describe("restoreImage", () => {
  it("clears every removed holder of the file", async () => {
    const removed = { key: null, removedKey: KEY_A, removed: true };
    const { store, steps } = fakes(card(1, removed), [card(2, removed), card(3, { removed: false })]);
    await restoreImage(store, target);
    expect(steps).toEqual(["clear 1", "clear 2"]);
  });

  it("does nothing for a picture that was not removed", async () => {
    const { store, steps } = fakes(card(1));
    expect(await restoreImage(store, target)).toBeNull();
    expect(steps).toEqual([]);
  });
});

describe("image:takedown arguments", () => {
  it("takes exactly one target", () => {
    expect(parseArgs(["--card", "12"])).toEqual({ target: { kind: "card", id: 12 }, restore: false });
    expect(parseArgs(["--set-logo", "base1", "--restore"])).toEqual({
      target: { kind: "set-logo", code: "base1" },
      restore: true,
    });
    for (const args of [[], ["--card"], ["--card", "x"], ["--card", "1", "--set-logo", "a"], ["--set", "a"], ["--set-logo", "--x"]]) {
      expect(parseArgs(args)).toBeNull();
    }
  });

  it("refuses a database and storage on different sides, and names only the host", () => {
    expect(databaseHost("postgresql://user:secret@db.example.com:5432/x")).toBe("db.example.com");
    expect(isWrongStorage("db.example.com", "local")).toBe(true);
    expect(isWrongStorage("127.0.0.1", "local")).toBe(false);
    expect(isWrongStorage("db.example.com", "r2")).toBe(false);
    expect(isWrongStorage("127.0.0.1", "r2")).toBe(true);
  });
});
