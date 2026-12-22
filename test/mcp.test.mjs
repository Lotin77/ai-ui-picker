import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BIN = join(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'ai-ui-picker.mjs');

test('mcp: exits when the client closes stdin, even with the picker open', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ai-ui-picker-mcp-'));
  const child = spawn(process.execPath, [BIN, 'mcp'], { stdio: ['pipe', 'pipe', 'inherit'] });
  const call = (id, name, args) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: { dir, ...args } } }) + '\n');
  try {
    call(1, 'ui_picker_open', { port: 41000 + Math.floor(Math.random() * 20000) });
    await new Promise((r) => child.stdout.once('data', r));
    const options = ['A', 'B', 'C', 'D'].map((id) => ({ id, name: id, html: id }));
    call(2, 'ui_picker_add_round', { id: '01-x', round: JSON.stringify({ id: 'other', title: 'X', options }) });
    await new Promise((r) => child.stdout.once('data', r));
    assert.equal(JSON.parse(await readFile(join(dir, 'rounds', '01-x.json'), 'utf8')).id, undefined);
    call(3, 'ui_picker_wait_for_pick', { round: '01-x', timeoutSeconds: 600 });
    const code = new Promise((r) => child.on('exit', r));
    child.stdin.end();
    assert.equal(await Promise.race([code, new Promise((r) => setTimeout(r, 5000, 'still running').unref())]), 0);
  } finally {
    child.kill();
    await rm(dir, { recursive: true, force: true });
  }
});

function rpc(requests) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [BIN, 'mcp'], { stdio: ['pipe', 'pipe', 'inherit'] });
    let out = '';
    const replies = new Map();
    child.stdout.on('data', (d) => {
      out += d;
      let i;
      while ((i = out.indexOf('\n')) >= 0) {
        const line = out.slice(0, i);
        out = out.slice(i + 1);
        if (!line.trim()) continue;
        const msg = JSON.parse(line);
        replies.set(msg.id, msg);
        if (replies.size === requests.length) {
          child.kill();
          resolve(replies);
        }
      }
    });
    child.on('error', reject);
    setTimeout(() => { child.kill(); reject(new Error('mcp timeout')); }, 15000).unref();
    for (const [i, r] of requests.entries()) child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: i + 1, ...r }) + '\n');
  });
}

test('mcp: initialize, list tools, add a round, status, guide', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ai-ui-picker-mcp-'));
  try {
    const opts = ['A', 'B', 'C', 'D', 'E'].map((id) => ({ id, name: 'Option ' + id, why: 'because', html: `<button>${id}</button>` }));
    const r = await rpc([
      { method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } },
      { method: 'tools/list' },
      { method: 'tools/call', params: { name: 'ui_picker_add_round', arguments: { dir, id: '01-buttons', round: { order: 1, title: 'Buttons', viewport: 'desktop', options: opts } } } },
      { method: 'tools/call', params: { name: 'ui_picker_guide', arguments: { topic: 'round-catalog' } } },
      { method: 'nope/nothing' },
    ]);
    assert.equal(r.get(1).result.serverInfo.name, 'ai-ui-picker');
    const names = r.get(2).result.tools.map((t) => t.name);
    for (const n of ['ui_picker_guide', 'ui_picker_open', 'ui_picker_add_round', 'ui_picker_wait_for_pick', 'ui_picker_status', 'ui_picker_summary']) assert.ok(names.includes(n), n);
    assert.ok(!r.get(3).result.isError, r.get(3).result.content[0].text);
    const saved = JSON.parse(await readFile(join(dir, 'rounds', '01-buttons.json'), 'utf8'));
    assert.equal(saved.options.length, 5);
    assert.match(r.get(4).result.content[0].text, /Button|button/);
    assert.equal(r.get(5).error.code, -32601);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
