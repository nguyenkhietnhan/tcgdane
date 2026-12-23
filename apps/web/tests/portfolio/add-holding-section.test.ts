import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ADD_UNAVAILABLE, AddHolding } from "@/components/portfolio/AddHolding";
import type { CardDetailData } from "@/lib/browse/card";

const getSessionUser = vi.fn();
vi.mock("@/lib/auth-server/session", () => ({ getSessionUser: () => getSessionUser() }));
const listPortfolios = vi.fn();
vi.mock("@/lib/db", () => ({ withUser: (_: string, run: () => unknown) => run() }));
vi.mock("@/lib/portfolio/list", () => ({ listPortfolios: () => listPortfolios() }));
vi.mock("@/lib/currency-server", () => ({ getCurrency: async () => "USD" }));
// The dialog is closed until its button is pressed, so its content is rendered in its place.
vi.mock("@/components/portfolio/AddToPortfolio", () => ({
  AddToPortfolio: ({ children }: { children: unknown }) => children,
  ChosenHoldingForm: () => "the form",
}));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("@/components/auth/SignInPrompt", () => ({ SignInPrompt: () => "sign in" }));

const card = { id: 5, variants: [{ id: 1, finish: "Normal", language: "en", grade: null }] } as unknown as CardDetailData;
const show = async () => renderToStaticMarkup(await AddHolding({ card }));

beforeEach(() => {
  getSessionUser.mockReset();
  listPortfolios.mockReset();
  listPortfolios.mockResolvedValue([{ id: "p1", name: "Main" }]);
});

describe("the card page's add part", () => {
  it("gives a signed-in collector the form", async () => {
    getSessionUser.mockResolvedValue({ id: "u1" });
    expect(await show()).toContain("the form");
  });

  it("says adding is unavailable when the portfolios cannot be read", async () => {
    getSessionUser.mockResolvedValue({ id: "u1" });
    listPortfolios.mockRejectedValue(new Error("down"));
    expect(await show()).toContain(ADD_UNAVAILABLE);
  });

  it("asks a signed-out visitor to sign in", async () => {
    getSessionUser.mockResolvedValue(null);
    expect(await show()).toBe("sign in");
  });
});
