import test from 'node:test';
import assert from 'node:assert/strict';
import { fidelioAuthPlugin } from './fidelio-auth.js';

function request(env, authorization, path = '/api/flights', preview = false) {
  let middleware;
  const plugin = fidelioAuthPlugin(env);
  const server = { middlewares: { use(fn) { middleware = fn; } } };
  (preview ? plugin.configurePreviewServer : plugin.configureServer)(server);
  const result = { status: null, headers: {}, next: false, body: null };
  const req = { url: path, headers: { authorization } };
  const res = {
    setHeader(key, value) { result.headers[key.toLowerCase()] = value; },
    writeHead(status, headers = {}) {
      result.status = status;
      for (const [key, value] of Object.entries(headers))
        result.headers[key.toLowerCase()] = value;
    },
    end(body) { result.body = body; },
  };
  middleware(req, res, () => { result.next = true; });
  return result;
}

const HOSTED = {
  FIDELIO_REQUIRE_AUTH: '1',
  FIDELIO_ACCESS_USER: 'fidelio',
  FIDELIO_ACCESS_PASSWORD: 'a-strong-test-password',
};
const basic = (value) => 'Basic ' + Buffer.from(value).toString('base64');

test('hosted HTTP requests reject visitors before API middleware', () => {
  const r = request(HOSTED);
  assert.equal(r.status, 401);
  assert.equal(r.next, false);
  assert.match(r.headers['www-authenticate'], /^Basic /);
  assert.equal(request(HOSTED, basic('fidelio:wrong')).status, 401);
});

test('valid credentials allow the protected app and API through', () => {
  for (const path of ['/', '/api/flights', '/src/main.js']) {
    const r = request(HOSTED, basic('fidelio:a-strong-test-password'), path);
    assert.equal(r.next, true);
    assert.equal(r.status, null);
  }
});

test('hosted deployment fails closed without credentials', () => {
  const r = request({ FIDELIO_REQUIRE_AUTH: '1' });
  assert.equal(r.status, 503);
  assert.equal(r.next, false);
});

test('Railway environment identification forces the gate', () => {
  const r = request({ RAILWAY_PROJECT_ID: 'test-railway-id' });
  assert.equal(r.status, 503);
});

test('health route is limited and exempted for platform probes', () => {
  assert.equal(request(HOSTED, undefined, '/__fidelio/healthz').status, 204);
  assert.equal(request(HOSTED, undefined, '/__fidelio/healthz2').status, 401);
});

test('preview middleware is guarded too', () => {
  assert.equal(request(HOSTED, undefined, '/api/flights', true).status, 401);
});

test('local developer use remains available without hosted mode', () => {
  assert.equal(request({}, undefined).next, true);
});
