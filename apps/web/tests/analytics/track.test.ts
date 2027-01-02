import { afterEach, describe, expect, it, vi } from "vitest";
import { safePath, track } from "@/lib/analytics/track";

afterEach(() => vi.unstubAllGlobals());

describe("analytics", () => {
  it("drops the query and collection ids from a path", () => {
    expect(safePath("/explore?q=someone@example.com")).toBe("/explore");
    expect(safePath("/portfolio/0b9c2f1e-1111-2222-3333-444455556666")).toBe("/portfolio/:id");
    expect(safePath("/sets/pokemon/base1#top")).toBe("/sets/pokemon/base1");
  });

  it("passes on only the name, and the safe path for a page view", () => {
    const sink = vi.fn();
    vi.stubGlobal("window", { tcgAnalytics: sink });
    track({ name: "page_view", path: "/account?x=1" });
    track({ name: "search", query: "me@example.com" } as never);
    expect(sink.mock.calls).toEqual([[{ name: "page_view", path: "/account" }], [{ name: "search" }]]);
  });

  it("does nothing without a vendor, and never throws", () => {
    vi.stubGlobal("window", {});
    expect(() => track({ name: "add" })).not.toThrow();
    vi.stubGlobal("window", {
      tcgAnalytics: () => {
        throw new Error("blocked");
      },
    });
    expect(() => track({ name: "add" })).not.toThrow();
  });
});
