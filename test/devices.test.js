import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import {
  SCENE_TRIGGER_KEYS,
  buildDiscoveredDevices,
  createPoller,
  fetchAccessories,
  pollOne,
  refreshAll,
  resetCaches,
  setValue,
} from '../src/devices/index.js';
import { FreedomproError } from '../src/freedompro.js';
import { ACCESSORIES, config, mockCloud, newGladys } from './helpers.js';

beforeEach(() => resetCaches());

const idOf = (gladys, type, uid) => gladys.externalIds(type, uid).device;

test('every supported accessory is discovered, the unsupported type is ignored', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  assert.equal(devices.length, ACCESSORIES.length - 1);
  assert.ok(!devices.some((d) => d.name === 'Unsupported'));
});

test('Gladys accepts the discovery payload', async (t) => {
  // The SDK fake checks the payload like the host API does (categories, types,
  // units, poll_frequency, required columns): a refusal is a 400 for the whole list.
  mockCloud(t);
  const gladys = newGladys();
  await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, ACCESSORIES.length - 1);
});

test('every feature carries the columns Gladys needs to create it', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  for (const device of await buildDiscoveredDevices(gladys, config)) {
    assert.ok(device.features.length > 0, `${device.name}: no feature`);
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max), `${where}: range`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('external ids are built from the uid, and unique', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  const ids = devices.map((d) => d.external_id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes(idOf(gladys, 'lightbulb', 'lamp1')));
});

test('a bulb only exposes the characteristics it reports', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  const features = (name) => devices.find((d) => d.name === name).features.map((f) => f.name);
  assert.deepEqual(features('Lamp'), ['On/Off', 'Brightness', 'Hue', 'Saturation']);
  assert.deepEqual(features('Simple lamp'), ['On/Off']);
});

test('polled devices declare a valid poll_frequency', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  for (const device of await buildDiscoveredDevices(gladys, config)) {
    assert.equal(device.should_poll, true);
    assert.ok(Object.values(DEVICE_POLL_FREQUENCIES).includes(device.poll_frequency));
  }
});

test('the API key goes in a Bearer header', async (t) => {
  const cloud = mockCloud(t);
  await fetchAccessories(newGladys(), config);
  assert.equal(cloud.calls[0].headers.Authorization, 'Bearer secret-key');
});

test('polling publishes the converted states', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  await pollOne(gladys, idOf(gladys, 'lightbulb', 'lamp1'), config);
  const feature = (key) => `${idOf(gladys, 'lightbulb', 'lamp1')}:${key}`;
  assert.equal(gladys.fake.lastState(feature('on-off')), 1);
  assert.equal(gladys.fake.lastState(feature('brightness')), 40);
  await pollOne(gladys, idOf(gladys, 'temperatureSensor', 'temp1'), config);
  assert.equal(
    gladys.fake.lastState(`${idOf(gladys, 'temperatureSensor', 'temp1')}:temperature`),
    21.5,
  );
});

test('polling several devices shares one state request', async (t) => {
  const cloud = mockCloud(t);
  const gladys = newGladys();
  await pollOne(gladys, idOf(gladys, 'outlet', 'plug1'), config);
  await pollOne(gladys, idOf(gladys, 'windowCovering', 'shut1'), config);
  assert.equal(cloud.calls.filter((c) => c.path === '/state').length, 1);
});

test('refreshAll publishes every accessory and counts them', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  assert.equal(await refreshAll(gladys, config), 11);
  assert.equal(gladys.fake.lastState(`${idOf(gladys, 'outlet', 'plug1')}:on-off`), 1);
});

test('setValue sends the payload and publishes the answered state', async (t) => {
  const cloud = mockCloud(t);
  const gladys = newGladys();
  const device = { external_id: idOf(gladys, 'lightbulb', 'lamp1') };
  await setValue(gladys, {
    device,
    feature: { external_id: `${device.external_id}:brightness` },
    value: 75,
    config,
  });
  const put = cloud.calls.find((c) => c.method === 'PUT');
  assert.equal(put.path, '/lamp1/state');
  assert.deepEqual(put.body, { brightness: 75 });
  assert.equal(gladys.fake.lastState(`${device.external_id}:brightness`), 75);
});

test('setValue turns a plug off', async (t) => {
  const cloud = mockCloud(t);
  const gladys = newGladys();
  const device = { external_id: idOf(gladys, 'outlet', 'plug1') };
  await setValue(gladys, {
    device,
    feature: { external_id: `${device.external_id}:on-off` },
    value: 0,
    config,
  });
  assert.deepEqual(cloud.calls.find((c) => c.method === 'PUT').body, { on: false });
});

test('setValue refuses a read-only feature and an unknown device', async (t) => {
  mockCloud(t);
  const gladys = newGladys();
  const sensor = { external_id: idOf(gladys, 'temperatureSensor', 'temp1') };
  await assert.rejects(
    setValue(gladys, {
      device: sensor,
      feature: { external_id: `${sensor.external_id}:temperature` },
      value: 1,
      config,
    }),
    /cannot be controlled/,
  );
  await assert.rejects(
    setValue(gladys, {
      device: { external_id: 'nope' },
      feature: { external_id: 'nope:x' },
      value: 1,
      config,
    }),
    /Unknown accessory/,
  );
});

test('the client maps HTTP failures to error codes', async (t) => {
  mockCloud(t, { status: 401 });
  await assert.rejects(
    fetchAccessories(newGladys(), config),
    (err) => err instanceof FreedomproError && err.code === 'auth',
  );
  mockCloud(t, { status: 500 });
  await assert.rejects(fetchAccessories(newGladys(), config), (err) => err.code === 'http');
  await assert.rejects(
    fetchAccessories(newGladys(), { ...config, api_key: '' }),
    (err) => err.code === 'no_key',
  );
});

test('a network failure is reported as such, and never leaks the key', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('boom');
  });
  await assert.rejects(fetchAccessories(newGladys(), config), (err) => {
    assert.equal(err.code, 'network');
    assert.ok(!err.message.includes('secret-key'));
    return true;
  });
});

test('the poller reads a device at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  mockCloud(t);
  const gladys = newGladys();
  const pollDevice = createPoller();
  const plug = { external_id: idOf(gladys, 'outlet', 'plug1') };
  const everyFiveMinutes = { ...config, poll_frequency: 300 };

  assert.equal(await pollDevice(gladys, plug, everyFiveMinutes), true);
  for (let minute = 1; minute < 5; minute += 1) {
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(
      await pollDevice(gladys, plug, everyFiveMinutes),
      false,
      `skipped at ${minute} min`,
    );
  }
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES - 50);
  assert.equal(await pollDevice(gladys, plug, everyFiveMinutes), true);
});

test('the poller retries a failed read at the next poll', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = newGladys();
  const pollDevice = createPoller();
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('down');
  });
  await assert.rejects(
    pollDevice(gladys, { external_id: idOf(gladys, 'outlet', 'plug1') }, config),
  );
  mockCloud(t);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(
    await pollDevice(gladys, { external_id: idOf(gladys, 'outlet', 'plug1') }, config),
    true,
  );
});

test('the poller ignores an unknown device', async (t) => {
  mockCloud(t);
  assert.equal(await createPoller()(newGladys(), { external_id: 'nope' }, config), false);
});

test('scene triggers fire on transitions only, never on the first read', async (t) => {
  const cloud = mockCloud(t);
  const gladys = newGladys();
  const motion = idOf(gladys, 'motionSensor', 'mot1');
  const door = idOf(gladys, 'contactSensor', 'door1');

  await refreshAll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read fires nothing');

  cloud.states.mot1 = { motionDetected: true };
  cloud.states.door1 = { contactSensorState: 1 };
  cloud.states.smoke1 = { smokeDetected: true };
  await refreshAll(gladys, config);
  const events = gladys.fake.sceneEvents.map((e) => e.key).sort();
  assert.deepEqual(events, ['motion_detected', 'opening_changed', 'smoke_detected']);
  assert.equal(
    gladys.fake.sceneEvents.find((e) => e.key === 'motion_detected').data.device,
    motion,
  );
  assert.deepEqual(gladys.fake.sceneEvents.find((e) => e.key === 'opening_changed').data, {
    device: door,
    state: 'open',
  });

  await refreshAll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 3, 'unchanged states fire nothing');

  cloud.states.mot1 = { motionDetected: false };
  await refreshAll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 3, 'the clear fires no motion event');
});

test('the code fires exactly the declared trigger keys', () => {
  assert.deepEqual([...SCENE_TRIGGER_KEYS].sort(), [
    'motion_detected',
    'opening_changed',
    'smoke_detected',
  ]);
});
