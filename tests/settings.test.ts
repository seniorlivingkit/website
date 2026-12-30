import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanSettings, readSettings } from '../src/lib/settings.ts';

test('a switch is on only when it was saved as on', () => {
  assert.deepEqual(cleanSettings({ showNursingHomes: true, other: true }), { showNursingHomes: true });
  for (const value of [undefined, false, 'true', 1]) assert.equal(cleanSettings({ showNursingHomes: value }).showNursingHomes, false);
});

test('switches are off when the settings cannot be read', async () => {
  // No table and no build here, so opening the store fails.
  assert.deepEqual(await readSettings(), { showNursingHomes: false });
});
