import { describe, expect, it } from "vitest";
import { createSupabaseWriter } from "../../src/lib/catalog/writer.ts";

describe("catalog writer", () => {
  it("sends each variant's product ID and the IDs to clear", async () => {
    const bodies: unknown[] = [];
    const fetchFn = (async (_: string | URL | Request, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)));
      return Response.json("updated");
    }) as typeof fetch;
    const writer = createSupabaseWriter("http://db.test", "key", fetchFn);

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

    expect(bodies).toEqual([
      {
        p_card: expect.objectContaining({
          variants: [
            {
              finish: "Normal",
              tcgplayer_product_id: null,
              tcgplayer_id_from_price: false,
              rejected_tcgplayer_product_ids: [477377],
            },
            {
              finish: "Holofoil",
              tcgplayer_product_id: 222,
              tcgplayer_id_from_price: true,
              rejected_tcgplayer_product_ids: [],
            },
          ],
        }),
      },
    ]);
  });
});
