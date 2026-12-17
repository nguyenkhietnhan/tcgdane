import { AuthSessionMissingError } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setCurrency } from "@/app/currency-actions";
import { getCurrency } from "@/lib/currency-server";

const fake = vi.hoisted(() => ({
  cookie: undefined as string | undefined,
  user: null as { id: string } | null,
  authError: null as Error | null,
  profile: "USD",
  updated: [{ user_id: "u1" }] as unknown[],
  set: vi.fn(),
  update: vi.fn(),
  report: vi.fn(),
}));

vi.mock("@sentry/nextjs", () => ({ captureException: fake.report }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (fake.cookie === undefined ? undefined : { value: fake.cookie }),
    set: fake.set,
  }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: fake.user }, error: fake.authError }) },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { currency: fake.profile } }) }) }),
      update: (values: unknown) => {
        fake.update(values);
        return { eq: () => ({ select: async () => ({ data: fake.updated, error: null }) }) };
      },
    }),
  }),
}));

beforeEach(() => {
  Object.assign(fake, { cookie: undefined, user: null, authError: null, profile: "USD", updated: [{ user_id: "u1" }] });
  vi.clearAllMocks();
});

describe("getCurrency", () => {
  it("uses the browser's choice when signed out, else USD", async () => {
    expect(await getCurrency()).toBe("USD");
    fake.cookie = "VND";
    expect(await getCurrency()).toBe("VND");
  });

  it("lets the profile win over the browser for a signed-in collector", async () => {
    Object.assign(fake, { cookie: "USD", user: { id: "u1" }, profile: "VND" });
    expect(await getCurrency()).toBe("VND");
  });
});

describe("setCurrency", () => {
  it("saves only the cookie when signed out", async () => {
    await setCurrency("VND");
    expect(fake.set).toHaveBeenCalledWith("currency", "VND", expect.objectContaining({ path: "/" }));
    expect(fake.update).not.toHaveBeenCalled();
  });

  it("also saves the profile when signed in", async () => {
    fake.user = { id: "u1" };
    await setCurrency("VND");
    expect(fake.update).toHaveBeenCalledWith({ currency: "VND" });
    expect(fake.report).not.toHaveBeenCalled();
  });

  it("reports a profile save that changed no row", async () => {
    Object.assign(fake, { user: { id: "u1" }, updated: [] });
    await setCurrency("VND");
    expect(fake.report).toHaveBeenCalled();
  });

  it("reports an auth failure, but not an ordinary signed-out visitor", async () => {
    fake.authError = new AuthSessionMissingError();
    await setCurrency("VND");
    expect(fake.report).not.toHaveBeenCalled();
    fake.authError = new Error("auth is down");
    await setCurrency("VND");
    expect(fake.report).toHaveBeenCalled();
  });

  it("ignores any other value", async () => {
    await setCurrency("EUR");
    expect(fake.set).not.toHaveBeenCalled();
  });
});
