import { beforeEach, describe, expect, it, vi } from "vitest";
import { HOLDING_MESSAGES as MESSAGES, type HoldingInput } from "@/lib/portfolio/holding";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";

const getSessionUser = vi.fn();
const save = vi.fn();
const getRate = vi.fn();
const revalidatePath = vi.fn();
/** The card's variant as the read finds it, or none. */
let variant: { grade_company: string | null } | null;
/** Every statement with its values, and who it ran as. */
let calls: { user: string; sql: string; values: unknown[] }[];

vi.mock("@/lib/auth-server/session", () => ({ getSessionUser: () => getSessionUser() }));
vi.mock("@/lib/db", () => ({
  withUser: async (user: string, run: (query: unknown) => unknown) =>
    run(async (sql: string, values: unknown[]) => {
      calls.push({ user, sql, values });
      if (sql.includes("add_holding")) return [{ result: await save(values) }];
      return variant ? [variant] : [];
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

import { addHolding } from "@/app/cards/[id]/actions";

const PORTFOLIO = "10000000-0000-0000-0000-00000000000a";
const input = (extra: Partial<HoldingInput> = {}): HoldingInput => ({
  portfolioId: PORTFOLIO,
  variantId: "5",
  condition: "NM",
  quantity: "2",
  purchaseDate: "2026-01-10",
  today: "2026-01-10",
  cost: "10",
  costCurrency: "USD",
  ...extra,
});
const verified = { id: "u1", email: "a@example.com", verified: true };
const saved = () => calls.filter((c) => c.sql.includes("add_holding"));

beforeEach(() => {
  vi.resetAllMocks();
  calls = [];
  variant = { grade_company: null };
  getSessionUser.mockResolvedValue(verified);
  getRate.mockResolvedValue(26_000);
  save.mockResolvedValue({ status: "added", quantity: 2 });
});

describe("addHolding", () => {
  it("saves both amounts at the purchase date's rate, as the signed-in collector", async () => {
    expect(await addHolding(7, input())).toEqual({ status: "added" });
    expect(getRate).toHaveBeenCalledWith(expect.anything(), "2026-01-10");
    expect(saved()).toEqual([
      { user: "u1", sql: expect.any(String), values: [PORTFOLIO, 5, "NM", 2, "2026-01-10", 10, 260_000, "USD"] },
    ]);
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio", "layout");
  });

  it("needs no rate without a cost, and no condition for a graded variant", async () => {
    variant = { grade_company: "PSA" };
    getRate.mockResolvedValue(null);
    expect(await addHolding(7, input({ cost: "" }))).toEqual({ status: "added" });
    expect(saved()[0].values).toEqual([PORTFOLIO, 5, null, 2, "2026-01-10", null, null, null]);
  });

  it("refuses a cost when no rate is stored", async () => {
    getRate.mockResolvedValue(null);
    expect(await addHolding(7, input())).toEqual({ status: "error", errors: { cost: MESSAGES.noRate } });
    expect(saved()).toEqual([]);
  });

  it("sends a signed-out caller to sign in, back to the card", async () => {
    getSessionUser.mockResolvedValue(null);
    await expect(addHolding(7, input())).rejects.toThrow("REDIRECT /sign-in?next=%2Fcards%2F7");
    expect(calls).toEqual([]);
  });

  it("saves nothing for an unverified collector", async () => {
    getSessionUser.mockResolvedValue({ ...verified, verified: false });
    expect(await addHolding(7, input())).toEqual({ status: "error", message: MESSAGES.unverified });
    expect(calls).toEqual([]);
  });

  it("refuses a variant that is not this card's", async () => {
    variant = null;
    expect(await addHolding(7, input())).toEqual({ status: "error", message: MESSAGES.variant });
    expect(calls[0].values).toEqual([5, 7]);
    expect(saved()).toEqual([]);
  });

  it("refuses an unknown condition and invalid fields", async () => {
    expect(await addHolding(7, input({ condition: "XX" }))).toEqual({ status: "error", message: MESSAGES.condition });
    expect(await addHolding(7, input({ quantity: "0" }))).toEqual({
      status: "error",
      errors: { quantity: MESSAGES.quantity },
    });
    expect(saved()).toEqual([]);
  });

  it.each([
    ["gone", { status: "error", message: PORTFOLIO_MESSAGES.gone }],
    ["refused", { status: "error", message: PORTFOLIO_MESSAGES.failed }],
    ["too_many", { status: "error", errors: { quantity: MESSAGES.tooMany } }],
    ["merged", { status: "merged" }],
  ])("reports %s", async (status, expected) => {
    save.mockResolvedValue({ status });
    expect(await addHolding(7, input())).toEqual(expected);
  });

  it("says the change was not saved when the database or the sign-in check fails", async () => {
    save.mockRejectedValue(Object.assign(new Error("denied"), { code: "42501" }));
    expect(await addHolding(7, input())).toEqual({ status: "error", message: PORTFOLIO_MESSAGES.failed });
    getSessionUser.mockRejectedValue(new Error("down"));
    expect(await addHolding(7, input())).toEqual({ status: "error", message: PORTFOLIO_MESSAGES.failed });
  });
});
