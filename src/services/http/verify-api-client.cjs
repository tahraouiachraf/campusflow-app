const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');

const sourcePath = path.join(__dirname, 'apiClient.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const loaded = new Module(sourcePath, module);
loaded.filename = sourcePath;
loaded.paths = Module._nodeModulePaths(path.dirname(sourcePath));
loaded._compile(output, sourcePath);
const { apiRequest, ApiCancellationError, ApiTimeoutError, API_REQUEST_TIMEOUT_MS } = loaded.exports;

class FakeXHR {
  static latest;
  static requests = [];
  status = 200;
  responseText = '{"data":{"ok":true}}';
  timeout = 0;
  abortCount = 0;
  headers = {};
  open(method, url) { this.method = method; this.url = url; }
  setRequestHeader(key, value) { this.headers[key] = value; }
  send() { FakeXHR.latest = this; FakeXHR.requests.push(this); }
  abort() { this.abortCount += 1; this.onabort?.(); }
}

async function run() {
  global.XMLHttpRequest = FakeXHR;
  const controller = new AbortController();
  const pending = apiRequest('https://school.example', '/schools/a/messages', 'secret-token', { signal: controller.signal });
  const xhr = FakeXHR.latest;
  assert.equal(xhr.timeout, API_REQUEST_TIMEOUT_MS, 'central timeout is applied');
  assert.equal(xhr.headers.Authorization, 'Bearer secret-token', 'auth header is attached to request only');
  controller.abort();
  await assert.rejects(pending, ApiCancellationError);
  assert.equal(xhr.abortCount, 1, 'cancellation aborts the native request');
  assert.equal(xhr.onload, null, 'event handlers are detached after cancellation');

  const previousScope = new AbortController();
  const previousRequest = apiRequest('https://school.example', '/students?year=old', undefined, { signal: previousScope.signal });
  const previousXhr = FakeXHR.latest;
  const currentRequest = apiRequest('https://school.example', '/students?year=current');
  const currentXhr = FakeXHR.latest;
  previousScope.abort();
  currentXhr.responseText = '{"data":{"scope":"current"}}';
  currentXhr.onload();
  assert.deepEqual(await currentRequest, { scope: 'current' }, 'current scope response is accepted');
  previousXhr.onload?.();
  await assert.rejects(previousRequest, ApiCancellationError, 'obsolete scope response cannot win the race');

  const preAborted = new AbortController();
  preAborted.abort();
  await assert.rejects(apiRequest('https://school.example', '/private', undefined, { signal: preAborted.signal }), ApiCancellationError);

  const timeout = apiRequest('https://school.example', '/slow');
  FakeXHR.latest.ontimeout();
  await assert.rejects(timeout, ApiTimeoutError);

  const success = apiRequest('https://school.example', '/ok');
  FakeXHR.latest.onload();
  assert.deepEqual(await success, { ok: true });

  const failure = apiRequest('https://school.example', '/invalid');
  FakeXHR.latest.status = 422;
  FakeXHR.latest.responseText = '{"message":"Private validation detail"}';
  FakeXHR.latest.onload();
  await assert.rejects(failure, error => error.status === 422 && error.message === 'Private validation detail');

  console.log('API client checks passed: timeout, abort, stale response, listener cleanup, success, HTTP error (11 assertions).');
}

run().catch(error => { console.error(error); process.exitCode = 1; });
