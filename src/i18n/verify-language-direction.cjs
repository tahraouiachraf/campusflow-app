const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, 'languageDirection.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const loaded = { exports: {} };
vm.runInNewContext(compiled, { module: loaded, exports: loaded.exports });
const { configureNativeDirection, languageUsesRTL } = loaded.exports;

const transitions = [
  ['fr', false, 'ar', true], ['ar', true, 'fr', true],
  ['en', false, 'ar', true], ['ar', true, 'en', true],
  ['fr', false, 'en', false], ['en', false, 'fr', false],
];
for (const [from, current, to, expectedReload] of transitions) {
  const calls = [];
  const manager = { allowRTL: value => calls.push(['allow', value]), forceRTL: value => calls.push(['force', value]) };
  const reload = configureNativeDirection(to, current, manager);
  const targetRTL = to === 'ar';
  assert.equal(reload, expectedReload, `${from} -> ${to}: reload decision`);
  assert.deepEqual(calls, [['allow', targetRTL], ['force', targetRTL]], `${from} -> ${to}: app direction overrides device locale`);
  assert.equal(languageUsesRTL(to), targetRTL, `${to}: direction mapping`);
}

const provider = fs.readFileSync(path.join(__dirname, 'LanguageProvider.tsx'), 'utf8');
const text = fs.readFileSync(path.join(__dirname, 'LanguageProvider.tsx'), 'utf8');
assert.match(provider, /await AsyncStorage\.setItem\(STORAGE_KEYS\.language, next\)[\s\S]*?setLanguage\(next\)[\s\S]*?applyLanguageDirection\(next\)/, 'persist selected locale before changing state and native direction');
assert.match(provider, /changed && !directionReloadPending\.current[\s\S]*?reloadAppAsync/, 'reload only once when the native direction changes');
assert.match(text, /\[props\.style, width, fontScale, language\]/, 'text styles recalculate when the active language changes');

console.log('Language direction checks passed: six locale transitions, device-locale override, persistence order, reload guard and text style refresh.');
