/* A slow or lost line while WhatsApp opens (22 Dec 2026): never grey boxes for ever; it says so, and Try again works. */
const { open, waitOn } = require('./harness/browser.js');
const INJ = '<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
let bad = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) bad++; };
(async () => {
  const { browser, context, page: p } = await open('admin', { width: 390, height: 844 }, { inject: INJ, device: { hasTouch: true, isMobile: true } });
  await context.addInitScript(() => { for (const k of ['orb-push-asked', 'orb-tour-done']) localStorage.setItem(k, '1'); localStorage.setItem('oc-app-later', String(Date.now())); });
  let hang = true; await context.route(/rest\/v1\/wa_contacts/, r => hang ? undefined : r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify([{ id: '0a000000-0000-4000-8000-000000000001', phone: '+2348030000001', wa_name: 'Marta', last_message_at: new Date().toISOString(), last_preview: 'Hello', unread: 0, labels: [] }]) }));
  await p.goto('https://myorbuni.com/app/#x/home', { waitUntil: 'domcontentloaded' }); await waitOn(p, 25000); await p.waitForTimeout(1000);
  await p.evaluate(() => { OX.go('wa'); }); await p.waitForTimeout(3000); ok(await p.locator('.wz-sk').count() > 0, 'while it loads: a quiet placeholder');
  await p.waitForTimeout(14000); const t = await p.evaluate(() => { const r = document.querySelector('.wz-rows'); return { sk: r.querySelectorAll('.wz-sk').length, t: r.innerText, b: [...r.querySelectorAll('button')].map(x => x.textContent.trim()) }; });
  ok(!t.sk && t.b.length > 0, 'after 15 seconds: says so and offers a button (' + t.t.replace(/\s+/g, ' ').slice(0, 90) + ')'); await p.screenshot({ path: __dirname + '/out/wa-slow.png' });
  hang = false; if (t.b.length) await p.locator('.wz-rows button').first().tap(); await p.waitForTimeout(2500); ok(/Marta/.test(await p.evaluate(() => (document.querySelector('.wz-rows') || document.body).innerText)), 'Try again brings the chats');
  await browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message); process.exit(1); });
