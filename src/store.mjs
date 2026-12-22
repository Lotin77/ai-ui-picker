// Reads and writes the design-picks/ folder: project.json, rounds/*.json, choices.json.
// No dependencies. Every function takes the picks directory as its first argument.
import { creditLine } from './brand.mjs';
import { readFile, writeFile, readdir, mkdir, stat, rename } from 'node:fs/promises';
import { join, resolve, basename, dirname, sep } from 'node:path';

export const ROUND_FILE = /^[\w.-]+\.json$/;

async function readJson(file, fallback) {
  try {
    // Windows PowerShell writes UTF-8 with a BOM, which JSON.parse rejects.
    return JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
  } catch (err) {
    if (err.code === 'ENOENT' && fallback !== undefined) return fallback;
    if (err instanceof SyntaxError) err.message = `${file}: ${err.message}`;
    throw err;
  }
}

async function writeJsonAtomic(file, data) {
  await mkdir(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  for (let attempt = 1; ; attempt++) {
    try {
      return await rename(tmp, file);
    } catch (err) {
      // Windows refuses to replace a file while another process is reading it: retry briefly.
      if (attempt >= 10 || !['EPERM', 'EACCES', 'EBUSY'].includes(err.code)) throw err;
      await new Promise((r) => setTimeout(r, 20 * attempt));
    }
  }
}

export async function loadProject(dir) {
  return (await readJson(join(dir, 'project.json'), {})) || {};
}

/** Checks one round object. Returns a list of human-readable problems (empty = valid). */
export function validateRound(round, file = 'round') {
  const problems = [];
  const p = (msg) => problems.push(`${file}: ${msg}`);
  if (!round || typeof round !== 'object' || Array.isArray(round)) return [`${file}: not an object`];
  if (round.id !== undefined && (typeof round.id !== 'string' || !round.id)) p('"id" must be text (or leave it out: the file name is used)');
  if (!round.title || typeof round.title !== 'string') p('missing "title"');
  if (!Array.isArray(round.options) || round.options.length < 2) {
    p('needs an "options" array with at least 2 options');
  } else {
    const ids = new Set();
    round.options.forEach((o, i) => {
      const where = `option ${i + 1}`;
      if (!o || typeof o !== 'object') return p(`${where}: not an object`);
      if (!o.id) p(`${where}: missing "id"`);
      else if (typeof o.id !== 'string') p(`${where}: "id" must be text`);
      else if (ids.has(o.id)) p(`${where}: duplicate id "${o.id}"`);
      else ids.add(o.id);
      if (!o.name) p(`${where}: missing "name"`);
      if (!o.html && !o.file) p(`${where}: needs "html" or "file"`);
      for (const k of ['html', 'file']) if (o[k] && typeof o[k] !== 'string') p(`${where}: "${k}" must be text`);
      if (o.inspiredBy && !(Array.isArray(o.inspiredBy) && o.inspiredBy.every((r) => r && typeof r === 'object'))) {
        p(`${where}: "inspiredBy" must be an array of { ref, url, what }`);
      }
    });
  }
  if (round.viewport && !['desktop', 'tablet', 'mobile'].includes(round.viewport)) {
    p('"viewport" must be desktop, tablet or mobile');
  }
  if (round.width !== undefined && !(Number(round.width) >= 240 && Number(round.width) <= 2560)) {
    p('"width" must be a number between 240 and 2560');
  }
  return problems;
}

/**
 * Loads every round, sorted by "order" then file name. Option "file" paths are inlined.
 * "files" maps each round id to the files it was built from. Unreadable project.json and
 * choices.json are reported in "problems" too.
 */
export async function loadRounds(dir) {
  const roundsDir = join(dir, 'rounds');
  let names = [];
  try {
    names = (await readdir(roundsDir)).filter((n) => ROUND_FILE.test(n));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  const rounds = [];
  const problems = [];
  const files = {};
  for (const load of [loadProject, loadChoices]) await load(dir).catch((err) => problems.push(err.message));
  for (const name of names) {
    const file = join(roundsDir, name);
    let round;
    try {
      round = await readJson(file);
    } catch (err) {
      problems.push(err.message);
      continue;
    }
    const issues = validateRound(round, `rounds/${name}`);
    if (issues.length) {
      problems.push(...issues);
      continue;
    }
    round.id = round.id || basename(name, '.json');
    if (files[round.id]) {
      problems.push(`rounds/${name}: round id "${round.id}" is already used by ${basename(files[round.id][0])}`);
      continue;
    }
    files[round.id] = [file];
    for (const opt of round.options) {
      if (!opt.html && opt.file) {
        const optPath = resolve(dir, opt.file);
        if (!optPath.startsWith(resolve(dir) + sep)) {
          problems.push(`rounds/${name}: option ${opt.id} file escapes the picks folder`);
          opt.html = '';
          continue;
        }
        try {
          opt.html = await readFile(optPath, 'utf8');
          files[round.id].push(optPath);
        } catch {
          problems.push(`rounds/${name}: option ${opt.id} file not found: ${opt.file}`);
          opt.html = '';
        }
      }
    }
    rounds.push(round);
  }
  rounds.sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.id.localeCompare(b.id));
  return { rounds, problems, files };
}

export async function loadChoices(dir) {
  return (await readJson(join(dir, 'choices.json'), { picks: {} })) || { picks: {} };
}

/**
 * Waits for a pick. A pick that is newer than the round's files counts at once, so a person who
 * clicks before the agent starts waiting is never missed; after a round is rewritten, a new pick is needed.
 * Returns { round, pick }, { round } on timeout, or { done: true } when no round is open.
 */
export async function waitForPick(dir, roundId, ms, { stopped = () => false } = {}) {
  const { rounds, problems, files } = await loadRounds(dir);
  const { picks = {} } = await loadChoices(dir);
  const target = rounds.find((r) => (roundId ? r.id === roundId || `${r.id}.json` === roundId : !picks[r.id]))?.id;
  if (!target) {
    if (!roundId && rounds.length) return { done: true };
    const known = rounds.length ? ` Rounds: ${rounds.map((r) => r.id).join(', ')}.` : '';
    const bad = problems.length ? ` Problems: ${problems.join('; ')}` : '';
    throw new Error((roundId ? `No valid round "${roundId}" in ${dir}.` : `No rounds in ${dir}.`) + known + bad);
  }
  const before = picks[target]?.at;
  const until = Date.now() + ms;
  do {
    const pick = (await loadChoices(dir)).picks?.[target];
    if (pick) {
      const built = Math.max(...await Promise.all(files[target].map((f) => stat(f).then((s) => s.mtimeMs, () => 0))));
      if (pick.at !== before || Date.parse(pick.at) >= built) return { round: target, pick };
    }
    await new Promise((r) => setTimeout(r, 500));
  } while (Date.now() < until && !stopped());
  return { round: target };
}

let saving = Promise.resolve();
/** Records the user's pick for one round. option may be null to clear it. Saves run one at a time. */
export function saveChoice(...args) {
  const job = saving.then(() => writeChoice(...args));
  saving = job.catch(() => {});
  return job;
}

async function writeChoice(dir, roundId, option, note = '') {
  const { rounds } = await loadRounds(dir);
  const round = rounds.find((r) => r.id === roundId);
  if (!round) throw Object.assign(new Error(`unknown round "${roundId}"`), { status: 404 });
  if (option !== null && !round.options.some((o) => o.id === option)) {
    throw Object.assign(new Error(`round "${roundId}" has no option "${option}"`), { status: 400 });
  }
  const choices = await loadChoices(dir);
  choices.picks ||= {};
  if (option === null) delete choices.picks[roundId];
  else {
    const opt = round.options.find((o) => o.id === option);
    choices.picks[roundId] = {
      option,
      name: opt.name,
      note: String(note || '').slice(0, 2000),
      at: new Date().toISOString(),
    };
  }
  choices.updatedAt = new Date().toISOString();
  await writeJsonAtomic(join(dir, 'choices.json'), choices);
  return choices;
}

/** Changes whenever a file the picker shows is added, edited or removed; used for live reload. */
export async function stamp(dir) {
  let newest = 0;
  let count = 0;
  const visit = async (p) => {
    let s;
    try {
      s = await stat(p);
    } catch {
      return;
    }
    if (s.isDirectory()) {
      for (const n of await readdir(p).catch(() => [])) await visit(join(p, n));
    } else if (!p.endsWith('.tmp')) {
      count++;
      newest = Math.max(newest, s.mtimeMs);
    }
  };
  await visit(dir);
  return `${count}-${newest}`;
}

/** Markdown summary of all picks, written for an agent to act on. */
export async function summary(dir) {
  const project = await loadProject(dir).catch(() => ({}));
  const { rounds, problems } = await loadRounds(dir);
  const { picks = {} } = await loadChoices(dir);
  const lines = [`# Design picks${project.name ? ` — ${project.name}` : ''}`, ''];
  let open = 0;
  for (const r of rounds) {
    const pick = picks[r.id];
    if (!pick) {
      open++;
      lines.push(`- **${r.title}** (\`${r.id}\`): _not picked yet_`);
      continue;
    }
    const opt = r.options.find((o) => o.id === pick.option);
    const refs = (opt?.inspiredBy || []).map((x) => x.ref || x.url).filter(Boolean);
    lines.push(`- **${r.title}** (\`${r.id}\`): **${pick.option} — ${pick.name}**` +
      (refs.length ? ` · from ${refs.join(', ')}` : '') +
      (pick.note ? `\n  - note: ${pick.note.replace(/\s*\n\s*/g, '\n    ')}` : ''));
    if (opt?.tokens) lines.push(`  - tokens: \`${JSON.stringify(opt.tokens)}\``);
  }
  lines.push('', !rounds.length ? 'No rounds yet.' : open ? `${open} round(s) still open.` : 'All rounds picked.');
  if (problems.length) lines.push('', `⚠️ ${problems.length} problem(s), so this list may be incomplete:`, ...problems.map((p) => `- ${p}`));
  lines.push('', creditLine());
  return lines.join('\n');
}

export async function scaffold(dir, { name = 'My project', platform = 'web', direction = 'ltr' } = {}) {
  await mkdir(join(dir, 'rounds'), { recursive: true });
  await mkdir(join(dir, 'refs'), { recursive: true });
  const projectFile = join(dir, 'project.json');
  try {
    await stat(projectFile);
    return false;
  } catch {}
  await writeJsonAtomic(projectFile, {
    name,
    platform,
    direction,
    lang: direction === 'rtl' ? 'fa' : 'en',
    references: [],
    baseCss: 'body{margin:0;font-family:system-ui,sans-serif}',
  });
  return true;
}
