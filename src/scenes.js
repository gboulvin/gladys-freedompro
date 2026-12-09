// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered per key
// by index.js. Scene TRIGGERS are fired by the polls (src/devices/index.js).
//
// Fields arrive resolved; the handler returns the declared scalar `outputs`.
// Throwing fails THIS action only. Never fire a scene event from here: a scene
// bound to it would loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshAll, setValue } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read every accessory state from the Freedompro cloud right now.
  async refresh_accessories(gladys, { config }) {
    logger.info('Scene action refresh_accessories');
    return { updated: await refreshAll(gladys, config) };
  },

  // Move a shutter to a position, without a dedicated device command in the scene.
  async set_shutter_position(gladys, { fields, config }) {
    logger.info(`Scene action set_shutter_position <- ${fields.device}`);
    const position = Math.max(0, Math.min(100, Number(fields.position)));
    const feature = { external_id: `${fields.device}:position` };
    await setValue(gladys, {
      device: { external_id: fields.device },
      feature,
      value: position,
      config,
    });
    return { position };
  },
};
