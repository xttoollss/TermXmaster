import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const file = name => new URL('../' + name, import.meta.url);

test('manifest: full screen over all TermX apps, icons have the stated size', () => {
  const m = JSON.parse(readFileSync(file('manifest.json'), 'utf8'));
  assert.deepEqual([m.name, m.scope, m.display], ['TermX', '/', 'standalone']);
  for (const { src, sizes } of m.icons) {
    const png = readFileSync(file(src));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  }
});

async function runWorker() {
  const on = {}, deleted = [], stored = [];
  vm.runInNewContext(readFileSync(file('sw.js'), 'utf8'), {
    self: { addEventListener: (type, fn) => { on[type] = fn; }, clients: { claim() {} }, skipWaiting() {} },
    caches: {
      keys: async () => ['tx-v0', 't3-v3', 'tdr-v7'],
      delete: async k => deleted.push(k),
      open: async () => ({ addAll: async list => stored.push(...list) }),
    },
  });
  for (const type of ['install', 'activate']) {
    let done;
    on[type]({ waitUntil: p => { done = p; } });
    await done;
  }
  return { deleted, stored };
}

test('service worker stores only files that exist', async () => {
  const { stored } = await runWorker();
  assert.ok(stored.includes('./'));
  for (const name of stored) assert.ok(existsSync(file(name)), name);
});

test('service worker keeps caches of other apps', async () => {
  assert.deepEqual((await runWorker()).deleted, ['tx-v0']);
});
