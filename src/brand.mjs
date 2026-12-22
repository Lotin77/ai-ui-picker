// Who makes pickui, and how to support it. Everything comes from brand.json, so a fork only edits that file.
import { readFileSync } from 'node:fs';

export const brand = JSON.parse(readFileSync(new URL('../brand.json', import.meta.url), 'utf8'));

/** One line for the end of generated documents. */
export const creditLine = () => `_Designed with [pickui](${brand.repo}), made by [${brand.team}](${brand.url})._`;

/** Plain text for `pickui donate`. */
export function donateText() {
  const lines = [`pickui is free and made by ${brand.team} (${brand.url}).`, '', 'Ways to support it:', `  ⭐ Star the repo     ${brand.repo}`];
  for (const d of brand.donate) lines.push(`  💜 ${d.label.padEnd(16)} ${d.address || d.url}`);
  if (brand.donate.some((d) => d.address)) lines.push('', 'Crypto transfers cannot be undone: check the network and the whole address first.');
  return lines.join('\n');
}
