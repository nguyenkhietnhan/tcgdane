import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Shown } from "@/lib/portfolio/change";
import { type EditInput, HOLDING_MESSAGES as MESSAGES } from "@/lib/portfolio/holding";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";

const getUser = vi.fn();
const getRate = vi.fn();
const revalidatePath = vi.fn();
/** The stored holding, as the reads find it. */
let stored: { condition: string | null; purchase_date: string } | null;
/** What a write answers with. */
let written: { data: unknown[] | null; error: { code: string } | null };
/** Every filter and write, for the assertions. */
let calls: unknown[][];

function query() {
  const builder: Record<string, unknown> = {
    then: (resolve: (value: unknown) => void) => resolve(written),
    maybeSingle: async () => ({ data: stored, error: null }),
  };
  for (const name of ["select", "eq", "filter", "update", "delete"]) {
    builder[name] = (...args: unknown[]) => {
      calls.push([name, ...args]);
      return builder;
    };
  }
  return builder;
}

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser }, from: query }),
}));
vi.mock("@/lib/fx/rate-supabase", () => ({ getUsdVndRate: (...args: unknown[]) => getRate(...args) }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));

import { editHolding, removeHolding } from "@/app/portfolio/[id]/actions";

const PORTFOLIO = "10000000-0000-0000-0000-00000000000a";
const HOLDING = "20000000-0000-0000-0000-00000000000b";
const shown: Shown = { quantity: 1, condition: "NM", cost: { usd: 10, vnd: 250_000, currency: "USD" }, override: null };
const priced: Shown = { ...shown, override: { usd: 20, vnd: 520_000, currency: "VND" } };
const input = (extra: Partial<EditInput> = {}): EditInput => ({
  quantity: "3",
  condition: "LP",
  cost: "10",
  costCurrency: "USD",
  price: "",
  priceCurrency: "USD",
  ...extra,
});
const edit = (extra: Partial<EditInput> = {}, seen: Shown = shown) =>
  editHolding(PORTFOLIO, HOLDING, seen, input(extra));
const writes = (name: string) => calls.filter((c) => c[0] === name).map((c) => c[1]);

beforeEach(() => {
  vi.resetAllMocks();
  calls = [];
  stored = { condition: "NM", purchase_date: "2026-01-10" };
  written = { data: [{ id: HOLDING }], error: null };
  getUser.mockResolvedValue({ data: { user: { id: "u1", email_confirmed_at: "2026-01-01" } }, error: null });
  getRate.mockResolvedValue(26_000);
});

describe("editHolding", () => {
  it("leaves an unchanged cost as stored", async () => {
    expect(await edit()).toEqual({ status: "ok" });
    expect(writes("update")).toEqual([{ quantity: 3, condition: "LP" }]);
    expect(getRate).not.toHaveBeenCalled();
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio", "layout");
  });

  it("writes only while the holding is as shown", async () => {
    await edit();
    expect(calls.filter((c) => c[0] === "filter").map((c) => c.slice(1))).toEqual([
      ["id", "eq", HOLDING],
      ["portfolio_id", "eq", PORTFOLIO],
      ["quantity", "eq", 1],
      ["condition", "eq", "NM"],
      ["cost_currency", "eq", "USD"],
      ["cost_usd", "eq", 10],
      ["cost_vnd", "eq", 250_000],
      ["override_currency", "is", null],
    ]);
  });

  it("converts a changed cost at the purchase date's rate", async () => {
    await edit({ cost: "520000", costCurrency: "VND" });
    expect(getRate).toHaveBeenCalledWith(expect.anything(), "2026-01-10");
    expect(writes("update")).toEqual([
      { quantity: 3, condition: "LP", cost_usd: 20, cost_vnd: 520_000, cost_currency: "VND" },
    ]);
  });

  it("does not write an unchanged condition", async () => {
    await edit({ condition: "NM" });
    expect(writes("update")).toEqual([{ quantity: 3 }]);
  });

  it("removes a cleared cost", async () => {
    await edit({ cost: "" });
    expect(writes("update")).toEqual([
      { quantity: 3, condition: "LP", cost_usd: null, cost_vnd: null, cost_currency: null },
    ]);
  });

  it("converts a new manual price at today's rate (SCRUM-36)", async () => {
    await edit({ price: "15" });
    expect(getRate).toHaveBeenCalledWith(expect.anything(), new Date().toISOString().slice(0, 10));
    expect(writes("update")).toEqual([
      { quantity: 3, condition: "LP", override_usd: 15, override_vnd: 390_000, override_currency: "USD" },
    ]);
  });

  it("keeps an unchanged manual price, and filters on it", async () => {
    await edit({ price: "520000", priceCurrency: "VND" }, priced);
    expect(getRate).not.toHaveBeenCalled();
    expect(writes("update")).toEqual([{ quantity: 3, condition: "LP" }]);
    expect(calls).toContainEqual(["filter", "override_currency", "eq", "VND"]);
    expect(calls).toContainEqual(["filter", "override_usd", "eq", 20]);
    expect(calls).toContainEqual(["filter", "override_vnd", "eq", 520_000]);
  });

  it("removes a cleared manual price without a rate", async () => {
    getRate.mockResolvedValue(null);
    await edit({ price: " " }, priced);
    expect(writes("update")).toEqual([
      { quantity: 3, condition: "LP", override_usd: null, override_vnd: null, override_currency: null },
    ]);
  });

  it("refuses a manual price that is invalid or cannot be converted", async () => {
    expect(await edit({ price: "1,5" })).toEqual({ status: "error", errors: { price: MESSAGES.costUsd } });
    getRate.mockResolvedValue(null);
    expect(await edit({ price: "15" })).toEqual({ status: "error", errors: { price: MESSAGES.noPriceRate } });
    expect(writes("update")).toEqual([]);
  });

  it("gives a graded card no condition", async () => {
    stored = { condition: null, purchase_date: "2026-01-10" };
    await edit({ condition: "" }, { quantity: 1, condition: null, cost: null, override: null });
    expect(writes("update")[0]).not.toHaveProperty("condition");
    expect(calls).toContainEqual(["filter", "condition", "is", null]);
    expect(calls).toContainEqual(["filter", "cost_currency", "is", null]);
  });

  it("refuses bad values without writing or reading the page again", async () => {
    expect(await edit({ quantity: "0", cost: "1.234" })).toEqual({
      status: "error",
      errors: { quantity: MESSAGES.quantity, cost: MESSAGES.costUsd },
    });
    expect(await edit({ condition: "Mint" })).toEqual({ status: "error", message: MESSAGES.condition });
    getRate.mockResolvedValue(null);
    expect(await edit({ cost: "11" })).toEqual({ status: "error", errors: { cost: MESSAGES.noRate } });
    expect(writes("update")).toEqual([]);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("says whether the holding changed or is gone when nothing matched", async () => {
    written = { data: [], error: null };
    expect(await edit()).toEqual({ status: "changed" });
    stored = null;
    expect(await edit()).toEqual({ status: "gone" });
  });

  it("reports a failed write", async () => {
    written = { data: null, error: { code: "X" } };
    expect(await edit()).toEqual({ status: "error", message: PORTFOLIO_MESSAGES.failed });
  });

  it("refuses an unverified collector and sends a signed-out one to sign in", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    expect(await edit()).toEqual({ status: "error", message: MESSAGES.unverifiedChange });
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(edit()).rejects.toThrow("REDIRECT /sign-in?next=");
    expect(writes("update")).toEqual([]);
  });
});

describe("removeHolding", () => {
  it("deletes the holding as shown", async () => {
    expect(await removeHolding(PORTFOLIO, HOLDING, shown)).toEqual({ status: "ok" });
    expect(calls).toContainEqual(["delete"]);
    expect(calls).toContainEqual(["filter", "quantity", "eq", 1]);
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio", "layout");
  });

  it("does not delete a holding that changed", async () => {
    written = { data: [], error: null };
    expect(await removeHolding(PORTFOLIO, HOLDING, shown)).toEqual({ status: "changed" });
  });

  it("treats an id that is not one as gone, without a query", async () => {
    expect(await removeHolding(PORTFOLIO, "1 or 1", shown)).toEqual({ status: "gone" });
    expect(calls).toEqual([]);
  });
});
