// Dashboard widget: the tank cost at a glance, with a refresh button.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { tank, readTank } from './devices/tank.js';

const logger = createLogger({ name: 'widgets' });

export const TANK_COST_WIDGET = 'tank_cost';
const ACTIONS = { REFRESH: 'refresh' };

const SUPPLIER_NAMES = { antargaz: 'Antargaz', primagaz: 'Primagaz', butagaz: 'Butagaz' };

const SOURCE_LABELS = {
  override: { en: 'Fixed price', fr: 'Prix fixe', de: 'Fester Preis', es: 'Precio fijo' },
  feed: {
    en: 'Published scale',
    fr: 'Barème publié',
    de: 'Veröffentlichter Tarif',
    es: 'Tarifa publicada',
  },
  reference: {
    en: 'Reference scale',
    fr: 'Barème de référence',
    de: 'Referenztarif',
    es: 'Tarifa de referencia',
  },
};

export const WIDGETS = {
  [TANK_COST_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug('onWidgetGet <- tank_cost');
      const r = await readTank(config);
      const ids = tank.featureExternalIds(gladys);
      return {
        ttl_seconds: 600,
        components: [
          {
            type: 'value',
            label: {
              en: 'Planned refill',
              fr: 'Plein prévu',
              de: 'Geplante Füllung',
              es: 'Recarga prevista',
            },
            icon: 'flame',
            device_feature: ids.refill,
          },
          {
            type: 'value',
            label: {
              en: 'Price per kg',
              fr: 'Prix au kg',
              de: 'Preis pro kg',
              es: 'Precio por kg',
            },
            icon: 'euro',
            device_feature: ids.price,
          },
          {
            type: 'status',
            items: [
              {
                label: { en: 'Supplier', fr: 'Fournisseur', de: 'Anbieter', es: 'Proveedor' },
                icon: 'building',
                value: SUPPLIER_NAMES[r.supplier],
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: {
                  en: 'Price source',
                  fr: 'Source du prix',
                  de: 'Preisquelle',
                  es: 'Origen del precio',
                },
                icon: 'info',
                value: SOURCE_LABELS[r.source],
                color: r.source === 'reference' ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
              },
              {
                label: {
                  en: 'Mass to buy',
                  fr: 'Masse à acheter',
                  de: 'Zu kaufende Menge',
                  es: 'Masa a comprar',
                },
                icon: 'package',
                value: `${r.refill.kg} kg`,
                color: WIDGET_COLORS.INFO,
              },
            ],
          },
          {
            type: 'button',
            label: {
              en: 'Refresh prices',
              fr: 'Actualiser les prix',
              de: 'Preise aktualisieren',
              es: 'Actualizar precios',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- tank_cost.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const r = await tank.refresh(gladys, config, { notify: false });
        return {
          en: `${r.price} €/kg`,
          fr: `${r.price} €/kg`,
          de: `${r.price} €/kg`,
          es: `${r.price} €/kg`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Nudge the core to re-pull the widgets (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
