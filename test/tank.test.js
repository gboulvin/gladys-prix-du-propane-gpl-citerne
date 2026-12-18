import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import {
  computeFullTank,
  computeRefill,
  fetchPublishedPrices,
  resolvePricePerKg,
  REFERENCE_PRICES_PER_KG,
} from '../src/prices.js';
import { PRICE_CHANGED_TRIGGER, resetTankState, tank } from '../src/devices/tank.js';
import {
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { TANK_COST_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';

const feed =
  (body, ok = true) =>
  async () => ({ ok, status: ok ? 200 : 500, json: async () => body });
const config = normalizeConfig();

test('normalizeConfig returns the defaults and coerces form strings', () => {
  assert.deepEqual(normalizeConfig(), { ...DEFAULT_CONFIG });
  const c = normalizeConfig({ tank_capacity_l: '2000', target_level_percent: '99', supplier: 'x' });
  assert.equal(c.tank_capacity_l, 2000);
  assert.equal(c.target_level_percent, 85, 'capped at the legal 85 %');
  assert.equal(c.supplier, 'antargaz', 'unknown supplier falls back');
});

test('computeRefill: 1000 L from 20 % to 80 % at 2 €/kg', () => {
  const r = computeRefill({
    capacityL: 1000,
    currentPercent: 20,
    targetPercent: 80,
    pricePerKg: 2,
  });
  assert.equal(r.litres, 600);
  assert.equal(r.kg, 306);
  assert.equal(r.cost, 612);
  assert.equal(
    computeRefill({ capacityL: 1000, currentPercent: 90, targetPercent: 80, pricePerKg: 2 }).cost,
    0,
  );
  assert.equal(computeFullTank(1000, 2), 867);
});

test('price resolution: override, feed, reference, and fallback on a bad feed', async () => {
  assert.deepEqual(await resolvePricePerKg({ ...config, price_per_kg_override: 1.5 }), {
    price: 1.5,
    source: 'override',
  });
  const withFeed = { ...config, prices_url: 'https://example.com/p.json' };
  assert.deepEqual(await resolvePricePerKg(withFeed, feed({ antargaz: 2.3 })), {
    price: 2.3,
    source: 'feed',
  });
  for (const bad of [feed({}, false), feed({ antargaz: -1 }), feed({ antargaz: 'x' })]) {
    assert.deepEqual(await resolvePricePerKg(withFeed, bad), {
      price: REFERENCE_PRICES_PER_KG.antargaz,
      source: 'reference',
    });
  }
  await assert.rejects(fetchPublishedPrices('http://insecure.example/p.json', feed({})), /https/);
});

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const [device] = buildDiscoveredDevices(createFakeGladys(), config);
  assert.equal(device.features.length, 3);
  for (const f of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(f[key], undefined, `${f.external_id} lacks ${key}`);
    }
  }
});

test('refresh publishes the three states and fires price_changed only on a change', async () => {
  resetTankState();
  const gladys = createFakeGladys();
  await tank.refresh(gladys, config);
  assert.equal(gladys.fake.states.length, 3);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no event on the first read');
  await tank.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'same price, no event');
  await tank.refresh(gladys, { ...config, price_per_kg_override: 3 });
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const event = gladys.fake.sceneEvents[0];
  assert.equal(event.key, PRICE_CHANGED_TRIGGER);
  assert.equal(event.data.old_price, REFERENCE_PRICES_PER_KG.antargaz);
  assert.equal(event.data.new_price, 3);
});

test('a refresh asked by an action never fires the trigger (no scene loop)', async () => {
  resetTankState();
  const gladys = createFakeGladys();
  await tank.refresh(gladys, config);
  await SCENE_ACTIONS.refresh_prices(gladys, {
    fields: {},
    config: { ...config, price_per_kg_override: 3 },
  });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await tank.refresh(gladys, { ...config, price_per_kg_override: 3 });
  assert.equal(gladys.fake.sceneEvents.length, 1, 'the next poll reports it');
});

test('scene actions return their declared outputs', async () => {
  const gladys = createFakeGladys();
  const refreshed = await SCENE_ACTIONS.refresh_prices(gladys, { fields: {}, config });
  assert.equal(refreshed.price_per_kg, REFERENCE_PRICES_PER_KG.antargaz);
  const est = await SCENE_ACTIONS.estimate_refill(gladys, {
    fields: { current_level_percent: 0, target_level_percent: 50 },
    config: { ...config, price_per_kg_override: 2 },
  });
  assert.deepEqual(est, { cost: 510, mass_kg: 255, price_per_kg: 2 });
  const dflt = await SCENE_ACTIONS.estimate_refill(gladys, { fields: {}, config });
  assert.ok(dflt.cost > 0);
  await assert.rejects(
    SCENE_ACTIONS.estimate_refill(gladys, { fields: { current_level_percent: 150 }, config }),
  );
});

test('the manifest action refreshes and answers in four languages', async () => {
  const msg = await tank.actions.refresh_prices(createFakeGladys(), { config });
  assert.deepEqual(Object.keys(msg), ['en', 'fr', 'de', 'es']);
});

test('the poller reads when due and skips in between', async () => {
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: tank.deviceExternalId(gladys) };
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(await poll(gladys, device, config), false);
  assert.equal(await poll(gladys, { external_id: 'nope' }, config), false);
  assert.equal(findBlueprintByDevice(gladys, device), tank);
});

test('the widget content is valid, bound to published features, and its button works', async () => {
  const gladys = createFakeGladys();
  const widget = WIDGETS[TANK_COST_WIDGET];
  const content = await widget.get(gladys, {
    settings: {},
    language: 'en',
    units: 'metric',
    config,
  });
  assert.deepEqual(validateWidgetContent(content), []);
  const published = new Set(
    buildDiscoveredDevices(gladys, config)[0].features.map((f) => f.external_id),
  );
  for (const tile of content.components.filter((c) => c.device_feature)) {
    assert.ok(published.has(tile.device_feature));
  }
  const button = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: button.action.key, params: {}, config });
  assert.ok(toast.en.includes('€/kg'));
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }));
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, [TANK_COST_WIDGET]);
});
