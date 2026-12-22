// Who makes AI UI Picker, and how to support it. Everything comes from brand.json, so a fork only edits that file.
import { readFileSync } from 'node:fs';

export const brand = JSON.parse(readFileSync(new URL('../brand.json', import.meta.url), 'utf8'));

/** One line for the end of generated documents. */
export const creditLine = () => `_Designed with [AI UI Picker](${brand.repo}), made by [${brand.team}](${brand.url})._`;

/** Plain text for `ai-ui-picker donate`. */
export function donateText() {
  const lines = [`AI UI Picker is free and made by ${brand.team} (${brand.url}).`, '', 'Ways to support it:', `  ⭐ Star the repo     ${brand.repo}`];
  for (const d of brand.donate) lines.push(`  💜 ${d.label.padEnd(16)} ${d.address || d.url}`);
  return lines.join('\n');
}
