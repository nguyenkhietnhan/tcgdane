import { describe, expect, it } from "vitest";
import {
  EXIT_DONE,
  EXIT_FAILED,
  exitCodeFor,
  missingSettings,
  summaryLines,
} from "../../src/lib/prices/cli.ts";
import type { Summary } from "../../src/lib/prices/ingest.ts";

const summary: Summary = {
  source: "tcgcsv",
  dataDate: "2026-12-16",
  priced: 5,
  added: 2,
  changed: 1,
  unchanged: 2,
  skipped: { noProductId: 1, notAtSource: 2, noMatchingFinish: 3, noMarketPrice: 4, olderData: 0 },
  failures: [],
  groupsNotLoaded: 0,
};

describe("price job command line", () => {
  it("names each missing setting", () => {
    expect(missingSettings({})).toEqual(["JOB_DATABASE_URL"]);
    expect(missingSettings({ JOB_DATABASE_URL: "" })).toEqual(["JOB_DATABASE_URL"]);
    expect(missingSettings({ JOB_DATABASE_URL: "postgres://x" })).toEqual([]);
  });

  it("exits 0 without failures and 1 with them", () => {
    expect(exitCodeFor(summary)).toBe(EXIT_DONE);
    expect(exitCodeFor({ ...summary, failures: [{ what: "run", reason: "x" }] })).toBe(EXIT_FAILED);
  });

  it("logs the date, the counts and the skips by reason", () => {
    expect(summaryLines(summary)).toEqual({
      out: [
        "Source: tcgcsv, data date: 2026-12-16",
        "Variants priced: 5 (added 2, changed 1, unchanged 2)",
        "Skipped: no product ID 1, product not at source 2, no matching finish 3, no market price 4, older data 0",
      ],
      err: [],
    });
  });

  it("says when the not-at-source count includes groups that did not load", () => {
    expect(summaryLines({ ...summary, groupsNotLoaded: 2 }).out[2]).toContain(
      "product not at source 2 (includes variants of 2 groups not loaded),",
    );
  });

  it("lists failures without any secret value", () => {
    const failed = {
      ...summary,
      failures: [{ what: "reading the variants", reason: "bad key sk-1 at https://db.test" }],
    };
    expect(summaryLines(failed, ["https://db.test", "sk-1"]).err).toEqual([
      "Failed (1):",
      "  reading the variants: bad key *** at ***",
    ]);
  });
});
