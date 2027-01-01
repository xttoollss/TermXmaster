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

test('no answer from the network: uses the stored copy', { timeout: 2000 }, async () => {
  const on = {}, listen = (type, fn) => { on[type] = fn; };
  const stored = { stored: true };
  vm.runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), {
    self: { addEventListener: listen }, URL, location: { origin: 'https://x.test' },
    caches: { match: async () => stored }, fetch: () => new Promise(() => {}), setTimeout: fn => setTimeout(fn, 1),
  });
  let answer;
  on.fetch({ request: { method: 'GET', url: 'https://x.test/a' }, respondWith: p => { answer = p; }, waitUntil() {} });
  assert.equal(await answer, stored);
});
