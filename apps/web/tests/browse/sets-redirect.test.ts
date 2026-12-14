import { describe, expect, it, vi } from "vitest";

vi.mock("@sentry/nextjs/config", () => ({ withSentryConfig: (config: unknown) => config }));

const { default: config } = (await import("../../next.config")) as unknown as {
  default: { redirects: () => Promise<{ source: string; destination: string; permanent: boolean }[]> };
};

describe("old set address", () => {
  it("redirects /sets/<code> to the Pokémon address, temporarily", async () => {
    const redirects = await config.redirects();
    expect(redirects).toContainEqual({ source: "/sets/:code", destination: "/sets/pokemon/:code", permanent: false });
  });
});
