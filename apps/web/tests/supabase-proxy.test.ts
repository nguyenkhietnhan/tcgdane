import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
let setAllCookies: ((c: { name: string; value: string; options?: object }[]) => void) | undefined;

vi.mock("@supabase/ssr", () => ({
  createServerClient: (_url: string, _key: string, options: { cookies: { setAll: typeof setAllCookies } }) => {
    setAllCookies = options.cookies.setAll;
    return { auth: { getUser } };
  },
}));

import { updateSession } from "@/lib/supabase/proxy";

const request = () => new NextRequest("http://localhost:3000/portfolio");

beforeEach(() => {
  getUser.mockReset();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
});

describe("updateSession", () => {
  it("returns the signed-in user and copies refreshed cookies to the response", async () => {
    getUser.mockImplementation(async () => {
      setAllCookies?.([{ name: "sb-token", value: "fresh" }]);
      return { data: { user: { id: "u1" } } };
    });
    const { response, user } = await updateSession(request());
    expect(user).toEqual({ id: "u1" });
    expect(response.cookies.get("sb-token")?.value).toBe("fresh");
  });

  it("treats an invalid session as signed out without an error", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { code: "session_not_found" } });
    expect((await updateSession(request())).user).toBeNull();
  });

  it("treats an unreachable service as signed out", async () => {
    getUser.mockRejectedValue(new Error("network"));
    expect((await updateSession(request())).user).toBeNull();
  });

  it("lets pages load when Supabase is not configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    const { user } = await updateSession(request());
    expect(user).toBeNull();
    expect(getUser).not.toHaveBeenCalled();
  });
});
