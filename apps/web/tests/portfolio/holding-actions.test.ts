import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Shown } from "@/lib/portfolio/change";
import { type EditInput, HOLDING_MESSAGES as MESSAGES } from "@/lib/portfolio/holding";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";

const getSessionUser = vi.fn();
const getRate = vi.fn();
const revalidatePath = vi.fn();
/** The stored holding, as the reads find it. */
let stored: { condition: string | null; purchase_date: string } | null;
/** The rows a write returns, or a failure. */
let written: unknown[] | Error;
/** Every write: the statement and its values. */
let writes: { sql: string; values: unknown[] }[];

vi.mock("@/lib/auth-server/session", () => ({ getSessionUser: () => getSessionUser() }));
vi.mock("@/lib/db", () => ({
  withUser: async (_: string, run: (query: unknown) => unknown) =>
    run(async (sql: string, values: unknown[]) => {
      if (sql.startsWith("select")) return stored ? [stored] : [];
      writes.push({ sql, values });
      if (written instanceof Error) throw written;
      return written;
    }),
}));
vi.mock("@/lib/fx/rate", () => ({ usdVndRate: (...args: unknown[]) => getRate(...args) }));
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
/** "column = value" (or "column is null") from a write's text, on either side of `where`. */
function parts(side: "set" | "where", write = writes[0]) {
  const [before, after] = write.sql.replace(/ returning id$/, "").split(" where ");
  const text = side === "where" ? after : (before.split(" set ")[1] ?? "");
  return Object.fromEntries(
    text
      .split(side === "where" ? " and " : ", ")
      .filter(Boolean)
      .map((part) => {
        const [, column, at] = part.match(/^(\w+) (?:= \$(\d+)|is null)$/)!;
        return [column, at ? write.values[Number(at) - 1] : null];
      }),
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  writes = [];
  stored = { condition: "NM", purchase_date: "2026-01-10" };
  written = [{ id: HOLDING }];
  getSessionUser.mockResolvedValue({ id: "u1", email: "a@example.com", verified: true });
  getRate.mockResolvedValue(26_000);
});

describe("editHolding", () => {
  it("leaves an unchanged cost as stored", async () => {
    expect(await edit()).toEqual({ status: "ok" });
    expect(parts("set")).toEqual({ quantity: 3, condition: "LP" });
    expect(getRate).not.toHaveBeenCalled();
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio", "layout");
  });

  it("writes only while the holding is as shown", async () => {
    await edit();
    expect(parts("where")).toEqual({
      id: HOLDING,
      portfolio_id: PORTFOLIO,
      quantity: 1,
      condition: "NM",
      cost_currency: "USD",
      cost_usd: 10,
      cost_vnd: 250_000,
      override_currency: null,
    });
  });

  it("converts a changed cost at the purchase date's rate", async () => {
    await edit({ cost: "520000", costCurrency: "VND" });
    expect(getRate).toHaveBeenCalledWith(expect.anything(), "2026-01-10");
    expect(parts("set")).toEqual({
      quantity: 3,
      condition: "LP",
      cost_usd: 20,
      cost_vnd: 520_000,
      cost_currency: "VND",
    });
  });

  it("does not write an unchanged condition", async () => {
    await edit({ condition: "NM" });
    expect(parts("set")).toEqual({ quantity: 3 });
  });

  it("removes a cleared cost", async () => {
    await edit({ cost: "" });
    expect(parts("set")).toEqual({ quantity: 3, condition: "LP", cost_usd: null, cost_vnd: null, cost_currency: null });
  });

  it("converts a new manual price at today's rate (SCRUM-36)", async () => {
    await edit({ price: "15" });
    expect(getRate).toHaveBeenCalledWith(expect.anything(), new Date().toISOString().slice(0, 10));
    expect(parts("set")).toEqual({
      quantity: 3,
      condition: "LP",
      override_usd: 15,
      override_vnd: 390_000,
      override_currency: "USD",
    });
  });

  it("keeps an unchanged manual price, and matches on it", async () => {
    await edit({ price: "520000", priceCurrency: "VND" }, priced);
    expect(getRate).not.toHaveBeenCalled();
    expect(parts("set")).toEqual({ quantity: 3, condition: "LP" });
    expect(parts("where")).toMatchObject({ override_currency: "VND", override_usd: 20, override_vnd: 520_000 });
  });

  it("removes a cleared manual price without a rate", async () => {
    getRate.mockResolvedValue(null);
    await edit({ price: " " }, priced);
    expect(parts("set")).toEqual({
      quantity: 3,
      condition: "LP",
      override_usd: null,
      override_vnd: null,
      override_currency: null,
    });
  });

  it("refuses a manual price that is invalid or cannot be converted", async () => {
    expect(await edit({ price: "1,5" })).toEqual({ status: "error", errors: { price: MESSAGES.costUsd } });
    getRate.mockResolvedValue(null);
    expect(await edit({ price: "15" })).toEqual({ status: "error", errors: { price: MESSAGES.noPriceRate } });
    expect(writes).toEqual([]);
  });

  it("gives a graded card no condition", async () => {
    stored = { condition: null, purchase_date: "2026-01-10" };
    await edit({ condition: "" }, { quantity: 1, condition: null, cost: null, override: null });
    expect(parts("set")).not.toHaveProperty("condition");
    expect(parts("where")).toMatchObject({ condition: null, cost_currency: null });
  });

  it("refuses bad values without writing or reading the page again", async () => {
    expect(await edit({ quantity: "0", cost: "1.234" })).toEqual({
      status: "error",
      errors: { quantity: MESSAGES.quantity, cost: MESSAGES.costUsd },
    });
    expect(await edit({ condition: "Mint" })).toEqual({ status: "error", message: MESSAGES.condition });
    getRate.mockResolvedValue(null);
    expect(await edit({ cost: "11" })).toEqual({ status: "error", errors: { cost: MESSAGES.noRate } });
    expect(writes).toEqual([]);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("says whether the holding changed or is gone when nothing matched", async () => {
    written = [];
    expect(await edit()).toEqual({ status: "changed" });
    stored = null;
    expect(await edit()).toEqual({ status: "gone" });
  });

  it("reports a failed write", async () => {
    written = new Error("no");
    expect(await edit()).toEqual({ status: "error", message: PORTFOLIO_MESSAGES.failed });
  });

  it("refuses an unverified collector and sends a signed-out one to sign in", async () => {
    getSessionUser.mockResolvedValue({ id: "u1", email: "a@example.com", verified: false });
    expect(await edit()).toEqual({ status: "error", message: MESSAGES.unverifiedChange });
    getSessionUser.mockResolvedValue(null);
    await expect(edit()).rejects.toThrow("REDIRECT /sign-in?next=");
    expect(writes).toEqual([]);
  });
});

describe("removeHolding", () => {
  it("deletes the holding as shown", async () => {
    expect(await removeHolding(PORTFOLIO, HOLDING, shown)).toEqual({ status: "ok" });
    expect(writes[0].sql).toMatch(/^delete from public\.holding where /);
    expect(parts("where")).toMatchObject({ id: HOLDING, quantity: 1 });
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio", "layout");
  });

  it("does not delete a holding that changed", async () => {
    written = [];
    expect(await removeHolding(PORTFOLIO, HOLDING, shown)).toEqual({ status: "changed" });
  });

  it("treats an id that is not one as gone, without a query", async () => {
    expect(await removeHolding(PORTFOLIO, "1 or 1", shown)).toEqual({ status: "gone" });
    expect(writes).toEqual([]);
  });
});
