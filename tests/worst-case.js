/* The most awkward real people we could meet (break-ui skill, 22 Dec 2026): very long names and emails, one letter, emoji, Arabic, missing details,
   0 / 1 / 1,284 of something. Nothing may leave the screen, no face may be squashed, no "undefined". Usage: ONLY=student|partner|admin [W=320] node tests/worst-case.js */
if (!process.env.PLAIN) process.env.WORST = '1';
const { open, waitOn } = require('./harness/browser.js');
const INJ = '<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
const role = process.env.ONLY || 'student', W = +(process.env.W || 320), H = W < 700 ? 640 : 900; let bad = 0;
const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + role + ' ' + W + ': ' + t); if (!c) bad++; };
const SEC = { student: ['home', 'journey', 'space', 'library', 'unis', 'market', 'refer', 'more'], partner: ['overview', 'students', 'updates', 'wallet', 'spaces', 'apps', 'progs', 'market', 'profile', 'home', 'more'], admin: ['home', 'leads', 'apps', 'students', 'docs', 'spaces', 'alerts', 'finance', 'manage', 'market', 'settings', 'find'] };
(async () => {
  const m = W < 1000, { browser, context, page: p, log } = await open(role, { width: W, height: H }, { inject: INJ, device: { hasTouch: m, isMobile: m } });
  await context.addInitScript(() => { localStorage.setItem('oc-app-later', String(Date.now())); localStorage.setItem('orb-push-asked', '1'); localStorage.setItem('orb-tour-done', '1'); localStorage.setItem('p3-tour-v1', '1'); }); if (process.env.THEME) await context.addInitScript(t => { localStorage.setItem('orb-theme', t); localStorage.setItem('ox-theme', t); }, process.env.THEME);
  await p.goto('https://myorbuni.com/app/#x/home', { waitUntil: 'domcontentloaded' }); await waitOn(p, 25000); await p.waitForTimeout(2200);
  const have = await p.evaluate(() => Object.keys((OX.R && OX.R.byId) || {}));
  for (const s of SEC[role].filter(x => have.includes(x) || x === 'more')) {
    const r = await p.evaluate(async s => {
      const w = t => new Promise(r => setTimeout(r, t)); document.querySelectorAll('#oc-push,#oc-story,.oc-tip,#p3-tour').forEach(x => x.remove()); try { OX.closeSheet(true); } catch (e) {}
      if (document.querySelector('#ox-stack>.om-page+.om-page')) { history.back(); await w(500); } OX.go(s); await w(1500);
      const root = document.querySelector('#ox-stack>.om-page:last-child') || document.getElementById('ox'), out = [], sq = [], vw = innerWidth;
      const clipped = e => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) { const o = getComputedStyle(q); if (/auto|scroll|hidden|clip/.test(o.overflowX)) { const b = q.getBoundingClientRect(); if (b.right <= vw + 1) return /auto|scroll/.test(o.overflowX) || q.scrollWidth <= q.clientWidth + 1 ? 1 : 2; } } return 0; };
      root.querySelectorAll('*').forEach(e => { const b = e.getBoundingClientRect(); if (!b.width || !b.height || b.bottom < 0) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
        const id = e.tagName + '.' + String(e.className.baseVal ?? e.className).split(' ').slice(0, 3).join('.');
        if (b.right > vw + 2 && b.left < vw && cs.position !== 'absolute' && !clipped(e)) out.push(id + ' ' + Math.round(b.left) + '-' + Math.round(b.right));
        if (/(^|\s)(ox-av|p3-av|rf-av|oxm-av)(\s|$)/.test(String(e.className)) && Math.abs(b.width - b.height) > 3) sq.push(id + ' ' + Math.round(b.width) + 'x' + Math.round(b.height));
        if (/^(BUTTON|A)$/.test(e.tagName) && b.left < vw && b.right > vw + 6 && clipped(e) === 2) out.push('button cut ' + id + ' "' + e.textContent.trim().slice(0, 24) + '" ' + Math.round(b.right)); });
      const t = root.innerText; return { wide: document.documentElement.scrollWidth - vw, out: [...new Set(out)].slice(0, 6), sq: [...new Set(sq)].slice(0, 5), junk: (t.match(/.{0,18}\b(undefined|NaN|null|\[object)\b.{0,18}/) || [])[0], tall: [...document.querySelectorAll('.ox-tabs .ox-nb')].filter(e => e.offsetHeight > 24 || e.scrollHeight > e.offsetHeight + 3).map(e => e.textContent)[0], one: (t.match(/\b1 (members|students|messages|documents|friends|applications|partners|posts|people|leads|replies|likes|universities|programmes)\b/) || [])[0] };
    }, s);
    if (process.env.SHOT) await p.screenshot({ path: __dirname + '/out/' + (process.env.PLAIN ? 'pl-' : 'wc-') + role + '-' + W + '-' + s + '.png' });
    if (role === 'partner' && s === 'more' && W < 1000) r.out = []; /* the menu slides the page aside on purpose */
    ok(r.wide <= 1 && !r.out.length, s + ': nothing leaves the screen ' + (r.wide > 1 ? 'page +' + r.wide + ' ' : '') + r.out.join(' | '));
    if (r.tall) ok(false, s + ': the number on a tab stays on one line "' + r.tall + '"'); if (r.sq.length) ok(false, s + ': faces stay round ' + r.sq.join(' | ')); if (r.junk) ok(false, s + ': no broken words "' + r.junk + '"'); if (r.one) ok(false, s + ': "' + r.one + '"');
  }
  const er = log.errors.filter(e => /PAGEERR/.test(e)); ok(!er.length, 'no errors ' + er.slice(0, 2).join(' '));
  await browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message); process.exit(1); });
