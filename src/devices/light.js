// Freedompro `lightbulb`: on/off, plus brightness, hue and saturation when the
// bulb reports those characteristics.

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
} from '@gladysassistant/integration-sdk';

const { LIGHT } = DEVICE_FEATURE_CATEGORIES;

export const light = {
  types: ['lightbulb'],
  features: [
    {
      key: 'on-off',
      name: 'On/Off',
      stateKey: 'on',
      category: LIGHT,
      type: DEVICE_FEATURE_TYPES.LIGHT.BINARY,
      min: 0,
      max: 1,
      toPayload: (value) => ({ on: value === 1 }),
    },
    {
      key: 'brightness',
      name: 'Brightness',
      stateKey: 'brightness',
      category: LIGHT,
      type: DEVICE_FEATURE_TYPES.LIGHT.BRIGHTNESS,
      unit: DEVICE_FEATURE_UNITS.PERCENT,
      min: 0,
      max: 100,
      toPayload: (value) => ({ brightness: Math.round(value) }),
    },
    {
      key: 'hue',
      name: 'Hue',
      stateKey: 'hue',
      category: LIGHT,
      type: DEVICE_FEATURE_TYPES.LIGHT.HUE,
      min: 0,
      max: 360,
      toPayload: (value) => ({ hue: Math.round(value) }),
    },
    {
      key: 'saturation',
      name: 'Saturation',
      stateKey: 'saturation',
      category: LIGHT,
      type: DEVICE_FEATURE_TYPES.LIGHT.SATURATION,
      unit: DEVICE_FEATURE_UNITS.PERCENT,
      min: 0,
      max: 100,
      toPayload: (value) => ({ saturation: Math.round(value) }),
    },
  ],
};
