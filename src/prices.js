// -----------------------------------------------------------------------------
// Propane price scales and refill cost computation.
//
// The built-in scale is a REFERENCE (indicative € incl. VAT per kg of bulk
// propane, tank delivery): suppliers publish their own scales per region and
// quantity. To follow the real figures, the user can point `prices_url` at a
// JSON feed `{ "antargaz": 2.05, "primagaz": 1.98, "butagaz": 2.1 }` or set a
// fixed price per kg. Bulk propane density: ~0.51 kg/L.
// -----------------------------------------------------------------------------

import { SUPPLIERS } from './config.js';

export const PROPANE_DENSITY_KG_PER_L = 0.51;

export const REFERENCE_PRICES_PER_KG = {
  antargaz: 2.1,
  primagaz: 2.05,
  butagaz: 2.15,
};

const FETCH_TIMEOUT_MS = 10_000;

const round = (n, digits = 2) => Number(n.toFixed(digits));

/**
 * Fetch the published scales from the user's feed. Only https is accepted.
 * `fetchImpl` is injectable so the tests never touch the network.
 */
export async function fetchPublishedPrices(url, fetchImpl = fetch) {
  if (!/^https:\/\//i.test(url)) {
    throw new Error('prices_url must be an https URL');
  }
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Price feed answered HTTP ${response.status}`);
  }
  const body = await response.json();
  const prices = {};
  for (const supplier of SUPPLIERS) {
    const value = Number(body?.[supplier]);
    if (Number.isFinite(value) && value > 0 && value < 20) {
      prices[supplier] = value;
    }
  }
  return prices;
}

/**
 * Price per kg for the configured supplier, and where it comes from:
 * 'override' | 'feed' | 'reference'. A failing feed falls back to the
 * reference scale instead of failing the poll.
 */
export async function resolvePricePerKg(config, fetchImpl = fetch) {
  if (config.price_per_kg_override > 0) {
    return { price: config.price_per_kg_override, source: 'override' };
  }
  if (config.prices_url) {
    try {
      const prices = await fetchPublishedPrices(config.prices_url, fetchImpl);
      if (prices[config.supplier]) {
        return { price: prices[config.supplier], source: 'feed' };
      }
    } catch {
      // Fall through to the reference scale (the URL may hold a token: not logged).
    }
  }
  return { price: REFERENCE_PRICES_PER_KG[config.supplier], source: 'reference' };
}

/**
 * Cost of filling the tank from `currentPercent` to `targetPercent`.
 */
export function computeRefill({ capacityL, currentPercent, targetPercent, pricePerKg }) {
  const litres = (capacityL * Math.max(0, targetPercent - currentPercent)) / 100;
  const kg = litres * PROPANE_DENSITY_KG_PER_L;
  return { litres: round(litres, 1), kg: round(kg, 1), cost: round(kg * pricePerKg) };
}

/** Cost of an empty-to-85 % fill, the maximum the regulations allow. */
export function computeFullTank(capacityL, pricePerKg) {
  return computeRefill({ capacityL, currentPercent: 0, targetPercent: 85, pricePerKg }).cost;
}
