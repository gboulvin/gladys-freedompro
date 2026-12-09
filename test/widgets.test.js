import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { fetchAccessories, resetCaches } from '../src/devices/index.js';
import { ACCESSORIES_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { config, mockCloud, newGladys } from './helpers.js';

const widget = WIDGETS[ACCESSORIES_STATUS_WIDGET];
beforeEach(() => resetCaches());

test('the content is valid before any connection, and after one', async (t) => {
  assert.deepEqual(validateWidgetContent(await widget.get(newGladys(), { config })), []);
  mockCloud(t);
  await fetchAccessories(newGladys(), config);
  const content = await widget.get(newGladys(), { config });
  assert.deepEqual(validateWidgetContent(content), []);
  const items = content.components.find((c) => c.type === 'status').items;
  assert.equal(items[0].color, 'success');
  assert.equal(items[1].value, 11);
});

test('a refused key shows in the widget', async (t) => {
  mockCloud(t, { status: 401 });
  await assert.rejects(fetchAccessories(newGladys(), config));
  const content = await widget.get(newGladys(), { config });
  assert.equal(content.components[0].items[0].color, 'danger');
});

test('the refresh button is handled and answers a short toast', async (t) => {
  mockCloud(t);
  const content = await widget.get(newGladys(), { config });
  const { action } = content.components.find((c) => c.type === 'button');
  const message = await widget.action(newGladys(), {
    actionKey: action.key,
    params: {},
    settings: {},
    config,
  });
  assert.match(message.en, /11/);
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(message[lang] && message[lang].length <= 200);
  }
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(createFakeGladys(), { actionKey: 'nope', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
