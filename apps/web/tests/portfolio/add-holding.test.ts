import { beforeEach, describe, expect, it, vi } from "vitest";
import { HOLDING_MESSAGES as MESSAGES, type HoldingInput } from "@/lib/portfolio/holding";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";

const getUser = vi.fn();
const rpc = vi.fn();
const getRate = vi.fn();
const revalidatePath = vi.fn();
/** Answers of the reads and writes, by "table.operation". */
let answers: Record<string, { data?: unknown; error: unknown }>;
/** Every filter and write, for the assertions. */
let calls: unknown[][];

/** A stand-in for the query builder: records what is asked and answers by table and operation. */
function query(table: string) {
  let operation = "select";
  const answer = () => answers[`${table}.${operation}`] ?? { data: [], error: null };
  const builder: Record<string, unknown> = {
    then: (resolve: (value: unknown) => void) => resolve(answer()),
    maybeSingle: async () => answer(),
  };
  for (const name of ["select", "eq", "is", "order", "limit", "insert", "update"]) {
    builder[name] = (...args: unknown[]) => {
      if (name === "insert" || name === "update") operation = name;
      calls.push([table, name, ...args]);
      return builder;
    };
  }
  return builder;
}

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser }, rpc, from: query }),
}));
vi.mock("@/lib/fx/rate-supabase", () => ({ getUsdVndRate: (...args: unknown[]) => getRate(...args) }));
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
const verified = { id: "u1", email_confirmed_at: "2026-01-01" };

beforeEach(() => {
  vi.resetAllMocks();
  calls = [];
  answers = { "variant.select": { data: { grade_company: null }, error: null } };
  getUser.mockResolvedValue({ data: { user: verified }, error: null });
  getRate.mockResolvedValue(26_000);
  rpc.mockResolvedValue({ data: { status: "added", quantity: 2 }, error: null });
});

describe("addHolding", () => {
  it("saves both amounts at the purchase date's rate", async () => {
    expect(await addHolding(7, input())).toEqual({ status: "added" });
    expect(getRate).toHaveBeenCalledWith(expect.anything(), "2026-01-10");
    expect(rpc).toHaveBeenCalledWith("add_holding", {
      p_portfolio_id: PORTFOLIO,
      p_variant_id: 5,
      p_condition: "NM",
      p_quantity: 2,
      p_purchase_date: "2026-01-10",
      p_cost_usd: 10,
      p_cost_vnd: 260_000,
      p_cost_currency: "USD",
    });
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio", "layout");
  });

  it("needs no rate without a cost, and no condition for a graded variant", async () => {
    answers["variant.select"] = { data: { grade_company: "PSA" }, error: null };
    getRate.mockResolvedValue(null);
    expect(await addHolding(7, input({ cost: "" }))).toEqual({ status: "added" });
    expect(rpc.mock.calls[0][1]).toMatchObject({ p_condition: null, p_cost_usd: null, p_cost_currency: null });
  });

  it("refuses a cost when no rate is stored", async () => {
    getRate.mockResolvedValue(null);
    expect(await addHolding(7, input())).toEqual({ status: "error", errors: { cost: MESSAGES.noRate } });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("sends a signed-out caller to sign in, back to the card", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(addHolding(7, input())).rejects.toThrow("REDIRECT /sign-in?next=%2Fcards%2F7");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("saves nothing for an unverified collector", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    expect(await addHolding(7, input())).toEqual({ status: "error", message: MESSAGES.unverified });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("refuses a variant that is not this card's", async () => {
    answers["variant.select"] = { data: null, error: null };
    expect(await addHolding(7, input())).toEqual({ status: "error", message: MESSAGES.variant });
    expect(calls).toContainEqual(["variant", "eq", "product_id", 7]);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("refuses an unknown condition and invalid fields", async () => {
    expect(await addHolding(7, input({ condition: "XX" }))).toEqual({ status: "error", message: MESSAGES.condition });
    expect(await addHolding(7, input({ quantity: "0" }))).toEqual({
      status: "error",
      errors: { quantity: MESSAGES.quantity },
    });
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([
    ["gone", { status: "error", message: PORTFOLIO_MESSAGES.gone }],
    ["refused", { status: "error", message: PORTFOLIO_MESSAGES.failed }],
    ["too_many", { status: "error", errors: { quantity: MESSAGES.tooMany } }],
    ["merged", { status: "merged" }],
  ])("reports %s", async (status, expected) => {
    rpc.mockResolvedValue({ data: { status }, error: null });
    expect(await addHolding(7, input())).toEqual(expected);
  });

  it("says the change was not saved when the database refuses", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "42501" } });
    expect(await addHolding(7, input())).toEqual({ status: "error", message: PORTFOLIO_MESSAGES.failed });
  });
});

describe("a database without add_holding", () => {
  beforeEach(() => {
    rpc.mockResolvedValue({ data: null, error: { code: "PGRST202" } });
    answers["portfolio.select"] = { data: [{ id: PORTFOLIO }], error: null };
  });

  it("inserts when nothing matches", async () => {
    expect(await addHolding(7, input())).toEqual({ status: "added" });
    expect(calls).toContainEqual(["holding", "eq", "cost_usd", 10]);
    expect(calls).toContainEqual(["holding", "is", "override_currency", null]);
    expect(calls.find((c) => c[1] === "insert")?.[2]).toMatchObject({ quantity: 2, cost_vnd: 260_000 });
  });

  it("raises the quantity of a match", async () => {
    answers["holding.select"] = { data: [{ id: "h1", quantity: 3 }], error: null };
    answers["holding.update"] = { data: [{ id: "h1" }], error: null };
    expect(await addHolding(7, input())).toEqual({ status: "merged" });
    expect(calls).toContainEqual(["holding", "update", { quantity: 5 }]);
  });

  it("raises the quantity only while it is the one read, else reads again", async () => {
    answers["holding.select"] = { data: [{ id: "h1", quantity: 3 }], error: null };
    // No row updated: another save changed the quantity each time.
    answers["holding.update"] = { data: [], error: null };
    expect(await addHolding(7, input())).toEqual({ status: "error", message: PORTFOLIO_MESSAGES.failed });
    expect(calls).toContainEqual(["holding", "eq", "quantity", 3]);
    expect(calls.filter((c) => c[1] === "update")).toHaveLength(3);
    expect(calls.some((c) => c[1] === "insert")).toBe(false);
  });

  it("refuses a merge past the limit, and a portfolio that is gone", async () => {
    answers["holding.select"] = { data: [{ id: "h1", quantity: 99_999 }], error: null };
    expect(await addHolding(7, input())).toEqual({ status: "error", errors: { quantity: MESSAGES.tooMany } });
    answers["portfolio.select"] = { data: [], error: null };
    expect(await addHolding(7, input())).toEqual({ status: "error", message: PORTFOLIO_MESSAGES.gone });
    expect(calls.some((c) => c[1] === "update" || c[1] === "insert")).toBe(false);
  });
});
