<div align="center">

# ✓ pickui

### Pick your UI one piece at a time, from real websites you love. Then let your AI build it.

**5 real options per piece · a beautiful local picker · works with any AI coding agent**

[![MIT](https://img.shields.io/badge/license-MIT-7c5cff)](LICENSE)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-2ad3a6)](package.json)
[![Node ≥ 18](https://img.shields.io/badge/node-%E2%89%A518-ff7ab6)](package.json)
[![RTL ready](https://img.shields.io/badge/RTL-ready-ffc94d)](#-rtl-and-persian-first-class)
[![MCP](https://img.shields.io/badge/MCP-server-4db3ff)](#-option-b--mcp-server-every-mcp-client)

[English](README.md) · [فارسی](README.fa.md)

<img src="docs/demo.gif" alt="pickui demo: picking mood, type, buttons, hero, cards, charts, pricing and the final page, then the summary" width="900">

</div>

---

## 🤔 Why

Ask an AI to "make my app look like Linear and Stripe" and you get **one guess**: a mash-up of
generic components that looks like neither. You can't say *why* it's wrong because you never saw
the alternatives.

**pickui flips that.** Your AI studies the sites you like, then walks you through your UI **one piece
at a time** (palette → type → buttons → cards → navigation → screens). For every piece it builds
**five genuinely different, working options** from real references, and you pick with your eyes in
a local picker. Every pick feeds the next round. At the end your AI applies exactly what you
chose to your codebase.

> Made for people who **aren't designers**, and for designers who want to move fast.

## ✨ Features

- 🎯 **One piece per round.** No "whole page" guessing. Palette, typography, buttons, inputs, cards, tables, nav, dialogs, hero, pricing, settings…
- 🖐️ **Five options, A–E**, each traced to a real site ("hover-arrow buttons from Stripe") with a one-line *why*.
- 🖼️ **Live, interactive previews.** Enlarge an option to hover the buttons, flip the toggles and drag the pricing slider. Every option renders in a sandboxed iframe at its real width.
- 📱 **Desktop / tablet / phone** viewports, ☀️ light / 🌙 dark, ↔️ LTR / RTL, all switchable per preview.
- 🧩 **Mix and tweak.** Pick B and write "but with C's corners" in the note; your AI reads it.
- ⚡ **Live reload.** New rounds appear the moment your AI writes them; no refresh.
- 🤖 **Any AI agent.** Claude Code, Cursor, OpenAI Codex, Gemini CLI, GitHub Copilot, Windsurf, Cline, Aider… through instruction files *or* an MCP server.
- 🌍 **Bilingual picker**: English and **فارسی** (Persian), with full RTL support and Persian digits.
- 📦 **Zero dependencies.** Pure Node ≥ 18. Listens on `127.0.0.1` only. No telemetry, no account.
- ✅ **Ends in code, not a mood board.** `DESIGN.md` + `tokens.json`, then batch-by-batch implementation with screenshots for Web (CSS/Tailwind/React/Vue), Flutter, SwiftUI, Compose and React Native.

## 🖼️ Screenshots

| Pick a hero section 🦸 | Buttons in dark mode 🌙 |
|---|---|
| <img src="docs/img/picker-hero.png" alt="Five hero layouts side by side"> | <img src="docs/img/picker-buttons-dark.png" alt="Five button families in dark mode"> |
| **Every option at phone size 📱** | **Enlarge and really use it 🔍** |
| <img src="docs/img/picker-phone.png" alt="Five toggle styles at 390 px"> | <img src="docs/img/picker-enlarge.png" alt="A working pricing slider in the enlarged view"> |
| **Charts 📈** | **Whole-page approval ✅** |
| <img src="docs/img/picker-charts.png" alt="Five chart styles"> | <img src="docs/img/picker-final.png" alt="Five finished landing pages"> |
| **Admin shell & navigation 🧱** | **Admin analytics 📊** |
| <img src="docs/img/admin-shell.png" alt="Five admin layouts"> | <img src="docs/img/admin-analytics.png" alt="Five analytics pages"> |
| **Persian RTL app 🇮🇷** | **Your picks, ready for your AI 📋** |
| <img src="docs/img/persian-rtl.png" alt="Persian right-to-left wallet home screens"> | <img src="docs/img/summary.png" alt="Summary of all picks"> |

## 🚀 Try it in 30 seconds

```bash
git clone https://github.com/Lotin77/pickui && cd pickui
npm run demo          # opens the SaaS landing example
```

Three complete examples ship in [`examples/`](examples): **45 rounds, 225 working options**, every one made for phone, tablet and desktop, light and dark, LTR and RTL.

| Example | Rounds | Covers |
|---|---|---|
| 🌐 `saas-landing` | 27 | mood, type, shape, icons, buttons, inputs, toggles, badges, nav, tabs, search, cards, dialogs, toasts, empty states, charts, hero, logos, testimonials, pricing, FAQ, CTA, footer, sign-in, motion, backgrounds, final page |
| 🧱 `admin-dashboard` | 9 | shell, KPIs, tables, feedback, sign-in + 2FA, edit forms, analytics, team & roles, settings |
| 📱 `persian-wallet-app` | 9 | bottom nav, onboarding, sign-in, home, transactions, transfer, notifications, settings, empty and error states |


```bash
node bin/pickui.mjs --dir examples/admin-dashboard/design-picks --open      # 🧱 admin panel
node bin/pickui.mjs --dir examples/persian-wallet-app/design-picks --open   # 📱 Persian RTL app
```

> pickui is not on npm yet. Outside the clone use `npx -y github:Lotin77/pickui …` (needs git; the first run takes a moment).

## 🤖 Use it with your AI

### Option A — instruction files (any agent)

Run this in **your** project. It copies the workflow to `.pickui/` and adds a tiny pointer where your
agent looks for instructions:

```bash
npx -y github:Lotin77/pickui install cursor      # or: claude codex gemini copilot windsurf cline all
```

| Agent | File it adds |
|---|---|
| Claude Code | `.claude/skills/pickui/SKILL.md` |
| Cursor | `.cursor/rules/pickui.mdc` |
| OpenAI Codex, Roo Code, Jules, Amp, Zed… (`codex`) | block in `AGENTS.md` |
| Gemini CLI | block in `GEMINI.md` |
| GitHub Copilot | block in `.github/copilot-instructions.md`, plus the `/pickui` prompt in `.github/prompts/pickui.prompt.md` |
| Windsurf | `.windsurf/rules/pickui.md` |
| Cline | `.clinerules/pickui.md` (a block, if `.clinerules` is a file) |

Existing `AGENTS.md`, `GEMINI.md` and `copilot-instructions.md` content is kept; pickui only adds a marked block.
Aider does not read `AGENTS.md` by itself: install `codex`, then add `read: AGENTS.md` to `.aider.conf.yml`.

Then just ask:

> **"Use pickui to redesign our settings and pricing pages. I like linear.app, stripe.com and raycast.com."**

### Option B — MCP server (every MCP client)

pickui is also a zero-dependency MCP server with these tools: `pickui_guide`, `pickui_open`,
`pickui_add_round`, `pickui_wait_for_pick`, `pickui_status`, `pickui_summary`.

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add pickui -- npx -y github:Lotin77/pickui mcp
```
Or install as a plugin: `/plugin marketplace add Lotin77/pickui` then `/plugin install pickui@pickui`.
</details>

<details>
<summary><b>Cursor</b> · <b>Gemini CLI</b> · <b>Windsurf</b> · <b>Cline</b></summary>

Add to `.cursor/mcp.json`, `~/.gemini/settings.json`, Windsurf's `mcp_config.json` (open it from its MCP settings) or Cline's MCP settings:

```json
{
  "mcpServers": {
    "pickui": { "command": "npx", "args": ["-y", "github:Lotin77/pickui", "mcp"] }
  }
}
```
</details>

<details>
<summary><b>OpenAI Codex CLI</b></summary>

`~/.codex/config.toml`:

```toml
[mcp_servers.pickui]
command = "npx"
args = ["-y", "github:Lotin77/pickui", "mcp"]
startup_timeout_sec = 60   # the first run downloads pickui; the default is 10
```
</details>

<details>
<summary><b>VS Code (GitHub Copilot agent mode)</b></summary>

`.vscode/mcp.json`:

```json
{ "servers": { "pickui": { "type": "stdio", "command": "npx", "args": ["-y", "github:Lotin77/pickui", "mcp"] } } }
```
</details>

## 🧭 How it works

```
 you: "make it feel like linear + stripe"            your AI                         you
 ───────────────────────────────────────    ───────────────────────────    ──────────────────────
 1. 🔗 reference sites + product      ──▶  2. 🔍 studies each site
                                            3. 🗺️ plans the rounds
                                            4. 🎨 writes 5 options (A–E)  ──▶  5. 👀 compare in the picker
                                                                                 ✓ pick + ✍️ note
                                            6. ⏳ `pickui wait` returns   ◀──
                                               ↻ next round uses your picks
                                            7. ✅ final composition       ──▶  8. 👍 approve
                                            9. 🛠️ DESIGN.md + tokens.json → code, batch by batch, with screenshots
```

The whole protocol is one readable file: [`workflow/PICKUI.md`](workflow/PICKUI.md). The references
your AI uses are in [`workflow/references/`](workflow/references):

| File | What's inside |
|---|---|
| [`round-catalog.md`](workflow/references/round-catalog.md) | 🧩 every round for websites, admin panels, mobile apps, e-commerce, docs, email |
| [`library.md`](workflow/references/library.md) | 📚 40+ sources: shadcn/ui, Radix, Material 3, Apple HIG, Magic UI, Mobbin, Laws of UX, Google Fonts, Realtime Colors, WebAIM… |
| [`authoring.md`](workflow/references/authoring.md) | ✍️ file format and the quality bar every option must pass |
| [`applying.md`](workflow/references/applying.md) | 🛠️ turning picks into code: CSS, Tailwind v4, React/Vue/Svelte, Flutter, SwiftUI, Compose, React Native |
| [`rtl-i18n.md`](workflow/references/rtl-i18n.md) | 🌍 RTL, Persian/Arabic type, digits, money, dates |

## 📁 The `design-picks/` folder

```
design-picks/
├── project.json        name, platform, direction, fonts, shared CSS
├── references.md       what your AI found on each site
├── rounds/03-buttons.json
├── options/03-buttons/a.html … e.html
├── choices.json        ← written by the picker when you click "Pick"
├── DESIGN.md           ← written at the end
└── tokens.json         ← written at the end
```

A round, in short:

```json
{
  "order": 3, "emoji": "🔘", "section": "Controls",
  "title": "Buttons", "title_fa": "دکمه‌ها",
  "viewport": "desktop", "width": 760, "height": 420,
  "options": [
    { "id": "A", "name": "Soft pill", "why": "Friendly, thumb-sized.",
      "file": "options/03-buttons/a.html",
      "inspiredBy": [{ "ref": "Linear", "url": "https://linear.app", "what": "pill CTA + glow" }] }
  ]
}
```

Every text field can carry translations: `title_fa`, `name_ar`, `why_de`…

## ⌨️ CLI

| Command | What it does |
|---|---|
| `pickui [--dir design-picks] [--port 4477] [--open]` | start the picker on `127.0.0.1` |
| `pickui init [--name "App"] [--platform flutter] [--rtl]` | create `design-picks/` |
| `pickui validate` | check every round file (exit 1 on problems) |
| `pickui wait [round] [--timeout 1800]` | block until you pick in the browser, print the pick (at once if already picked; exit 2 on timeout) |
| `pickui summary` | all picks as Markdown for your AI |
| `pickui install <agent…>` | add instructions for claude, cursor, codex, gemini, copilot, windsurf, cline or all |
| `pickui mcp` | run as an MCP server over stdio |
| `pickui --help`, `pickui --version` | usage, version |

Every command takes `--dir <folder>` (default `design-picks`), except `install`, which writes to the current folder, and `mcp`.

**Picker shortcuts:** <kbd>1</kbd>–<kbd>9</kbd> pick · <kbd>←</kbd> <kbd>→</kbd> rounds · <kbd>Space</kbd> enlarge · <kbd>Esc</kbd> close.
**Shareable views:** `?lang=fa&theme=dark&dir=rtl&viewport=mobile&summary=1`.

## 🌍 RTL and Persian, first-class

pickui started life redesigning a Persian-language product, so right-to-left isn't an afterthought:

- the picker UI itself switches between **English and فارسی**, with Vazirmatn and Persian digits;
- every preview can flip **LTR ↔ RTL**, and round files carry translated titles, names and reasons;
- the workflow enforces logical CSS, `letter-spacing: 0` on Arabic script, ZWNJ, «تومان» after the number, and LTR islands for URLs, emails and card numbers.

## 🔒 Privacy & safety

- The picker binds to **127.0.0.1** only, and rejects cross-origin writes and foreign host names (DNS rebinding).
- Previews run in **sandboxed iframes** (no same-origin access).
- No telemetry. The only outside request the picker page makes is for its two fonts (Inter and Vazirmatn, from Google Fonts); without them it uses system fonts. Your round files can load their own fonts and images.
- The workflow tells agents to keep secrets, real customer data and IPs out of rounds and screenshots.

## 🧪 Development

```bash
npm test        # node:test, no dependencies
```

Project layout: `bin/` CLI · `src/` server, store, MCP, installer · `picker/` the web UI · `workflow/` the agent protocol · `skills/` + `.claude-plugin/` the Claude Code plugin · `examples/` three complete demos.

## 🗺️ Roadmap

- [ ] `pickui capture <url>`: grab reference screenshots + computed styles automatically (optional Playwright)
- [ ] side-by-side **compare two options** view
- [ ] export picks to Figma variables / Style Dictionary
- [ ] more examples: e-commerce, docs site, email templates
- [ ] publish to npm

## 🤝 Contributing

Issues and PRs welcome, especially **new example rounds**, **translations of the picker UI**, and
adapters for more agents. Keep it dependency-free.

## 📜 License

[MIT](LICENSE). Example designs are original work *inspired by* the cited sites; all trademarks belong to their owners.
