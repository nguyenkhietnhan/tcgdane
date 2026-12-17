import { describe, expect, it } from "vitest";
import { isCurrency, parseCurrency } from "@/lib/currency";
import { formatUsd, formatVnd, roundVnd, usdToVnd } from "@/lib/money";

describe("money", () => {
  it.each([
    [0, 0],
    [499, 0],
    [500, 1000],
    [1499, 1000],
    [1500, 2000],
    [26131.5, 26000],
  ])("rounds %s VND to %s", (vnd, rounded) => {
    expect(roundVnd(vnd)).toBe(rounded);
  });

  it("converts with the rate and rounds only for display", () => {
    expect(usdToVnd(12.34, 26000)).toBeCloseTo(320840);
    expect(formatVnd(usdToVnd(12.34, 26000))).toBe("321,000 ₫");
    expect(formatUsd(12.3)).toBe("$12.30");
  });

  it("reads any other currency value as USD", () => {
    expect(parseCurrency("VND")).toBe("VND");
    for (const value of ["EUR", "vnd", "", undefined]) expect(parseCurrency(value)).toBe("USD");
    expect(isCurrency("EUR")).toBe(false);
  });
});
