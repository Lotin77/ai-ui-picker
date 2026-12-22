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
  { path: 'landing/', example: 'saas-landing', label: 'Landing page', labelFa: 'صفحه‌ی سایت', short: 'Landing', fa: 'لندینگ', pic: 'landing', rounds: 27, sub: 'Hero, buttons, pricing, charts and the whole page', subFa: 'هیرو، دکمه‌ها، قیمت‌ها، نمودار و کل صفحه' },
  { path: 'admin-panel/', example: 'admin-dashboard', label: 'Admin panel', labelFa: 'پنل ادمین', short: 'Admin', fa: 'پنل ادمین', pic: 'admin', rounds: 9, sub: 'Menu, tables, forms, analytics and team', subFa: 'منو، جدول، فرم، آمار فروش و تیم' },
  { path: 'wallet-app/', example: 'persian-wallet-app', label: 'Persian wallet app', labelFa: 'اپ کیف پول فارسی', short: 'Wallet', fa: 'کیف پول', pic: 'wallet', rounds: 9, sub: 'A right-to-left mobile app: home, transfer, settings', subFa: 'اپ موبایل راست‌به‌چپ: خانه، انتقال وجه، تنظیمات' },
];
// Addresses shared before the start page existed: they lead to it now.
const OLD = { 'admin/': 'admin-panel/', 'wallet/': 'wallet-app/' };
const TITLE = 'AI UI Picker: pick your UI from five live options';
const TEXT = 'Your AI builds five working options for every piece of your UI. You pick with your eyes, it writes the code. Try it in your browser.';

// The strip follows the page language: demo.css shows one of the two.
const both = (en, fa) => `<span class="en" lang="en">${en}</span><span class="fa" lang="fa">${fa}</span>`;

const head = (title, path) => `<title>${title}</title>
<meta name="description" content="${TEXT}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${TEXT}">
<meta property="og:image" content="${SITE}banner.png">
<meta name="twitter:card" content="summary_large_image">`;

await rm(out, { recursive: true, force: true });
const page = await readFile(join(root, 'picker/index.html'), 'utf8');
for (const { path, example, label, rounds: count } of PAGES) {
  const dir = join(root, 'examples', example, 'design-picks');
  const { rounds, problems } = await loadRounds(dir);
  if (problems.length) throw new Error(problems.join('\n'));
  if (rounds.length !== count) throw new Error(`${example} has ${rounds.length} rounds, the start page says ${count}`);
  const to = join(out, path);
  await mkdir(to, { recursive: true });
  await cp(join(root, 'picker'), to, { recursive: true });
  for (const f of ['demo.js', 'demo.css']) await cp(join(root, 'demo', f), join(to, f));
  await writeFile(join(to, 'data.json'), JSON.stringify({ brand, project: await loadProject(dir), rounds }));

  const nav = PAGES.map((p) => `<a href="../${p.path}"${p.path === path ? ' aria-current="page"' : ''}>${both(p.short, p.fa)}</a>`).join('');
  const strip = `<div class="demo-strip"><a class="home" href="../" aria-label="AI UI Picker"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg></a><span class="say">${both('Live demo. Your picks stay in this browser.', 'دموی آنلاین؛ انتخاب‌هایت فقط در همین مرورگر می‌ماند.')}</span><nav aria-label="Examples">${nav}</nav><a class="get" href="${brand.repo}">${both('GitHub', 'گیت‌هاب')}</a></div>`;
  const meta = head(`${label} · AI UI Picker demo`, path);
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
// The start page.
const digits = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const cards = PAGES.map((p) => `<a class="card" href="./${p.path}"><span class="pic"><img src="img/${p.pic}.webp" width="390" height="800" alt=""></span><span class="txt"><b>${both(p.label, p.labelFa)}</b><span class="sub">${both(p.sub, p.subFa)}</span><span class="sub">${both(`${p.rounds} rounds, ${p.rounds * 5} options`, `${digits(p.rounds)} مرحله، ${digits(p.rounds * 5)} مدل`)}</span></span><span class="go">${both('Open', 'باز کن')}</span></a>`).join('\n');
let home = await readFile(join(root, 'demo/home.html'), 'utf8');
for (const [mark, to] of Object.entries({ meta: head(TITLE, ''), cards, repo: brand.repo, url: brand.url })) home = home.replace(`<!-- ${mark} -->`, () => to);
await writeFile(join(out, 'index.html'), home);
await cp(join(root, 'demo/home.css'), join(out, 'home.css'));
await cp(join(root, 'demo/img'), join(out, 'img'), { recursive: true });
await cp(join(root, 'picker/nebula.webp'), join(out, 'nebula.webp'));
for (const [from, to] of Object.entries(OLD)) {
  await mkdir(join(out, from), { recursive: true });
  // A link to one round (#04-hero) still opens that round; without scripts the plain refresh works.
  await writeFile(join(out, from, 'index.html'), `<!doctype html><meta charset="utf-8"><title>AI UI Picker</title><link rel="canonical" href="${SITE}">
<script>location.replace('../' + (location.hash.length > 1 ? '${to}' : '') + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=../"></noscript><a href="../">AI UI Picker</a>`);
}
await cp(join(root, 'docs/img/banner-en.png'), join(out, 'banner.png'));
await writeFile(join(out, '.nojekyll'), '');
console.log(`Built the start page and ${PAGES.length} demos in _site/`);
