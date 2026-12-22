<div align="center">

<a href="https://lotin77.github.io/ai-ui-picker/"><picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-header.webp"><img src="docs/img/header-en.png" alt="AI UI Picker: stop prompting, start picking. Five real options for every piece of your UI." width="100%"></picture></a>

<br>

<a href="https://lotin77.github.io/ai-ui-picker/"><img src="docs/img/btn/en-demo.png" width="130" alt="Live demo"></a>
<a href="#-run-it-in-30-seconds"><img src="docs/img/btn/en-try.png" width="130" alt="Run it"></a>
<a href="#️-gallery"><img src="docs/img/btn/en-gallery.png" width="130" alt="Gallery"></a>
<a href="#-use-it-with-your-ai"><img src="docs/img/btn/en-ai.png" width="130" alt="Set it up with your AI"></a>
<a href="#-support-ai-ui-picker"><img src="docs/img/btn/en-support.png" width="130" alt="Support"></a>
<a href="README.fa.md"><img src="docs/img/btn/en-fa.png" width="130" alt="فارسی"></a>

<sub>Works with any AI agent · MCP server included · zero dependencies · <a href="LICENSE">MIT</a></sub>

</div>

---

> **You:** "Make my app look like Linear and Stripe."<br>
> **Your AI:** *makes one guess. It looks like every other AI-made page.*

It is hard to say what is wrong when you only see one version. **AI UI Picker shows you five.**

Your AI studies the sites you love, then walks you through your UI one piece at a time. For every piece it builds **five different, working options**. You pick with your eyes, and your AI writes the code for what you picked.

<div align="center">
<a href="https://lotin77.github.io/ai-ui-picker/"><picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-demo.gif"><img src="docs/demo.gif" alt="AI UI Picker demo: picking mood, type, buttons, hero, cards, charts, pricing and the final page, then the summary" width="900"></picture></a>
</div>

<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-steps.webp"><img src="docs/img/steps.png" alt="1. Paste sites you love. 2. See five options. 3. Pick with your eyes. 4. Get the code." width="100%"></picture>

## ⚡ One guess vs. five options

| | 🎲 Prompting | ✅ AI UI Picker |
|---|---|---|
| **What you see** | one result | five working options per piece |
| **How you decide** | describe it in words, again | look, click, pick |
| **Where it comes from** | the model's average taste | real sites, each one named, with a *why* |
| **Phone, dark mode, RTL** | found out later | switch and check before you pick |
| **What you keep** | a chat log | `DESIGN.md`, `tokens.json` and code |

## 🚀 Run it in 30 seconds

**No install:** open the live demo of the [landing page](https://lotin77.github.io/ai-ui-picker/), the [admin panel](https://lotin77.github.io/ai-ui-picker/admin/) or the [Persian wallet app](https://lotin77.github.io/ai-ui-picker/wallet/).

**On your computer:**

```bash
git clone https://github.com/Lotin77/ai-ui-picker
cd ai-ui-picker
npm run demo
```

No packages to install, no account, no API key. You only need Node 18 or newer.

**Three complete examples are included: 45 rounds, 225 working options.** Each one is made for phone, tablet and desktop, light and dark, LTR and RTL.

| Example | Rounds | Covers |
|---|---|---|
| 🌐 `saas-landing` | 27 | mood, type, shape, icons, buttons, inputs, toggles, badges, nav, tabs, search, cards, dialogs, toasts, empty states, charts, hero, logos, testimonials, pricing, FAQ, CTA, footer, sign-in, motion, backgrounds, final page |
| 🧱 `admin-dashboard` | 9 | shell, KPIs, tables, feedback, sign-in + 2FA, edit forms, analytics, team & roles, settings |
| 📱 `persian-wallet-app` | 9 | bottom nav, onboarding, sign-in, home, transactions, transfer, notifications, settings, empty and error states |

To open the other two:

```bash
node bin/ai-ui-picker.mjs --dir examples/admin-dashboard/design-picks --open      # 🧱 admin panel
node bin/ai-ui-picker.mjs --dir examples/persian-wallet-app/design-picks --open   # 📱 Persian RTL app
```

## 🖼️ Gallery

Hero sections, buttons in dark mode, toggles at phone size, and a pricing slider you can really drag:

<div align="center">

<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-hero.webp"><img src="docs/img/picker-hero.png" width="400" alt="Five hero layouts side by side"></picture>
<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-buttons.webp"><img src="docs/img/picker-buttons-dark.png" width="400" alt="Five button families in dark mode"></picture>
<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-toggles.webp"><img src="docs/img/picker-phone.png" width="400" alt="Five toggle styles at phone size"></picture>
<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-pricing.webp"><img src="docs/img/picker-enlarge.png" width="400" alt="A working pricing slider in the enlarged view"></picture>

</div>

<details>
<summary><b>More screens: charts, full pages, admin panel, Persian app, your picks</b></summary>
<br>
<div align="center">

<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-charts.webp"><img src="docs/img/picker-charts.png" width="400" alt="Five chart styles"></picture>
<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-final.webp"><img src="docs/img/picker-final.png" width="400" alt="Five finished landing pages"></picture>
<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-admin-shell.webp"><img src="docs/img/admin-shell.png" width="400" alt="Five admin layouts"></picture>
<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-admin-analytics.webp"><img src="docs/img/admin-analytics.png" width="400" alt="Five analytics pages"></picture>
<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-persian.webp"><img src="docs/img/persian-rtl.png" width="400" alt="Persian right-to-left wallet home screens"></picture>
<picture><source media="(max-width: 600px)" srcset="docs/img/phone/en-summary.webp"><img src="docs/img/summary.png" width="400" alt="Summary of all picks"></picture>

</div>
</details>

## ✨ What you get

- 🎯 **One piece per round**: palette, type, buttons, inputs, cards, tables, nav, dialogs, charts, pricing, settings, whole pages.
- 🔍 **Enlarge and really use it**: hover the buttons, flip the toggles, drag the pricing slider.
- 📱 **Phone, tablet, desktop**, ☀️ light, 🌙 dark, ↔️ LTR and RTL, one click each.
- 🧩 **Mix and tweak**: pick B, write "but with C's corners", and your AI reads the note.
- ⚡ **Live reload**: new rounds appear the moment your AI writes them.
- 🌍 **English and فارسی**, with real RTL and Persian digits.
- 🔒 **Runs on your machine**: `127.0.0.1` only, no telemetry.
- 🛠️ **Ends in code**: your AI applies your picks in CSS, Tailwind, React, Vue, Flutter, SwiftUI, Compose or React Native.

## 🤖 Use it with your AI

### Option A: instruction files (any agent)

Run this in **your** project. It copies the workflow to `.ai-ui-picker/` and adds a tiny pointer where your
agent looks for instructions:

```bash
npx -y github:Lotin77/ai-ui-picker install cursor
```

Instead of `cursor` you can write `claude`, `codex`, `gemini`, `copilot`, `windsurf`, `cline` or `all`.

| Agent | File it adds |
|---|---|
| Claude Code | `.claude/skills/ai-ui-picker/SKILL.md` |
| Cursor | `.cursor/rules/ai-ui-picker.mdc` |
| OpenAI Codex, Roo Code, Jules, Amp, Zed… (`codex`) | block in `AGENTS.md` |
| Gemini CLI | block in `GEMINI.md` |
| GitHub Copilot | block in `.github/copilot-instructions.md`, plus the `/ai-ui-picker` prompt in `.github/prompts/ai-ui-picker.prompt.md` |
| Windsurf | `.windsurf/rules/ai-ui-picker.md` |
| Cline | `.clinerules/ai-ui-picker.md` (a block, if `.clinerules` is a file) |

Existing `AGENTS.md`, `GEMINI.md` and `copilot-instructions.md` content is kept; AI UI Picker only adds a marked block.
Aider does not read `AGENTS.md` by itself: install `codex`, then add `read: AGENTS.md` to `.aider.conf.yml`.

Then just ask:

> **"Use AI UI Picker to redesign our settings and pricing pages. I like linear.app, stripe.com and raycast.com."**

### Option B: MCP server (any MCP client)

AI UI Picker is also a zero-dependency MCP server with these tools: `ui_picker_guide`, `ui_picker_open`,
`ui_picker_add_round`, `ui_picker_wait_for_pick`, `ui_picker_status`, `ui_picker_summary`.

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add ai-ui-picker -- npx -y github:Lotin77/ai-ui-picker mcp
```
Or install as a plugin: `/plugin marketplace add Lotin77/ai-ui-picker` then `/plugin install ai-ui-picker@ai-ui-picker`.
</details>

<details>
<summary><b>Cursor</b> · <b>Gemini CLI</b> · <b>Windsurf</b> · <b>Cline</b></summary>

Add to `.cursor/mcp.json`, `~/.gemini/settings.json`, Windsurf's `mcp_config.json` (open it from its MCP settings) or Cline's MCP settings:

```json
{
  "mcpServers": {
    "ai-ui-picker": { "command": "npx", "args": ["-y", "github:Lotin77/ai-ui-picker", "mcp"] }
  }
}
```
</details>

<details>
<summary><b>OpenAI Codex CLI</b></summary>

`~/.codex/config.toml`:

```toml
[mcp_servers.ai-ui-picker]
command = "npx"
args = ["-y", "github:Lotin77/ai-ui-picker", "mcp"]
startup_timeout_sec = 60   # the first run downloads ai-ui-picker; the default is 10
```
</details>

<details>
<summary><b>VS Code (GitHub Copilot agent mode)</b></summary>

`.vscode/mcp.json`:

```json
{ "servers": { "ai-ui-picker": { "type": "stdio", "command": "npx", "args": ["-y", "github:Lotin77/ai-ui-picker", "mcp"] } } }
```
</details>

## 🧭 How it works

| | Who | What happens |
|---|---|---|
| 1 | 🧑 You | name the sites you like and describe your product |
| 2 | 🤖 Your AI | studies each site and plans the rounds |
| 3 | 🤖 Your AI | builds five options (A to E) for one piece |
| 4 | 🧑 You | compare them in the picker, pick one, add a note if you like |
| 5 | 🤖 Your AI | reads your pick and builds the next round on top of it |
| 6 | 🧑 You | approve the final page |
| 7 | 🤖 Your AI | writes `DESIGN.md` and `tokens.json`, then the code, checking screenshots as it goes |

The full instructions your AI follows are in one file: [`workflow/AI-UI-PICKER.md`](workflow/AI-UI-PICKER.md). It also
uses the references in [`workflow/references/`](workflow/references):

| File | What's inside |
|---|---|
| [`round-catalog.md`](workflow/references/round-catalog.md) | 🧩 every round for websites, admin panels, mobile apps, e-commerce, docs, email |
| [`library.md`](workflow/references/library.md) | 📚 40+ sources: shadcn/ui, Radix, Material 3, Apple HIG, Magic UI, Mobbin, Laws of UX, Google Fonts, Realtime Colors, WebAIM… |
| [`authoring.md`](workflow/references/authoring.md) | ✍️ file format and the quality bar every option must pass |
| [`applying.md`](workflow/references/applying.md) | 🛠️ turning picks into code: CSS, Tailwind v4, React/Vue/Svelte, Flutter, SwiftUI, Compose, React Native |
| [`rtl-i18n.md`](workflow/references/rtl-i18n.md) | 🌍 RTL, Persian/Arabic type, digits, money, dates |

<details>
<summary><b>📁 The <code>design-picks/</code> folder and round format</b></summary>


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

</details>

## ⌨️ CLI

| Command | What it does |
|---|---|
| `ai-ui-picker [--dir design-picks] [--port 4477] [--open]` | start the picker on `127.0.0.1` |
| `ai-ui-picker init [--name "App"] [--platform flutter] [--rtl]` | create `design-picks/` |
| `ai-ui-picker validate` | check every round file (exit 1 on problems) |
| `ai-ui-picker wait [round] [--timeout 1800]` | block until you pick in the browser, print the pick (at once if already picked; exit 2 on timeout) |
| `ai-ui-picker summary` | all picks as Markdown for your AI |
| `ai-ui-picker install <agent…>` | add instructions for claude, cursor, codex, gemini, copilot, windsurf, cline or all |
| `ai-ui-picker donate` | ways to support the project |
| `ai-ui-picker mcp` | run as an MCP server over stdio |
| `ai-ui-picker --help`, `ai-ui-picker --version` | usage, version |

Every command takes `--dir <folder>` (default `design-picks`), except `install`, which writes to the current folder, `donate` and `mcp`.

**Picker shortcuts:** <kbd>1</kbd>–<kbd>9</kbd> pick · <kbd>←</kbd> <kbd>→</kbd> rounds · <kbd>Space</kbd> enlarge · <kbd>Esc</kbd> close.
**Shareable views:** `?lang=fa&theme=dark&dir=rtl&viewport=mobile&summary=1`.

## 🌍 Built for RTL and Persian too

We made AI UI Picker while redesigning a Persian product, so right-to-left works everywhere:

- the picker UI itself switches between **English and فارسی**, with Vazirmatn and Persian digits;
- every preview can flip **LTR ↔ RTL**, and round files carry translated titles, names and reasons;
- the workflow tells your AI to use logical CSS, no letter-spacing on Persian and Arabic text, correct joining, and left-to-right URLs, emails and card numbers.

## 🔒 Privacy & safety

- The picker binds to **127.0.0.1** only, and rejects cross-origin writes and foreign host names (DNS rebinding).
- Your rounds and picks stay in your project folder.
- Previews run in **sandboxed iframes** (no same-origin access).
- No telemetry. The only outside request the picker page makes is for its two fonts (Inter and Vazirmatn, from Google Fonts); without them it uses system fonts. Your round files can load their own fonts and images.
- The workflow tells agents to keep secrets, real customer data and IPs out of rounds and screenshots.

## 🧪 Development

```bash
npm test        # node:test, no dependencies
```

Project layout: `bin/` CLI · `src/` server, store, MCP, installer · `picker/` the web UI · `workflow/` the agent protocol · `skills/` + `.claude-plugin/` the Claude Code plugin · `examples/` three complete demos.

## 🗺️ Roadmap

- [ ] `ai-ui-picker capture <url>`: grab reference screenshots + computed styles automatically (optional Playwright)
- [ ] side-by-side **compare two options** view
- [ ] export picks to Figma variables / Style Dictionary
- [ ] more examples: e-commerce, docs site, email templates
- [ ] publish to npm

## 💜 Support AI UI Picker

AI UI Picker is free and always will be. If it helped you, here is how to help back:

- ⭐ **Star the repo.** It is the biggest help, and it takes one second.
- 🗣️ **Show what you picked** in an issue or on social media.
- 💸 **Donate in USDT** (or press **Support AI UI Picker** in the picker):

**USDT · TRC20 (Tron)**

<img src="picker/qr-trc20.svg" width="160" height="160" alt="QR code: USDT · TRC20 (Tron)">

```text
TCxuYndyjAjAPBDXawv5GKEEAhkQ2HV2dc
```

**USDT · BEP20 (BNB Smart Chain)**

<img src="picker/qr-bep20.svg" width="160" height="160" alt="QR code: USDT · BEP20 (BNB Smart Chain)">

```text
0x4a3b6719365aee7e408923d3b2e252ae07efc06a
```

**Built something with it?** Add the badge to your README:

[![Designed with AI UI Picker](https://img.shields.io/badge/designed_with-AI_UI_Picker_by_Nebula-ff6b4a?labelColor=1d1b18)](https://github.com/Lotin77/ai-ui-picker)

```md
[![Designed with AI UI Picker](https://img.shields.io/badge/designed_with-AI_UI_Picker_by_Nebula-ff6b4a?labelColor=1d1b18)](https://github.com/Lotin77/ai-ui-picker)
```

## 🪐 Made by Nebula

<table><tr>
<td width="110"><a href="https://irnebula.com"><img src="picker/nebula.webp" width="90" alt="NebulaVPN"></a></td>
<td><b>AI UI Picker is made by the Nebula team.</b><br>
We also build <a href="https://irnebula.com"><b>NebulaVPN</b></a>: a static Iranian IP from anywhere in the world, for Iranians abroad whose bank apps and Iranian websites do not open.<br>
<a href="https://irnebula.com">irnebula.com</a> · <a href="https://t.me/irnebulavpn">Telegram</a></td>
</tr></table>

## 🤝 Contributing

Found a problem or have an idea? [Open an issue](https://github.com/Lotin77/ai-ui-picker/issues). Pull requests are welcome too, especially
**new example rounds**, **translations of the picker** and **support for more agents**. Please add no dependencies.
Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## 📜 License

[MIT](LICENSE). Example designs are original work *inspired by* the cited sites; all trademarks belong to their owners.
