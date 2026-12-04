// WCAG contrast audit for the frozen design tokens.
// Usage: node scripts/check-contrast.mjs
// Reads src/styles.css, computes contrast ratios for the pairs that carry text
// or essential UI, and exits non-zero on a failure. No dependencies.

import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

function tokens(blockSelector) {
  const escaped = blockSelector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'm').exec(css);
  if (!block) throw new Error(`selector not found: ${blockSelector}`);
  const out = {};
  for (const match of block[1].matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    out[match[1]] = match[2];
  }
  return out;
}

function rgb(hex) {
  return [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
}

function luminance(hex) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const PALETTES = ['teal', 'indigo', 'plum', 'forest'];

const PAIRS = [
  ['ink', 'paper', 4.5],
  ['ink-2', 'paper', 4.5],
  ['muted', 'paper', 4.5],
  ['ink', 'surface', 4.5],
  ['ink-2', 'surface', 4.5],
  ['muted', 'surface', 4.5],
  ['ink-2', 'surface-2', 4.5],
  ['muted', 'surface-2', 4.5],
  ['accent', 'surface', 4.5],
  ['accent', 'paper', 4.5],
  ['accent-ink', 'accent', 4.5],
  ['accent-ink', 'accent-2', 4.5],
  ['accent', 'accent-soft', 4.5],
  ['ok', 'ok-soft', 4.5],
  ['warn', 'warn-soft', 4.5],
  ['err', 'err-soft', 4.5],
  ['info', 'info-soft', 4.5],
  ['control-line', 'surface', 3.0],
  ['control-line', 'paper', 3.0],
];

let failures = 0;
const sets = [{ name: 'light', selector: ':root', palette: '' }, { name: 'dark', selector: '[data-theme="dark"]', palette: '' }];
for (const palette of PALETTES) {
  sets.push({ name: `light/${palette}`, selector: ':root', palette });
  sets.push({ name: `dark/${palette}`, selector: '[data-theme="dark"]', palette });
}

for (const { name, selector, palette: paletteName } of sets) {
  const theme = { ...tokens(selector) };
  if (paletteName) {
    Object.assign(theme, tokens(`[data-palette="${paletteName}"]`));
    if (selector.includes('dark')) {
      Object.assign(theme, tokens(`[data-theme="dark"][data-palette="${paletteName}"]`));
    }
  }
  console.log(`\n${name}`);
  for (const [fg, bg, min] of PAIRS) {
    if (!theme[fg] || !theme[bg]) {
      console.log(`  ${fg.padEnd(10)} on ${bg.padEnd(9)}  MISSING TOKEN`);
      failures += 1;
      continue;
    }
    const value = ratio(theme[fg], theme[bg]);
    const ok = value >= min;
    if (!ok) failures += 1;
    console.log(
      `  ${fg.padEnd(10)} on ${bg.padEnd(9)}  ${value.toFixed(2)}:1  min ${min}  ${ok ? 'PASS' : 'FAIL'}`,
    );
  }
}

console.log(`\n${failures === 0 ? 'ALL PASS' : `${failures} FAILURE(S)`}`);
process.exit(failures === 0 ? 0 : 1);
