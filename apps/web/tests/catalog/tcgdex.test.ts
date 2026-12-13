import { describe, expect, it, vi } from "vitest";
import { createTcgdexSource, USER_AGENT } from "../../src/lib/catalog/tcgdex.ts";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

function setup(responses: (Response | Error)[]) {
  const fetchFn = vi.fn(async () => {
    const next = responses.shift();
    if (!next) throw new Error("no response left");
    if (next instanceof Error) throw next;
    return next;
  });
  const sleeps: number[] = [];
  let clock = 0;
  const source = createTcgdexSource({
    fetchFn: fetchFn as unknown as typeof fetch,
    sleep: async (ms) => {
      sleeps.push(ms);
      clock += ms;
    },
    now: () => clock,
    minGapMs: 100,
    retryWaitMs: 500,
  });
  return { source, fetchFn, sleeps };
}

describe("TCGdex source", () => {
  it("sends the custom User-Agent", async () => {
    const { source, fetchFn } = setup([json([{ id: "base1", name: "Base Set" }])]);
    await source.listSets();
    const init = (fetchFn.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect((init.headers as Record<string, string>)["User-Agent"]).toBe(USER_AGENT);
  });

  it("keeps at least 100 ms between requests", async () => {
    const { source, sleeps } = setup([json([]), json({ id: "base1", name: "Base Set" })]);
    await source.listSets();
    await source.getSet("base1");
    expect(sleeps).toEqual([100]);
  });

  it("tries again after a server error and then succeeds", async () => {
    const { source, fetchFn } = setup([
      json({}, 503),
      new Error("network down"),
      json({ id: "base1-1", localId: "1", name: "Alakazam" }),
    ]);
    const card = await source.getCard("base1-1");
    expect(card.name).toBe("Alakazam");
    expect(fetchFn).toHaveBeenCalledTimes(3);
  });

  it("gives up after the retries and raises", async () => {
    const { source, fetchFn } = setup([json({}, 500), json({}, 500), json({}, 500), json({}, 500)]);
    await expect(source.getCard("x-1")).rejects.toThrow("HTTP 500");
    expect(fetchFn).toHaveBeenCalledTimes(4);
  });

  it("does not retry a missing item", async () => {
    const { source, fetchFn } = setup([json({}, 404)]);
    await expect(source.getCard("x-1")).rejects.toThrow("not found");
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
});
