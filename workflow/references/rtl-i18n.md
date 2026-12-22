# RTL and multilingual UI 🌍

Persian (فارسی), Arabic, Urdu and Hebrew read right-to-left. Get these right in every option, not only
at implementation time.

## Layout

- `<html lang="fa" dir="rtl">`. In previews, the picker sets `dir` from `project.direction`
  or from its RTL toggle.
- Use logical CSS only: `margin-inline-start/end`, `padding-inline-*`, `inset-inline-*`,
  `border-inline-*`, `text-align: start/end`. Flex and grid already follow `dir`; never use
  `flex-direction: row-reverse` to fake RTL.
- Directional icons flip: "back" points right in RTL, "next/forward" points left. Symmetric icons
  (search, home, settings) don't flip.
- Wrap LTR data in `dir="ltr"` or `<bdi>`: URLs, emails, card numbers, IPs, code, product names
  in Latin script inside Persian sentences.

## Type

- Persian: **Vazirmatn** (Google Fonts), weights 400–800. Also good: Estedad, Shabnam, IRANSans (licensed).
- Arabic: Noto Naskh/Kufi Arabic, IBM Plex Sans Arabic, Cairo.
- **`letter-spacing: 0` on Arabic-script text, always.** Tracking breaks the joined letters.
- Arabic script needs ~10–15% more line height than Latin.

## Numbers and money (Persian)

- Persian digits ۰۱۲۳۴۵۶۷۸۹ in visible text; thousands separator «٬», decimal «٫», percent «٪» after
  the number. Example: «۱۲٬۴۸۰٬۰۰۰ تومان».
- Currency word after the number. Dates in the Solar Hijri calendar («۲۹ آذر ۱۴۰۵»), relative time
  in words («۲ ساعت پیش»، «دیروز»).

## Text

- Use the Persian characters «ی» (U+06CC) and «ک» (U+06A9), not the Arabic ones.
- Use the zero-width non-joiner (نیم‌فاصله) in compounds: «می‌شود»، «تنظیمات»، «دستگاه‌ها».
- Put a space between a word and an adjacent badge/element. Joined letters can otherwise render as
  a dangling form across the element boundary.
- Persian strings are often 20–30% longer or shorter than English: test both.
