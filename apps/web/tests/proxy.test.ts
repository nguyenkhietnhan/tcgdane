import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const updateSession = vi.fn();
vi.mock("@/lib/supabase/proxy", () => ({ updateSession: (r: NextRequest) => updateSession(r) }));

import { proxy } from "@/proxy";

function call(path: string) {
  return proxy(new NextRequest(`http://localhost:3000${path}`));
}

beforeEach(() => updateSession.mockReset());

describe("proxy", () => {
  it("sends a signed-in user from the sign-in pages to the portfolio page", async () => {
    updateSession.mockResolvedValue({ response: NextResponse.next(), user: { id: "u" } });
    for (const path of ["/sign-in", "/forgot-password"]) {
      const response = await call(path);
      expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/portfolio");
    }
  });

  it("lets a signed-out visitor open them", async () => {
    updateSession.mockResolvedValue({ response: NextResponse.next(), user: null });
    expect((await call("/sign-in")).headers.get("location")).toBeNull();
  });

  it("leaves the reset page and other pages alone for a signed-in user", async () => {
    updateSession.mockResolvedValue({ response: NextResponse.next(), user: { id: "u" } });
    expect((await call("/reset-password")).headers.get("location")).toBeNull();
    expect((await call("/portfolio")).headers.get("location")).toBeNull();
  });
});
