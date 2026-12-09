/* WhatsApp template safety gate (no browser). Every template in cf-overrides/edge/wa-templates/templates.js must pass
   lint.js, and the gate must refuse the kind of templates Meta rejected as "SCAM" on 7 Nov 2026 (taken word for word
   from the retired set), so a risky template can never be merged or submitted again. */
const path = require('path');
const root = path.join(__dirname, '..', 'cf-overrides', 'edge', 'wa-templates');
function ok(c, m) { if (!c) { console.error('✗ ' + m); process.exitCode = 1 } else console.log('✓ ' + m) }
(async () => {
  const { lintTemplate } = await import(path.join(root, 'lint.js'));
  const { TEMPLATES } = await import(path.join(root, 'templates.js'));
  const keys = new Set();
  for (const t of TEMPLATES) {
    const p = lintTemplate(t);
    ok(!p.length, `${t.key} passes the safety gate` + (p.length ? ': ' + p.join('; ') : ''));
    ok(!keys.has(t.key), `${t.key} is listed once`); keys.add(t.key);
  }
  ok(TEMPLATES.length <= 20, `small template set (${TEMPLATES.length}, max 20)`);
  // the retired templates Meta flagged: each must be refused
  const BAD = [
    { key: 'orbuni_webinar_invite_card', category: 'MARKETING', media: 'https://myorbuni.com/img/wa/{{2}}',
      body: '🎓 *A free seat for you, {{1}}*\n\nOur live webinar: how international students win 25% to 100% scholarships in Türkiye.\n\n✅ Real fees, real examples\n✅ Questions answered live\n✅ Free',
      link: { title: 'Save my free seat', url: 'https://myorbuni.com/webinar' } },
    { key: 'orbuni_payment_help_btn', category: 'UTILITY',
      body: 'Hi {{1}}, it looks like your Orbuni checkout was not completed and nothing was charged. Would you like help finishing it?',
      quick: [{ title: 'Help me pay', id: 'PAY_HELP' }, { title: 'I will do it later', id: 'LATER' }] },
    { key: 'orbuni_webinar_vip_vid', category: 'MARKETING', media: 'https://myorbuni.com/video/wa/vip_offer.mp4',
      body: 'Hi {{1}}, your free seat for the Orbuni scholarship webinar is saved. Want a head start? This short video shows what the 10 dollar VIP seat adds. Your free seat stays either way.',
      link: { title: 'See the VIP seat', url: 'https://myorbuni.com/s/{{2}}' } },
    { key: 'orbuni_webinar_live', category: 'UTILITY', body: 'Hi {{1}}, the Orbuni scholarship webinar is live now. Join from your seat page: {{2}} See you inside.' },
    { key: 'orbuni_required_docs', category: 'UTILITY', body: 'Hi {{1}}, thank you for completing the Orbuni assessment. Here is the checklist of documents needed for a {{2}} application: {{3}} Keep it handy.',
      vars: { '1': 'Aisha', '2': "bachelor's degree", '3': 'https://myorbuni.com/docs/Orbuni-Required-Documents-Bachelors.pdf' } },
    { key: 'orbuni_checkin', category: 'MARKETING', body: 'Hi {{1}}, it is Orbuni checking in. Are you still planning to study in Türkiye? Reply here with any question.' },
  ];
  for (const b of BAD) { const p = lintTemplate(b); ok(p.length > 0, `refuses ${b.key} (${p.slice(0, 2).join('; ')})`) }
})().catch(e => { console.error(e); process.exit(1) });
