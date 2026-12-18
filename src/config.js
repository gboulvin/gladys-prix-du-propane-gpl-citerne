// Defaults mirror the `default` values of the manifest `config_schema`.
export const SUPPLIERS = ['antargaz', 'primagaz', 'butagaz'];

export const DEFAULT_CONFIG = {
  supplier: 'antargaz',
  tank_capacity_l: 1000, // water capacity of the tank, in liters
  current_level_percent: 20, // what is left in the tank today
  target_level_percent: 80, // regulations cap the filling at 85 %
  prices_url: '', // optional https JSON feed of the published scales
  price_per_kg_override: 0, // 0 = use the published scale
  poll_frequency: 3600,
};

const num = (value, fallback) => {
  const n = Number(value ?? fallback);
  return Number.isFinite(n) ? n : fallback;
};
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * Merge the user config with the defaults and force the types (a form sends
 * strings).
 */
export function normalizeConfig(raw = {}) {
  const supplier = SUPPLIERS.includes(raw.supplier) ? raw.supplier : DEFAULT_CONFIG.supplier;
  const prices_url = typeof raw.prices_url === 'string' ? raw.prices_url.trim() : '';
  return {
    supplier,
    tank_capacity_l: clamp(num(raw.tank_capacity_l, DEFAULT_CONFIG.tank_capacity_l), 100, 10000),
    current_level_percent: clamp(
      num(raw.current_level_percent, DEFAULT_CONFIG.current_level_percent),
      0,
      100,
    ),
    target_level_percent: clamp(
      num(raw.target_level_percent, DEFAULT_CONFIG.target_level_percent),
      0,
      85,
    ),
    prices_url,
    price_per_kg_override: Math.max(
      0,
      num(raw.price_per_kg_override, DEFAULT_CONFIG.price_per_kg_override),
    ),
    poll_frequency: clamp(num(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency), 600, 86400),
  };
}
