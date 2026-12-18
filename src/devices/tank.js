// -----------------------------------------------------------------------------
// Device: the GPL tank. Read-only sensors refreshed by polling: price per kg,
// cost of the planned refill and cost of a full tank. Fires `price_changed`.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { computeFullTank, computeRefill, resolvePricePerKg } from '../prices.js';

const DEVICE_TYPE = 'lpg-tank';
const logger = createLogger({ name: DEVICE_TYPE });

// One tank per installation: the id is fixed, never the supplier (changing
// supplier must not orphan the history).
const PLATFORM_DEVICE_ID = 'main-tank';

export const PRICE_CHANGED_TRIGGER = 'price_changed';

const FEATURE = { PRICE: 'price-per-kg', REFILL: 'refill-cost', FULL: 'full-tank-cost' };

// Last published state, to fire the trigger on a real change only.
const last = { price: undefined };

const currencyFeature = (name, external_id, max) => ({
  name,
  external_id,
  category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
  type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
  unit: DEVICE_FEATURE_UNITS.EURO,
  min: 0,
  max,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

/** Compute everything the device, scenes and widget show, from the config. */
export async function readTank(config, fetchImpl) {
  const { price, source } = await resolvePricePerKg(config, fetchImpl);
  const refill = computeRefill({
    capacityL: config.tank_capacity_l,
    currentPercent: config.current_level_percent,
    targetPercent: config.target_level_percent,
    pricePerKg: price,
  });
  return {
    supplier: config.supplier,
    price,
    source,
    refill,
    fullTankCost: computeFullTank(config.tank_capacity_l, price),
  };
}

export const tank = {
  key: DEVICE_TYPE,
  sceneTriggers: [PRICE_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  featureExternalIds(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      price: ids.feature(FEATURE.PRICE),
      refill: ids.feature(FEATURE.REFILL),
      full: ids.feature(FEATURE.FULL),
    };
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'GPL tank',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        currencyFeature('Price per kg', ids.feature(FEATURE.PRICE), 20),
        currencyFeature('Planned refill cost', ids.feature(FEATURE.REFILL), 20000),
        currencyFeature('Full tank cost', ids.feature(FEATURE.FULL), 20000),
      ],
    };
  },

  /**
   * Read, publish the states, and fire `price_changed` when the price moved.
   * Returns the reading.
   */
  async refresh(gladys, config, { fetchImpl, notify = true } = {}) {
    const reading = await readTank(config, fetchImpl);
    const ids = tank.featureExternalIds(gladys);
    await gladys.publishStates([
      { device_feature_external_id: ids.price, state: reading.price },
      { device_feature_external_id: ids.refill, state: reading.refill.cost },
      { device_feature_external_id: ids.full, state: reading.fullTankCost },
    ]);
    // No event on the first read (nothing to compare with), one per change.
    // A refresh asked by a scene action or a widget never fires one (a scene
    // bound to the trigger would loop through us): the next poll does.
    if (notify && last.price !== undefined && last.price !== reading.price) {
      await gladys.publishSceneEvent(PRICE_CHANGED_TRIGGER, {
        device: tank.deviceExternalId(gladys),
        supplier: reading.supplier,
        old_price: last.price,
        new_price: reading.price,
        refill_cost: reading.refill.cost,
      });
    }
    if (notify || last.price === undefined) {
      last.price = reading.price;
    }
    logger.info(`Price ${reading.price} EUR/kg (${reading.source}), refill ${reading.refill.cost}`);
    return reading;
  },

  async onPoll(gladys, config) {
    await tank.refresh(gladys, config);
  },

  actions: {
    async refresh_prices(gladys, { config }) {
      const r = await tank.refresh(gladys, config, { notify: false });
      return {
        en: `${r.price} €/kg, refill ${r.refill.cost} €.`,
        fr: `${r.price} €/kg, plein de ${r.refill.cost} €.`,
        de: `${r.price} €/kg, Nachfüllung ${r.refill.cost} €.`,
        es: `${r.price} €/kg, recarga ${r.refill.cost} €.`,
      };
    },
  },
};

/** Test helper: forget the previous price. */
export function resetTankState() {
  last.price = undefined;
}
