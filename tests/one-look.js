/* One look (22 Dec 2026): counts the different shapes in use on every page of a portal, so "a bunch of templates" shows as numbers.
   Usage: ONLY=admin|student|partner [W=390] node tests/one-look.js */
const { open, waitOn } = require('./harness/browser.js');
const INJ = '<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
const role = process.env.ONLY || 'admin', W = +(process.env.W || 390);
const SEC = { admin: ['home', 'leads', 'apps', 'students', 'docs', 'finance', 'manage', 'market', 'settings', 'alerts', 'spaces', 'find'], student: ['home', 'journey', 'space', 'library', 'unis', 'market', 'refer'], partner: ['overview', 'students', 'updates', 'wallet', 'spaces', 'progs', 'market'] };
(async () => {
  const { browser, context, page: p } = await open(role, { width: W, height: 844 }, { inject: INJ, device: { hasTouch: true, isMobile: true } });
  await context.addInitScript(() => { for (const k of ['orb-push-asked', 'orb-tour-done', 'p3-tour-v1']) localStorage.setItem(k, '1'); localStorage.setItem('oc-app-later', String(Date.now())); });
  await p.goto('https://myorbuni.com/app/#x/home', { waitUntil: 'domcontentloaded' }); await waitOn(p, 25000); await p.waitForTimeout(1500); const all = { btn: {}, h: {}, search: {}, tabs: {}, pad: {}, chip: {} };
  for (const s of SEC[role]) {
    const r = await p.evaluate(async s => {
      const w = t => new Promise(r => setTimeout(r, t)); OX.go(s); await w(1100); document.querySelectorAll('#oc-push,.oc-tip').forEach(x => x.remove()); const o = { btn: [], h: [], search: [], tabs: [], pad: [], chip: [] }, vis = e => e.offsetWidth > 0 && e.getClientRects().length && !e.closest('[aria-hidden=true],.ox-tabs,.ox-top'), nm = e => '.' + String(e.className.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join('.');
      document.querySelectorAll('#ox-col button,#ox-col a').forEach(e => { if (!vis(e)) return; const c = getComputedStyle(e), t = e.textContent.trim(); if (!t || e.offsetWidth < 44 || e.offsetHeight > 64) return; const bg = c.backgroundColor, solid = !/rgba\(0, 0, 0, 0\)|transparent/.test(bg), line = parseFloat(c.borderTopWidth) > 0 && !/rgba\(0, 0, 0, 0\)/.test(c.borderTopColor); if (!solid && !line) return; const k = [e.offsetHeight + 'h', Math.min(99, Math.round(parseFloat(c.borderTopLeftRadius))) + 'r', c.fontSize + '/' + c.fontWeight, solid ? 'fill' : 'line'].join(' '); o[e.closest('[role=tablist],.oc-seg,.cx-f,[class*=chip]') ? 'chip' : 'btn'].push([k, s + ' ' + nm(e) + ' "' + t.slice(0, 16) + '"']); });
      document.querySelectorAll('#ox-col h1,#ox-col h2,#ox-col h3').forEach(e => { if (vis(e) && e.textContent.trim()) { const c = getComputedStyle(e); o.h.push([c.fontSize + '/' + c.fontWeight, s + ' ' + e.tagName + nm(e) + ' "' + e.textContent.trim().slice(0, 18) + '"']); } });
      document.querySelectorAll('#ox-col input[type=search]').forEach(e => { const b = [e, e.parentElement, e.parentElement.parentElement].find(x => parseFloat(getComputedStyle(x).borderTopLeftRadius) > 4) || e; if (vis(b)) { const c = getComputedStyle(b); o.search.push([b.offsetHeight + 'h ' + Math.min(99, Math.round(parseFloat(c.borderTopLeftRadius))) + 'r ' + getComputedStyle(e).fontSize + ' left' + Math.round(b.getBoundingClientRect().left), s + ' ' + nm(b)]); } });
      return o;
    }, s); for (const k in r) r[k].forEach(([a, b]) => (all[k][a] = all[k][a] || []).push(b));
  }
  for (const k of ['btn', 'chip', 'h', 'search']) { const L = Object.entries(all[k]).sort((a, b) => b[1].length - a[1].length); console.log('\n== ' + role + ' ' + k + ': ' + L.length + ' kinds'); L.forEach(([a, b]) => console.log(String(b.length).padStart(3) + ' × ' + a + '   ' + [...new Set(b)].slice(0, 3).join(' | '))); }
  await browser.close();
})().catch(e => { console.log('✗ ' + e.message); process.exit(1); });
