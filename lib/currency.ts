/**
 * Currencies the service shows rates for.
 * PRD §7.3, rule 5: a rate in any other currency is rejected.
 */
export const SUPPORTED_CURRENCIES = ["USD", "EUR", "PLN"] as const;

export type Currency = (typeof SUPPORTED_CURRENCIES)[number];

/** Case-sensitive check: only upper-case ISO 4217 codes are accepted. */
export function isSupportedCurrency(code: string): code is Currency {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(code);
}
