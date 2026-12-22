import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (f) => readFile(new URL(`../picker/${f}`, import.meta.url), 'utf8');

test('English and Persian have the same strings, and every key used exists', async () => {
  const context = { window: {} };
  vm.runInNewContext(await read('i18n.js'), context);
  const { en, fa } = context.window.PICKER_I18N;
  assert.deepEqual(Object.keys(fa).sort(), Object.keys(en).sort());
  const html = await read('index.html');
  const js = await read('app.js');
  const used = [
    ...[...html.matchAll(/data-i18n(?:-\w+)?="([^"]+)"/g)].map((m) => m[1]),
    ...[...js.matchAll(/\bt\('([^']+)'/g)].map((m) => m[1]),
  ];
  assert.ok(used.length > 30);
  for (const key of used) assert.ok(key in en, key);
});
