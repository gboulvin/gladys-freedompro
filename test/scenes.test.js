import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { resetCaches } from '../src/devices/index.js';
import { config, mockCloud, newGladys } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const declared = (key) => manifest.scene_actions.find((a) => a.key === key);
const keysOf = (list) => (list ?? []).map((e) => e.key);

beforeEach(() => resetCaches());

test('refresh_accessories refreshes everything and returns the declared outputs', async (t) => {
  mockCloud(t);
  const outputs = await SCENE_ACTIONS.refresh_accessories(newGladys(), { fields: {}, config });
  assert.deepEqual(outputs, { updated: 11 });
  for (const key of Object.keys(outputs)) {
    assert.ok(keysOf(declared('refresh_accessories').outputs).includes(key));
  }
});

test('set_shutter_position moves the shutter and clamps the position', async (t) => {
  const cloud = mockCloud(t);
  const gladys = newGladys();
  const outputs = await SCENE_ACTIONS.set_shutter_position(gladys, {
    fields: { device: gladys.externalIds('windowCovering', 'shut1').device, position: 140 },
    config,
  });
  assert.deepEqual(outputs, { position: 100 });
  assert.deepEqual(cloud.calls.find((c) => c.method === 'PUT').body, { position: 100 });
  assert.ok(keysOf(declared('set_shutter_position').outputs).includes('position'));
});

test('set_shutter_position fails on a device that is not a shutter', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  await assert.rejects(
    SCENE_ACTIONS.set_shutter_position(gladys, {
      fields: { device: gladys.externalIds('outlet', 'plug1').device, position: 10 },
      config,
    }),
    /cannot be controlled/,
  );
});

test('opening_changed data only carries declared keys', async (t) => {
  const cloud = mockCloud(t);
  const gladys = newGladys();
  const { refreshAll } = await import('../src/devices/index.js');
  await refreshAll(gladys, config);
  cloud.states.door1 = { contactSensorState: 1 };
  await refreshAll(gladys, config);
  const trigger = manifest.scene_triggers.find((x) => x.key === 'opening_changed');
  const allowed = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  const { data } = gladys.fake.sceneEvents.find((e) => e.key === 'opening_changed');
  for (const key of Object.keys(data)) {
    assert.ok(allowed.includes(key), `data.${key} would be dropped by the core`);
  }
});
