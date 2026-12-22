import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createPickerServer, listen } from '../src/server.mjs';
import { scaffold } from '../src/store.mjs';

async function start() {
  const dir = await mkdtemp(join(tmpdir(), 'ai-ui-picker-srv-'));
  await scaffold(dir, { name: 'Srv' });
  await writeFile(join(dir, 'rounds', '01-btn.json'), JSON.stringify({
    title: 'Buttons',
    options: [{ id: 'A', name: 'Pill', html: '<b>a</b>' }, { id: 'B', name: 'Box', html: '<b>b</b>' }],
  }));
  await writeFile(join(dir, 'secret.txt'), 'nope');
  const server = createPickerServer(dir);
  const port = await listen(server, 0);
  return { server, base: `http://127.0.0.1:${port}`, dir };
}

test('serves the picker and state', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());
  const html = await fetch(base + '/').then((r) => r.text());
  assert.match(html, /AI UI Picker/);
  const state = await fetch(base + '/api/state').then((r) => r.json());
  assert.equal(state.project.name, 'Srv');
  assert.equal(state.rounds[0].options.length, 2);
});

test('records a pick and returns the summary', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());
  const res = await fetch(base + '/api/choice', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ round: '01-btn', option: 'B', note: 'ok' }),
  });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).picks['01-btn'].option, 'B');
  const md = await fetch(base + '/api/summary').then((r) => r.text());
  assert.match(md, /B — Box/);
});

test('rejects bad picks, cross-origin posts and path traversal', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());
  const bad = await fetch(base + '/api/choice', { method: 'POST', body: JSON.stringify({ round: '01-btn', option: 'Q' }) });
  assert.equal(bad.status, 400);
  const cross = await fetch(base + '/api/choice', {
    method: 'POST',
    headers: { origin: 'http://evil.example' },
    body: JSON.stringify({ round: '01-btn', option: 'A' }),
  });
  assert.equal(cross.status, 403);
  const trav = await fetch(base + '/picks/..%2F..%2Fetc%2Fpasswd');
  assert.ok([403, 404].includes(trav.status));
  const pickerTrav = await fetch(base + '/..%2Fpackage.json');
  assert.ok([403, 404].includes(pickerTrav.status));
});

/** fetch() cannot set Host or send odd paths, so this goes one level lower. */
const raw = (base, path, { method = 'GET', headers = {}, body } = {}) => new Promise((ok, fail) => {
  const { hostname, port } = new URL(base);
  const req = request({ hostname, port, path, method, headers }, (res) => { res.resume(); ok(res); });
  req.on('error', fail);
  req.end(body);
});

test('rejects foreign host names (DNS rebinding)', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());
  const host = 'evil.example:4477';
  assert.equal((await raw(base, '/api/state', { headers: { host } })).statusCode, 403);
  const body = JSON.stringify({ round: '01-btn', option: 'A' });
  assert.equal((await raw(base, '/api/choice', { method: 'POST', headers: { host, origin: `http://${host}` }, body })).statusCode, 403);
  assert.equal((await raw(base, '/api/state', { headers: { host: 'localhost:4477' } })).statusCode, 200);
});

test('malformed requests get an error and do not stop the server', async (t) => {
  const { server, base } = await start();
  t.after(() => server.close());
  assert.equal((await raw(base, '/picks/%E0%A4%A')).statusCode, 400);
  await raw(base, '//');
  assert.ok([403, 404].includes((await raw(base, '/picks/..%5C..%5Csecret.txt')).statusCode));
  assert.equal((await raw(base, '/api/choice', { method: 'POST', body: '{x' })).statusCode, 400);
  assert.equal((await raw(base, '/api/choice', { method: 'POST', body: 'null' })).statusCode, 404);
  assert.equal((await raw(base, '/')).statusCode, 200);
});

test('files from the picks folder are served sandboxed, fonts are loadable', async (t) => {
  const { server, base, dir } = await start();
  t.after(() => server.close());
  await writeFile(join(dir, 'x.html'), '<script>1</script>');
  await writeFile(join(dir, 'x.woff2'), 'font');
  assert.match((await raw(base, '/picks/x.html')).headers['content-security-policy'], /^sandbox/);
  assert.equal((await raw(base, '/picks/x.woff2')).headers['access-control-allow-origin'], '*');
  assert.equal((await raw(base, '/picks/x.html')).headers['access-control-allow-origin'], undefined);
});

test('every page gets the current stamp first, then one event per change', async (t) => {
  const { server, base, dir } = await start();
  const open = async () => {
    const seen = [];
    const res = await new Promise((ok) => request(base + '/api/events', ok).end());
    res.on('data', (d) => seen.push(...String(d).match(/^data: .*$/gm) || []));
    return { seen, res };
  };
  const pages = [await open(), await open()];
  t.after(() => { for (const p of pages) p.res.destroy(); server.close(); });
  await new Promise((r) => setTimeout(r, 900));
  assert.deepEqual(pages.map((p) => p.seen.length), [1, 1]);
  await writeFile(join(dir, 'rounds', '02.json'), '{}');
  await new Promise((r) => setTimeout(r, 1000));
  for (const p of pages) assert.ok(p.seen.length >= 2);
});

test('serves the maker and credits it in the summary', async (t) => {
  const { brand, donateText } = await import('../src/brand.mjs');
  const { summary } = await import('../src/store.mjs');
  assert.ok(brand.team && brand.url.startsWith('https://'));
  for (const d of brand.donate) {
    assert.ok(d.label && (d.address || d.url), 'every donate entry needs a label and an address or url');
    if (d.qr) assert.match(await readFile(new URL('../picker/' + d.qr, import.meta.url), 'utf8'), /<svg/);
  }
  assert.ok(donateText().includes(brand.repo));
  assert.ok((await summary('examples/persian-wallet-app/design-picks')).trimEnd().endsWith(`made by [${brand.team}](${brand.url})._`));
});

test('listen moves on when ports are taken or reserved', async () => {
  // Windows refuses whole blocks of ports, so every fixed port fails here.
  const server = createServer();
  const real = server.listen.bind(server);
  const tried = [];
  server.listen = (p, host) => {
    tried.push(p);
    if (p === 0) return real(p, host);
    queueMicrotask(() => server.emit('error', Object.assign(new Error('reserved'), { code: 'EACCES' })));
  };
  const port = await listen(server, 5000);
  assert.ok(port > 0);
  assert.equal(tried.at(-1), 0);
  assert.equal(server.listenerCount('error'), 0);
  server.close();
});
