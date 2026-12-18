import { describe, expect, it, vi } from "vitest";
import { createCurrencyApiSource } from "@/lib/fx/currency-api";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function source(answer: (url: string) => Response) {
  const fetchFn = vi.fn(async (url: string | URL | Request) => answer(String(url)));
  return {
    api: createCurrencyApiSource({ fetchFn, sleep: async () => {}, minGapMs: 0 }),
    fetchFn,
  };
}

const good = { date: "2024-03-06", usd: { vnd: 24803.9 } };

describe("currency-api source", () => {
  it("reads a day's rate from the CDN", async () => {
    const { api, fetchFn } = source(() => json(good));
    expect(await api.rateOn("2024-03-06")).toBe(24803.9);
    expect(fetchFn.mock.calls[0][0]).toBe(
      "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@2024-03-06/v1/currencies/usd.min.json",
    );
  });

  it("uses the mirror when the CDN fails", async () => {
    const { api } = source((url) => (url.includes("jsdelivr") ? json({}, 500) : json(good)));
    expect(await api.rateOn("2024-03-06")).toBe(24803.9);
  });

  it("uses the mirror when the CDN file is unusable", async () => {
    const { api } = source((url) => json(url.includes("jsdelivr") ? { date: "2024-03-06" } : good));
    expect(await api.rateOn("2024-03-06")).toBe(24803.9);
  });

  it("answers null only when both hosts have no such day", async () => {
    const { api } = source(() => json({}, 404));
    expect(await api.rateOn("2024-03-01")).toBeNull();
  });

  it("fails when one host is down and the other has no such day", async () => {
    const { api } = source((url) => json({}, url.includes("jsdelivr") ? 500 : 404));
    await expect(api.rateOn("2024-03-06")).rejects.toThrow("HTTP 500");
  });

  it.each(["26000", null])("refuses the rate %s", async (vnd) => {
    const { api } = source(() => json({ date: "2024-03-06", usd: { vnd } }));
    await expect(api.rateOn("2024-03-06")).rejects.toThrow("unexpected answer");
  });

  const answering = (vnd: number) => json({ date: "2024-03-06", usd: { vnd } });

  it.each([20_000, 35_000])("accepts the bound %s", async (vnd) => {
    const { api } = source(() => answering(vnd));
    expect(await api.rateOn("2024-03-06")).toBe(vnd);
  });

  it.each([-1, 0, 1, 2.6, 19_999.99, 35_000.01])(
    "refuses the implausible rate %s, naming it",
    async (vnd) => {
      const { api } = source(() => answering(vnd));
      await expect(api.rateOn("2024-03-06")).rejects.toThrow(
        `2024-03-06: rate ${vnd} outside 20000-35000`,
      );
    },
  );

  it("uses the mirror when the CDN rate is implausible", async () => {
    const { api } = source((url) => (url.includes("jsdelivr") ? answering(1) : json(good)));
    expect(await api.rateOn("2024-03-06")).toBe(24803.9);
  });

  it("fails when one host is implausible and the other has no such day", async () => {
    const { api } = source((url) => (url.includes("jsdelivr") ? answering(2.6) : json({}, 404)));
    await expect(api.rateOn("2024-03-06")).rejects.toThrow("rate 2.6 outside");
  });

  it("refuses a file for another day", async () => {
    const { api } = source(() => json({ ...good, date: "2024-03-07" }));
    await expect(api.rateOn("2024-03-06")).rejects.toThrow("unexpected answer");
  });

  it("reads the latest date", async () => {
    const { api } = source(() => json(good));
    expect(await api.latestDate()).toBe("2024-03-06");
  });
});
