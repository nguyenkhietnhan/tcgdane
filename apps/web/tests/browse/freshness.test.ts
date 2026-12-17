import { describe, expect, it } from "vitest";
import { formatDataDate, latestDate, priceFreshness } from "@/lib/browse/freshness";

const at = (iso: string) => new Date(iso);

describe("priceFreshness", () => {
  it("is none without a check date", () => {
    expect(priceFreshness(null, at("2026-12-17T12:00:00Z"))).toBe("none");
  });

  it("is fresh up to exactly 48 hours after 20:00 UTC of the data date", () => {
    expect(priceFreshness("2026-12-16", at("2026-12-18T20:00:00Z"))).toBe("fresh");
    expect(priceFreshness("2026-12-16", at("2026-12-18T20:00:00.001Z"))).toBe("stale");
  });

  it("stays fresh when the next daily run is some hours late", () => {
    expect(priceFreshness("2026-12-16", at("2026-12-18T04:00:00Z"))).toBe("fresh");
  });

  it("is fresh for a data date after the current time", () => {
    expect(priceFreshness("2026-12-20", at("2026-12-17T12:00:00Z"))).toBe("fresh");
  });
});

describe("latestDate", () => {
  it("picks the newest date, or null for none", () => {
    expect(latestDate(["2026-12-07", "2026-12-17", "2026-11-30"])).toBe("2026-12-17");
    expect(latestDate([])).toBeNull();
  });
});

describe("formatDataDate", () => {
  it("shows a date without a time, whatever the server's time zone", () => {
    expect(formatDataDate("2026-12-16")).toBe("Dec 16, 2026");
    expect(formatDataDate("2027-01-01")).toBe("Jan 1, 2027");
  });
});
