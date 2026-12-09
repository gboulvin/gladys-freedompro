// Freedompro `windowCovering`: a shutter or blind driven by a 0-100 position.

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
} from '@gladysassistant/integration-sdk';

export const shutter = {
  types: ['windowCovering'],
  features: [
    {
      key: 'position',
      name: 'Position',
      stateKey: 'position',
      category: DEVICE_FEATURE_CATEGORIES.SHUTTER,
      type: DEVICE_FEATURE_TYPES.SHUTTER.POSITION,
      unit: DEVICE_FEATURE_UNITS.PERCENT,
      min: 0,
      max: 100,
      toPayload: (value) => ({ position: Math.round(value) }),
    },
  ],
};
