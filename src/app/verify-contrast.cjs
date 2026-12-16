const fs = require('fs');
const source = fs.readFileSync('src/theme/tokens.ts', 'utf8');
const match = source.match(/export const colors = (\{[\s\S]*?\n\} as const);/);
if (!match) throw new Error('Theme color tokens not found');
const tokens = Function('return (' + match[1].replace(/ as const/g, '') + ')')();
function luminance(hex) {
  const rgb = hex.replace('#', '').match(/.{2}/g).map(v => parseInt(v, 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function ratio(foreground, background) {
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
let failed = false;
function assertPair(mode, label, foreground, background, minimum) {
  const value = ratio(foreground, background);
  console.log(`${mode} ${label}: ${value.toFixed(2)}:1 (min ${minimum}:1)`);
  if (value < minimum) failed = true;
}
for (const [mode, p] of Object.entries(tokens)) {
  for (const surfaceName of ['background', 'surface', 'surfaceElevated', 'surfaceMuted', 'inputBackground']) {
    for (const textName of ['textPrimary', 'textSecondary', 'textMuted']) assertPair(mode, `${textName}/${surfaceName}`, p[textName], p[surfaceName], 4.5);
  }
  assertPair(mode, 'placeholder/surface search field', p.placeholder, p.surface, 4.5);
  assertPair(mode, 'placeholder/input background', p.placeholder, p.inputBackground, 4.5);
  assertPair(mode, 'menu icon/primary soft surface', p.primary, p.primarySoft, 3);
  assertPair(mode, 'menu destructive icon/destructive soft surface', p.dangerIcon, p.dangerIconSoft, 3);
  assertPair(mode, 'control border/surface', p.controlBorder, p.surface, 3);
  assertPair(mode, 'control border/input background', p.controlBorder, p.inputBackground, 3);
  for (const surfaceName of ['surface', 'surfaceElevated', 'surfaceMuted', 'inputBackground']) {
    for (const semantic of ['primary', 'success', 'warning', 'danger', 'info']) assertPair(mode, `${semantic}/${surfaceName} graphic`, p[semantic], p[surfaceName], 3);
  }
  for (const semantic of ['success', 'warning', 'danger', 'info']) {
    const soft = p[`${semantic}Soft`];
    assertPair(mode, `${semantic}/${semantic}Soft badge text`, p[semantic], soft, 4.5);
    const foreground = semantic === 'danger' ? p.onDanger : p.onPrimary;
    assertPair(mode, `${semantic} solid badge text`, foreground, p[semantic], 4.5);
  }
  assertPair(mode, 'onPrimary/primary selected control', p.onPrimary, p.primary, 4.5);
}
for (const color of ['#047857', '#065F46', '#064E3B']) assertPair('brand button', `onBrand/${color}`, tokens.light.onBrand, color, 4.5);
const themeSource = fs.readFileSync('src/theme.ts', 'utf8');
const headerMatch = themeSource.match(/gradient: \[colors\.light\.primary, colors\.light\.primaryDark\] as const, text: colors\.dark\.textPrimary, muted: '([^']+)'[\s\S]*?accent: '([^']+)'/);
if (!headerMatch) throw new Error('Dark header palette not found');
assertPair('dark header', 'muted text/brand surface', headerMatch[1], tokens.light.primary, 4.5);
assertPair('dark header', 'accent icon/brand surface', headerMatch[2], tokens.light.primary, 3);
const featureMatch = source.match(/export const featureColors = (\{[\s\S]*?\n\} as const);/);
if (!featureMatch) throw new Error('Feature color tokens not found');
const featureTokens = Function('colors', 'return (' + featureMatch[1].replace(/ as const/g, '') + ')')(tokens);
for (const [feature, pair] of Object.entries(featureTokens)) {
  for (const mode of ['light', 'dark']) assertPair(`${mode} feature ${feature}`, 'foreground/background icon', pair[mode].foreground, pair[mode].background, 3);
}
if (failed) process.exit(1);
