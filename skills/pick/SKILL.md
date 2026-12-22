---
name: pick
description: Pick a product UI one piece at a time (palette, type, buttons, cards, navigation, screens…) from real reference sites — 5 options per round in a local visual picker — then apply the picks to the codebase. Use for any design, redesign, restyle, "make it look like these sites" or "give me options to choose from" request, for websites, admin panels and mobile apps.
---

# ai-ui-picker

The full protocol is in `../../workflow/AI-UI-PICKER.md` (relative to this file). Read it now and follow it
exactly; read the files in `../../workflow/references/` when it points to them.

Run the picker with the CLI bundled in this plugin: `node <plugin root>/bin/ai-ui-picker.mjs` (the plugin
root is two folders above this file), or `npx -y github:Lotin77/ai-ui-picker` when the plugin files are not
on disk. Commands: `--open` (a server: run it in the background), `validate`, `wait <round>`, `summary`.
