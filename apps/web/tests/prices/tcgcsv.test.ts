import { describe, expect, it, vi } from "vitest";
import { createTcgcsvSource, TCGCSV_USER_AGENT } from "../../src/lib/prices/tcgcsv.ts";

function sourceWith(answers: Record<string, () => Response>) {
  const agents: string[] = [];
  const sleeps: number[] = [];
  const fetchFn = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    agents.push((init?.headers as Record<string, string>)["User-Agent"]);
    return answers[String(url).replace("https://tcgcsv.com/", "")]();
  });
  const source = createTcgcsvSource({
    fetchFn: fetchFn as typeof fetch,
    sleep: async (ms) => void sleeps.push(ms),
    now: () => 0,
  });
  return { source, agents, sleeps, fetchFn };
}

const ok = (results: unknown) => () => Response.json({ success: true, errors: [], results });

describe("TCGCSV source", () => {
  it("gives the UTC date of the data", async () => {
    const { source } = sourceWith({
      "last-updated.txt": () => new Response("2026-12-15T23:30:00-0200\n"),
    });
    expect(await source.dataDate()).toBe("2026-12-16");
  });

  it("rejects a date it cannot read", async () => {
    const { source } = sourceWith({ "last-updated.txt": () => new Response("soon") });
    await expect(source.dataDate()).rejects.toThrow("not a date");
  });

  it("lists the Pokémon groups and their prices, politely", async () => {
    const { source, agents, sleeps } = sourceWith({
      "tcgplayer/3/groups": ok([{ groupId: 604, name: "Base Set" }]),
      "tcgplayer/3/604/prices": ok([
        { productId: 42346, marketPrice: 75.97, subTypeName: "Holofoil" },
        { productId: 42347, marketPrice: null, subTypeName: "Normal" },
        { productId: "bad", marketPrice: 1, subTypeName: "Normal" },
      ]),
    });
    expect(await source.listGroups()).toEqual([{ id: 604, name: "Base Set" }]);
    expect(await source.getPrices(604)).toEqual([
      { productId: 42346, finish: "Holofoil", marketPriceUsd: 75.97 },
      { productId: 42347, finish: "Normal", marketPriceUsd: null },
    ]);
    expect(agents).toEqual([TCGCSV_USER_AGENT, TCGCSV_USER_AGENT]);
    // The second request waits out the gap.
    expect(sleeps).toEqual([100]);
  });

  it("retries a server error and then fails", async () => {
    const { source, fetchFn } = sourceWith({
      "tcgplayer/3/groups": () => new Response("", { status: 503 }),
    });
    await expect(source.listGroups()).rejects.toThrow("HTTP 503");
    expect(fetchFn).toHaveBeenCalledTimes(4);
  });

  it("fails on an answer that reports no success", async () => {
    const { source } = sourceWith({
      "tcgplayer/3/groups": () => Response.json({ success: false, results: [] }),
    });
    await expect(source.listGroups()).rejects.toThrow("unexpected answer");
  });

  it("gives up on a request that hangs", async () => {
    const hang = ((_url: string | URL | Request, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("timed out")));
      })) as typeof fetch;
    // AbortSignal.timeout does not keep Node running by itself.
    const alive = setTimeout(() => {}, 5000);
    const source = createTcgcsvSource({
      fetchFn: hang,
      timeoutMs: 5,
      retries: 1,
      sleep: async () => {},
    });
    await expect(source.listGroups()).rejects.toThrow("timed out");
    clearTimeout(alive);
  });
});
