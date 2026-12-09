// Shared fixtures: a fake Freedompro cloud, no network.
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';

export const ACCESSORIES = [
  {
    uid: 'lamp1',
    type: 'lightbulb',
    name: 'Lamp',
    characteristics: ['on', 'brightness', 'hue', 'saturation'],
  },
  { uid: 'lamp2', type: 'lightbulb', name: 'Simple lamp', characteristics: ['on'] },
  { uid: 'plug1', type: 'outlet', name: 'Plug', characteristics: ['on'] },
  { uid: 'shut1', type: 'windowCovering', name: 'Shutter', characteristics: ['position'] },
  {
    uid: 'temp1',
    type: 'temperatureSensor',
    name: 'Temp',
    characteristics: ['currentTemperature'],
  },
  { uid: 'hum1', type: 'humiditySensor', name: 'Hum', characteristics: [] },
  { uid: 'lux1', type: 'lightSensor', name: 'Lux', characteristics: [] },
  { uid: 'mot1', type: 'motionSensor', name: 'Motion', characteristics: [] },
  { uid: 'occ1', type: 'occupancySensor', name: 'Occupancy', characteristics: [] },
  { uid: 'door1', type: 'contactSensor', name: 'Door', characteristics: [] },
  { uid: 'smoke1', type: 'smokeSensor', name: 'Smoke', characteristics: [] },
  { uid: 'cam1', type: 'unknownThing', name: 'Unsupported', characteristics: [] },
];

export const STATES = {
  lamp1: { on: true, brightness: 40, hue: 120, saturation: 50 },
  lamp2: { on: false },
  plug1: { on: true },
  shut1: { position: 30 },
  temp1: { currentTemperature: 21.5 },
  hum1: { currentRelativeHumidity: 55 },
  lux1: { currentAmbientLightLevel: 300 },
  mot1: { motionDetected: false },
  occ1: { occupancyDetected: false },
  door1: { contactSensorState: 0 },
  smoke1: { smokeDetected: false },
};

export const config = normalizeConfig({ api_key: 'secret-key' });
export const newGladys = () => createFakeGladys();

/**
 * Replace fetch with a fake cloud. `cloud.states` can be changed between polls,
 * `cloud.calls` records `{ method, path, headers, body }`.
 */
export function mockCloud(t, { accessories = ACCESSORIES, states = STATES, status = 200 } = {}) {
  const cloud = { states: structuredClone(states), calls: [] };
  t.mock.method(globalThis, 'fetch', async (url, init = {}) => {
    const path = new URL(url).pathname.replace('/api/freedompro/accessories', '');
    cloud.calls.push({
      method: init.method ?? 'GET',
      path,
      headers: init.headers,
      body: init.body ? JSON.parse(init.body) : undefined,
    });
    if (status !== 200) {
      return { ok: false, status, json: async () => ({}) };
    }
    let body;
    if (path === '') {
      body = accessories;
    } else if (path === '/state') {
      body = Object.entries(cloud.states).map(([uid, state]) => ({ uid, state }));
    } else {
      body = { state: { ...cloud.states[path.split('/')[1]], ...JSON.parse(init.body) } };
    }
    return { ok: true, status: 200, json: async () => body };
  });
  return cloud;
}
