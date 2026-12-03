import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Authenticate *every* HTTP request to hosted Fidelio, including API routes,
 * before the local-first providers can handle it. No credentials are checked
 * into source control; configure them in Railway service variables.
 */
export function fidelioAuthPlugin(env = process.env) {
  const required = env.FIDELIO_REQUIRE_AUTH === '1' ||
    Boolean(env.RAILWAY_PROJECT_ID || env.RAILWAY_ENVIRONMENT_ID);
  const user = String(env.FIDELIO_ACCESS_USER ?? '');
  const password = String(env.FIDELIO_ACCESS_PASSWORD ?? '');

  const same = (left, right) => {
    const digest = (value) => createHash('sha256').update(value).digest();
    return timingSafeEqual(digest(left), digest(right));
  };

  const authenticate = (header) => {
    if (typeof header !== 'string' || header.length > 2048 ||
        !/^Basic [A-Za-z0-9+/]+={0,2}$/i.test(header)) return false;
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const separator = decoded.indexOf(':');
    return separator !== -1 &&
      same(decoded.slice(0, separator), user) &&
      same(decoded.slice(separator + 1), password);
  };

  const middleware = (req, res, next) => {
    if (!required) return next();
    if ((req.url || '').split('?')[0] === '/__fidelio/healthz') {
      res.writeHead(200, { 'Cache-Control': 'no-store' });
      return res.end();
    }
    res.setHeader('Cache-Control', 'no-store');
    if (!user || !password) {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Fidelio: hosted authentication is not configured.');
    }
    if (authenticate(req.headers.authorization)) return next();
    res.writeHead(401, {
      'Content-Type': 'text/plain; charset=utf-8',
      'WWW-Authenticate': 'Basic realm="FIDELIO Global Intelligence", charset="UTF-8"',
    });
    return res.end('Authentication required.');
  };

  return {
    name: 'fidelio-hosted-access',
    enforce: 'pre',
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}
