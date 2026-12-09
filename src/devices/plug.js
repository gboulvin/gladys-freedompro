// Freedompro `outlet` and `switch`: a plain on/off accessory.

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';

export const plug = {
  types: ['outlet', 'switch'],
  features: [
    {
      key: 'on-off',
      name: 'On/Off',
      stateKey: 'on',
      category: DEVICE_FEATURE_CATEGORIES.SWITCH,
      type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
      min: 0,
      max: 1,
      toPayload: (value) => ({ on: value === 1 }),
    },
  ],
};
