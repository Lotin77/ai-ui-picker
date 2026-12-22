import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, mkdir, rm, utimes } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateRound, loadRounds, saveChoice, loadChoices, summary, scaffold, stamp, waitForPick } from '../src/store.mjs';

async function tempPicks() {
  const dir = await mkdtemp(join(tmpdir(), 'ai-ui-picker-'));
  await scaffold(dir, { name: 'Test' });
  return dir;
}
const round = (over = {}) => ({
  title: 'Buttons',
  options: [
    { id: 'A', name: 'Pill', html: '<button>A</button>' },
    { id: 'B', name: 'Square', html: '<button>B</button>' },
  ],
  ...over,
});

test('validateRound accepts a good round', () => {
  assert.deepEqual(validateRound(round()), []);
});

test('validateRound reports missing pieces', () => {
  const problems = validateRound({ options: [{ id: 'A' }, { id: 'A', name: 'x', html: 'y' }], viewport: 'watch' }, 'r');
  assert.ok(problems.some((p) => p.includes('missing "title"')));
  assert.ok(problems.some((p) => p.includes('missing "name"')));
  assert.ok(problems.some((p) => p.includes('needs "html" or "file"')));
  assert.ok(problems.some((p) => p.includes('duplicate id')));
  assert.ok(problems.some((p) => p.includes('"viewport"')));
});

test('loadRounds sorts by order, inlines files and isolates bad files', async () => {
  const dir = await tempPicks();
  await mkdir(join(dir, 'options'), { recursive: true });
  await writeFile(join(dir, 'options', 'b.html'), '<p>from file</p>');
  await writeFile(join(dir, 'rounds', 'z.json'), JSON.stringify(round({ order: 1, title: 'First' })));
  await writeFile(join(dir, 'rounds', 'a.json'), JSON.stringify(round({ order: 2, title: 'Second', options: [{ id: 'A', name: 'x', html: 'x' }, { id: 'B', name: 'y', file: 'options/b.html' }] })));
  await writeFile(join(dir, 'rounds', 'broken.json'), '{ nope');
  await writeFile(join(dir, 'rounds', 'escape.json'), JSON.stringify(round({ options: [{ id: 'A', name: 'x', html: 'x' }, { id: 'B', name: 'y', file: '../../secret.txt' }] })));
  const { rounds, problems } = await loadRounds(dir);
  assert.deepEqual(rounds.slice(0, 2).map((r) => r.title), ['First', 'Second']);
  assert.equal(rounds[1].options[1].html, '<p>from file</p>');
  assert.equal(rounds[0].id, 'z');
  assert.ok(problems.some((p) => p.includes('broken.json')));
  assert.ok(problems.some((p) => p.includes('escapes')));
});

test('saveChoice records, validates and clears picks', async () => {
  const dir = await tempPicks();
  await writeFile(join(dir, 'rounds', '01-buttons.json'), JSON.stringify(round()));
  await assert.rejects(saveChoice(dir, 'nope', 'A'), /unknown round/);
  await assert.rejects(saveChoice(dir, '01-buttons', 'Z'), /no option/);
  await saveChoice(dir, '01-buttons', 'B', 'rounder please');
  const saved = JSON.parse(await readFile(join(dir, 'choices.json'), 'utf8'));
  assert.equal(saved.picks['01-buttons'].option, 'B');
  assert.equal(saved.picks['01-buttons'].name, 'Square');
  assert.equal(saved.picks['01-buttons'].note, 'rounder please');
  await saveChoice(dir, '01-buttons', null);
  assert.deepEqual((await loadChoices(dir)).picks, {});
});

test('summary lists picks and open rounds', async () => {
  const dir = await tempPicks();
  await writeFile(join(dir, 'rounds', '01.json'), JSON.stringify(round({ title: 'Buttons' })));
  await writeFile(join(dir, 'rounds', '02.json'), JSON.stringify(round({ title: 'Cards' })));
  await saveChoice(dir, '01', 'A', 'bigger');
  const md = await summary(dir);
  assert.match(md, /\*\*Buttons\*\*.*\*\*A — Pill\*\*/);
  assert.match(md, /note: bigger/);
  assert.match(md, /\*\*Cards\*\*.*not picked yet/);
  assert.match(md, /1 round\(s\) still open/);
});

test('bundled examples are valid', async () => {
  for (const ex of ['saas-landing', 'admin-dashboard', 'persian-wallet-app']) {
    const { rounds, problems } = await loadRounds(new URL(`../examples/${ex}/design-picks`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
    assert.deepEqual(problems, [], ex);
    assert.ok(rounds.length >= 4, ex);
    for (const r of rounds) for (const o of r.options) assert.ok(o.html.length > 50, `${ex}/${r.id}/${o.id}`);
  }
});

test('one malformed round never hides the others', async () => {
  const dir = await tempPicks();
  await writeFile(join(dir, 'rounds', '01.json'), '\uFEFF' + JSON.stringify(round())); // BOM from Windows PowerShell
  const bad = [
    'text',
    round({ id: 7 }),
    round({ options: [null, { id: 'B', name: 'b', html: 'b' }] }),
    round({ options: [{ id: 'A', name: 'a', file: 5 }, { id: 'B', name: 'b', html: 'b', inspiredBy: [null] }] }),
    round({ id: '01' }),
  ];
  for (const [i, r] of bad.entries()) await writeFile(join(dir, 'rounds', `x${i}.json`), JSON.stringify(r));
  await writeFile(join(dir, 'project.json'), '{ nope');
  const { rounds, problems } = await loadRounds(dir);
  assert.deepEqual(rounds.map((r) => r.id), ['01']);
  for (const [i] of bad.entries()) assert.ok(problems.some((p) => p.includes(`x${i}.json`)), `x${i}`);
  assert.ok(problems.some((p) => p.includes('project.json')));
  assert.match(await summary(dir), /problem\(s\)/);
});

test('waitForPick: earlier picks count, rewritten rounds need a new one, unknown rounds fail', async () => {
  const dir = await tempPicks();
  await assert.rejects(waitForPick(dir, undefined, 10), /No rounds/);
  const file = join(dir, 'rounds', '01.json');
  await writeFile(file, JSON.stringify(round()));
  await assert.rejects(waitForPick(dir, 'nope', 10), /No valid round "nope"/);
  assert.deepEqual(await waitForPick(dir, '01', 10), { round: '01' });
  await saveChoice(dir, '01', 'B');
  assert.equal((await waitForPick(dir, '01', 10)).pick.option, 'B');
  assert.deepEqual(await waitForPick(dir, undefined, 10), { done: true });
  const later = new Date(Date.now() + 60000);
  await utimes(file, later, later);
  assert.equal((await waitForPick(dir, '01', 10)).pick, undefined);
  setTimeout(() => saveChoice(dir, '01', 'A'), 100);
  assert.equal((await waitForPick(dir, '01', 5000)).pick.option, 'A');
});

test('picks saved at the same time are all kept', async () => {
  const dir = await tempPicks();
  const ids = Array.from({ length: 12 }, (_, i) => `r${i}`);
  for (const id of ids) await writeFile(join(dir, 'rounds', `${id}.json`), JSON.stringify(round()));
  await Promise.all(ids.map((id) => saveChoice(dir, id, 'A')));
  assert.equal(Object.keys((await loadChoices(dir)).picks).length, ids.length);
});

test('stamp changes when a round is removed', async () => {
  const dir = await tempPicks();
  await writeFile(join(dir, 'rounds', '01.json'), '{}');
  const before = await stamp(dir);
  await rm(join(dir, 'rounds', '01.json'));
  assert.notEqual(await stamp(dir), before);
});
