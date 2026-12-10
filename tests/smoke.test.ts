import { describe, expect, it } from "vitest";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

describe("site metadata", () => {
  it("names the product TCG Dane", () => {
    expect(SITE_TITLE).toBe("TCG Dane");
  });

  it("has a non-empty description", () => {
    expect(SITE_DESCRIPTION.length).toBeGreaterThan(0);
  });
});
