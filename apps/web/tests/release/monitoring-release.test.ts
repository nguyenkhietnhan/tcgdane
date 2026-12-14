import { afterEach, describe, expect, it, vi } from "vitest";
import { monitoringOptions } from "../../src/lib/monitoring";

describe("monitoringOptions release from the environment", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("uses NEXT_PUBLIC_APP_VERSION when no release is passed", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_VERSION", "0.2.16-dev.1");
    expect(monitoringOptions().release).toBe("0.2.16-dev.1");
  });
});
