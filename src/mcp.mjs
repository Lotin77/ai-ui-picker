// Minimal MCP server over stdio (newline-delimited JSON-RPC 2.0). No dependencies.
// Works with any MCP client: Claude Code, Cursor, Codex CLI, Gemini CLI, Windsurf, Cline, VS Code…
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { loadRounds, loadChoices, validateRound, summary, scaffold, waitForPick } from './store.mjs';
import { createPickerServer, listen } from './server.mjs';

const WORKFLOW = fileURLToPath(new URL('../workflow/AI-UI-PICKER.md', import.meta.url));
const REFS = fileURLToPath(new URL('../workflow/references/', import.meta.url));
const { version: VERSION } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

const dirArg = { type: 'string', description: 'Absolute path of the design-picks folder inside the project. Always pass it: many clients start this server outside the project. Default: $AI_UI_PICKER_DIR or ./design-picks.' };
const TOOLS = [
  {
    name: 'ui_picker_guide',
    description: 'Read the ai-ui-picker workflow (how to run design rounds) or one of its references. Call this first.',
    inputSchema: {
      type: 'object',
      properties: { topic: { type: 'string', enum: ['workflow', 'authoring', 'round-catalog', 'library', 'applying', 'rtl-i18n'], default: 'workflow' } },
    },
  },
  {
    name: 'ui_picker_open',
    description: 'Create design-picks/ if needed and start the local picker. Returns the URL to show the person.',
    inputSchema: {
      type: 'object',
      properties: {
        dir: dirArg,
        port: { type: 'number' },
        name: { type: 'string', description: 'Project name (only used when creating the folder).' },
        direction: { type: 'string', enum: ['ltr', 'rtl'] },
        platform: { type: 'string' },
      },
    },
  },
  {
    name: 'ui_picker_add_round',
    description: 'Write or replace one round (a piece of UI with 4–5 options A–E). Options carry self-contained HTML in "html". Returns validation problems, if any.',
    inputSchema: {
      type: 'object',
      required: ['id', 'round'],
      properties: {
        dir: dirArg,
        id: { type: 'string', description: 'File name without .json, e.g. "03-buttons".' },
        round: { type: 'object', description: 'Round object: order, emoji, title(_xx), question(_xx), viewport, height, options[{id,name,summary,why,html,inspiredBy,tokens}].' },
      },
    },
  },
  {
    name: 'ui_picker_wait_for_pick',
    description: 'Wait until the person picks an option for a round in the browser picker, then return the pick and note. Returns at once if they already picked. If it says there is no pick yet, call it again.',
    inputSchema: {
      type: 'object',
      properties: { dir: dirArg, round: { type: 'string', description: 'Round id. Default: first open round.' }, timeoutSeconds: { type: 'number', default: 50, description: 'Many clients cancel tool calls after 60 seconds; raise this only if yours allows it.' } },
    },
  },
  {
    name: 'ui_picker_status',
    description: 'List rounds, which are picked, and any file problems.',
    inputSchema: { type: 'object', properties: { dir: dirArg } },
  },
  {
    name: 'ui_picker_summary',
    description: 'All picks as Markdown (with tokens and notes), ready to apply to the codebase.',
    inputSchema: { type: 'object', properties: { dir: dirArg } },
  },
];

const picksDir = (args) => resolve(args?.dir || process.env.AI_UI_PICKER_DIR || 'design-picks');
let picker = null;
let closed = false;

const handlers = {
  async ui_picker_guide({ topic = 'workflow' }) {
    if (!/^[\w-]+$/.test(topic)) throw new Error(`Unknown topic "${topic}"`);
    const file = topic === 'workflow' ? WORKFLOW : join(REFS, `${topic}.md`);
    return readFile(file, 'utf8');
  },
  async ui_picker_open(args) {
    const dir = picksDir(args);
    await scaffold(dir, { name: args.name, platform: args.platform, direction: args.direction });
    if (picker && picker.dir !== dir) {
      picker.server.close();
      picker.server.closeAllConnections?.();
      picker = null;
    }
    if (!picker) {
      const server = createPickerServer(dir);
      const port = await listen(server, Number(args.port || 4477));
      picker = { server, url: `http://127.0.0.1:${port}/`, dir };
    }
    return `Picker running at ${picker.url} (folder: ${picker.dir}). Ask the person to open it; new rounds appear live.`;
  },
  async ui_picker_add_round({ id, round, ...args }) {
    if (!/^[\w.-]+$/.test(id || '')) throw new Error('id must be letters, digits, dot, dash or underscore');
    if (typeof round === 'string') round = JSON.parse(round); // some models send the object as text
    const dir = picksDir(args);
    const problems = validateRound(round, `rounds/${id}.json`);
    if (!round || typeof round !== 'object' || Array.isArray(round)) throw new Error('round must be an object');
    delete round.id; // the file name is the id, so ui_picker_wait_for_pick finds it
    if ((round.options || []).length < 4) problems.push('quality: offer 5 options (at least 4) per round, unless this is a small follow-up round');
    await mkdir(join(dir, 'rounds'), { recursive: true });
    await writeFile(join(dir, 'rounds', `${id}.json`), JSON.stringify(round, null, 2) + '\n', 'utf8');
    return problems.length ? `Saved with problems:\n- ${problems.join('\n- ')}` : `Saved rounds/${id}.json (${round.options.length} options). It is live in the picker.`;
  },
  async ui_picker_wait_for_pick(args) {
    const seconds = Math.min(Number(args.timeoutSeconds) || 50, 3600);
    const { round, pick, done } = await waitForPick(picksDir(args), args.round, seconds * 1000, { stopped: () => closed });
    if (done) return 'Every round is already picked.';
    if (pick) return JSON.stringify({ round, ...pick }, null, 2);
    return `No pick for "${round}" yet. Ask the person to pick in the browser, then call this again.`;
  },
  async ui_picker_status(args) {
    const dir = picksDir(args);
    const { rounds, problems } = await loadRounds(dir);
    const { picks = {} } = await loadChoices(dir);
    const lines = rounds.map((r) => `${picks[r.id] ? '✓' : '·'} ${r.id} — ${r.title} (${r.options.length} options)${picks[r.id] ? ` → ${picks[r.id].option}` : ''}`);
    if (problems.length) lines.push('', 'Problems:', ...problems.map((p) => `- ${p}`));
    return lines.join('\n') || 'No rounds yet.';
  },
  async ui_picker_summary(args) {
    return summary(picksDir(args));
  },
};

export function startMcp() {
  const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');
  const rl = createInterface({ input: process.stdin });
  const pending = new Set();
  rl.on('line', (line) => {
    const job = handle(line);
    pending.add(job);
    job.finally(() => pending.delete(job));
  });
  async function handle(line) {
    if (!line.trim()) return;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    }
    const { id, method, params } = msg;
    if (id === undefined) return; // notification
    try {
      let result;
      if (method === 'initialize') {
        result = {
          protocolVersion: PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
          capabilities: { tools: {} },
          serverInfo: { name: 'ai-ui-picker', version: VERSION },
          instructions: 'ai-ui-picker lets a person pick UI pieces one round at a time in a local browser picker. Call ui_picker_guide first and follow the workflow.',
        };
      } else if (method === 'ping') result = {};
      else if (method === 'tools/list') result = { tools: TOOLS };
      else if (method === 'tools/call') {
        const fn = handlers[params?.name];
        if (!fn) throw Object.assign(new Error(`Unknown tool ${params?.name}`), { code: -32602 });
        try {
          const text = await fn(params.arguments || {});
          result = { content: [{ type: 'text', text }] };
        } catch (err) {
          result = { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
        }
      } else throw Object.assign(new Error(`Method not found: ${method}`), { code: -32601 });
      send({ jsonrpc: '2.0', id, result });
    } catch (err) {
      send({ jsonrpc: '2.0', id, error: { code: err.code || -32603, message: err.message } });
    }
  }
  // stdin closed means the client is gone: finish what was asked, then exit instead of living on
  // as an orphan that keeps the port. Picks are already saved in choices.json.
  rl.on('close', async () => {
    closed = true;
    await Promise.allSettled([...pending]);
    process.exit(0);
  });
}
