import { describe, expect, it } from "vitest";
import { EXIT_DONE, EXIT_FAILED, exitCodeFor, parseSetIds } from "../../src/lib/catalog/cli.ts";
import { runImport, type Summary } from "../../src/lib/catalog/import.ts";
import type { CatalogSource } from "../../src/lib/catalog/tcgdex.ts";

describe("--set arguments", () => {
  it("accepts none, one or several sets", () => {
    expect(parseSetIds([])).toEqual([]);
    expect(parseSetIds(["--set", "base1"])).toEqual(["base1"]);
    expect(parseSetIds(["--set", "base1", "--set", "sv03.5"])).toEqual(["base1", "sv03.5"]);
  });

  it("refuses anything else", () => {
    expect(parseSetIds(["--bogus"])).toBeNull();
    expect(parseSetIds(["--set"])).toBeNull();
    expect(parseSetIds(["--set", "--set", "x"])).toBeNull();
    expect(parseSetIds(["base1"])).toBeNull();
  });
});

describe("exit status", () => {
  const summary = (failures: Summary["failures"]) => ({ failures }) as Summary;

  it("is 0 when nothing failed and 1 when something did", () => {
    expect(exitCodeFor(summary([]))).toBe(EXIT_DONE);
    expect(exitCodeFor(summary([{ what: "card a-1", reason: "x" }]))).toBe(EXIT_FAILED);
  });
});

describe("cards that share a number", () => {
  it("stay separate cards", async () => {
    const written: string[] = [];
    const source: CatalogSource = {
      listSets: async () => [{ id: "a", name: "A" }],
      getSet: async () => ({
        id: "a",
        name: "A",
        serie: { id: "sv" },
        cards: [
          { id: "a-1", localId: "1", name: "One" },
          { id: "a-1b", localId: "1", name: "One again" },
        ],
      }),
      getCard: async (id) => ({ id, localId: "1", name: id }),
    };
    await runImport({
      source,
      writer: {
        writeSet: async () => "added",
        writeCard: async (row) => {
          written.push(`${row.key}:${row.number}`);
          return "added";
        },
      },
    });
    expect(written).toEqual(["a-1:1", "a-1b:1"]);
  });
});
