/* A page opened from halfway down shows its title and back arrow at once, and Back returns to the same place. All portals, phone, tablet, laptop.
   Usage: node tests/page-on-top.js <student|partner|admin> */
const { open, waitOn } = require('./harness/browser.js');
const INJ = '<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
const role = process.argv[2] || process.env.ONLY || 'student'; let bad = 0;
const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) bad++; };
async function one(W, H) {
  const m = W < 1000, n = role + ' ' + W + ': ';
  const { browser, context, page: p } = await open(role, { width: W, height: H }, { inject: INJ, device: { hasTouch: m, isMobile: m } });
  await context.addInitScript(() => { localStorage.setItem('oc-app-later', String(Date.now())); localStorage.setItem('orb-push-asked', '1'); localStorage.setItem('orb-tour-done', '1'); });
  await p.goto('https://myorbuni.com/app/#x/home', { waitUntil: 'domcontentloaded' }); await waitOn(p, 25000); await p.waitForTimeout(2200);
  const a = await p.evaluate(async () => {
    const w = t => new Promise(r => setTimeout(r, t)), top = () => document.querySelector('#ox-stack>.om-page:last-child');
    document.querySelectorAll('#oc-push,#oc-story,.oc-tip').forEach(x => x.remove()); document.documentElement.style.scrollBehavior = 'auto';
    scrollTo({ top: 400, behavior: 'instant' }); await w(400); const y0 = scrollY;
    OX.push('Hello test', '<div style="height:2200px">x</div>'); await w(650); await Promise.all(top().getAnimations().map(x => x.finished.catch(() => 0)));
    const q = top(), h = q.querySelector('.ox-h').getBoundingClientRect(), b = q.querySelector('.ox-ib').getBoundingClientRect(), s = document.getElementById('ox-stack').getBoundingClientRect(), r = q.getBoundingClientRect();
    q.scrollTop = 99999; await w(150); const end = q.querySelector('.ox-c').getBoundingClientRect().bottom;
    history.back(); await w(900);
    return { y0, head: h.y, back: b.y, dx: Math.abs(s.left - r.left) + Math.abs(s.width - r.width), end: end - innerHeight, y1: scrollY, left: document.querySelectorAll('#ox-stack>.om-page').length };
  });
  ok(a.head >= 0 && a.back >= 0 && a.back < 80, n + 'title and back arrow in view');
  ok(a.dx < 2, n + 'the page covers exactly its column'); ok(a.end < 2, n + 'its last line can be reached');
  ok(a.left === 1 && Math.abs(a.y1 - a.y0) < 30, n + 'Back returns to the same place (' + Math.round(a.y0) + ' > ' + Math.round(a.y1) + ')');
  if (role === 'student') {
    const b = await p.evaluate(async () => {
      const w = t => new Promise(r => setTimeout(r, t)); OX.go('library'); await w(1300);
      const c = document.getElementById('ox-c'), rf = c.querySelector('.rf-card'), up = c.querySelector('.ox-pane .ox-btn'), tb = c.querySelector('.ox-tabbar').getBoundingClientRect(), pn = c.querySelector('.ox-pane .tv-panel').getBoundingClientRect();
      const o = { rf: rf && up && rf.getBoundingClientRect().top > up.getBoundingClientRect().bottom, gap: pn.top - tb.bottom, share: getComputedStyle(c.querySelector('.rf-b.gold')).backgroundColor !== 'rgba(0, 0, 0, 0)', dx: rf ? Math.abs(rf.getBoundingClientRect().left - pn.left) : 0 };
      OX.go('more'); await w(700); const on = [...document.querySelectorAll('.ox-rail a.on')].map(x => x.dataset.id).join(); o.on = on; history.back(); await w(900); o.off = [...document.querySelectorAll('.ox-rail a.on')].map(x => x.dataset.id).join();
      await OXS.packages(); await w(900); o.whop = /whop/i.test(document.querySelector('#ox-stack>.om-page:last-child').innerText); return o; });
    ok(b.rf, n + 'Library: papers first, referral after'); ok(b.gap >= 10, n + 'Library: air under the tabs (' + Math.round(b.gap) + ')'); ok(b.dx < 2, n + 'Library: one left edge');
    if (W > 700) ok(b.on === 'more' && b.off === 'library', n + 'side menu lights up More, then Library again (' + b.on + ' > ' + b.off + ')');
    ok(b.share, n + 'Library: the Share link button can be seen');
    ok(!b.whop, n + 'Services does not name the payment company');
  }
  await browser.close();
}
Promise.all([one(390, 844), one(820, 1180), one(1440, 900)]).then(() => process.exit(bad ? 1 : 0)).catch(e => { console.log('✗ ' + e.message); process.exit(1); });
