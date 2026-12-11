const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');

const sourcePath = path.join(__dirname, 'authenticationRules.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const loaded = new Module(sourcePath, module);
loaded.filename = sourcePath;
loaded.paths = Module._nodeModulePaths(path.dirname(sourcePath));
loaded._compile(output, sourcePath);
const { validateCredentials, loginErrorKey, sessionRestoreErrorKey } = loaded.exports;

assert.deepEqual(validateCredentials('', ''), {
  username: 'Identifiant obligatoire',
  password: 'Mot de passe obligatoire',
});
assert.deepEqual(validateCredentials('  ', ' '), { username: 'Identifiant obligatoire' });
assert.deepEqual(validateCredentials('lin.demo', ' a '), {});
assert.equal(loginErrorKey(401), 'Identifiant ou mot de passe incorrect.');
assert.equal(loginErrorKey(422), 'Identifiant ou mot de passe incorrect.');
assert.equal(loginErrorKey(0, 'timeout'), 'La connexion a expiré. Vérifiez votre réseau puis réessayez.');
assert.equal(loginErrorKey(408), 'La connexion a expiré. Vérifiez votre réseau puis réessayez.');
assert.equal(loginErrorKey(504), 'La connexion a expiré. Vérifiez votre réseau puis réessayez.');
assert.equal(loginErrorKey(403), 'Accès refusé. Vérifiez les autorisations de votre compte.');
assert.equal(loginErrorKey(503), 'Le service est temporairement indisponible. Veuillez réessayer.');
assert.equal(sessionRestoreErrorKey(401), 'Votre session a expiré. Veuillez vous reconnecter.');
assert.equal(sessionRestoreErrorKey(0), 'Impossible de vérifier votre session. Vérifiez votre connexion Internet.');
assert.equal(sessionRestoreErrorKey(403), 'Impossible de vérifier votre session. Veuillez vous reconnecter.');
assert.equal(sessionRestoreErrorKey(503), 'Le service est temporairement indisponible. Veuillez réessayer.');

console.log('14 assertions auth/session passées.');
