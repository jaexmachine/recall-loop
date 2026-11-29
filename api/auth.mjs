import { createRequestSupabase, getAuthConfig, hasSameOrigin, sendJson } from './_supabase.mjs';

const callbackPath = '/api/auth?action=callback';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const config = getAuthConfig();
  if (!config) return sendJson(res, 503, { configured: false, error: 'Account sign-in is not configured yet.' });
  const action = new URL(req.url || '/', config.appUrl).searchParams.get('action');
  const supabase = createRequestSupabase(req, res, config);
  const redirectTo = `${config.appUrl}${callbackPath}`;

  try {
    if (action === 'google' && req.method === 'GET') {
      const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true } });
      if (error || !data.url) return sendJson(res, 503, { error: 'Google sign-in could not be started.' });
      res.statusCode = 302;
      res.setHeader('Location', data.url);
      return res.end();
    }

    if (action === 'email' && req.method === 'POST') {
      if (!hasSameOrigin(req, config)) return sendJson(res, 403, { error: 'Request origin was not allowed.' });
      const { email } = req.body || {};
      if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return sendJson(res, 400, { error: 'Enter a valid email address.' });
      const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirectTo, shouldCreateUser: true } });
      if (error) return sendJson(res, 400, { error: 'Could not send a sign-in link. Check the address and try again.' });
      return sendJson(res, 200, { sent: true });
    }

    if (action === 'callback' && req.method === 'GET') {
      const requestUrl = new URL(req.url || '/', config.appUrl);
      const code = requestUrl.searchParams.get('code');
      if (!code || code.length > 2048) {
        res.statusCode = 302;
        res.setHeader('Location', `${config.appUrl}/?auth_error=link`);
        return res.end();
      }
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      res.statusCode = 302;
      res.setHeader('Location', error ? `${config.appUrl}/?auth_error=link` : `${config.appUrl}/?signed_in=1`);
      return res.end();
    }

    if (action === 'session' && req.method === 'GET') {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) return sendJson(res, 200, { configured: true, user: null });
      return sendJson(res, 200, { configured: true, user: { id: user.id, email: user.email || '' } });
    }

    if (action === 'signout' && req.method === 'POST') {
      if (!hasSameOrigin(req, config)) return sendJson(res, 403, { error: 'Request origin was not allowed.' });
      const { error } = await supabase.auth.signOut();
      if (error) return sendJson(res, 500, { error: 'Could not sign out. Try again.' });
      return sendJson(res, 200, { signedOut: true });
    }

    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'This account action is not available.' });
  } catch {
    return sendJson(res, 500, { error: 'Account sign-in could not be completed. Try again.' });
  }
}

