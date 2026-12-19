import { describe, expect, it } from "vitest";
import { isCurrency, parseCurrency } from "@/lib/currency";
import { formatUsd, formatVnd, roundVnd, usdToVnd, formatGain } from "@/lib/money";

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

describe("gain and loss (SCRUM-34)", () => {
  it("rounds VND halves away from zero, without a negative zero", () => {
    expect(roundVnd(-1500)).toBe(-2000);
    expect(roundVnd(1500)).toBe(2000);
    expect(Object.is(roundVnd(-400), 0)).toBe(true);
  });

  it("signs the amount and the percent by what is shown", () => {
    expect(formatGain({ amount: 4.68, percent: 23.4 }, "USD")).toBe("+$4.68 (+23.40%)");
    expect(formatGain({ amount: -2, percent: -20 }, "USD")).toBe("\u2212$2.00 (\u221220.00%)");
    expect(formatGain({ amount: 0, percent: 0 }, "USD")).toBe("$0.00 (0.00%)");
    expect(formatGain({ amount: 5, percent: null }, "USD")).toBe("+$5.00");
    expect(formatGain({ amount: -400, percent: (-400 / 260_400) * 100 }, "VND")).toBe("0 ₫ (\u22120.15%)");
    expect(formatGain({ amount: -8000, percent: (-8000 / 260_000) * 100 }, "VND")).toBe("\u22128,000 ₫ (\u22123.08%)");
  });
});
