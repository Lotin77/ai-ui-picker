# Applying the picks 🛠️

Order for every stack: **tokens → theme → shared components → screens**, one batch at a time, with
screenshots after each batch compared to the picked options.

## Web: plain CSS

Write tokens as CSS custom properties, light in `:root`, dark in `[data-theme="dark"]` (or
`@media (prefers-color-scheme: dark)`). Components use only the variables.

## Tailwind CSS v4

Put tokens in `@theme { --color-bg: …; --radius-card: …; --font-display: … }` in your main CSS file.
Use logical utilities for RTL: `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`.
Tailwind v3: map tokens under `theme.extend` in `tailwind.config.js`.

## React / Next.js / Vue / Svelte

Tokens in CSS variables (above). Build the picked components once in `components/ui/` (shadcn-style
composition if the project already uses it), then replace screen by screen. Keep existing props,
routes, data fetching and state untouched.

## Flutter

- Colors → `ColorScheme` (light + dark) in `ThemeData`; extra tokens → a `ThemeExtension`.
- Type → `TextTheme`; Persian: Vazirmatn with `letterSpacing: 0`.
- Radii/spacing → constants or a `ThemeExtension`.
- Picked components → widgets in `lib/…/components/`; reuse existing providers and callbacks.
- Direction comes from `Directionality`/locale: use `EdgeInsetsDirectional`, `AlignmentDirectional`,
  `PositionedDirectional`. Never hard-code left/right.
- Verify: `flutter analyze`, `flutter test`, then screenshots on a phone and a tablet size, LTR and RTL.

## SwiftUI

Colors in an asset catalog with Any/Dark appearances; tokens in an `extension Color`/`Font`;
picked components as `ButtonStyle`, `LabelStyle`, custom `View`s. Use `.leading`/`.trailing`.

## Jetpack Compose

`MaterialTheme(colorScheme, typography, shapes)` with light/dark schemes; extra tokens via
`CompositionLocal`. Use `start`/`end` paddings; test with `LayoutDirection.Rtl`.

## React Native

Tokens in a theme object (or a library the project already uses). `I18nManager.isRTL` for direction,
`marginStart`/`marginEnd`, `paddingStart`/`paddingEnd`.

## Verification checklist (each batch)

- [ ] formatter, linter, type check, tests pass (compare with the baseline if they failed before)
- [ ] screenshots of every changed screen next to its picked option
- [ ] both themes, both directions/languages, smallest and largest supported widths
- [ ] focus, keyboard, screen-reader labels, 44–48 px targets, reduced motion
- [ ] no behaviour change: routes, data, auth, payments, analytics untouched
- [ ] a short report: done / verified / not verified
