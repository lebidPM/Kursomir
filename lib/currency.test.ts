import { describe, expect, it } from "vitest";
import { SUPPORTED_CURRENCIES, isSupportedCurrency } from "@/lib/currency";

describe("SUPPORTED_CURRENCIES", () => {
  it("lists exactly USD, EUR and PLN", () => {
    expect(SUPPORTED_CURRENCIES).toEqual(["USD", "EUR", "PLN"]);
  });
});

describe("isSupportedCurrency", () => {
  it.each(["USD", "EUR", "PLN"])("returns true for %s", (code) => {
    expect(isSupportedCurrency(code)).toBe(true);
  });

  it("returns false for an unsupported currency (GBP)", () => {
    expect(isSupportedCurrency("GBP")).toBe(false);
  });

  it("returns false for a lower-case code (usd)", () => {
    expect(isSupportedCurrency("usd")).toBe(false);
  });

  it("returns false for an empty string", () => {
    expect(isSupportedCurrency("")).toBe(false);
  });
});
