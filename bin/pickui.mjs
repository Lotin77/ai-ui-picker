#!/usr/bin/env node
// pickui — pick your UI one component at a time, from real reference sites.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { createPickerServer, listen } from '../src/server.mjs';
import { loadRounds, summary, scaffold, waitForPick } from '../src/store.mjs';
import { install, AGENTS } from '../src/install.mjs';
import { startMcp } from '../src/mcp.mjs';
import { brand, donateText } from '../src/brand.mjs';

const HELP = `pickui — pick your UI one component at a time

Usage
  pickui [serve] [--dir design-picks] [--port 4477] [--open]
                               start the local picker (127.0.0.1 only)
  pickui init [--dir design-picks] [--name "App"] [--platform web|flutter|react-native|ios|android]
              [--rtl]          create design-picks/ with project.json
  pickui validate [--dir ...]  check every round file, exit 1 on problems
  pickui wait [round] [--timeout 1800] [--dir ...]
                               block until the user picks in the browser,
                               then print the pick (default: first open round);
                               returns at once if that round is already picked,
                               exits 2 on timeout
  pickui summary [--dir ...]   print all picks as Markdown for your agent
  pickui install <agent...>    add pickui instructions for your AI to this project:
                               claude, cursor, codex, gemini, copilot, windsurf, cline, all
  pickui mcp                   run as an MCP server (stdio) for any MCP-capable AI
  pickui donate                ways to support the project

Made by ${brand.team} · ${brand.url}
Docs: ${brand.repo}`;

const FLAGS = ['open', 'rtl', 'help', 'version']; // these take no value

function parse(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') args.help = true;
    else if (a === '-v') args.version = true;
    else if (a.startsWith('--')) {
      const [key, ...value] = a.slice(2).split('=');
      const next = argv[i + 1];
      if (value.length) args[key] = value.join('=');
      else if (FLAGS.includes(key)) args[key] = true;
      else if (next === undefined || next.startsWith('--')) throw new Error(`--${key} needs a value`);
      else args[key] = argv[++i];
    } else args._.push(a);
  }
  return args;
}

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const argv = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  const child = spawn(cmd, argv, { stdio: 'ignore', detached: true });
  child.on('error', () => {}); // no browser opener (containers, WSL): the URL is already printed
  child.unref();
}

async function main() {
  const args = parse(process.argv.slice(2));
  const cmd = args._[0] || 'serve';
  const dir = resolve(args.dir || 'design-picks');

  if (args.version) {
    console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
    return;
  }
  if (args.help || cmd === 'help') {
    console.log(HELP);
    return;
  }

  if (cmd === 'donate') {
    console.log(donateText());
    return;
  }

  if (cmd === 'mcp') {
    startMcp();
    return;
  }

  if (cmd === 'install') {
    const names = args._.slice(1);
    if (!names.length) {
      console.log('Choose one or more agents:\n' + Object.entries(AGENTS).map(([k, v]) => `  ${k.padEnd(9)} ${v.label}`).join('\n') + '\n  all       every one of them');
      return;
    }
    const written = await install(process.cwd(), names);
    console.log('pickui installed:\n' + written.map((w) => '  ✓ ' + w).join('\n'));
    console.log('\nNow ask your AI: "Use pickui to redesign my UI from these sites: …"');
    return;
  }

  if (cmd === 'init') {
    const created = await scaffold(dir, {
      name: typeof args.name === 'string' ? args.name : undefined,
      platform: typeof args.platform === 'string' ? args.platform : undefined,
      direction: args.rtl ? 'rtl' : 'ltr',
    });
    console.log(created ? `Created ${dir}` : `${dir} already has project.json — left it as is`);
    return;
  }

  if (cmd === 'validate') {
    if (!existsSync(join(dir, 'rounds'))) throw new Error(`No rounds folder in ${dir}. Run "init" first or pass --dir.`);
    const { rounds, problems } = await loadRounds(dir);
    for (const p of problems) console.error(`✗ ${p}`);
    console.log(`${rounds.length} valid round(s), ${problems.length} problem(s)`);
    process.exitCode = problems.length ? 1 : 0;
    return;
  }

  if (cmd === 'summary') {
    console.log(await summary(dir));
    return;
  }

  if (cmd === 'wait') {
    const seconds = Number(args.timeout ?? 1800);
    if (!(seconds > 0)) throw new Error('--timeout must be a number of seconds');
    if (args._[1]) console.error(`Waiting for a pick in "${args._[1]}"…`);
    const { round, pick, done } = await waitForPick(dir, args._[1], seconds * 1000);
    if (done) console.log('Every round is already picked.');
    else if (pick) console.log(JSON.stringify({ round, ...pick }, null, 2));
    else {
      console.error(`No pick for "${round}" within ${seconds}s. Run the same command again to keep waiting.`);
      process.exitCode = 2;
    }
    return;
  }

  if (cmd === 'serve') {
    const server = createPickerServer(dir);
    const wanted = Number(args.port ?? 4477);
    if (!Number.isInteger(wanted) || wanted < 0 || wanted > 65535) throw new Error('--port must be a number from 0 to 65535');
    const port = await listen(server, wanted);
    const url = `http://127.0.0.1:${port}/`;
    const { rounds, problems } = await loadRounds(dir);
    console.log(`pickui → ${url}`);
    console.log(`  folder: ${dir}${existsSync(dir) ? '' : ' (not created yet: run "init")'}`);
    console.log(`  ${rounds.length} round(s)${problems.length ? `, ${problems.length} problem(s) — run "pickui validate"` : ''}`);
    if (port !== wanted && wanted) console.log(`  port ${wanted} was busy, using ${port}`);
    console.log(`  made by ${brand.team} · ${brand.url} · support it: pickui donate`);
    if (args.open) openBrowser(url);
    return;
  }

  console.error(`Unknown command "${cmd}".\n\n${HELP}`);
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message || err);
  process.exitCode = 1;
});
