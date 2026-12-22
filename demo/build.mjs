// Builds the online demo (GitHub Pages) into _site/: the real picker page plus the three examples.
// Usage: node demo/build.mjs
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { loadProject, loadRounds } from '../src/store.mjs';
import { brand } from '../src/brand.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, '_site');
const SITE = 'https://lotin77.github.io/ai-ui-picker/';
const PAGES = [
  { path: '', example: 'saas-landing', label: 'Landing page', short: 'Landing', fa: 'لندینگ' },
  { path: 'admin/', example: 'admin-dashboard', label: 'Admin panel', short: 'Admin', fa: 'پنل ادمین' },
  { path: 'wallet/', example: 'persian-wallet-app', label: 'Persian wallet app', short: 'Wallet', fa: 'کیف پول' },
];
const TITLE = 'AI UI Picker: pick your UI from five live options';
const TEXT = 'Your AI builds five working options for every piece of your UI. You pick with your eyes, it writes the code. Try it in your browser.';

// The strip follows the page language: demo.css shows one of the two.
const both = (en, fa) => `<span class="en" lang="en">${en}</span><span class="fa" lang="fa">${fa}</span>`;

await rm(out, { recursive: true, force: true });
const page = await readFile(join(root, 'picker/index.html'), 'utf8');
for (const { path, example, label } of PAGES) {
  const dir = join(root, 'examples', example, 'design-picks');
  const { rounds, problems } = await loadRounds(dir);
  if (problems.length) throw new Error(problems.join('\n'));
  const to = join(out, path);
  await mkdir(to, { recursive: true });
  await cp(join(root, 'picker'), to, { recursive: true });
  for (const f of ['demo.js', 'demo.css']) await cp(join(root, 'demo', f), join(to, f));
  await writeFile(join(to, 'data.json'), JSON.stringify({ brand, project: await loadProject(dir), rounds }));

  const up = path ? '../' : './';
  const nav = PAGES.map((p) => `<a href="${up}${p.path}"${p.path === path ? ' aria-current="page"' : ''}>${both(p.short, p.fa)}</a>`).join('');
  const strip = `<div class="demo-strip"><span class="say">${both('Live demo. Your picks stay in this browser.', 'دموی آنلاین؛ انتخاب‌هایت فقط در همین مرورگر می‌ماند.')}</span><nav aria-label="Examples">${nav}</nav><a class="get" href="${brand.repo}">${both('GitHub', 'گیت‌هاب')}</a></div>`;
  const title = path ? `${label} · AI UI Picker demo` : TITLE;
  const meta = `<title>${title}</title>
<meta name="description" content="${TEXT}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${TEXT}">
<meta property="og:image" content="${SITE}banner.png">
<meta name="twitter:card" content="summary_large_image">`;
  const swap = (html, from, to) => {
    if (!html.includes(from)) throw new Error(`picker/index.html no longer contains ${from}`);
    return html.replace(from, () => to);
  };
  let html = swap(page, '<title>AI UI Picker</title>', meta);
  html = swap(html, '<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="demo.css">');
  html = swap(html, '<body>', `<body>\n${strip}`);
  html = swap(html, '<script src="app.js">', '<script src="demo.js"></script>\n<script src="app.js">');
  await writeFile(join(to, 'index.html'), html);
}
await cp(join(root, 'docs/img/header-en.png'), join(out, 'banner.png'));
await writeFile(join(out, '.nojekyll'), '');
console.log(`Built ${PAGES.length} demos in _site/`);
