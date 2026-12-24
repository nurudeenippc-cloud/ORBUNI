/* One top bar (22 Dec 2026): on every page of the team and the student portal the name sits in the middle at one size, tabs keep the face, every
   other page has a back arrow that really goes back, nothing overlaps. Usage: ONLY=admin|student [W=390] [THEME=light] node tests/one-bar.js */
const { open, waitOn } = require('./harness/browser.js');
const INJ = '<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
const role = process.env.ONLY || 'admin', W = +(process.env.W || 390), T = process.env.THEME || 'dark'; let bad = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + role + ' ' + W + ' ' + T + ': ' + t); if (!c) bad++; };
(async () => {
  const { browser, context, page: p, log } = await open(role, { width: W, height: 844 }, { inject: INJ, device: { hasTouch: true, isMobile: true } });
  await context.addInitScript(t => { localStorage.setItem('oc-app-later', String(Date.now())); localStorage.setItem('orb-push-asked', '1'); localStorage.setItem('orb-theme', t); }, T);
  await p.goto('https://myorbuni.com/app/#x/home', { waitUntil: 'domcontentloaded' }); await waitOn(p, 25000); await p.waitForTimeout(1800);
  const pages = role === 'admin' ? ['leads', 'apps', 'students', 'docs', 'finance', 'manage', 'market', 'settings'] : ['unis', 'market', 'refer'];
  if (role === 'admin') for (const k of ['enq', 'partners', 'reach', 'content']) { await p.evaluate(k => OX.go('m', k), k); await p.waitForTimeout(900); const n = await p.evaluate(() => [...document.querySelectorAll('#ox .ox-top,#ox #ox-col>.ox-h')].filter(e => e.offsetHeight > 20).length); ok(n === 1, k + ': one title, not two'); }
  for (const s of pages) {
    await p.evaluate(() => OX.go('home')); await p.waitForTimeout(450); await p.evaluate(s => OX.go(s), s); await p.waitForTimeout(650);
    const r = await p.evaluate(() => { const q = x => document.querySelector('#ox .ox-top ' + x), b = e => e && e.offsetWidth ? e.getBoundingClientRect() : null, t = q('#ox-top-t'), tb = b(t), bk = b(q('.sm-bk')), se = q('.ox-top-s'), sb = se && getComputedStyle(se).visibility !== 'hidden' ? b(se) : null, hit = bk && document.elementFromPoint(bk.left + bk.width / 2, bk.top + bk.height / 2);
      return { t: t.textContent, mid: tb && Math.abs(tb.left + tb.width / 2 - innerWidth / 2), fs: getComputedStyle(t).fontSize, op: getComputedStyle(t).opacity, bk: !!bk && !!hit && !!hit.closest('.sm-bk') && bk.width >= 36, over: !!(tb && bk && tb.left < bk.right - 2) || !!(tb && sb && tb.right > sb.left + 2), logo: !!b(q('.ox-top-logo')), me: !!b(q('.ox-top-me')) || !!b(q('.ox-top-av')), dim: OX.cur }; });
    ok(r.dim === s && r.t && r.mid !== null && r.mid <= 2 && r.fs === '17px' && r.op === '1' && !r.over && !r.logo && !r.me && r.bk, s + ': "' + r.t + '" in the middle, back arrow, nothing in the way' + (r.bk ? '' : ' (no back)'));
    await p.locator('#ox .ox-top .sm-bk').tap(); await p.waitForTimeout(800); ok(await p.evaluate(() => OX.cur === 'home' && !OX.el.classList.contains('sub')), s + ': back returns to where I was');
  }
  // opened straight from a link: back still leads somewhere
  await p.goto('https://myorbuni.com/app/?a=1#x/' + pages[0], { waitUntil: 'domcontentloaded' }); await waitOn(p, 25000); await p.waitForTimeout(1500); await p.locator('#ox .ox-top .sm-bk').tap(); await p.waitForTimeout(1100); ok(await p.evaluate(() => !!OX.el && OX.cur === 'home'), 'opened from a link: back goes to Home');
  if (role === 'admin') { await p.evaluate(() => OX.go('leads')); await p.waitForTimeout(900); ok(await p.evaluate(() => { const f = document.querySelector('#ox .ta-feed article,#ox [data-lead],#ox .ox-c article'); return !f || f.getBoundingClientRect().top < 260; }), 'the first lead is near the top, not under notices'); }
  const er = log.errors.filter(e => /PAGEERR/.test(e)); ok(!er.length, 'no errors ' + er.slice(0, 2).join(' ')); await browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.slice(0, 300)); process.exit(1); });
