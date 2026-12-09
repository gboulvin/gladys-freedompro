import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS } from '../src/actions.js';
import { resetCaches } from '../src/devices/index.js';
import { config, mockCloud, newGladys } from './helpers.js';

beforeEach(() => resetCaches());

test('test_connection counts the accessories in four languages', async (t) => {
  mockCloud(t);
  const message = await ACTIONS.test_connection(newGladys(), { fields: {}, config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /11/);
  }
});

test('test_connection explains a refused key and a missing key', async (t) => {
  mockCloud(t, { status: 401 });
  const refused = await ACTIONS.test_connection(newGladys(), { fields: {}, config });
  assert.match(refused.en, /refused/);
  const missing = await ACTIONS.test_connection(newGladys(), {
    fields: {},
    config: { ...config, api_key: '' },
  });
  assert.match(missing.en, /API key/);
});

test('test_connection explains an unreachable cloud', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('down');
  });
  const message = await ACTIONS.test_connection(newGladys(), { fields: {}, config });
  assert.match(message.en, /cannot be reached/);
});
