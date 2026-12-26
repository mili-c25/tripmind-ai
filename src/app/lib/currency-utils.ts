
import countryToCurrency from "country-to-currency";

/**
 * Returns the default currency associated with an
 * ISO 3166-1 alpha-2 country code.
 *
 * @param countryCode Two-letter country code
 * @returns ISO 4217 currency code, or null if unsupported
 */
export function getCurrencyForCountry(
  countryCode: string | null | undefined
): string | null {
  if (!countryCode || typeof countryCode !== "string") {
    return null;
  }

  const normalizedCode = countryCode.trim().toUpperCase();

  if (!/^[A-Z]{2}$/.test(normalizedCode)) {
    return null;
  }

  return (
    countryToCurrency[
      normalizedCode as keyof typeof countryToCurrency
    ] ?? null
  );
}

/**
 * Formats an amount using the supplied currency.
 *
 * @param amount Numeric amount
 * @param currency ISO 4217 currency code
 * @param locale Formatting locale
 */
export function formatCurrency(
  amount: number,
  currency: string,
  locale = "en"
): string {
  if (!Number.isFinite(amount)) {
    throw new Error("Currency amount must be a finite number.");
  }

  if (
    typeof currency !== "string" ||
    !/^[A-Z]{3}$/.test(currency)
  ) {
    throw new Error("Please provide a valid currency code.");
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    throw new Error(`Unsupported currency code: ${currency}`);
  }
}
