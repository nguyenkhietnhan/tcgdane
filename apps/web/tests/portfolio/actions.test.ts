import { beforeEach, describe, expect, it, vi } from "vitest";
import { PORTFOLIO_MESSAGES as MESSAGES } from "@/lib/portfolio/name";

const getSessionUser = vi.fn();
const insert = vi.fn();
const update = vi.fn();
const remove = vi.fn();
const listPortfolios = vi.fn();
const captureException = vi.fn();
const revalidatePath = vi.fn();

vi.mock("@/lib/auth-server/session", () => ({ getSessionUser: () => getSessionUser() }));
vi.mock("@/lib/db", () => ({
  withUser: async (_: string, run: (query: unknown) => unknown) =>
    run(async (sql: string, values: unknown[]) => {
      if (sql.startsWith("insert")) return insert(...values);
      if (sql.startsWith("update")) return update(...values);
      return [{ result: await remove(...values) }];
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
  getSessionUser.mockResolvedValue({ id: "u1", email: "a@example.com", verified: true });
  insert.mockResolvedValue([]);
  update.mockResolvedValue([{ id: ID }]);
  remove.mockResolvedValue({ status: "deleted" });
  listPortfolios.mockResolvedValue([portfolio()]);
});

describe("signed out", () => {
  it("sends every action to sign-in and changes nothing", async () => {
    getSessionUser.mockResolvedValue(null);
    for (const call of [createPortfolio("A"), renamePortfolio(ID, "A"), deletePortfolio(ID, 2)]) {
      await expect(call).rejects.toThrow("REDIRECT /sign-in?next=%2Fportfolio");
    }
    expect(insert).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });
});

describe("failures", () => {
  it("does not take a failed sign-in check for signed out, and does not reread the page", async () => {
    getSessionUser.mockRejectedValue(new Error("down"));
    expect(await createPortfolio("A")).toEqual(error(MESSAGES.failed));
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("createPortfolio", () => {
  it("saves the trimmed name and refreshes the page", async () => {
    expect(await createPortfolio(" Binder ")).toEqual({ status: "ok" });
    expect(insert).toHaveBeenCalledWith("Binder");
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio");
  });

  it("refuses a blank name without saving", async () => {
    expect(await createPortfolio("  ")).toEqual(error(MESSAGES.blank));
    expect(insert).not.toHaveBeenCalled();
  });

  it("reports a refused save without the name", async () => {
    insert.mockRejectedValue(Object.assign(new Error("Secret"), { code: "42501" }));
    expect(await createPortfolio("Secret")).toEqual(error(MESSAGES.failed));
    expect(JSON.stringify(captureException.mock.calls)).not.toContain("Secret");
  });
});

describe("renamePortfolio", () => {
  it("renames", async () => {
    expect(await renamePortfolio(ID, "For sale")).toEqual({ status: "ok" });
    expect(update).toHaveBeenCalledWith("For sale", ID);
  });

  it("says when the portfolio is gone", async () => {
    update.mockResolvedValue([]);
    listPortfolios.mockResolvedValue([]);
    expect(await renamePortfolio(ID, "A")).toEqual(error(MESSAGES.gone));
  });

  it("says the change was not saved when the database refuses silently", async () => {
    update.mockResolvedValue([]);
    expect(await renamePortfolio(ID, "A")).toEqual(error(MESSAGES.failed));
  });
});

describe("deletePortfolio", () => {
  it("lets the database check the count and delete, in one call", async () => {
    expect(await deletePortfolio(ID, 2)).toEqual({ status: "ok" });
    expect(remove).toHaveBeenCalledWith(ID, 2);
    expect(revalidatePath).toHaveBeenCalledWith("/portfolio");
  });

  it("asks with the current count", async () => {
    remove.mockResolvedValue({ status: "confirm", holdings: 3 });
    expect(await deletePortfolio(ID, 1)).toEqual({ status: "confirm", holdings: 3 });
  });

  it.each([
    ["gone", MESSAGES.gone],
    ["default", MESSAGES.isDefault],
    ["refused", MESSAGES.failed],
  ])("turns %s into its message", async (status, message) => {
    remove.mockResolvedValue({ status });
    expect(await deletePortfolio(ID)).toEqual(error(message));
  });

  it.each([-1, 1.5, Number.NaN, Infinity, "5", null])("confirms nothing for %s", async (count) => {
    await deletePortfolio(ID, count as number);
    expect(remove).toHaveBeenCalledWith(ID, 0);
  });

  it("caps a count too large for the database", async () => {
    await deletePortfolio(ID, 1e12);
    expect(remove).toHaveBeenCalledWith(ID, 2147483647);
  });

  it("does not send an id that cannot be a portfolio", async () => {
    expect(await deletePortfolio("-".repeat(36))).toEqual(error(MESSAGES.gone));
    expect(remove).not.toHaveBeenCalled();
  });
});
