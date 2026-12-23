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
      era: "Base",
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

describe("plain printing", () => {
  type Detail = NonNullable<CardDetail["variants_detailed"]>[number];
  const detail = (type: string, id: number, extra: Partial<Detail> = {}): Detail => ({
    type,
    thirdParty: { tcgplayer: id },
    ...extra,
  });
  const stamped = { stamp: ["winner"] };
  const ids = (card: Partial<CardDetail>) =>
    mapVariants(bare(card)).map((v) => v.tcgplayerProductId);
  const priced = (tcgplayer: Record<string, unknown>) => ({ pricing: { tcgplayer } });

  it("takes the plain printing over a stamped one listed first", () => {
    expect(
      ids({
        variants: { normal: true },
        variants_detailed: [detail("normal", 111, stamped), detail("normal", 222)],
      }),
    ).toEqual([222]);
  });

  it("gives no ID when a finish has only other printings, and borrows none", () => {
    expect(
      ids({
        variants: { normal: true, holo: true },
        variants_detailed: [detail("holo", 111, stamped), detail("normal", 222)],
      }),
    ).toEqual([222, null]);
  });

  it.each([
    ["another subtype", { subtype: "shadowless" }],
    ["another size", { size: "jumbo" }],
    ["a Poké Ball foil", { foil: "pokeball" }],
    ["a Master Ball foil", { foil: "masterball" }],
    ["an energy pattern foil", { foil: "energy" }],
    ["a Team Rocket pattern foil", { foil: "team-rocket" }],
  ])("treats %s as another printing", (_, extra) => {
    expect(
      ids({ variants: { reverse: true }, variants_detailed: [detail("reverse", 111, extra)] }),
    ).toEqual([null]);
  });

  it("treats unlimited, standard and cosmos foil as plain", () => {
    expect(
      ids({
        variants: { holo: true },
        variants_detailed: [
          detail("holo", 111, { subtype: "unlimited", size: "standard", foil: "cosmos" }),
          detail("holo", 222, { foil: "masterball" }),
        ],
      }),
    ).toEqual([111]);
  });

  it("gives no ID when plain entries name different products", () => {
    expect(
      ids({
        variants: { normal: true },
        variants_detailed: [detail("normal", 111), detail("normal", 222)],
      }),
    ).toEqual([null]);
  });

  it("reads the old-set price names, also when only stamped entries carry the ID", () => {
    expect(
      ids({
        variants: { normal: true, holo: true },
        variants_detailed: [detail("normal", 111, stamped), detail("holo", 222, stamped)],
        ...priced({ unlimited: { productId: 111 }, "unlimited-holofoil": { productId: 222 } }),
      }),
    ).toEqual([111, 222]);
  });

  it("maps a card with no detailed entries from its prices", () => {
    expect(ids({ variants: { holo: true }, ...priced({ holofoil: { productId: 111 } }) })).toEqual([
      111,
    ]);
  });

  it("leaves 1st Edition and W Promo as before, with nothing rejected", () => {
    const variants = mapVariants(
      bare({
        variants: { firstEdition: true, wPromo: true },
        variants_detailed: [
          detail("normal", 111, { stamp: ["1st-edition"] }),
          detail("normal", 111, { stamp: ["w-promo"] }),
        ],
      }),
    );
    expect(variants).toEqual([
      { finish: "1st Edition", tcgplayerProductId: 111 },
      { finish: "W Promo", tcgplayerProductId: 111 },
    ]);
  });

  it("reports the IDs that belong only to other printings", () => {
    const variants = mapVariants(
      bare({
        variants: { normal: true },
        variants_detailed: [
          detail("normal", 111, stamped),
          detail("normal", 222),
          detail("holo", 333, { subtype: "shadowless" }),
        ],
      }),
    );
    expect(variants[0].rejectedProductIds).toEqual([111, 333]);
  });

  it("keeps a stored 1st Edition shared product when a later run has no prices", () => {
    const variants = mapVariants(
      bare({
        variants: { normal: true },
        variants_detailed: [detail("normal", 111, { stamp: ["1st-edition"] })],
      }),
    );
    expect(variants).toEqual([{ finish: "Normal", tcgplayerProductId: null }]);
  });

  it("still rejects a shadowless 1st Edition product", () => {
    const variants = mapVariants(
      bare({
        variants: { normal: true },
        variants_detailed: [
          detail("normal", 111, { subtype: "shadowless", stamp: ["1st-edition"] }),
        ],
      }),
    );
    expect(variants[0].rejectedProductIds).toEqual([111]);
  });

  it("never rejects an ID a plain entry names or the variant was given", () => {
    const variants = mapVariants(
      bare({
        variants: { normal: true },
        variants_detailed: [
          detail("normal", 111, stamped),
          detail("reverse", 111),
          detail("normal", 222, stamped),
        ],
        ...priced({ normal: { productId: 222 } }),
      }),
    );
    expect(variants).toEqual([
      { finish: "Normal", tcgplayerProductId: 222, productIdFromPrice: true },
    ]);
  });

  it("marks only the IDs that the price data names", () => {
    const variants = mapVariants(
      bare({
        variants: { normal: true, holo: true },
        variants_detailed: [detail("holo", 333)],
        ...priced({ normal: { productId: 222 } }),
      }),
    );
    expect(variants).toEqual([
      { finish: "Normal", tcgplayerProductId: 222, productIdFromPrice: true },
      { finish: "Holofoil", tcgplayerProductId: 333 },
    ]);
  });
});
