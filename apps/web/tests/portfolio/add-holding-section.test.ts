import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ADD_UNAVAILABLE, AddHolding } from "@/components/portfolio/AddHolding";
import type { CardDetailData } from "@/lib/browse/card";

const getUser = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { getUser } }) }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("@/components/auth/SignInPrompt", () => ({ SignInPrompt: () => "sign in" }));

const card = { id: 5, variants: [{ id: 1 }] } as unknown as CardDetailData;
const show = async () => renderToStaticMarkup(await AddHolding({ card }));

beforeEach(() => getUser.mockReset());

describe("the card page's add part while collections are on Supabase (SCRUM-124)", () => {
  it("tells a signed-in collector that adding is unavailable, with no form", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
    const html = await show();
    expect(html).toContain(ADD_UNAVAILABLE);
    expect(html).not.toMatch(/<form|<input|<select|<button/);
  });

  it("still asks a signed-out visitor to sign in", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect(await show()).toBe("sign in");
  });
});
