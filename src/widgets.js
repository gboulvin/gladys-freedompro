// -----------------------------------------------------------------------------
// Dashboard widget: the state of the Freedompro cloud connection, with a
// refresh button. Registered by index.js with `gladys.onWidgetGet` /
// `gladys.onWidgetAction`; the manifest `widgets` entry declares its identity.
// Texts are multi-language objects, picked by the core.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { refreshAll, status } from './devices/index.js';

const logger = createLogger({ name: 'widgets' });

export const ACCESSORIES_STATUS_WIDGET = 'accessories_status';
const ACTIONS = { REFRESH: 'refresh' };

const CONNECTION = {
  ok: {
    value: { en: 'Connected', fr: 'Connecté', de: 'Verbunden', es: 'Conectado' },
    color: WIDGET_COLORS.SUCCESS,
  },
  auth: {
    value: {
      en: 'API key refused',
      fr: 'Clé API refusée',
      de: 'API-Schlüssel abgelehnt',
      es: 'Clave API rechazada',
    },
    color: WIDGET_COLORS.DANGER,
  },
  no_key: {
    value: {
      en: 'No API key',
      fr: "Pas de clé d'API",
      de: 'Kein API-Schlüssel',
      es: 'Sin clave API',
    },
    color: WIDGET_COLORS.WARNING,
  },
  error: {
    value: {
      en: 'Cloud unreachable',
      fr: 'Cloud injoignable',
      de: 'Cloud nicht erreichbar',
      es: 'Nube inaccesible',
    },
    color: WIDGET_COLORS.DANGER,
  },
  unknown: {
    value: { en: 'Waiting', fr: 'En attente', de: 'Wartet', es: 'En espera' },
    color: WIDGET_COLORS.NEUTRAL,
  },
};

function connection() {
  if (status.ok === true) {
    return CONNECTION.ok;
  }
  if (status.ok === null) {
    return CONNECTION.unknown;
  }
  return CONNECTION[status.error] ?? CONNECTION.error;
}

export const WIDGETS = {
  [ACCESSORIES_STATUS_WIDGET]: {
    async get() {
      logger.debug(`onWidgetGet <- ${ACCESSORIES_STATUS_WIDGET}`);
      return {
        // The connection state changes with polls: the TTL is a safety net,
        // index.js nudges the widget after every config update.
        ttl_seconds: 60,
        components: [
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Freedompro cloud',
                  fr: 'Cloud Freedompro',
                  de: 'Freedompro-Cloud',
                  es: 'Nube Freedompro',
                },
                icon: 'cloud',
                ...connection(),
              },
              {
                label: { en: 'Accessories', fr: 'Accessoires', de: 'Zubehör', es: 'Accesorios' },
                icon: 'home',
                value: status.accessories,
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: {
              en: 'Refresh states',
              fr: 'Rafraîchir les états',
              de: 'Zustände aktualisieren',
              es: 'Actualizar estados',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${ACCESSORIES_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const count = await refreshAll(gladys, config);
        return {
          en: `${count} accessory(ies) refreshed.`,
          fr: `${count} accessoire(s) rafraîchi(s).`,
          de: `${count} Zubehör aktualisiert.`,
          es: `${count} accesorio(s) actualizado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/**
 * Freshness nudge: ask the core to re-pull every widget now instead of waiting
 * for the content TTL (fire-and-forget, rate-limited core-side).
 */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
