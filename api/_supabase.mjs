import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr';

export function getAuthConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  const appUrl = process.env.APP_URL;
  if (!url || !key || !appUrl) return null;
  try {
    const parsedAppUrl = new URL(appUrl);
    if (!['http:', 'https:'].includes(parsedAppUrl.protocol)) return null;
    return { url, key, appUrl: parsedAppUrl.origin, secure: parsedAppUrl.protocol === 'https:' };
  } catch {
    return null;
  }
}

export function createRequestSupabase(req, res, config) {
  let requestCookies = parseCookieHeader(req.headers.cookie || '');
  const cookieOptions = { path: '/', sameSite: 'lax', secure: config.secure, httpOnly: true };
  return createServerClient(config.url, config.key, {
    auth: { flowType: 'pkce', autoRefreshToken: false, detectSessionInUrl: false, persistSession: true },
    cookieOptions,
    cookies: {
      getAll() {
        return requestCookies;
      },
      setAll(cookiesToSet, cacheHeaders = {}) {
        const nextCookies = new Map(requestCookies.map(({ name, value }) => [name, value]));
        for (const { name, value, options = {} } of cookiesToSet) {
          if (options.maxAge === 0 || (options.expires && new Date(options.expires).getTime() <= Date.now())) nextCookies.delete(name);
          else nextCookies.set(name, value);
        }
        requestCookies = [...nextCookies].map(([name, value]) => ({ name, value }));
        const previous = res.getHeader('Set-Cookie');
        const values = Array.isArray(previous) ? previous : previous ? [previous] : [];
        const serialized = cookiesToSet.map(({ name, value, options = {} }) => serializeCookieHeader(name, value, { ...cookieOptions, ...options, httpOnly: true, secure: config.secure, sameSite: 'lax', path: '/' }));
        res.setHeader('Set-Cookie', [...values, ...serialized]);
        res.setHeader('Cache-Control', 'private, no-store');
        for (const [name, value] of Object.entries(cacheHeaders)) res.setHeader(name, value);
      },
    },
  });
}

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');
  res.end(JSON.stringify(payload));
}

export function hasSameOrigin(req, config) {
  const origin = req.headers.origin;
  if (!origin) return false;
  const allowed = [config.appUrl, ...(process.env.ALLOWED_APP_ORIGINS || '').split(',').map((value) => value.trim()).filter(Boolean)];
  return allowed.includes(origin);
}

export async function readRequestBody(req, limit = 4 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('Request is too large.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

