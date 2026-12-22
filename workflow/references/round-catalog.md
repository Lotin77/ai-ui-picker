# Round catalog 🧩

The complete menu of UI pieces. Pick the rounds the product actually needs (a landing page needs
~20, an admin panel ~25, a mobile app ~25). Each round = **one piece**, **five options (A–E)**.
Emojis are the suggested `emoji` field. Viewport: 🖥️ desktop · 📱 mobile · both = make the option
responsive and let the person switch viewports in the picker. Use the round's `width` field for
small pieces (controls, badges) so they render large enough to judge.

**How to choose:** go through every section below and tick each row the product has on screen.
Skipping a piece the product uses is a bug in the plan: the person will later find a component
nobody asked them about. When in doubt, include it; a round takes the person 20 seconds.

**Order:** foundations → controls → containers → navigation → overlays → feedback → data display →
product screens → motion & brand → platform extras → final. Later rounds use earlier picks.

---

## 1. Foundations (always)

| Round | What the 5 options vary | Viewport |
|---|---|---|
| 🎨 Mood & palette | dark / light / warm / vibrant / mono; shown on a mini hero + swatches + one chart | both |
| 🔤 Typography | display + body + numbers + code, in every language and script the product uses | both |
| 🔷 Shape & depth | radius scale, borders vs shadows vs glass vs flat vs brutalist | both |
| 📏 Density & spacing | compact / comfortable / spacious; same screen at each | both |
| ✳️ Icon style | outline / filled / duotone / rounded / emoji-3D; the same 12 actions in each | both |
| 🌗 Dark mode | how surfaces, borders, elevation and accents shift in dark | both |
| 🖼️ Illustration & imagery | line art, 3D, flat, photo, abstract shapes; for empty states and marketing | both |
| 🎯 Logo & app icon | lockups, favicon at 16 px, app icon on a home screen (if the brand is open) | both |

## 2. Controls

| Round | Show in every option | Viewport |
|---|---|---|
| 🔘 Buttons | primary, secondary, ghost, destructive, icon, link, loading, disabled, 3 sizes, hover/press/focus | both |
| ⌨️ Text inputs & forms | text, email, password with show/hide, textarea with counter, helper, error, disabled, focus ring, a real small form | both |
| ▾ Select & dropdown | native select, custom listbox, combobox/autocomplete, multi-select with chips | both |
| 🔀 Toggles & choices | switch, checkbox (incl. indeterminate), radio, segmented control, filter chips | both |
| 🎚️ Sliders & steppers | range, dual-handle price range, quantity stepper, star rating | both |
| 📅 Date & time pickers | single date, range, time, presets ("Last 7 days"); local calendar where relevant (e.g. Solar Hijri) | both |
| 📎 File upload | dropzone, progress, preview thumbnails, error (too big / wrong type) | both |
| 🔢 Code & OTP input | 4–6 boxes, auto-advance, paste, countdown to resend, error | both |
| 🎨 Color / emoji / mention pickers | only if the product has them | both |

## 3. Containers & content

| Round | Show | Viewport |
|---|---|---|
| 🗂️ Cards & frames | feature card, stat card, media card, hover and selected state | both |
| 📋 Lists | settings list, feed, grouped list, swipe actions, reorder handle | 📱 / both |
| 📊 Data tables | sort, filter, selection + bulk bar, status, row actions, empty, pagination, sticky header | 🖥️ |
| ⬇️ Accordion & disclosure | single / multi open, nested, with icons | both |
| 🗃️ Tabs | underline, pill, boxed, vertical, scrollable overflow | both |
| 🎠 Carousel & gallery | slider with dots/arrows, thumbnail gallery, lightbox | both |
| 🧾 Detail / key-value | description list, properties panel, invoice/receipt layout | both |
| 🕓 Timeline & activity | activity feed, order tracking, changelog | both |
| 🗂️ Kanban / board | columns, cards, drag affordance, WIP counts (if the product has boards) | 🖥️ |
| 📆 Calendar views | month, week, agenda (if the product schedules things) | both |
| 💬 Chat & comments | message bubbles, composer, threads, reactions, typing indicator | both |
| 🗺️ Map & location | map card, pin, address autocomplete (CSS/SVG placeholder map) | both |
| ▶️ Media player | video/audio player chrome, captions toggle | both |
| 📝 Rich text / editor chrome | toolbar, slash menu, markdown preview | 🖥️ |
| 💻 Code blocks | syntax colors, copy button, tabs per language, line highlight | both |

## 4. Navigation

| Round | Show | Viewport |
|---|---|---|
| 🧭 Top navbar | logo, links, dropdown/mega-menu, CTA, mobile menu state | 🖥️ + 📱 |
| ☰ Sidebar / drawer | sections, badges, collapsed state, workspace switcher, user menu | 🖥️ / 📱 |
| 📍 Tab bar / bottom nav | 4–5 tabs, active state, center action, badge | 📱 |
| 🍞 Breadcrumbs & steps | breadcrumb, wizard stepper, progress through a flow | both |
| 🔢 Pagination & load more | numbered, prev/next, infinite scroll, "load more" | both |
| 🔍 Search & command palette | ⌘K, recent, grouped results, keyboard, no results | 🖥️ |
| 🌐 Language & region switcher | menu, flags vs names, RTL switch | both |
| 👤 Account menu | avatar menu, plan badge, sign out, theme toggle | both |

## 5. Overlays

| Round | Show | Viewport |
|---|---|---|
| 🪟 Dialogs | form dialog, confirm, destructive confirm, focus trap, Esc / backdrop close | both |
| 📤 Sheets | bottom sheet with snap points and drag handle, side sheet | 📱 / 🖥️ |
| 💭 Popover & tooltip | tooltip on hover/focus, popover with actions, hover card | 🖥️ |
| ⋯ Context & action menus | right-click / kebab menu, shortcuts, destructive item | both |
| 🍪 Consent & permission prompts | cookie banner, notification / location permission pre-prompt | both |

## 6. Feedback & states

| Round | Show | Viewport |
|---|---|---|
| 💬 Toasts & alerts | success / info / warning / error, action (Undo / Retry), inline alert, top banner | both |
| ⏳ Loading | spinner, skeleton, shimmer, progress bar, optimistic update | both |
| 📭 Empty, error & offline | first-use empty, no results, error + retry, offline, 404, 500, maintenance | both |
| ✅ Success & celebration | success screen, receipt, confetti, streaks | both |
| 🏷️ Badges, tags & avatars | status, count, NEW, plan label, avatar + group + presence | both |
| 📊 Progress & quota | usage meter, plan limits, storage bar, ring | both |

## 7. Data display

| Round | Show | Viewport |
|---|---|---|
| 📈 Charts | line/area, bar, donut, sparkline, tooltip, legend; same data in each style | 🖥️ / both |
| 🔢 KPI / stat tiles | number, delta, sparkline, period compare | both |
| 🔥 Heatmap / funnel / cohort | if the product reports them | 🖥️ |

## 8. Screens by product type

Plan these after the pieces above; each screen round composes the picked pieces.

**Website / landing:** 🦸 hero · 🤝 social proof & logos · ✨ features / bento grid · 🎥 product demo
or screenshot frame · 💳 pricing · 📊 comparison table · 💬 testimonials · ❓ FAQ · 📣 CTA band ·
🦶 footer · 📰 blog list + article page · 📮 contact form · 👥 about / team · 🗺️ changelog ·
🔐 sign-in / sign-up · 🍪 cookie banner · 🚫 404.

**Admin panel / dashboard:** 🧱 app shell · 🔐 sign-in + 2FA · 📈 overview KPIs · 📋 list page ·
🧾 detail page · ✏️ edit form with sticky save bar · 📊 analytics page · 👥 users, roles & permissions ·
⚙️ settings · 💳 billing & invoices · 📤 import / export · 🕓 audit log · 🔔 notification center ·
🧑‍💻 API keys / integrations · 🆘 support inbox.

**Mobile app:** 🚀 splash · 👋 onboarding · 🔐 sign-in / sign-up / OTP · 🏠 home · 🔎 search ·
🧾 detail · ➕ create / compose · 💸 core flow (pay, book, send…) · 🛒 checkout / paywall ·
👤 profile · ⚙️ settings · 🔔 notifications · 📭 empty & offline · 🔒 lock / biometric screen ·
⭐ rate-the-app prompt · 🧩 home-screen widget.

**E-commerce:** 🛍️ product grid + filters · 🧾 product page · 🛒 cart drawer · 💳 checkout ·
📦 order tracking · ⭐ reviews · 🎟️ coupons.

**SaaS app:** 🏢 workspace switcher · 🖊️ editor / canvas chrome · 🔗 share dialog · 💳 billing &
plans · ✉️ invite flow · 🧭 onboarding checklist · 🔌 integrations gallery.

**Docs / content:** 🌳 sidebar tree · 📄 article layout · 💻 code blocks · 💡 callouts ·
🔍 search · 🧭 on-this-page nav · 👍 "was this helpful".

**Email:** ✉️ transactional template · 📰 digest / newsletter · 🔐 OTP / magic link email.

**Print / export (if needed):** 🧾 invoice PDF · 📄 report export.

## 9. Motion & brand (late rounds)

| Round | Options vary |
|---|---|
| 🎬 Page & route transitions | fade, slide, shared element, scale, none |
| ✨ Micro-interactions | button press, like / star, copy check, toggle, number ticker |
| 🖼️ Backgrounds | gradient mesh, dot/line grid, noise + aurora, geometric, photo-like |
| 🪐 Brand moments | logo animation, splash, empty-state art, confetti |
| 📳 Haptics & gestures (mobile) | swipe, long-press, pull-to-refresh, haptic strength |

Always offer a **reduced-motion** version of any animated option (`@media (prefers-reduced-motion)`).

## 10. Platform extras (when they apply)

🔔 push / notification copy and layout · 🧩 home-screen widget · 🔒 lock-screen / live activity ·
⌚ watch complication · 🖨️ print styles · 🌐 social share image (Open Graph) · 🗂️ favicon set ·
♿ high-contrast / large-text mode.

## Final (always)

| Round | Options |
|---|---|
| ✅ 99 Final composition | A = exactly as picked, B–E = density / layout variations of the same picks. Full page or screen, all picked pieces together. This is the approval gate. |
