# Authoring rounds and options ✍️

## Folder

```
design-picks/
├── project.json          # name, platform, direction, lang, theme, fonts (head), shared CSS
├── references.md         # what you found on each reference site
├── refs/                 # reference screenshots (optional, shown as thumbnails)
├── rounds/
│   ├── 01-mood.json
│   └── 02-type.json
├── options/
│   └── 01-mood/a.html … e.html
├── choices.json          # written by the picker — never edit by hand
├── DESIGN.md             # written at the end
└── tokens.json           # written at the end
```

The two examples below have `//` comments to explain fields. **Real files must be plain JSON: no
comments, no trailing commas.** Save them as UTF-8.

## `project.json`

```jsonc
{
  "name": "Orbit", "name_fa": "اوربیت",
  "platform": "web",               // web | flutter | react-native | ios | android | desktop
  "direction": "ltr",              // default preview direction (rtl for Persian/Arabic/Hebrew)
  "lang": "en",
  "theme": "light",                // default preview theme; options can style [data-theme=dark]
  "head": "<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap\" rel=\"stylesheet\">",
  "baseCss": ":root{--bg:#fff;--fg:#111} [data-theme=dark]{--bg:#0b0b0f;--fg:#eee} body{margin:0;background:var(--bg);color:var(--fg)}"
}
```

`head` and `baseCss` are injected into every preview. Put shared fonts and CSS variables there, and
update `baseCss` after the palette and type rounds so later rounds inherit the picks.

## Round file

The file name without `.json` is the round's id (`rounds/03-buttons.json` → `03-buttons`). Do not add an
`id` field to the round. `file` paths start at the `design-picks/` folder.

```jsonc
{
  "order": 3,
  "emoji": "🔘",
  "title": "Buttons", "title_fa": "دکمه‌ها",
  "question": "Every state, one family. Hover them!",
  "question_fa": "همه‌ی حالت‌ها در یک خانواده. نشانگر را رویشان ببر!",
  "viewport": "desktop",            // desktop (1280) | tablet (820) | mobile (390)
  "section": "Controls",            // optional: groups rounds in the picker's list (section_fa etc. work too)
  "width": 760,                     // optional: custom preview width (240–2560) for small pieces
  "height": 460,                    // preview height in px at that width
  "css": "",                        // optional CSS shared by this round's options
  "options": [
    {
      "id": "A",
      "name": "Soft pill", "name_fa": "قرصی نرم",
      "summary": "Fully rounded, soft glow on hover.",
      "why": "Friendly, thumb-sized, reads as modern SaaS.",
      "file": "options/03-buttons/a.html",          // or "html": "<button>…</button>"
      "inspiredBy": [
        { "ref": "Linear", "url": "https://linear.app", "what": "pill CTA + subtle glow", "shot": "refs/linear-cta.png" }
      ],
      "tokens": { "radius": 999, "height": 44 }      // what this option would add to tokens.json
    }
  ]
}
```

Any text field can have a translation with a language suffix: `title_fa`, `name_ar`, `why_de`…
The picker shows the one matching its UI language and falls back to the plain field.

## The quality bar (read before every round)

An option set passes only if **all** of these are true:

- **5 options, A–E**, each a complete, polished piece you would be proud to ship.
- **Different in kind**, not in tint: layout, hierarchy, shape, interaction or motion must differ.
  Five buttons that only change color = fail.
- **Traceable**: each option names its reference and what was taken from it.
- **Real content** in every language the product uses, real numbers, real states.
- **All states** that matter for the piece are visible (see the round catalog).
- **Works in light and dark** when the product has both (`[data-theme=dark]`), and in RTL when the
  product has an RTL language (use logical CSS: `margin-inline-start`, `inset-inline-end`, `text-align: start`).
- **Interactive where it matters**: hover, press, toggles and tabs actually work in the preview.
- **Accessible**: AA contrast, visible focus, 44–48 px touch targets on mobile, labels on icons.
- **Self-contained**: no external JS frameworks; fonts via `project.head`; images either inline SVG,
  your own files in `design-picks/`, or properly licensed URLs.
- **Works in the sandbox**: previews are isolated, so `localStorage`, cookies, `alert()` and form
  submission do not work. Use plain variables and `type="button"` with click handlers. Cards show a still
  picture; hover, click and typing work after "Enlarge", so never hide the main point behind hover only.
- **Fits the preview**: nothing important is cut off at the round's `viewport` and `height`.
- **Works at every size**: the person can switch any option to phone (390 px), tablet (820 px) or
  desktop, so check all three. On a phone, stack columns, turn side navigation into a top bar, let
  wide tables scroll inside their own container, and shrink headlines. Nothing may run off the side,
  and text must not break into one-word lines. Never fake it with `zoom` or `overflow: hidden`.
- **Looked at, not assumed**: open every option at every size, light and dark, and press its controls
  before you ask the person to pick. A round that validates can still look broken.

## Writing the "why"

One sentence, for a non-designer: what this option is good at and when to choose it.
Back it with a UX law or a reference when you can ("Fitts: the main action is the biggest target").
