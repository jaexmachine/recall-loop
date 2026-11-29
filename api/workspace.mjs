import { gunzipSync, gzipSync } from 'node:zlib';
import { createRequestSupabase, getAuthConfig, hasSameOrigin, readRequestBody, sendJson } from './_supabase.mjs';

export const config = { api: { bodyParser: false } };
const MAX_COMPRESSED_BYTES = 4 * 1024 * 1024;
const MAX_WORKSPACE_BYTES = 40 * 1024 * 1024;

function validWorkspace(value) {
  return !!value && typeof value === 'object' && (value.version === 1 || value.version === 2) && Array.isArray(value.subjects) && value.subjects.length <= 500 && value.subjects.every((subject) => subject && typeof subject.id === 'string' && typeof subject.name === 'string' && subject.name.length <= 500 && Array.isArray(subject.files) && subject.files.length <= 5000 && subject.files.every((file) => file && typeof file.id === 'string' && typeof file.name === 'string' && typeof file.text === 'string' && file.text.length <= 12_000_000 && (file.role === 'source' || file.role === 'questions')));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const config = getAuthConfig();
  if (!config) return sendJson(res, 503, { configured: false, error: 'Account sync is not configured yet.' });
  const supabase = createRequestSupabase(req, res, config);
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return sendJson(res, 401, { error: 'Sign in to sync your workspace.' });

    if (req.method === 'GET') {
      const { data, error } = await supabase.from('workspace_snapshots').select('snapshot, updated_at').eq('user_id', user.id).maybeSingle();
      if (error) return sendJson(res, 503, { error: 'Could not load your saved workspace.' });
      if (!data) return sendJson(res, 200, { workspace: null });
      const body = gzipSync(JSON.stringify({ workspace: data.snapshot, updatedAt: data.updated_at }));
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      return res.end(body);
    }

    if (req.method === 'PUT') {
      if (!hasSameOrigin(req, config)) return sendJson(res, 403, { error: 'Request origin was not allowed.' });
      const raw = await readRequestBody(req, MAX_COMPRESSED_BYTES);
      const decoded = (req.headers['content-type'] || '').includes('application/gzip')
        ? gunzipSync(raw, { maxOutputLength: MAX_WORKSPACE_BYTES })
        : raw;
      if (decoded.byteLength > MAX_WORKSPACE_BYTES) return sendJson(res, 413, { error: 'Workspace exceeds the account sync limit.' });
      let payload;
      try { payload = JSON.parse(decoded.toString('utf8')); }
      catch { return sendJson(res, 400, { error: 'Workspace data was not valid.' }); }
      if (!validWorkspace(payload)) return sendJson(res, 422, { error: 'Workspace data is incomplete or too large.' });
      const updatedAt = new Date().toISOString();
      const { error } = await supabase.from('workspace_snapshots').upsert({ user_id: user.id, snapshot: payload, updated_at: updatedAt }, { onConflict: 'user_id' });
      if (error) return sendJson(res, 503, { error: 'Could not save your workspace to your account.' });
      return sendJson(res, 200, { saved: true, updatedAt });
    }

    res.setHeader('Allow', 'GET, PUT');
    return sendJson(res, 405, { error: 'Workspace action is not available.' });
  } catch (error) {
    const tooLarge = error?.code === 'ERR_BUFFER_TOO_LARGE' || error?.message === 'Request is too large.';
    return sendJson(res, tooLarge ? 413 : 500, { error: tooLarge ? 'Workspace exceeds the account sync limit.' : 'Could not sync your workspace. Try again.' });
  }
}

