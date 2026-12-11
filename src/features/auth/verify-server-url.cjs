const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');

const file = path.join(__dirname, 'serverUrlRules.ts');
const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const loaded = new Module(file, module);
loaded.filename = file;
loaded.paths = Module._nodeModulePaths(path.dirname(file));
loaded._compile(js, file);
const { isAllowedServerUrl } = loaded.exports;

assert.equal(isAllowedServerUrl('https://campusflow.ma'), true);
assert.equal(isAllowedServerUrl('http://campusflow.local', false), false);
assert.equal(isAllowedServerUrl('http://campusflow.local', true), true);
assert.equal(isAllowedServerUrl('ftp://campusflow.ma', true), false);
assert.equal(isAllowedServerUrl('https://user:pass@campusflow.ma'), false);
assert.equal(isAllowedServerUrl('https://'), false);
assert.equal(isAllowedServerUrl('not a URL', true), false);
assert.equal(isAllowedServerUrl('https://user@campusflow.ma'), false);

console.log('Server URL security checks passed (8 assertions).');
