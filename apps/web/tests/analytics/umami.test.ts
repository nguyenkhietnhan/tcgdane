import { describe, expect, it, vi } from "vitest";
import { umamiSender } from "@/lib/analytics/umami";

const page = { hostname: "app.tcgdane.com", screen: "390x844", language: "en", path: "/portfolio/:id" };
const context = () => page;

function sent(fetchFn: ReturnType<typeof vi.fn>) {
  const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit];
  return { url, init, body: JSON.parse(init.body as string) };
}

describe("the Umami sender", () => {
  it("sends a page view with the allowed fields only, and no cookie or referrer", () => {
    const fetchFn = vi.fn(async () => new Response());
    umamiSender("site-1", context, fetchFn)!({ name: "page_view", path: "/sets" });
    const { url, init, body } = sent(fetchFn);
    expect(url).toBe("https://gateway.umami.is/api/send");
    expect(init).toMatchObject({ method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true });
    expect(body).toEqual({
      type: "event",
      payload: { website: "site-1", hostname: "app.tcgdane.com", screen: "390x844", language: "en", url: "/sets" },
    });
  });

  it.each(["search", "add", "sign_up"] as const)("sends %s by name, on the current path", (name) => {
    const fetchFn = vi.fn(async () => new Response());
    umamiSender("site-1", context, fetchFn)!({ name });
    expect(sent(fetchFn).body.payload).toEqual({
      website: "site-1",
      hostname: "app.tcgdane.com",
      screen: "390x844",
      language: "en",
      url: "/portfolio/:id",
      name,
    });
  });

  it.each([undefined, "", "   "])("is off without a website ID (%j)", (id) => {
    expect(umamiSender(id, context)).toBeUndefined();
  });

  it("ignores a send that fails", async () => {
    const rejected = umamiSender("site-1", context, vi.fn(async () => Promise.reject(new Error("blocked"))))!;
    expect(() => rejected({ name: "add" })).not.toThrow();
    await Promise.resolve();
  });
});
