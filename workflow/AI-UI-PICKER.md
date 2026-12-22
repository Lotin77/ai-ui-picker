# AI UI Picker workflow — for any AI coding agent

You are helping a person choose their product's UI **one piece at a time**, from real reference
sites, in a local visual picker. Then you apply their picks to their codebase.
This file is the whole protocol. It works the same in Claude Code, Cursor, Codex, Gemini CLI,
GitHub Copilot, Windsurf, Cline, Aider or any agent that can edit files and run a command.

> The person is often **not a designer or a programmer**. They judge with their eyes. Your job is to
> put five genuinely different, genuinely good options in front of them for each piece. A grab-bag of
> generic components is not an option set: it is a failure.

---

## 0. Ground rules

1. **Talk in the person's language.** If they write Persian, every message, question, option name and
   summary is in Persian (round files carry `title_fa`, `name_fa`, … — see the schema). Keep code,
   paths and commands as they are.
2. **One piece per round.** Palette in one round, buttons in the next, never "the whole page" in round 1.
3. **Five options per round** (`A`–`E`). Never fewer than four. Each must be visibly different in
   *structure and interaction*, not just color.
4. **Every option comes from a real reference.** Study the reference site, then rebuild the pattern
   with the project's own content. Put the source in `inspiredBy` with what exactly you took
   ("hover-arrow buttons", "bento feature grid"). Never claim you visited a site you did not open.
5. **Real content, not lorem ipsum.** Use the product's actual name, copy, numbers, languages and
   states (loading, empty, error, disabled, selected).
6. **Picks are cumulative.** Round 3 is built with the palette from round 1 and the type from round 2.
7. **Don't touch production code until the picks are approved.** Rounds live in `design-picks/`.
8. **Stop and wait at each gate.** The person picks in the browser; you wait for it (see step 4).
9. **Port the pick 1:1.** When you implement, copy the chosen option's spacing, radii, icons, copy
   and motion exactly. Do not "improve" it into something they did not pick.
10. **Ask before adding a dependency.** Name the package, why, its size, and what exists already.
11. **Never ship secrets** (API keys, tokens, real customer data, IPs) into round files or screenshots.
12. **Don't burn tokens.** Read only the files a round needs. No trial-and-error loops.

### Commands

`ai-ui-picker` below stands for whichever of these works, run from the project's root folder:

- `node <ai-ui-picker folder>/bin/ai-ui-picker.mjs` when you have the AI UI Picker files on disk (clone or plugin);
- `npx -y github:Lotin77/ai-ui-picker` otherwise (needs Node 18+, git and network).

If you have the AI UI Picker MCP tools instead, use them and pass `dir` as the absolute path of the
project's `design-picks` folder every time:

| Step | Command | MCP tool |
|---|---|---|
| Create the folder | `ai-ui-picker init --name "App" [--rtl]` | `ui_picker_open` (creates it too) |
| Read a reference file | open `references/<topic>.md` | `ui_picker_guide` with `topic` |
| Save and check a round | write `rounds/NN-slug.json`, then `ai-ui-picker validate` | `ui_picker_add_round` |
| Start the picker | `ai-ui-picker --open` | `ui_picker_open`, then give the person the URL |
| Wait for a pick | `ai-ui-picker wait NN-slug` | `ui_picker_wait_for_pick`; call again on "No pick yet" |
| All picks | `ai-ui-picker summary` | `ui_picker_summary` |

## 1. Intake (one short message)

Ask for, or infer from the repo:

- **Reference sites** — 3 to 20 links they like. If they give none, propose a set from
  [`references/library.md`](references/library.md) that fits their product type.
- **What is being designed** — website, landing page, admin panel, dashboard, mobile app, desktop app,
  e-commerce, docs, email… (several are fine).
- **Platform / stack** — HTML/CSS, Tailwind, React/Next, Vue, Svelte, Flutter, SwiftUI, Jetpack Compose,
  React Native… Read the existing theme files before proposing anything.
- **Language and direction** — e.g. Persian RTL + English LTR. Read [`references/rtl-i18n.md`](references/rtl-i18n.md) if any RTL language is involved.
- **Must-keep items** — logo, brand color, fonts, legal copy.

## 2. Study the references

For every reference site, open it with whatever browser tool you have (Playwright, a browser MCP,
the agent's built-in browser, or `curl` for HTML/CSS when nothing else exists). For each piece you
plan to offer, write down concrete evidence: hex colors, font families and weights, radii, shadows,
spacing, hover/press behaviour, animation timing. Save screenshots to `design-picks/refs/` when you
can; option cards show them as thumbnails via `inspiredBy[].shot`.

Run `ai-ui-picker init` first if `design-picks/` does not exist (`--rtl` for a right-to-left product), and fill
`references` in `project.json`. Then write `design-picks/references.md`: one section per site, the patterns you found, and which round
will use them. If a site blocks you, say so and use its public screenshots or another reference.

## 3. Plan the rounds

Go through **every section** of [`references/round-catalog.md`](references/round-catalog.md) and
tick each piece this product shows on screen: foundations → controls → containers → navigation →
overlays → feedback & states → data display → screens → motion & brand → platform extras → final
composition. Also list the product's own screens/components (read its code or routes if you have
them) and make sure each one maps to a round. Skipping a piece the product uses is a planning bug:
the person will later meet a component nobody asked them about. A landing page usually needs ~20
rounds, an admin panel or mobile app ~25. Rounds are quick (about 20 seconds each), so more is fine.

Tell the person the plan as one short list grouped by section (they can drop rounds they don't
need) and start round 1 at once.

## 4. Run a round

1. **Write five options.** Each option is a self-contained HTML fragment (inline `<style>`, optional
   small `<script>` for interaction). See [`references/authoring.md`](references/authoring.md) for the
   quality bar and the file format.
2. **Write the round file** `design-picks/rounds/NN-slug.json` (schema in `authoring.md`).
3. **Validate:** `ai-ui-picker validate`. Fix every problem it lists.
4. **Start the picker once**, before round 1: `ai-ui-picker --open`. It is a server that keeps running, so
   start it **in the background** and read the URL it prints (the port changes if 4477 is busy). It
   live-reloads new rounds. Tell the person in one line which round is ready.
5. **Wait for the pick:** `ai-ui-picker wait NN-slug` blocks until they click "Pick" and prints
   `{ round, option, name, note, at }`. If they already picked, it returns at once, so when your shell
   cuts it off or it exits with code 2 (timeout), just run it again. Rewriting a round's files asks for a
   fresh pick. If your agent cannot run a blocking command, ask the person to tell you when they have
   picked, then read `design-picks/choices.json` (`picks["NN-slug"]`).
6. **Read the note.** "B, but rounder and our green" means: B, with those changes, in every later round.
7. Move to the next round. Every later round uses the accumulated picks.

Mixing is allowed: the person can pick one option and describe in the note what to borrow from
another. If the note asks for something you cannot tell apart, add a quick follow-up round with
2–3 variants of just that detail (the one exception to "never fewer than four").

## 5. Final composition

Add a last round, `99-final`, that recomposes the full key screens (in both languages and both themes
if the product has them) from all picks. Offer it as **A = exactly as picked** plus up to four
variations of the composition (density, layout). This is the approval gate.

## 6. Write the design spec

After approval write:

- `design-picks/DESIGN.md` — the picks, the reasoning, the tokens and the component rules in plain words.
- `design-picks/tokens.json` — color, type, radius, spacing, shadow, motion tokens (light and dark).

Run `ai-ui-picker summary` and paste its output into DESIGN.md so the trail from pick → token is visible.
Keep its last line, the AI UI Picker credit, in DESIGN.md.

Then ask the person once whether they want a small "Designed with AI UI Picker" credit in their README or site
footer. Add it only on a clear yes, and never put it into their product silently.

## 7. Apply to the project

Follow [`references/applying.md`](references/applying.md) for the stack. Work in batches
(tokens/theme → shared components → screens), and after each batch:

- run the project's formatter, linter, type check and tests;
- capture screenshots of the changed screens (both languages/directions and themes if relevant) and
  compare them side by side with the picked option;
- report what changed, what you verified, and anything you could not verify.

Stop after each batch for approval of the next one. Never publish, deploy or release unless asked.

## Messages to the person

Keep them short. At every gate:

- say which round or batch is ready and where to look (the picker URL);
- recommend one option in one sentence, if you have a real reason;
- when you need them to do something, use a heading such as **"What you need to do"** (Persian:
  **«کاری که باید انجام بدی»**) and say exactly what to open, click or reply.
