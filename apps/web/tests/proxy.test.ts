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

describe("proxy return path", () => {
  it("sends a signed-in user on sign-in to a valid next path", async () => {
    updateSession.mockResolvedValue({ response: NextResponse.next(), user: { id: "u" } });
    const response = await call("/sign-in?next=%2Fexplore");
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/explore");
  });

  it("ignores an invalid next path", async () => {
    updateSession.mockResolvedValue({ response: NextResponse.next(), user: { id: "u" } });
    for (const next of ["//example.com", "https%3A%2F%2Fexample.com", "%2F%5Cexample.com"]) {
      const response = await call(`/sign-in?next=${next}`);
      expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/portfolio");
    }
  });

  it("does not block a signed-out visitor on public pages", async () => {
    updateSession.mockResolvedValue({ response: NextResponse.next(), user: null });
    for (const path of ["/", "/explore", "/sets", "/portfolio", "/api/search?q=pikachu"]) {
      expect((await call(path)).headers.get("location")).toBeNull();
    }
  });
});
