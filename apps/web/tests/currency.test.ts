import { beforeEach, describe, expect, it, vi } from "vitest";
import { setCurrency } from "@/app/currency-actions";
import { getCurrency } from "@/lib/currency-server";

const fake = vi.hoisted(() => ({ cookie: undefined as string | undefined, set: vi.fn() }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (fake.cookie === undefined ? undefined : { value: fake.cookie }),
    set: fake.set,
  }),
}));

beforeEach(() => {
  fake.cookie = undefined;
  fake.set.mockReset();
});

describe("getCurrency", () => {
  it("uses the browser's choice, else USD", async () => {
    expect(await getCurrency()).toBe("USD");
    fake.cookie = "VND";
    expect(await getCurrency()).toBe("VND");
  });
});

describe("setCurrency", () => {
  it("saves the choice in the cookie", async () => {
    await setCurrency("VND");
    expect(fake.set).toHaveBeenCalledWith("currency", "VND", expect.objectContaining({ path: "/" }));
  });

  it("ignores any other value", async () => {
    await setCurrency("EUR");
    expect(fake.set).not.toHaveBeenCalled();
  });
});
