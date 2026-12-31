/* myORBUNI service worker (served as /sw.js by the edge worker).
   1. Notifications when the app is closed (unchanged).
   2. 30 Dec 2026 (owner: "it delays and does not open like Whop"): the whole app stays on the phone. /app/ and the files it names are kept as one set. Opening the app never waits
      for the internet; meanwhile the new set is fetched, and only when every file of it is there does it replace the old one, for the next opening. Nothing personal is ever kept
      here: no Supabase, no payments, no answers with a person's data. */
const V = 'v13', STATIC = 'orbuni-static-' + V, SHELL = 'orbuni-shell-1', FILES = 'orbuni-files-1', MODE = 'orbuni-mode-1';
const OFFLINE_URL = '/offline.html';
const PRECACHE = [OFFLINE_URL, '/assets/v3.css', '/assets/orb-public.css', '/assets/orb-boot.js', '/assets/brand/orbuni-mark-transparent-112.png', '/assets/brand/orbuni-mark-256.png', '/assets/brand/app-icon-192.png'];
const LATER = ['look.css', 'look.js', 'calm.css']; /* files the app asks for by itself, not written in the page */
const drop = r => { try { if (r && r.body) r.body.cancel(); } catch (e) {} }; /* an answer nobody reads keeps the line busy */
const take = (c, u) => fetch(u).then(r => r.ok ? c.put(u, r) : drop(r)).catch(() => {});
self.addEventListener('install', e => e.waitUntil(caches.open(STATIC).then(c => Promise.all(PRECACHE.map(u => take(c, u)))).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('orbuni-') && ![STATIC, SHELL, FILES, MODE].includes(k)) await caches.delete(k);
  /* 30 Dec 2026: the new assessment took the place of the old start page. A phone that still keeps the page of before forgets it, so nobody sees the old one again */
  const shell = await caches.open(SHELL), kept = await shell.match('/app/'), old = !!kept && !/__AS=1/.test(await kept.text());
  if (old) await shell.delete('/app/');
  await self.clients.claim(); /* and no more: while this runs, every request of an open page waits. The app asks for the set itself ('keep') */
  /* whoever has the old start page open this moment goes on to the new one (the address with ?n= comes from the internet, never from the phone; the new page itself never stands there) */
  for (const c of await self.clients.matchAll({ type: 'window' })) if (/\/app\/(?:\?source=pwa)?#start$/.test(c.url)) c.navigate('/app/?n=1#start').catch(() => {});
})()));
const STATIC_RE = /^\/(assets|vendor)\/|\.(?:css|js|woff2|png|jpg|jpeg|webp|svg|ico)$/i;
const isApp = u => /^\/app\/(?:index\.html)?$/.test(u.pathname) && (!u.search || /^\?source=pwa$/.test(u.search) || /^\?bye=/.test(u.search));
const named = u => /^\/(assets|vendor)\/.+\.(?:css|js)$/i.test(u.pathname) && (/[?&]v=[^&]+/.test(u.search) || /-\d+\.\d+\.\d+\.js$/.test(u.pathname));
const keepable = r => r && r.ok && r.type === 'basic' && !r.redirected && !/no-store|private/i.test(r.headers.get('cache-control') || '');

/* the set: the page + every script and style it names */
function filesOf(html) {
  const out = new Set(); let m; const re = /(?:src|href)="(\/(?:assets|vendor)\/[^"]+\.(?:js|css)(?:\?[^"]*)?)"/g;
  while ((m = re.exec(html))) out.add(m[1].replace(/&amp;/g, '&'));
  const v = (/\/assets\/claude\/x\/student\.js\?v=([0-9a-f]{8}r)/.exec(html) || [])[1];
  if (v) LATER.forEach(f => out.add('/assets/claude/x/' + f + '?v=' + v));
  return { list: [...out], v };
}
let busy = null;
function renew(given) { return busy || (busy = _renew(given).finally(() => { busy = null; })); }
async function _renew(given) {
  const r = given || await fetch('/app/', { cache: 'no-cache', credentials: 'same-origin' });
  if (!r.ok || r.redirected || !/text\/html/i.test(r.headers.get('content-type') || '')) { drop(r); return false; }
  const html = await r.clone().text(), { list, v } = filesOf(html);
  if (!v || list.length < 20) return false; /* not the page we know: never keep it */
  const shell = await caches.open(SHELL), files = await caches.open(FILES), old = await shell.match('/app/'), was = old ? await old.text() : '', same = was === html;
  const last = await files.match('/__checked'), day = !last || Date.now() - Number(await last.text()) > 432e5;
  if (same && !day) return true;
  const have = new Set((await files.keys()).map(q => { const u = new URL(q.url); return u.pathname + u.search; }));
  /* what this person has opened before (wallet, market, chat ...) comes along in the new version too */
  const extra = new Set(); for (const p of have) { const m = /^(\/assets\/claude\/x\/[a-z0-9.-]+\.(?:js|css))\?v=[0-9a-f]{8}r$/.exec(p); if (m && !list.includes(m[1] + '?v=' + v)) { list.push(m[1] + '?v=' + v); extra.add(m[1] + '?v=' + v); } }
  let ok = true; const todo = list.filter(u => !have.has(u) || (day && !/^\/assets\/claude\//.test(u)));
  const one = async u => { try {
    const x = await fetch(u, { cache: have.has(u) ? 'no-cache' : 'default', credentials: 'same-origin' });
    if (x.status === 404 && extra.has(u)) return drop(x); if (!keepable(x)) { drop(x); if (!have.has(u)) ok = false; return; } await files.put(u, x);
  } catch (e) { if (!have.has(u)) ok = false; } };
  for (let i = 0; i < todo.length; i += 8) await Promise.all(todo.slice(i, i + 8).map(one));
  if (!ok) return false; /* a release is on its way, or the line dropped: the old set stays */
  await shell.put('/app/', r); await files.put('/__checked', new Response(String(Date.now())));
  /* the page that is open now still runs the version before: its files stay until the release after this one */
  const prev = was ? filesOf(was) : { list: [], v }, now = new Set([...list, ...prev.list]); for (const q of await files.keys()) { const u = new URL(q.url), p = u.pathname + u.search; if (p === '/__checked' || now.has(p)) continue; if (/^\/assets\/claude\//.test(p) ? ![v, prev.v].includes(u.searchParams.get('v') || '') : true) await files.delete(q); }
  return true;
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // Supabase, Paystack, Whop, Turnstile, pixels: never touched
  if (req.mode === 'navigate') {
    const again = /^(no-cache|no-store)$/.test(req.cache); /* the reload button; a forced reload never comes here at all */
    if (isApp(url) && !again) { event.respondWith((async () => {
      const hit = await (await caches.open(SHELL)).match('/app/').catch(() => null);
      if (hit) { event.waitUntil(new Promise(r => setTimeout(r, 4000)).then(() => renew()).catch(() => {})); return hit; }
      return fetch(req).then(r => { if (r.ok && !r.redirected) event.waitUntil(renew(r.clone()).catch(() => {})); return r; }).catch(() => caches.match(OFFLINE_URL));
    })()); return; }
    /* the installed app on an iPhone never opens the homepage (only it writes this mark: Safari has its own, separate store) */
    if (url.pathname === '/' && !/[?&]site=1/.test(url.search) && !(req.referrer && req.referrer.startsWith(self.location.origin + '/') && !req.referrer.startsWith(self.location.origin + '/app')) && !/[?&](?:whop|paystack|reference|trxref|pkg|back|ref|reset|buy|payment|payment_id|receipt_id|paid|ask|code|classic|token_hash|connected|error|error_description)=/.test(url.search)) /* a payment or a link that comes back keeps its answer: the page itself passes it on */ { event.respondWith((async () => {
      const app = await caches.open(MODE).then(c => c.match('/app')).catch(() => null);
      return app ? Response.redirect('/app/', 302) : fetch(req).catch(() => caches.match(OFFLINE_URL));
    })()); return; }
    if (/^\/app\/$/.test(url.pathname)) event.waitUntil(renew().catch(() => {}));
    /* a reload without a line opens the kept app instead of the "no internet" page */
    event.respondWith(fetch(req).catch(async () => (isApp(url) && await (await caches.open(SHELL)).match('/app/')) || caches.match(OFFLINE_URL)));
    return;
  }
  if (req.headers.has('range') || /\.(?:mp4|webm|mov|m4v)$/i.test(url.pathname)) return; // video: let the browser stream it
  if (named(url)) { event.respondWith((async () => { const c = await caches.open(FILES); return (await c.match(req.url)) || fetch(req).then(r => { if (keepable(r)) c.put(req.url, r.clone()).catch(() => {}); return r; }); })()); return; }
  if (!STATIC_RE.test(url.pathname) || url.search) return;     // anything dynamic goes straight to the network
  if (/\.(?:css|js)$/i.test(url.pathname)) {                   // files without a version: network first, the kept copy only offline
    event.respondWith(caches.open(STATIC).then(c => fetch(req, { cache: 'no-cache' }).then(r => { if (r && r.ok && r.type === 'basic') c.put(req, r.clone()); return r; }).catch(() => c.match(req))));
    return;
  }
  event.respondWith(caches.open(STATIC).then(async c => {
    const hit = await c.match(req);
    const net = fetch(req).then(r => { if (r && r.ok && r.type === 'basic') c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
self.addEventListener('message', e => { if (e.data && e.data.orbuni === 'keep') e.waitUntil(renew().catch(() => {})); if (e.data && e.data.orbuni === 'app') e.waitUntil(caches.open(MODE).then(c => c.put('/app', new Response('1')))); });

self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (_) { try { d = { title: 'myORBUNI', body: event.data.text() }; } catch (__) {} }
  event.waitUntil(self.registration.showNotification(d.title || 'myORBUNI', {
    body: d.body || '', icon: d.icon || '/icon-192.png', badge: d.badge || '/badge-96.png', tag: 'orbuni-' + (d.tag || 'general'),
    renotify: true, requireInteraction: !!d.important, data: { url: d.url || '/', kind: d.kind || null }, timestamp: Date.now() }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  let target = (event.notification.data && event.notification.data.url) || '/'; if (target === '/') target = '/app/'; /* a message opens the portal, never the homepage */
  event.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) if (c.url.indexOf(self.registration.scope) === 0) { await c.focus(); c.postMessage({ orbuni: 'open', url: target }); return; }
    await clients.openWindow(target);
  })());
});
