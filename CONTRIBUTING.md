# 🤝 Contributing to AI UI Picker

Thanks for helping! A few rules keep AI UI Picker easy to trust and easy to run anywhere.

## Ground rules
- **Zero runtime dependencies.** Node ≥ 18 built-ins only.
- **Agent-neutral.** The workflow (`workflow/AI-UI-PICKER.md`) must make sense to any AI agent, not one vendor.
- **Five real options per round.** Each option cites a real site/design system and has a one-line *why*.
- **Bilingual picker.** New UI strings go in `picker/i18n.js` for both `en` and `fa`.

## Good first contributions
- 🧩 a new example round (see `workflow/references/authoring.md` for the format and quality bar)
- 🌍 translating the picker UI into another language (`picker/i18n.js`, plus a button in `#seg-lang` in `picker/index.html`)
- 🤖 an adapter for another agent (`src/install.mjs`)
- 📚 a reference source for `workflow/references/library.md`

## Dev loop
```bash
npm test
node bin/ai-ui-picker.mjs --dir examples/saas-landing/design-picks --open
node bin/ai-ui-picker.mjs validate --dir examples/saas-landing/design-picks
```
Check new rounds in light and dark, at every viewport, and in RTL when the example is RTL.
