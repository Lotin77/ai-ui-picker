// `ai-ui-picker install <agent>`: copies the workflow into .ai-ui-picker/ and adds a small pointer file in the
// place each agent reads instructions from. Never overwrites a user's file: it appends a marked block.
import { readFile, writeFile, mkdir, cp, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WORKFLOW_DIR = fileURLToPath(new URL('../workflow/', import.meta.url));
const START = '<!-- ai-ui-picker:start -->';
const END = '<!-- ai-ui-picker:end -->';

// The GitHub form works whether or not the npm package exists.
const RUN = 'npx -y github:Lotin77/ai-ui-picker';

const POINTER = `## ai-ui-picker — pick the UI one piece at a time

When the user asks to design, redesign, restyle or "pick" UI (website, admin panel, app screens,
components), or mentions ai-ui-picker / design rounds / reference sites: read \`.ai-ui-picker/AI-UI-PICKER.md\` and
follow it exactly. Offer **5 options per round**, built from real reference sites, in the local
picker (\`${RUN} --open\`, a server: run it in the background), and wait for the
user's pick (\`${RUN} wait <round>\`) before the next round. Reply in the user's language.`;

const DESCRIPTION =
  'Pick a product UI one piece at a time (palette, type, buttons, cards, nav, screens…) from real reference sites: 5 options per round in a local visual picker, then apply the picks to the codebase. Use for any design, redesign or "make it look like these sites" request.';

/** Each target: files to write. "block" files get the pointer appended between markers. */
export const AGENTS = {
  claude: {
    label: 'Claude Code',
    files: [{ path: '.claude/skills/ai-ui-picker/SKILL.md', whole: `---\nname: ai-ui-picker\ndescription: ${DESCRIPTION}\n---\n\n${POINTER}\n` }],
  },
  cursor: {
    label: 'Cursor',
    files: [{ path: '.cursor/rules/ai-ui-picker.mdc', whole: `---\ndescription: ${DESCRIPTION}\nalwaysApply: false\n---\n\n${POINTER}\n` }],
  },
  codex: { label: 'OpenAI Codex / AGENTS.md agents (Roo Code, Jules, Amp, Zed…)', files: [{ path: 'AGENTS.md', block: true }] },
  gemini: { label: 'Gemini CLI', files: [{ path: 'GEMINI.md', block: true }] },
  copilot: {
    label: 'GitHub Copilot',
    files: [
      { path: '.github/copilot-instructions.md', block: true },
      { path: '.github/prompts/ai-ui-picker.prompt.md', whole: `---\nagent: agent\ndescription: ${DESCRIPTION}\n---\n\n${POINTER}\n` },
    ],
  },
  windsurf: {
    label: 'Windsurf',
    files: [{ path: '.windsurf/rules/ai-ui-picker.md', whole: `---\ntrigger: model_decision\ndescription: ${DESCRIPTION}\n---\n\n${POINTER}\n` }],
  },
  cline: { label: 'Cline', files: [{ path: '.clinerules/ai-ui-picker.md', whole: `${POINTER}\n` }] },
};

async function readOr(file, fallback = '') {
  try {
    return await readFile(file, 'utf8');
  } catch {
    return fallback;
  }
}

export async function install(projectDir, names) {
  const list = names.includes('all') ? Object.keys(AGENTS) : names;
  const unknown = list.filter((n) => !AGENTS[n]);
  if (unknown.length) throw new Error(`Unknown agent(s): ${unknown.join(', ')}. Choose from: ${Object.keys(AGENTS).join(', ')}, all`);
  const written = [];
  await cp(WORKFLOW_DIR, join(projectDir, '.ai-ui-picker'), { recursive: true });
  written.push('.ai-ui-picker/ (workflow + references)');
  for (const name of list) {
    for (let f of AGENTS[name].files) {
      // Older Cline projects have one .clinerules file instead of a folder: add to it.
      if (name === 'cline' && (await stat(join(projectDir, '.clinerules')).catch(() => null))?.isFile()) f = { path: '.clinerules', block: true };
      const target = join(projectDir, f.path);
      await mkdir(dirname(target), { recursive: true });
      if (f.block) {
        const block = `${START}\n${POINTER}\n${END}`;
        const current = await readOr(target);
        const re = new RegExp(`${START}[\\s\\S]*?${END}`);
        const next = re.test(current) ? current.replace(re, block) : (current ? current.trimEnd() + '\n\n' : '') + block + '\n';
        await writeFile(target, next, 'utf8');
      } else {
        await writeFile(target, f.whole, 'utf8');
      }
      written.push(`${f.path} (${AGENTS[name].label})`);
    }
  }
  return written;
}
