import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { install, AGENTS } from '../src/install.mjs';

test('install all writes every adapter and the workflow copy', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pickui-inst-'));
  try {
    const written = await install(dir, ['all']);
    assert.ok(written.length >= Object.keys(AGENTS).length + 1);
    await access(join(dir, '.pickui', 'PICKUI.md'));
    await access(join(dir, '.pickui', 'references', 'round-catalog.md'));
    for (const a of Object.values(AGENTS)) for (const f of a.files) await access(join(dir, f.path));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('AGENTS.md keeps existing text and never duplicates the block', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pickui-inst-'));
  try {
    await writeFile(join(dir, 'AGENTS.md'), '# My rules\n\nUse tabs.\n');
    await install(dir, ['codex']);
    await install(dir, ['codex']);
    const text = await readFile(join(dir, 'AGENTS.md'), 'utf8');
    assert.match(text, /^# My rules/);
    assert.match(text, /Use tabs\./);
    assert.equal(text.split('<!-- pickui:start -->').length - 1, 1);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('unknown agent is rejected', async () => {
  await assert.rejects(install(tmpdir(), ['notepad']), /Unknown agent/);
});

test('cline: an existing .clinerules file is kept and extended', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pickui-inst-'));
  try {
    await writeFile(join(dir, '.clinerules'), 'My rules\n');
    await install(dir, ['cline']);
    assert.match(await readFile(join(dir, '.clinerules'), 'utf8'), /^My rules[\s\S]*pickui:start/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
