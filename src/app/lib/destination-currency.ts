
import {
  geocodeDestination,
  type GeocodingCandidate,
  type GeocodingResult,
} from "./geocoding-provider";

import { getCurrencyForCountry } from "./currency-utils";

export type DestinationCurrencyResult =
  | {
      status: "resolved";
      destination: GeocodingCandidate;
      currency: string;
    }
  | {
      status: "ambiguous";
      candidates: GeocodingCandidate[];
    }
  | {
      status: "not_found";
    }
  | {
      status: "currency_unavailable";
      destination: GeocodingCandidate;
    };

type GeocodingFunction = (
  destination: string
) => Promise<GeocodingResult>;

/**
 * Resolves a destination and determines its default currency.
 *
 * An optional geocoding function allows isolated unit testing
 * without making real network requests.
 */
export async function resolveDestinationCurrency(
  destination: string,
  geocode: GeocodingFunction = geocodeDestination
): Promise<DestinationCurrencyResult> {
  if (!destination.trim()) {
    throw new Error("Destination cannot be empty.");
  }

  const result = await geocode(destination);

  if (result.status === "ambiguous") {
    return {
      status: "ambiguous",
      candidates: result.candidates,
    };
  }

  if (result.status === "not_found") {
    return {
      status: "not_found",
    };
  }

  const currency = getCurrencyForCountry(
    result.candidate.countryCode
  );

  if (!currency) {
    return {
      status: "currency_unavailable",
      destination: result.candidate,
    };
  }

  return {
    status: "resolved",
    destination: result.candidate,
    currency,
  };
}
