// Scene actions, keyed like the manifest `scene_actions`.

import { createLogger } from '@gladysassistant/integration-sdk';
import { tank } from './devices/tank.js';
import { computeRefill, resolvePricePerKg } from './prices.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Re-read the price now and publish the states.
  async refresh_prices(gladys, { config }) {
    logger.info('Scene action refresh_prices');
    const r = await tank.refresh(gladys, config, { notify: false });
    return { price_per_kg: r.price, refill_cost: r.refill.cost };
  },

  // Cost of a refill between two levels (defaults: the configured ones).
  async estimate_refill(gladys, { fields, config }) {
    const current = Number(fields.current_level_percent ?? config.current_level_percent);
    const target = Number(fields.target_level_percent ?? config.target_level_percent);
    if (![current, target].every((n) => Number.isFinite(n) && n >= 0 && n <= 100)) {
      throw new Error('Levels must be between 0 and 100');
    }
    const { price } = await resolvePricePerKg(config);
    const r = computeRefill({
      capacityL: config.tank_capacity_l,
      currentPercent: current,
      targetPercent: Math.min(target, 85),
      pricePerKg: price,
    });
    return { cost: r.cost, mass_kg: r.kg, price_per_kg: price };
  },
};
