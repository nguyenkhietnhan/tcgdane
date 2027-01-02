import { describe, expect, it } from "vitest";
import { createPgWriter } from "../../src/lib/catalog/writer.ts";
import { jobSecrets, type Query } from "../../src/lib/jobs-db.ts";

function writerWith(result: unknown) {
  const calls: unknown[][] = [];
  const query = (async (_: string, values?: unknown[]) => {
    calls.push(values ?? []);
    return [{ result }];
  }) as Query;
  return { writer: createPgWriter(query), calls };
}

describe("catalog writer", () => {
  it("sends a set to its function", async () => {
    const { writer, calls } = writerWith("added");
    expect(await writer.writeSet({ code: "ex1", name: "Ruby", releaseDate: null, era: null })).toBe("added");
    expect(calls).toEqual([["ex1", "Ruby", null, null]]);
  });

  it("sends each variant's product ID and the IDs to clear", async () => {
    const { writer, calls } = writerWith("updated");
    await writer.writeCard({
      setCode: "ex1",
      key: "ex1-5",
      name: "Delcatty",
      number: "5",
      rarity: null,
      imageUrl: null,
      tcgdexCardId: "ex1-5",
      variants: [
        { finish: "Normal", tcgplayerProductId: null, rejectedProductIds: [477377] },
        { finish: "Holofoil", tcgplayerProductId: 222, productIdFromPrice: true },
      ],
    });

    expect(JSON.parse(String(calls[0][0])).variants).toEqual([
      { finish: "Normal", tcgplayer_product_id: null, tcgplayer_id_from_price: false, rejected_tcgplayer_product_ids: [477377] },
      { finish: "Holofoil", tcgplayer_product_id: 222, tcgplayer_id_from_price: true, rejected_tcgplayer_product_ids: [] },
    ]);
  });

  it("refuses an unexpected answer", async () => {
    const { writer } = writerWith(null);
    await expect(writer.writeSet({ code: "ex1", name: "Ruby", releaseDate: null, era: null })).rejects.toThrow("unexpected");
  });
});

describe("jobSecrets", () => {
  it("names the address and its password", () => {
    expect(jobSecrets("postgres://u:p%40ss@h:5432/d")).toEqual(["postgres://u:p%40ss@h:5432/d", "p@ss"]);
    expect(jobSecrets("not a url")).toEqual(["not a url"]);
  });
});
