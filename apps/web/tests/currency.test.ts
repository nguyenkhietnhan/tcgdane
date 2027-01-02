import { beforeEach, describe, expect, it, vi } from "vitest";
import { setCurrency } from "@/app/currency-actions";
import { getCurrency } from "@/lib/currency-server";

const fake = vi.hoisted(() => ({
  cookie: undefined as string | undefined,
  set: vi.fn(),
  user: null as { id: string } | null,
  profile: "USD",
  updated: [] as unknown[],
  writes: [] as unknown[][],
  capture: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (fake.cookie === undefined ? undefined : { value: fake.cookie }),
    set: fake.set,
  }),
}));
vi.mock("@/lib/auth-server/session", () => ({ getSessionUser: async () => fake.user }));
vi.mock("@/lib/db", () => ({
  withUser: async (_: string, run: (query: unknown) => unknown) =>
    run(async (sql: string, values: unknown[]) => {
      if (sql.startsWith("select")) return [{ currency: fake.profile }];
      fake.writes.push(values);
      return fake.updated;
    }),
}));
vi.mock("@sentry/nextjs", () => ({ captureException: fake.capture }));

beforeEach(() => {
  Object.assign(fake, { cookie: undefined, user: null, profile: "USD", updated: [{ user_id: "u1" }], writes: [] });
  fake.set.mockReset();
  fake.capture.mockReset();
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
    expect(fake.writes).toEqual([]);
    expect(fake.capture).not.toHaveBeenCalled();
  });

  it("also saves the profile when signed in", async () => {
    fake.user = { id: "u1" };
    await setCurrency("VND");
    expect(fake.writes).toEqual([["VND", "u1"]]);
    expect(fake.capture).not.toHaveBeenCalled();
  });

  it("reports a profile save that changed no row", async () => {
    Object.assign(fake, { user: { id: "u1" }, updated: [] });
    await setCurrency("VND");
    expect(fake.capture).toHaveBeenCalledOnce();
  });

  it("ignores any other value", async () => {
    await setCurrency("EUR");
    expect(fake.set).not.toHaveBeenCalled();
  });
});
