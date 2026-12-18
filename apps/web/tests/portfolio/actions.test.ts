import { beforeEach, describe, expect, it, vi } from "vitest";
import { PORTFOLIO_MESSAGES as MESSAGES } from "@/lib/portfolio/name";

const getUser = vi.fn();
const insert = vi.fn();
const update = vi.fn();
const remove = vi.fn();
const rpc = vi.fn();
const listPortfolios = vi.fn();
const captureException = vi.fn();
const revalidatePath = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser },
    rpc: (...args: unknown[]) => rpc(...args),
    from: () => ({
      insert,
      update: (values: unknown) => ({ eq: (_: string, id: string) => ({ select: () => update(values, id) }) }),
      delete: () => ({ eq: (_: string, id: string) => ({ select: () => remove(id) }) }),
    }),
  }),
}));
vi.mock("@/lib/portfolio/list", () => ({ listPortfolios: () => listPortfolios() }));
vi.mock("@sentry/nextjs", () => ({
  captureException: (...args: unknown[]) => captureException(...args),
}));
vi.mock("next/cache", () => ({ revalidatePath: (path: string) => revalidatePath(path) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));

import { createPortfolio, deletePortfolio, renamePortfolio } from "@/app/portfolio/actions";

const ID = "10000000-0000-0000-0000-00000000000a";
const portfolio = (extra = {}) => ({ id: ID, name: "Binder", holdings: 0, isDefault: false, ...extra });
const error = (message: string) => ({ status: "error", message });

beforeEach(() => {
  vi.resetAllMocks();
  getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
  insert.mockResolvedValue({ error: null });
  update.mockResolvedValue({ data: [{ id: ID }], error: null });
  remove.mockResolvedValue({ data: [{ id: ID }], error: null });
  listPortfolios.mockResolvedValue([portfolio()]);
  // By default a database without the delete function, so the two-step tests below run.
  rpc.mockResolvedValue({ data: null, error: { code: "PGRST202" } });
});

describe("signed out", () => {
  it("sends every action to sign-in and changes nothing", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    for (const call of [createPortfolio("A"), renamePortfolio(ID, "A"), deletePortfolio(ID, 2)]) {
      await expect(call).rejects.toThrow("REDIRECT /sign-in?next=%2Fportfolio");
    }
    expect(insert).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("failures", () => {
  it("does not take an auth-service failure for signed out, and does not reread the page", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { status: 503 } });
    expect(await createPortfolio("A")).toEqual(error(MESSAGES.failed));
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("keeps the input when the auth check is rate limited or times out", async () => {
    for (const status of [408, 429]) {
      getUser.mockResolvedValue({ data: { user: null }, error: { status } });
      expect(await createPortfolio("A")).toEqual(error(MESSAGES.failed));
    }
  });

  it("treats a refused session as signed out", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { status: 403 } });
    await expect(createPortfolio("A")).rejects.toThrow("REDIRECT");
  });
});

describe("createPortfolio", () => {
  it("saves the trimmed name and refreshes the page", async () => {
    expect(await createPortfolio(" Binder ")).toEqual({ status: "ok" });
    expect(insert).toHaveBeenCalledWith({ name: "Binder" });
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio");
  });

  it("refuses a blank name without saving", async () => {
    expect(await createPortfolio("  ")).toEqual(error(MESSAGES.blank));
    expect(insert).not.toHaveBeenCalled();
  });

  it("reports a refused or failed save without the name", async () => {
    insert.mockResolvedValue({ error: { code: "42501" } });
    expect(await createPortfolio("Secret")).toEqual(error(MESSAGES.failed));
    insert.mockRejectedValue(new Error("Secret"));
    expect(await createPortfolio("Secret")).toEqual(error(MESSAGES.failed));
    expect(JSON.stringify(captureException.mock.calls)).not.toContain("Secret");
  });
});

describe("renamePortfolio", () => {
  it("renames", async () => {
    expect(await renamePortfolio(ID, "For sale")).toEqual({ status: "ok" });
    expect(update).toHaveBeenCalledWith({ name: "For sale" }, ID);
  });

  it("says when the portfolio is gone", async () => {
    update.mockResolvedValue({ data: [], error: null });
    listPortfolios.mockResolvedValue([]);
    expect(await renamePortfolio(ID, "A")).toEqual(error(MESSAGES.gone));
  });

  it("says the change was not saved when the database refuses silently", async () => {
    update.mockResolvedValue({ data: [], error: null });
    expect(await renamePortfolio(ID, "A")).toEqual(error(MESSAGES.failed));
  });
});

describe("deletePortfolio on a database without the function", () => {
  it("deletes an empty portfolio without asking", async () => {
    expect(await deletePortfolio(ID)).toEqual({ status: "ok" });
    expect(remove).toHaveBeenCalledWith(ID);
  });

  it("asks first when there are holdings, then deletes once confirmed", async () => {
    listPortfolios.mockResolvedValue([portfolio({ holdings: 2 })]);
    expect(await deletePortfolio(ID)).toEqual({ status: "confirm", holdings: 2 });
    expect(remove).not.toHaveBeenCalled();
    expect(await deletePortfolio(ID, 2)).toEqual({ status: "ok" });
  });

  it("asks again when there are more holdings than were confirmed", async () => {
    listPortfolios.mockResolvedValue([portfolio({ holdings: 5 })]);
    expect(await deletePortfolio(ID, 1)).toEqual({ status: "confirm", holdings: 5 });
    expect(remove).not.toHaveBeenCalled();
  });

  it("refuses the default, even when confirmed", async () => {
    listPortfolios.mockResolvedValue([portfolio({ isDefault: true })]);
    expect(await deletePortfolio(ID, 2)).toEqual(error(MESSAGES.isDefault));
    expect(remove).not.toHaveBeenCalled();
  });

  it("says when the portfolio is gone", async () => {
    listPortfolios.mockResolvedValue([]);
    expect(await deletePortfolio(ID)).toEqual(error(MESSAGES.gone));
  });

  it("says gone when it vanished just before the delete", async () => {
    remove.mockResolvedValue({ data: [], error: null });
    listPortfolios.mockResolvedValueOnce([portfolio()]).mockResolvedValueOnce([]);
    expect(await deletePortfolio(ID)).toEqual(error(MESSAGES.gone));
  });

  it("says when nothing was deleted", async () => {
    remove.mockResolvedValue({ data: [], error: null });
    expect(await deletePortfolio(ID)).toEqual(error(MESSAGES.failed));
  });
});

describe("deletePortfolio", () => {
  const answer = (data: unknown) => rpc.mockResolvedValue({ data, error: null });

  it("lets the database check the count and delete, in one call", async () => {
    answer({ status: "deleted" });
    expect(await deletePortfolio(ID, 2)).toEqual({ status: "ok" });
    expect(rpc).toHaveBeenCalledWith("delete_portfolio", { p_id: ID, p_confirmed: 2 });
    expect(listPortfolios).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio");
  });

  it("asks with the current count", async () => {
    answer({ status: "confirm", holdings: 3 });
    expect(await deletePortfolio(ID, 1)).toEqual({ status: "confirm", holdings: 3 });
  });

  it.each([
    ["gone", MESSAGES.gone],
    ["default", MESSAGES.isDefault],
    ["refused", MESSAGES.failed],
  ])("turns %s into its message", async (status, message) => {
    answer({ status });
    expect(await deletePortfolio(ID)).toEqual(error(message));
  });

  it("does not fall back after any other error", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "57014" } });
    expect(await deletePortfolio(ID)).toEqual(error(MESSAGES.failed));
    expect(remove).not.toHaveBeenCalled();
  });

  it.each([-1, 1.5, Number.NaN, Infinity, "5", null])("confirms nothing for %s", async (count) => {
    answer({ status: "confirm", holdings: 1 });
    await deletePortfolio(ID, count as number);
    expect(rpc).toHaveBeenCalledWith("delete_portfolio", { p_id: ID, p_confirmed: 0 });
  });

  it("caps a count too large for the database", async () => {
    answer({ status: "deleted" });
    await deletePortfolio(ID, 1e12);
    expect(rpc).toHaveBeenCalledWith("delete_portfolio", { p_id: ID, p_confirmed: 2147483647 });
  });

  it("does not send an id that cannot be a portfolio", async () => {
    expect(await deletePortfolio("-".repeat(36))).toEqual(error(MESSAGES.gone));
    expect(rpc).not.toHaveBeenCalled();
  });
});
