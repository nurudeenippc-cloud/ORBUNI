/* Measures every section of a portal against the floor rules of the design skills the owner sent (Hallmark gates, Apple design, mobile-native, WCAG 2.2 AA checklist; 23 Dec 2026):
   readable contrast, no text under 11px, tap areas 24px+, every button and field has a name, fields 16px+ on a phone (no zoom), no sideways page.
   Usage: ONLY=student|partner|admin [W=390] [THEME=dark|light] [LIST=1] node tests/measure.js */
process.env.WORST = ''; const { open, waitOn } = require('./harness/browser.js'), FN = require('./harness/measure-fn.js');
const INJ = '<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
const role = process.env.ONLY || 'student', W = +(process.env.W || 390), TH = process.env.THEME || 'dark', m = W < 1000; let bad = 0; const all = {};
(async () => {
  const { browser, context, page: p } = await open(role, { width: W, height: m ? 844 : 900 }, { inject: INJ, device: { hasTouch: m, isMobile: m } });
  await context.addInitScript(t => { for (const k of ['orb-push-asked', 'orb-tour-done', 'p3-tour-v1']) localStorage.setItem(k, '1'); localStorage.setItem('oc-app-later', String(Date.now())); if (t === 'light') localStorage.setItem('th7', 'light'); }, TH);
  await p.goto('https://myorbuni.com/app/#x/home', { waitUntil: 'domcontentloaded' }); await waitOn(p, 25000); await p.waitForTimeout(1800);
  if (TH === 'light') await p.evaluate(() => { try { th7Set('light') } catch (e) { document.documentElement.setAttribute('data-theme', 'light') } });
  await p.evaluate(FN); const secs = (await p.evaluate(() => (OX.R && OX.R.sections || []).map(s => s.id).filter(id => !/^(c|m)$/.test(id)))).filter(x => !process.env.SEC || process.env.SEC.split(',').includes(x));
  for (const s of secs) {
    const r = await p.evaluate(async ([s, m]) => {
      const w = t => new Promise(r => setTimeout(r, t)); document.querySelectorAll('#oc-push,#oc-story,.oc-tip,#p3-tour').forEach(x => x.remove()); try { OX.closeSheet(true) } catch (e) {} OX.go(s); await w(1100);
      return window.__measure(m); }, [s, m]);
    for (const x of new Set(r.map(x => x.replace(/ "[^"]*"( rgb.*)?$/, (q) => q)))) { const k = x.replace(/"[^"]*"/, '').replace(/#\S*/, ''); (all[k] ||= { ex: x, in: new Set() }).in.add(s); }
  }
  const rows = Object.values(all), by = {}; for (const r of rows) (by[r.ex.split('|')[0]] ||= []).push(r);
  console.log('✓ ' + role + ' ' + W + ' ' + TH + ': ' + secs.length + ' sections measured');
  for (const k in by) { const lim = 0; if (by[k].length > lim) { bad++; console.log('✗ ' + role + ' ' + W + ' ' + TH + ' ' + k + ': ' + by[k].length); for (const r of by[k].slice(0, process.env.LIST ? 99 : 12)) console.log('    ' + r.ex.split('|').slice(1).join('|') + '  [' + [...r.in].slice(0, 4).join(',') + (r.in.size > 4 ? ' +' + (r.in.size - 4) : '') + ']'); } }
  await browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message); process.exit(1); });
