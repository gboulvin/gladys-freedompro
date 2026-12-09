import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('normalizeConfig applies the defaults', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the key and coerces the interval', () => {
  const config = normalizeConfig({ api_key: '  abc ', poll_frequency: '120' });
  assert.equal(config.api_key, 'abc');
  assert.equal(config.poll_frequency, 120);
  assert.equal(normalizeConfig({ poll_frequency: 'x' }).poll_frequency, 60);
});
