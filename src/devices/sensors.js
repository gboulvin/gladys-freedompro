// Freedompro read-only sensors. Each accessory type exposes ONE value.

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
} from '@gladysassistant/integration-sdk';

const binary = (key, name, stateKey, category) => ({
  key,
  name,
  stateKey,
  category,
  type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
  min: 0,
  max: 1,
  readOnly: true,
});

const decimal = (key, name, stateKey, category, unit, min, max) => ({
  key,
  name,
  stateKey,
  category,
  type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
  unit,
  min,
  max,
  readOnly: true,
});

const C = DEVICE_FEATURE_CATEGORIES;

// accessory type -> its single feature
export const SENSOR_FEATURES = {
  temperatureSensor: decimal(
    'temperature',
    'Temperature',
    'currentTemperature',
    C.TEMPERATURE_SENSOR,
    DEVICE_FEATURE_UNITS.CELSIUS,
    -50,
    100,
  ),
  humiditySensor: decimal(
    'humidity',
    'Humidity',
    'currentRelativeHumidity',
    C.HUMIDITY_SENSOR,
    DEVICE_FEATURE_UNITS.PERCENT,
    0,
    100,
  ),
  lightSensor: decimal(
    'light-level',
    'Light level',
    'currentAmbientLightLevel',
    C.LIGHT_SENSOR,
    DEVICE_FEATURE_UNITS.LUX,
    0,
    100000,
  ),
  motionSensor: binary('motion', 'Motion', 'motionDetected', C.MOTION_SENSOR),
  occupancySensor: binary('occupancy', 'Presence', 'occupancyDetected', C.PRESENCE_SENSOR),
  contactSensor: binary('opening', 'Opening', 'contactSensorState', C.OPENING_SENSOR),
  smokeSensor: binary('smoke', 'Smoke', 'smokeDetected', C.SMOKE_SENSOR),
};

// One family per type: the registry maps the accessory type to its definition.
export const sensors = Object.entries(SENSOR_FEATURES).map(([type, feature]) => ({
  types: [type],
  features: [feature],
}));
