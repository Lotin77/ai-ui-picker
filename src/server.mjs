// Local picker server. Binds to 127.0.0.1 only. No dependencies.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProject, loadRounds, loadChoices, saveChoice, stamp, summary } from './store.mjs';

import { brand } from './brand.mjs';

const PICKER_DIR = fileURLToPath(new URL('../picker/', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

/** Only local names may talk to the picker. This stops DNS rebinding from a website. */
const isLocalHost = (host = '') => /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/i.test(host);

function send(res, status, body, type = 'application/json; charset=utf-8', headers = {}) {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

async function serveFile(res, root, rel, headers = {}) {
  const base = resolve(root);
  let file;
  try {
    file = resolve(base, '.' + sep + decodeURIComponent(rel));
  } catch {
    return send(res, 400, { error: 'bad path' });
  }
  if (file !== base && !file.startsWith(base + sep)) return send(res, 403, { error: 'forbidden' });
  try {
    const data = await readFile(file);
    const type = TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
    // Sandboxed previews have no origin, and browsers only let them load fonts that allow it.
    send(res, 200, data, type, type.startsWith('font/') ? { ...headers, 'access-control-allow-origin': '*' } : headers);
  } catch {
    send(res, 404, { error: 'not found' });
  }
}

async function readBody(req) {
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > 64 * 1024) throw Object.assign(new Error('body too large'), { status: 413 });
    chunks.push(c);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') || {};
  } catch {
    throw Object.assign(new Error('body is not valid JSON'), { status: 400 });
  }
}

export function createPickerServer(dir) {
  const picksDir = resolve(dir);
  const clients = new Set();
  let last = null;
  const timer = setInterval(async () => {
    if (!clients.size) return;
    const now = await stamp(picksDir);
    if (now !== last) {
      last = now;
      for (const res of clients) res.write(`data: ${now}\n\n`);
    }
  }, 700);
  timer.unref();

  const server = createServer(async (req, res) => {
    try {
      if (!isLocalHost(req.headers.host)) return send(res, 403, { error: 'open the picker on 127.0.0.1 or localhost' });
      const path = req.url.split('?')[0];
      if (req.method === 'GET' && path === '/api/state') {
        const [project, { rounds, problems }, choices] = await Promise.all([
          // A broken file shows up in "problems" instead of taking the page down.
          loadProject(picksDir).catch(() => ({})),
          loadRounds(picksDir),
          loadChoices(picksDir).catch(() => ({ picks: {} })),
        ]);
        return send(res, 200, { project, rounds, choices, problems });
      }
      if (req.method === 'GET' && path === '/api/brand') return send(res, 200, brand);
      if (req.method === 'GET' && path === '/api/summary') {
        return send(res, 200, await summary(picksDir), 'text/markdown; charset=utf-8');
      }
      if (req.method === 'POST' && path === '/api/choice') {
        // Only same-origin pages may record picks.
        const origin = req.headers.origin;
        if (origin && origin !== `http://${req.headers.host}`) return send(res, 403, { error: 'cross-origin' });
        const body = await readBody(req);
        const choices = await saveChoice(picksDir, String(body.round || ''), body.option ?? null, body.note);
        return send(res, 200, choices);
      }
      if (req.method === 'GET' && path === '/api/events') {
        res.writeHead(200, {
          'content-type': 'text/event-stream',
          'cache-control': 'no-store',
          connection: 'keep-alive',
        });
        res.write('retry: 1500\n\n');
        // Every page gets the current stamp first, so the next message always means "something changed".
        const now = await stamp(picksDir);
        if (!clients.size) last = now;
        res.write(`data: ${now}\n\n`);
        clients.add(res);
        req.on('close', () => clients.delete(res));
        return;
      }
      if (req.method === 'GET' && path.startsWith('/picks/')) {
        // Option files opened directly get the same sandbox as in the picker's iframes.
        return await serveFile(res, picksDir, path.slice('/picks/'.length), { 'content-security-policy': 'sandbox allow-scripts allow-popups' });
      }
      if (req.method === 'GET') {
        return await serveFile(res, PICKER_DIR, path === '/' ? 'index.html' : path.slice(1));
      }
      send(res, 405, { error: 'method not allowed' });
    } catch (err) {
      send(res, err.status || 500, { error: err.message });
    }
  });
  server.on('close', () => {
    clearInterval(timer);
    for (const res of clients) res.end();
  });
  return server;
}

/** Listens on `port`, or the next free one; when ten in a row are taken, on any port the system offers. */
export function listen(server, port = 4477, host = '127.0.0.1') {
  return new Promise((ok, fail) => {
    const tryPort = (p, attempts) => {
      const onListening = () => {
        server.off('error', onError);
        ok(server.address().port);
      };
      const onError = (err) => {
        server.off('listening', onListening);
        // EACCES: Windows reserves whole blocks of ports for Hyper-V and WSL.
        if (p === 0 || !['EADDRINUSE', 'EACCES'].includes(err.code)) return fail(err);
        const next = attempts > 0 && p < 65535 ? p + 1 : 0;
        tryPort(next, attempts - 1);
      };
      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(p, host);
    };
    tryPort(port, 10);
  });
}
