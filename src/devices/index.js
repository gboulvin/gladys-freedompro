// -----------------------------------------------------------------------------
// Device registry.
//
// Unlike a hardware template, the devices are not known in advance: they are the
// accessories of the user's Freedompro account, listed by the cloud. Each
// accessory `type` (lightbulb, outlet, windowCovering, temperatureSensor...)
// maps to a family file of this folder, which declares its features:
//   key, name, stateKey (the key in the Freedompro state), category, type,
//   unit?, min, max, readOnly? and toPayload(value) for a writable feature.
//
// External ids are `gladys.externalIds(accessory.type, accessory.uid)`: the uid
// is the stable id Freedompro gives the accessory, never its name.
// -----------------------------------------------------------------------------

import { createLogger, DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { FreedomproError, getStates, listAccessories, putState } from '../freedompro.js';
import { light } from './light.js';
import { plug } from './plug.js';
import { shutter } from './shutter.js';
import { sensors } from './sensors.js';

const logger = createLogger({ name: 'devices' });

export const FAMILIES = [light, plug, shutter, ...sensors];

// Scene triggers, as declared in the manifest `scene_triggers`. They fire on the
// TRANSITION of a sensor feature seen by a poll, never on the first read.
export const MOTION_DETECTED_TRIGGER = 'motion_detected';
export const SMOKE_DETECTED_TRIGGER = 'smoke_detected';
export const OPENING_CHANGED_TRIGGER = 'opening_changed';

const TRIGGERS = {
  motion: { key: MOTION_DETECTED_TRIGGER, fires: (prev, next) => prev === 0 && next === 1 },
  occupancy: { key: MOTION_DETECTED_TRIGGER, fires: (prev, next) => prev === 0 && next === 1 },
  smoke: { key: SMOKE_DETECTED_TRIGGER, fires: (prev, next) => prev === 0 && next === 1 },
  opening: {
    key: OPENING_CHANGED_TRIGGER,
    fires: (prev, next) => prev !== next,
    data: (next) => ({ state: next === 1 ? 'open' : 'closed' }),
  },
};

export const SCENE_TRIGGER_KEYS = [
  ...new Set(Object.values(TRIGGERS).map((trigger) => trigger.key)),
];

export function familyFor(type) {
  return FAMILIES.find((family) => family.types.includes(type));
}

// Freedompro reports booleans for binary values, numbers otherwise.
function toNumber(raw) {
  if (typeof raw === 'boolean') {
    return raw ? 1 : 0;
  }
  const value = Number(raw);
  return raw === null || raw === undefined || !Number.isFinite(value) ? undefined : value;
}

// The features of one accessory: those of its family, narrowed to the
// characteristics the accessory reports (a bulb without colour has no hue).
function featuresOf(accessory) {
  const family = familyFor(accessory.type);
  if (!family) {
    return [];
  }
  const { characteristics } = accessory;
  return family.features.filter(
    (feature, index) =>
      index === 0 || !Array.isArray(characteristics) || characteristics.includes(feature.stateKey),
  );
}

// --- Accessory cache ---------------------------------------------------------
// externalId -> { accessory, ids }, rebuilt on every scan and on a cache miss.
const known = new Map();
// Last numeric value seen per feature external_id, to detect transitions.
const lastValues = new Map();
// Application-level status for the dashboard widget.
export const status = { ok: null, error: null, accessories: 0, updatedAt: null };

function recordFailure(err) {
  status.ok = false;
  status.error = err instanceof FreedomproError ? err.code : 'unknown';
}

export function resetCaches() {
  known.clear();
  lastValues.clear();
  Object.assign(status, { ok: null, error: null, accessories: 0, updatedAt: null });
  statesCache = { at: 0, promise: null };
}

export function buildDevice(gladys, accessory) {
  const ids = gladys.externalIds(accessory.type, accessory.uid);
  return {
    name: accessory.name || accessory.uid,
    external_id: ids.device,
    // Gladys polls a device carrying a `poll_frequency`; `should_poll` is for
    // the older cores. The slower config interval is applied by createPoller.
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: featuresOf(accessory).map((feature) => ({
      name: feature.name,
      external_id: ids.feature(feature.key),
      category: feature.category,
      type: feature.type,
      ...(feature.unit ? { unit: feature.unit } : {}),
      min: feature.min,
      max: feature.max,
      read_only: Boolean(feature.readOnly),
      has_feedback: true,
      keep_history: true,
    })),
  };
}

/** Fetch the accessories of the account and refresh the cache. */
export async function fetchAccessories(gladys, config) {
  let accessories;
  try {
    accessories = await listAccessories(config.api_key);
  } catch (err) {
    recordFailure(err);
    throw err;
  }
  const supported = accessories.filter((accessory) => familyFor(accessory.type));
  const skipped = accessories.length - supported.length;
  if (skipped > 0) {
    logger.info(`${skipped} accessory(ies) of an unsupported type ignored`);
  }
  known.clear();
  for (const accessory of supported) {
    known.set(gladys.externalIds(accessory.type, accessory.uid).device, accessory);
  }
  Object.assign(status, { ok: true, error: null, accessories: supported.length });
  return supported;
}

/** The discovery payload: every supported accessory of the account. */
export async function buildDiscoveredDevices(gladys, config) {
  const accessories = await fetchAccessories(gladys, config);
  return accessories.map((accessory) => buildDevice(gladys, accessory));
}

async function findAccessory(gladys, externalId, config) {
  if (!known.has(externalId)) {
    await fetchAccessories(gladys, config);
  }
  return known.get(externalId);
}

// --- States -----------------------------------------------------------------
// One call returns every state: polls of N devices in the same minute share it.
const STATES_TTL_MS = 10_000;
let statesCache = { at: 0, promise: null };

function readStates(config, { force = false } = {}) {
  const now = Date.now();
  if (force || !statesCache.promise || now - statesCache.at > STATES_TTL_MS) {
    const promise = getStates(config.api_key).catch((err) => {
      statesCache = { at: 0, promise: null };
      recordFailure(err);
      throw err;
    });
    statesCache = { at: now, promise };
  }
  return statesCache.promise;
}

// Publish the states of one accessory and fire the transitions it triggers.
async function publishAccessory(gladys, externalId, accessory, state) {
  const ids = gladys.externalIds(accessory.type, accessory.uid);
  const states = [];
  for (const feature of featuresOf(accessory)) {
    const value = toNumber(state[feature.stateKey]);
    if (value === undefined) {
      continue;
    }
    const featureId = ids.feature(feature.key);
    const previous = lastValues.get(featureId);
    lastValues.set(featureId, value);
    states.push({ device_feature_external_id: featureId, state: value });

    const trigger = TRIGGERS[feature.key];
    if (previous !== undefined && trigger?.fires(previous, value)) {
      // One event per transition. A failure here must not lose the states.
      await gladys
        .publishSceneEvent(trigger.key, { device: externalId, ...trigger.data?.(value) })
        .catch((err) => logger.error(`Scene event ${trigger.key} failed`, err));
    }
  }
  if (states.length > 0) {
    await gladys.publishStates(states);
  }
}

/** Read the state of one device and publish it. */
export async function pollOne(gladys, externalId, config) {
  const accessory = await findAccessory(gladys, externalId, config);
  if (!accessory) {
    return false;
  }
  const states = await readStates(config);
  status.updatedAt = new Date().toISOString();
  if (states[accessory.uid]) {
    await publishAccessory(gladys, externalId, accessory, states[accessory.uid]);
  }
  return true;
}

/** Read every state now and publish them all. Resolves the device count. */
export async function refreshAll(gladys, config) {
  if (known.size === 0) {
    await fetchAccessories(gladys, config);
  }
  const states = await readStates(config, { force: true });
  status.updatedAt = new Date().toISOString();
  let count = 0;
  for (const [externalId, accessory] of known) {
    if (states[accessory.uid]) {
      await publishAccessory(gladys, externalId, accessory, states[accessory.uid]);
      count += 1;
    }
  }
  return count;
}

/**
 * Run a user command: send the payload of the feature to Freedompro, then
 * publish the state the cloud answered (or the requested one as a fallback).
 */
export async function setValue(gladys, { device, feature, value, config }) {
  const accessory = await findAccessory(gladys, device.external_id, config);
  if (!accessory) {
    throw new Error(`Unknown accessory ${device.external_id}`);
  }
  const ids = gladys.externalIds(accessory.type, accessory.uid);
  const spec = featuresOf(accessory).find((f) => ids.feature(f.key) === feature.external_id);
  if (!spec?.toPayload) {
    throw new Error(`Feature ${feature.external_id} cannot be controlled`);
  }
  const payload = spec.toPayload(Number(value));
  const answered = await putState(config.api_key, accessory.uid, payload);
  // The cloud answers `{ state: {...} }`; fall back on what was asked.
  const state = { ...payload, ...(answered?.state ?? {}) };
  await publishAccessory(gladys, device.external_id, accessory, state);
  // The next poll must read fresh values, not the cache from before the command.
  statesCache = { at: 0, promise: null };
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher at the refresh interval of the config
 * (`poll_frequency`, seconds). Resolves `true` when the device was read,
 * `false` when the poll was skipped. A failed read is retried next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    if (!(await pollOne(gladys, device.external_id, config))) {
      return false;
    }
    lastReads.set(device.external_id, now);
    return true;
  };
}
