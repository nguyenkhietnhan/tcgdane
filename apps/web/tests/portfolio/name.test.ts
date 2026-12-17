import { describe, expect, it } from "vitest";
import { PORTFOLIO_MESSAGES, parseName } from "@/lib/portfolio/name";

describe("parseName", () => {
  it("trims the name", () => {
    expect(parseName("  Binder ")).toEqual({ name: "Binder" });
  });

  it("refuses a blank or missing name", () => {
    for (const value of ["", "   ", undefined]) {
      expect(parseName(value)).toEqual({ error: PORTFOLIO_MESSAGES.blank });
    }
  });

  it("allows 100 characters and refuses 101, counting characters as the database does", () => {
    const hundred = "🃏".repeat(100);
    expect(parseName(hundred)).toEqual({ name: hundred });
    expect(parseName("a".repeat(101))).toEqual({ error: PORTFOLIO_MESSAGES.tooLong });
  });
});
