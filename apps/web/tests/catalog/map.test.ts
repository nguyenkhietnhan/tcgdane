import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isPhysicalSet, mapCard, mapSet, mapVariants } from "../../src/lib/catalog/map.ts";
import type { CardDetail, SetDetail } from "../../src/lib/catalog/tcgdex.ts";

function fixture<T>(name: string): T {
  return JSON.parse(readFileSync(path.join(__dirname, "fixtures", name), "utf8")) as T;
}

const bare = (extra: Partial<CardDetail> = {}): CardDetail => ({
  id: "t-1",
  localId: "1",
  name: "Test",
  ...extra,
});

describe("set mapping", () => {
  it("maps code, name and release date", () => {
    expect(mapSet(fixture<SetDetail>("set-base1.json"))).toEqual({
      code: "base1",
      name: "Base Set",
      releaseDate: "1999-01-09",
    });
  });

  it("skips Pocket sets and keeps physical ones", () => {
    expect(isPhysicalSet(fixture<SetDetail>("set-A1.json"))).toBe(false);
    expect(isPhysicalSet(fixture<SetDetail>("set-base1.json"))).toBe(true);
  });
});

describe("card mapping", () => {
  it("maps number, rarity and image address", () => {
    const row = mapCard(fixture<CardDetail>("card-sv03.5-001.json"), "sv03.5");
    expect(row).toMatchObject({
      setCode: "sv03.5",
      key: "sv03.5-001",
      number: "001",
      tcgdexCardId: "sv03.5-001",
    });
    expect(row.imageUrl).toMatch(/\/high\.webp$/);
  });

  it("stores no image address when the source has none", () => {
    expect(mapCard(bare({ rarity: "Rare" }), "t").imageUrl).toBeNull();
  });

  it("stores no rarity when the source has none", () => {
    expect(mapCard(bare({ image: "https://x/y" }), "t").rarity).toBeNull();
  });
});

describe("variant mapping", () => {
  it("gives one variant per finish with the product ID from pricing", () => {
    const variants = mapVariants(fixture<CardDetail>("card-sv03.5-001.json"));
    expect(variants.map((v) => v.finish)).toEqual(["Normal", "Reverse Holofoil"]);
    expect(variants.every((v) => v.tcgplayerProductId === 502552)).toBe(true);
  });

  it("makes three variants for three finishes", () => {
    const variants = mapVariants(
      bare({ variants: { normal: true, holo: true, reverse: true } }),
    );
    expect(variants.map((v) => v.finish)).toEqual(["Normal", "Holofoil", "Reverse Holofoil"]);
  });

  it("collapses repeated holo details into one Holofoil and keeps 1st Edition apart", () => {
    const variants = mapVariants(fixture<CardDetail>("card-base1-4.json"));
    expect(variants.map((v) => v.finish)).toEqual(["Holofoil", "1st Edition"]);
    expect(variants[0].tcgplayerProductId).toBe(42382);
  });

  it("reads the product ID from the variant details when pricing lacks it", () => {
    const variants = mapVariants(
      bare({
        variants: { normal: true },
        variants_detailed: [{ type: "normal", thirdParty: { tcgplayer: 123 } }],
      }),
    );
    expect(variants).toEqual([{ finish: "Normal", tcgplayerProductId: 123 }]);
  });

  it("never gives a finish another finish's product ID", () => {
    const variants = mapVariants(
      bare({
        variants: { normal: true, reverse: true },
        variants_detailed: [
          { type: "reverse", thirdParty: { tcgplayer: 222 } },
          { type: "holo", thirdParty: { tcgplayer: 444 } },
        ],
      }),
    );
    expect(variants).toEqual([
      { finish: "Normal", tcgplayerProductId: null },
      { finish: "Reverse Holofoil", tcgplayerProductId: 222 },
    ]);
  });

  it("uses the one product ID when every detail agrees on it (one product, several finishes)", () => {
    const variants = mapVariants(
      bare({
        variants: { normal: true, holo: true },
        variants_detailed: [{ type: "reverse", thirdParty: { tcgplayer: 333 } }],
      }),
    );
    expect(variants.map((v) => v.tcgplayerProductId)).toEqual([333, 333]);
  });

  it("leaves the product ID empty when the source has none", () => {
    expect(mapVariants(bare({ variants: { holo: true } }))).toEqual([
      { finish: "Holofoil", tcgplayerProductId: null },
    ]);
  });

  it("gives one Normal variant when the source lists no finish", () => {
    expect(mapVariants(bare())).toEqual([{ finish: "Normal", tcgplayerProductId: null }]);
    expect(mapVariants(bare({ variants: {} }))).toEqual([
      { finish: "Normal", tcgplayerProductId: null },
    ]);
  });
});
