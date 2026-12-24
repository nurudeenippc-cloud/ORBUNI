/* Cloudflare worker "orbuni-askuni": lends our server one browser. It holds no secrets and no student data.
   It only runs something after our own server has confirmed the one-time pass of that job, so nobody else can use the browser. */
const API = 'https://ytsebzdykfeiiuxbdtvr.supabase.co/functions/v1/askuni-robot';
const J = (s, o, h) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', ...h } });
export default { async fetch(req, env) {
  if (req.method !== 'POST') return J(405, { error: 'POST only' });
  let b; try { b = await req.json(); } catch { return J(400, {}); }
  if (!/^[0-9a-f-]{36}$/.test(b.id || '') || !/^[0-9a-f]{64}$/.test(b.token || '')) return J(403, { error: 'no' });
  const c = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'code', id: b.id, token: b.token }) });
  if (!c.ok) return J(403, { error: 'no' }); const j = await c.json();
  if (j.close) { if (j.session) await env.BROWSER.closeSession(j.session).catch(() => {}); return J(200, { closed: true }); }
  const o = { library: 'playwright', timeout: 115000 }; if (j.session) { o.sessionId = j.session; o.targetId = j.target; } else o.keepAlive = 60000;
  const r = await env.BROWSER.script(j.code, o), t = await r.json().catch(() => ({}));
  return J(200, { ok: r.ok, status: r.status, session: r.headers.get('cf-browser-session-id') || j.session, target: r.headers.get('cf-browser-target-id') || j.target, result: t.result, error: t.errors || t.error });
} };
