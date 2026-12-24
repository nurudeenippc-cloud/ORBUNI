/* The ASKUNI robot (owner, 24 Dec 2026). Runs in a Cloudflare browser on the owner's own partner account, with the owner's permission from ASKUNI for automation.
   It only uses the pages a person uses. No hidden API, no way around a robot check: when one shows up it stops.
   Every stage below is sent as text to the browser (120 s each at most), so a stage may only use what is inside H() and its own arguments. */
export function H(page, job, post) {
  const T = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const stop = (m, o) => { const e = new Error(m); e.stop = 1; Object.assign(e, o || {}); throw e; };
  const nap = (ms) => page.waitForTimeout(ms);
  const base = job.base;
  /* Is a robot check or a code by email on the screen? Then a person must look. */
  async function guard() {
    const w = await page.evaluate(() => {
      const big = [...document.querySelectorAll('iframe')].some((f) => /captcha|turnstile|challenge/i.test((f.src || '') + (f.title || '')) && f.getBoundingClientRect().height > 60 && f.getBoundingClientRect().width > 150 && getComputedStyle(f).visibility !== 'hidden');
      const t = document.body ? document.body.innerText.slice(0, 6000) : '';
      return big || /verify (that )?you are (a )?human|are you a robot/i.test(t) ? 'check' : /(verification|one.time|6.digit) code/i.test(t) && document.querySelector('input[autocomplete="one-time-code"],input[name*="code" i],input[name*="otp" i]') ? 'code' : '';
    });
    if (w === 'check') stop('ASKUNI shows a robot check. A person has to sign in there once.');
    if (w === 'code') stop('ASKUNI asks for a code sent by email. A person has to sign in there once.');
  }
  /* Finds the control under a label, the way a person reads the form. Works inside the open window, or the page when none is open. */
  async function find(names, kind) {
    return page.evaluate(([names, kind]) => {
      const n = (s) => String(s || '').toLowerCase().replace(/[*:]/g, ' ').replace(/\s+/g, ' ').trim(), want = names.map(n);
      const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
      const wins = [...document.querySelectorAll('[role=dialog],dialog[open],.MuiDialog-paper,.MuiDrawer-paper')].filter(vis), root = wins[wins.length - 1] || document.body;
      const sel = kind === 'file' ? 'input[type=file]' : kind === 'drop' ? 'select,[role=combobox],[aria-haspopup],button[data-state]' : kind === 'toggle' ? 'input[type=checkbox],[role=switch],[role=checkbox]' : 'input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=hidden]),textarea';
      const ok = (e) => kind === 'file' || kind === 'toggle' || vis(e) || e.matches('select');
      const all = [...root.querySelectorAll(sel)].filter(ok);
      const give = (e) => { const k = 'o' + (window.__orbn = (window.__orbn || 0) + 1); e.setAttribute('data-orb', k); return { at: k, tag: e.tagName, type: e.type || '', role: e.getAttribute('role') || '', off: !!e.disabled }; };
      for (const e of all) { const l = [e.getAttribute('aria-label'), ...(e.labels ? [...e.labels].map((x) => x.textContent) : []), ...(e.getAttribute('aria-labelledby') || '').split(' ').filter(Boolean).map((i) => (document.getElementById(i) || {}).textContent)]; if (l.some((x) => want.includes(n(x)))) return give(e); }
      const own = (e) => n([...e.childNodes].filter((x) => x.nodeType === 3 || x.nodeType === 1 && /^(SPAN|SUP|B|EM|I)$/.test(x.tagName) && x.textContent.trim().length < 3).map((x) => x.textContent).join(' '));
      const lab = [...root.querySelectorAll('label,span,p,div,h5,h6,legend,strong,b')].filter((e) => want.includes(own(e)) && (vis(e) || kind === 'file'));
      for (const l of lab) { let b = l; for (let i = 0; i < 6 && b && b !== root.parentElement; i++, b = b.parentElement) { const c = [...b.querySelectorAll(sel)].filter(ok); if (!c.length) continue; const after = c.filter((e) => l.compareDocumentPosition(e) & 4); if (after.length) return give(after[0]); if (c.length === 1) return give(c[0]); break; } }
      for (const e of all) if (want.includes(n(e.placeholder)) || want.includes(n(e.name).replace(/[_-]/g, ' ')) || kind === 'drop' && want.some((w) => n(e.textContent) === 'select ' + w)) return give(e);
      return null;
    }, [names, kind]);
  }
  async function need(names, kind) { for (let i = 0; i < 24; i++) { const f = await find(names, kind); if (f) { f.l = page.locator('[data-orb="' + f.at + '"]').first(); return f; } await nap(250); } stop('ASKUNI changed its form: the box “' + names[0] + '” is not where it was.'); }
  const seen = [];
  const differs = (what, ours, theirs) => { if (!job.force) stop(what + ' reads “' + String(theirs).slice(0, 60) + '” at ASKUNI, but our file says “' + String(ours).slice(0, 60) + '”.', { mismatch: 1 }); };
  async function text(names, v) {
    const f = await need(names, 'text'); if (f.off) { const h = await f.l.inputValue(); if (T(h) !== T(v)) differs(names[0], v, h); return; }
    await f.l.fill(String(v)); await f.l.blur(); const g = await f.l.inputValue(); if (T(g) !== T(v)) differs(names[0], v, g); seen.push([names[0], g]);
  }
  async function phone(names, v) {
    const f = await need(names, 'text'), d = String(v).replace(/\D/g, ''); await f.l.click(); await f.l.press('Control+A'); await f.l.press('Backspace'); await f.l.pressSequentially('+' + d, { delay: 12 }); await f.l.blur();
    let g = (await f.l.inputValue()).replace(/\D/g, ''); if (g !== d && !(g && d.endsWith(g) && g.length >= 9)) { await f.l.fill('+' + d); await f.l.blur(); g = (await f.l.inputValue()).replace(/\D/g, ''); }
    if (g !== d && !(d.endsWith(g) && g.length >= 9)) differs(names[0], '+' + d, g); seen.push([names[0], g]);
  }
  /* ASKUNI shows dates in one order and wants them typed in another. A date that can only be read one way (25 Dec) tells us which. */
  let dt = null; const two = (n) => String(n).padStart(2, '0'), lay = (k, y, m, d) => (k === 'dmy' ? two(d) + '-' + two(m) : two(m) + '-' + two(d)) + '-' + y;
  async function putDate(f, s) { await f.l.click(); await f.l.press('Control+A'); await f.l.press('Backspace'); await f.l.pressSequentially(s, { delay: 15 }); await f.l.press('Tab'); await nap(120); return (await f.l.inputValue()).replace(/[^\d]+/g, '-').replace(/^-|-$/g, ''); }
  async function date(names, iso) {
    const f = await need(names, 'text'), [y, m, d] = iso.split('-').map(Number);
    if (f.type === 'date') { await f.l.fill(iso); if (await f.l.inputValue() !== iso) differs(names[0], iso, await f.l.inputValue()); seen.push([names[0], iso]); return; }
    if (!dt) { for (const k of ['dmy', 'mdy']) { const g = await putDate(f, lay(k, 2000, 12, 25)); const s = g === '25-12-2000' ? 'dmy' : g === '12-25-2000' ? 'mdy' : ''; const bad = await f.l.evaluate((e) => e.getAttribute('aria-invalid') === 'true'); if (s && !bad) { dt = { t: k, s }; break; } } if (!dt) stop('ASKUNI does not take the date in “' + names[0] + '”.'); }
    const g = await putDate(f, lay(dt.t, y, m, d)); if (g !== lay(dt.s, y, m, d)) differs(names[0], lay(dt.s, y, m, d), g); seen.push([names[0], iso]);
  }
  const SAME = [['turkiye', 'turkey'], ['ivory coast', 'cote d ivoire', 'cote divoire'], ['dr congo', 'congo the democratic republic of the', 'democratic republic of the congo', 'congo kinshasa', 'congo drc'], ['congo', 'republic of the congo', 'congo brazzaville'], ['tanzania', 'tanzania united republic of', 'united republic of tanzania'], ['syria', 'syrian arab republic'], ['iran', 'iran islamic republic of'], ['palestine', 'state of palestine', 'palestinian territory occupied'], ['gambia', 'the gambia'], ['united kingdom', 'uk', 'great britain'], ['united states', 'usa', 'united states of america'], ['russia', 'russian federation'], ['cape verde', 'cabo verde'], ['swaziland', 'eswatini']];
  const alike = (v) => { const t = T(v), g = SAME.find((x) => x.includes(t)); return g || [t]; };
  async function opts() { return page.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; return [...document.querySelectorAll('[role=option],[cmdk-item],[role=menuitemradio],[role=listbox] li')].filter(vis).filter((e) => e.getAttribute('aria-disabled') !== 'true').slice(0, 400).map((e, i) => { e.setAttribute('data-orbo', i); return e.innerText.replace(/\s+/g, ' ').trim(); }); }); }
  /* Opens a list, types what we look for, and picks. pick(list) gives the index, or -1. */
  async function choose(names, q, pick, o) {
    o = o || {}; const f = await need(names, 'drop'); if (f.tag === 'SELECT') { const l = await f.l.evaluate((e) => [...e.options].map((x) => x.text.trim())); const i = pick(l); if (i < 0) return { none: 1, list: l }; await f.l.selectOption({ index: i }); seen.push([names[0], l[i]]); return { got: l[i] }; }
    await f.l.click(); let l = []; for (let i = 0; i < 12 && !(l = await opts()).length; i++) await nap(150);
    let best = pick(l), typed = 0;
    if (best < 0 && q) { const s = page.locator('input[cmdk-input],[role=dialog] input[type=search],input[aria-autocomplete=list],input[placeholder*="earch" i]').filter({ visible: true }).last(); const box = (await s.count()) ? s : f.tag === 'INPUT' ? f.l : null;
      for (const w of [].concat(q)) { if (box) { await box.fill(''); await box.pressSequentially(w, { delay: 15 }); } typed = 1; for (let i = 0, was = null, same = 0; i < 12; i++) { await nap(200); l = await opts(); best = pick(l); if (best >= 0) break; const k = l.join('|'); same = k === was ? same + 1 : 0; was = k; if (same >= 4) break; } if (best >= 0) break; } if (best < 0 && box) { await box.fill(''); await nap(500); l = await opts(); best = pick(l); } }
    if (best < 0) { for (let i = 0, was = ''; i < 25 && best < 0 && l.length > 5; i++) { const last = page.locator('[data-orbo="' + (l.length - 1) + '"]').last(); await last.scrollIntoViewIfNeeded().catch(() => {}); await nap(180); l = await opts(); best = pick(l); const k = l.join('|'); if (k === was) break; was = k; } }
    if (best < 0) { await page.keyboard.press('Escape'); return { none: 1, list: l }; }
    const got = l[best]; await page.locator('[data-orbo="' + best + '"]').last().click(); await nap(200);
    const shown = await f.l.evaluate((e) => (e.value || '') + ' ' + e.innerText).catch(() => got); if (!o.loose && !T(shown).includes(T(got).slice(0, 18))) differs(names[0], got, shown.trim() || 'empty');
    seen.push([names[0], got]); return { got };
  }
  const one = (v) => { const w = alike(v); return (l) => { let i = l.findIndex((x) => w.includes(T(x))); if (i < 0) { const c = l.map((x, k) => [T(x), k]).filter(([x]) => w.some((y) => x.startsWith(y + ' '))); if (c.length === 1) i = c[0][1]; } return i; }; };
  async function drop(names, v) { const r = await choose(names, [...new Set(alike(v).flatMap((x) => (x.startsWith('cote') ? ['Côte', 'Cote'] : [x.slice(0, 4).trim()])))], one(v)); if (r.none) stop('ASKUNI has no “' + v + '” in its list for “' + names[0] + '”.'); }
  async function file(names, u, o) {
    const f = await find(names, 'file') || (o && o.soft ? null : await need(names, 'file')); if (!f) return false; const g = await job.grab(u.url); if (!g) stop('Our copy of “' + names[0] + '” did not open.');
    const b = Buffer.from(g, 'base64'); if (b.length < 100) stop('Our copy of “' + names[0] + '” is empty.');
    await page.locator('[data-orb="' + f.at + '"]').first().setInputFiles({ name: u.name, mimeType: u.type, buffer: b }); await nap(400);
    for (let i = 0; i < 80; i++) { const w = await page.evaluate(() => ({ busy: [...document.querySelectorAll('[role=progressbar],.MuiCircularProgress-root')].some((e) => e.getBoundingClientRect().height > 0), err: [...document.querySelectorAll('[role=alert],[data-sonner-toast],.Toastify__toast')].map((e) => e.innerText).filter((t) => /too large|not (allowed|supported)|failed|error/i.test(t)).join(' ') })); if (w.err) stop('ASKUNI did not take “' + names[0] + '”: ' + w.err.slice(0, 120)); if (!w.busy) break; await nap(500); }
    seen.push([names[0], u.name]); return true;
  }
  const wrong = () => page.evaluate(() => [...new Set([...document.querySelectorAll('.Mui-error,[aria-invalid=true] ~ *,[role=alert],[data-sonner-toast],.Toastify__toast,.text-destructive,.error')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t.length > 3 && t.length < 200 && !/^(Askuni \||File Uploaded|success)/i.test(t)))].slice(0, 3).join('. '));
  async function press(re) { const b = page.locator('[role=dialog] button, .MuiDialog-paper button, .MuiDrawer-paper button').filter({ hasText: re, visible: true }).last(), c = (await b.count()) ? b : page.locator('button,a[role=button]').filter({ hasText: re, visible: true }).last(); if (!(await c.count())) stop('ASKUNI changed its form: the button is not there.'); for (let i = 0; i < 40 && await c.isDisabled(); i++) await nap(250); if (await c.isDisabled()) stop('ASKUNI does not let us go on. ' + await wrong()); await c.click(); }
  async function until(fn, ms) { const e = Date.now() + ms; while (Date.now() < e) { const r = await fn(); if (r) return r; await nap(300); } return null; }
  async function next(names, kind) { await press(/^\s*(next|continue|save\s*(&|and)\s*next|next step)\s*$/i); const ok = await until(() => find(names, kind), 25000); if (!ok) { const w = await wrong(); stop(w ? 'ASKUNI says: ' + w : 'ASKUNI did not open the next step.'); } }
  const has = (t, w) => (' ' + t + ' ').includes(' ' + w + ' ');
  const small = new Set(['and', 'of', 'the', 'in', 'university', 'universitesi', 'uni', 'degree', 'program', 'programme', 'istanbul', 've']);
  const words = (s) => T(s).split(' ').filter((w) => w && !small.has(w));
  /* The level and language are read from the choice itself, so “with thesis” and “without thesis” can never be mixed up. */
  function level(s) { const t = T(s); return /ph ?d|doctora/.test(t) ? 'phd' : /non thesis|without thesis|nonthesis|tezsiz/.test(t) ? 'mn' : /with thesis|tezli/.test(t) ? 'mt' : /master/.test(t) ? 'm' : /associate|on lisans/.test(t) ? 'a' : /bachelor|undergraduate/.test(t) ? 'b' : ''; }
  function lang(s) { const t = T(s); return ['english', 'turkish', 'arabic', 'german', 'russian', 'chinese'].filter((x) => has(t, x)).join(); }
  function program(l) {
    const c = T(job.course), w = words(job.course), lv = level(job.level), lg = T(job.language), un = words(job.uni);
    const g = l.map((x, i) => { const t = T(x); if (!w.every((y) => has(t, y))) return null; const xl = level(x); if (xl && xl !== lv && !(xl === 'm' && lv[0] === 'm')) return null; const xg = lang(x); if (xg && !xg.split(',').includes(lg)) return null;
      const uh = un.filter((y) => has(t, y)).length; const extra = t.split(' ').filter((y) => !w.includes(y) && !un.includes(y) && !small.has(y) && !/^(english|turkish|arabic|bachelor|master|associate|phd|with|without|non|thesis|full|time|\d+|usd|years?|s)$/.test(y)).length; return [i, (t.startsWith(c) ? 2 : 0) + (xl ? 1 : 0) + (xg ? 1 : 0) + (un.length && uh === un.length ? 3 : 0) - extra * 2, x]; }).filter(Boolean).sort((a, b) => b[1] - a[1]);
    if (!g.length) return -1; if (g[1] && g[1][1] === g[0][1]) { program.two = g.slice(0, 3).map((x) => x[2]); return -1; } return g[0][0];
  }
  return { T, stop, nap, guard, find, need, text, phone, date, drop, choose, one, file, press, next, until, wrong, words, has, level, lang, program, seen, differs, base, post };
}
/* 1. Sign in, then find out whether ASKUNI already knows this student. If not, open the form and fill in steps 1 and 2. */
export async function sign(page, job, h) {
  await page.goto(h.base + '/login/', { waitUntil: 'domcontentloaded' }); await h.guard();
  await page.locator('input[name=email]').waitFor({ timeout: 25000 });
  await page.getByRole('radio', { name: /partner|institution/i }).first().click();
  await page.locator('input[name=email]').fill(job.login.email); await page.locator('input[name=password]').fill(job.login.password);
  await page.locator('button[type=submit]').filter({ hasText: /partner/i }).first().click();
  if (!await h.until(async () => !/\/login/.test(page.url()), 25000)) { await h.guard(); const w = await h.wrong(); h.stop('ASKUNI did not let us sign in.' + (w ? ' It says: ' + w : ' Please check the email and password.')); }
  await h.guard();
}
export async function first(page, job, post) {
  const h = H(page, job, post); await post({ step: 'login' }); await sign(page, job, h); await post({ step: 'account' });
  await page.goto(h.base + '/users/student/list/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /add student user/i }).waitFor({ timeout: 25000 });
  const F = job.fields, id = await known(page, job, h); if (id) return { student: id };
  await page.getByRole('button', { name: /add student user/i }).click(); await h.need(['First Name'], 'text');
  await h.text(['First Name'], F.first_name); await h.text(['Last Name'], F.last_name); await h.text(['Email'], F.email); await h.drop(['Gender'], F.gender); await h.phone(['Mobile Phone', 'Phone'], F.phone); await h.file(['Profile Picture'], job.files.photo, { soft: 1 });
  await h.next(['Passport Number'], 'text'); await post({ step: 'info' });
  await h.text(['Passport Number'], F.passport_number); await h.date(['Birth Date'], F.date_of_birth);
  await h.drop(['Country of Birth'], F.country_of_birth); await h.drop(['Country of Residence'], F.country); await h.drop(['Nationality'], F.nationality);
  await h.text(['City of Residence'], F.city); await h.text(['Address'], F.address_line); await h.text(['Mother Name'], F.mother_name); await h.text(['Father Name'], F.father_name);
  await h.date(['Passport Date of Issue'], F.passport_issue_date); await h.date(['Passport Date of Expire', 'Passport Date of Expiry'], F.passport_expiry);
  await h.next(['Passport'], 'file'); return { fresh: 1, seen: h.seen.map((x) => x[0]) };
}
/* The student counts as known only when the passport number or the email is the same, never by name alone. */
export async function known(page, job, h) {
  const F = job.fields; for (const [lab, v] of [['Passport Number', F.passport_number], ['Email', F.email]]) {
    let f = await h.find([lab], 'text'); if (!f) { const b = page.getByRole('button', { name: /^\s*filters?\s*$/i }).first(); if (await b.count()) { await b.click(); f = await h.until(() => h.find([lab], 'text'), 2500); } } if (!f) continue;
    const l = page.locator('[data-orb="' + f.at + '"]').first(); await l.fill(v); await l.press('Enter'); await h.nap(1600);
    const r = await page.evaluate(() => [...document.querySelectorAll('a[href*="/users/student/"]')].map((a) => (a.getAttribute('href').match(/\/users\/student\/(\d+)\//) || [])[1]).filter(Boolean)); const u = [...new Set(r)]; await l.fill(''); await l.press('Enter');
    if (u.length === 1) { /* the filter must really have worked: open the account and see the same email or passport there */
      await page.goto(h.base + '/users/student/' + u[0] + '/account/', { waitUntil: 'domcontentloaded' }); const same = await h.until(() => page.evaluate(([e, p]) => { const t = (document.body.innerText + ' ' + [...document.querySelectorAll('input')].map((i) => i.value).join(' ')).toLowerCase(); return t.includes(e.toLowerCase()) || t.includes(p.toLowerCase()); }, [F.email, F.passport_number]), 9000);
      if (same) return u[0]; await page.goto(h.base + '/users/student/list/', { waitUntil: 'domcontentloaded' }); await page.getByRole('button', { name: /add student user/i }).waitFor({ timeout: 25000 }); }
    await h.nap(700);
  } return null;
}
/* 2. The three documents. For a student ASKUNI already knows, only where its page has a place for them. */
export async function papers(page, job, post) {
  const h = H(page, job, post), d = job.files; await post({ step: 'docs' }); const miss = [];
  if (job.state.student) { for (const [n, f] of [['Passport', d.passport], ['Diploma', d.diploma], ['Transcript', d.transcript]]) if (!await h.file([n], f, { soft: 1 })) miss.push(n); return { miss }; }
  await h.file(['Passport'], d.passport); await h.file(['Diploma'], d.diploma); await h.file(['Transcript'], d.transcript);
  await h.press(/^\s*(next|continue|save\s*(&|and)\s*next|next step)\s*$/i);
  const ok = await h.until(async () => await h.find(['Program', 'Select Program'], 'drop') || await page.getByRole('button', { name: /add application/i }).filter({ visible: true }).count(), 40000);
  if (!ok) { const w = await h.wrong(); h.stop(w ? 'ASKUNI says: ' + w : 'ASKUNI did not take the documents.'); } return { miss };
}
/* 3. The programme and season, one last comparison, then Submit. */
export async function apply(page, job, post) {
  const h = H(page, job, post); await post({ step: 'programme' });
  if (job.state.student) { const there = await already(page, job, h); if (there) return { sent: there, before: 1 }; await page.goto(h.base + '/users/student/' + job.state.student + '/account/', { waitUntil: 'domcontentloaded' }); }
  if (!await h.find(['Program', 'Select Program'], 'drop')) { await page.getByRole('button', { name: /add application/i }).first().waitFor({ timeout: 25000 }); await page.getByRole('button', { name: /add application/i }).first().click(); }
  await h.need(['Program', 'Select Program'], 'drop');
  const uw = h.words(job.uni), uni = (l) => { const c = l.map((x, i) => [h.T(x), i]).filter(([x]) => uw.length ? uw.every((w) => h.has(x, w)) : x === h.T(job.uni)); if (c.length > 1) { const e = c.find(([x]) => x === h.T(job.uni)); return e ? e[1] : c.sort((a, b) => a[0].length - b[0].length)[0][1]; } return c.length ? c[0][1] : -1; };
  let filtered = 0; if (await h.find(['University', 'Select University'], 'drop')) { const r = await h.choose(['University', 'Select University'], [job.uni, uw.join(' ')], uni, { loose: 1 }); if (r.none) h.stop('ASKUNI does not list “' + job.uni + '” right now.'); filtered = 1; await h.nap(700); }
  const r = await h.choose(['Program', 'Select Program'], [job.course], (l) => h.program(l), { loose: 1 });
  if (r.none) h.stop(h.program.two ? 'ASKUNI has more than one “' + job.course + '” and they look the same: ' + h.program.two.join(' / ').slice(0, 200) : '“' + job.course + '” (' + job.level + ', ' + job.language + ') is not open at ASKUNI for ' + job.uni + '.');
  const uh = uw.filter((w) => h.has(h.T(r.got), w)).length; if (!filtered && uh < uw.length) h.stop('ASKUNI does not show which university “' + r.got + '” belongs to.');
  const s = await h.until(() => h.find(['Season', 'Select Season', 'Term', 'Intake'], 'drop'), 6000); let season = null;
  if (s) { const q = await h.choose(['Season', 'Select Season', 'Term', 'Intake'], null, (l) => { const c = l.filter((x) => !/^select/i.test(x)); if (job.season) { const i = l.findIndex((x) => h.T(x) === h.T(job.season)); if (i >= 0) return i; const y = h.T(job.season).split(' ').filter((w) => /^(20\d\d|fall|spring)$/.test(w)); const m = l.map((x, k) => [h.T(x), k]).filter(([x]) => y.every((w) => h.has(x, w))); return m.length === 1 ? m[0][1] : -1; } return c.length === 1 ? l.indexOf(c[0]) : -1; }); if (q.none) h.stop('ASKUNI offers another intake than our file' + (job.season ? ' (' + job.season + ')' : '') + ': ' + (q.list || []).slice(0, 4).join(', ') + '.'); season = q.got; }
  await post({ step: 'compare' });
  const shown = await page.evaluate(() => { const w = [...document.querySelectorAll('[role=dialog],.MuiDialog-paper')].filter((e) => e.getBoundingClientRect().height > 0).pop() || document.body; return w.innerText + ' ' + [...w.querySelectorAll('input,select')].map((i) => i.tagName === 'SELECT' ? (i.selectedOptions[0] || {}).text : i.value).join(' '); });
  if (!h.words(job.course).every((w) => h.has(h.T(shown), w))) h.differs('The programme', job.course, r.got);
  const pic = 'data:image/jpeg;base64,' + (await page.screenshot({ type: 'jpeg', quality: 55 })).toString('base64');
  if (job.look) return { looked: r.got, season, pic };
  await post({ step: 'apply', pic, commit: 1 });
  await h.press(/^\s*(submit|apply|finish|complete|save)\s*$/i);
  const done = await h.until(async () => { const w = await page.evaluate(() => ({ t: [...document.querySelectorAll('[role=alert],[data-sonner-toast],.Toastify__toast')].map((e) => e.innerText).join(' '), open: [...document.querySelectorAll('[role=dialog],.MuiDialog-paper')].some((e) => e.getBoundingClientRect().height > 0) })); return /success|created|submitted|added/i.test(w.t) || !w.open || /\/application\/detail\//.test(page.url()) ? 'ok' : /already|error|fail|required|invalid/i.test(w.t) ? 'no:' + w.t.slice(0, 160) : null; }, 30000);
  if (done && done !== 'ok') h.stop('ASKUNI says: ' + done.slice(3)); if (!done) h.stop('ASKUNI did not confirm it. Please look at ASKUNI before trying again.', { unsure: 1 });
  return { sent: await already(page, job, h), got: r.got, season, pic: 'data:image/jpeg;base64,' + (await page.screenshot({ type: 'jpeg', quality: 55 })).toString('base64') };
}
/* Is this student's application for this programme in ASKUNI's own list? Gives its number. */
export async function already(page, job, h) {
  await page.goto(h.base + '/application/list/', { waitUntil: 'domcontentloaded' }); const nm = h.T(job.fields.first_name + ' ' + job.fields.last_name), f = await h.until(() => h.find(['Full Name', 'Student'], 'text'), 5000);
  if (f) { const l = page.locator('[data-orb="' + f.at + '"]').first(); await l.fill(job.fields.first_name + ' ' + job.fields.last_name); await l.press('Enter'); }
  return h.until(async () => { const rows = await page.evaluate(() => [...document.querySelectorAll('tr,[role=row]')].map((r) => { const a = r.querySelector('a[href*="/application/detail/"]'); return a ? [a.getAttribute('href').match(/detail\/(\d+)/)?.[1], r.innerText] : null; }).filter(Boolean)); const c = h.words(job.course); const m = rows.find(([, t]) => { const x = h.T(t); return x.includes(nm) && c.every((w) => h.has(x, w)); }); return m ? m[0] : null; }, 9000);
}
/* Only looks (first real sign-in, 24 Dec 2026): how the portal is built. Names of boxes and of data fields, never what is in them. Saves nothing. */
export async function look(page, job, post) {
  const h = H(page, job, post), calls = {}, shape = (v, d) => v === null ? 'null' : Array.isArray(v) ? [v.length ? shape(v[0], d + 1) : 'empty'] : typeof v === 'object' ? (d > 4 ? '…' : Object.fromEntries(Object.keys(v).slice(0, 60).map((k) => [/\d{3}|@/.test(k) ? 'key' : k, shape(v[k], d + 1)]))) : typeof v;
  const clean = (u) => { const x = new URL(u); return x.host + x.pathname.replace(/\/[^/]*\d{2,}[^/]*/g, '/N').replace(/[0-9a-f]{12,}/g, 'N') + (x.search ? '?' + [...new Set([...x.searchParams.keys()])].join('&') : ''); };
  page.on('response', async (r) => { try { const q = r.request(), t = q.resourceType(); if (!/fetch|xhr/.test(t) || !/askuni/.test(new URL(r.url()).host)) return; const k = q.method() + ' ' + clean(r.url()); if (calls[k] && calls[k].out) return; const c = calls[k] = { s: r.status(), h: Object.keys(q.headers()).filter((n) => !/^(sec-|accept|user-agent|referer|origin|content-length)/.test(n)) }; const b = q.postData(); if (b) try { c.in = shape(JSON.parse(b), 0); } catch { c.in = (b.match(/name="[^"]+"/g) || []).join(' ').slice(0, 600) || 'text'; } if (/json/.test(r.headers()['content-type'] || '')) c.out = shape(await r.json(), 0); } catch { } });
  await sign(page, job, h); const pages = {};
  const see = () => page.evaluate(() => { const w = [...document.querySelectorAll('[role=dialog],.MuiDialog-paper')].filter((e) => e.getBoundingClientRect().height > 0).pop() || document.body; const t = (e) => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40); return { buttons: [...new Set([...w.querySelectorAll('button')].map(t).filter(Boolean))].slice(0, 40), labels: [...new Set([...w.querySelectorAll('label')].map(t).filter(Boolean))].slice(0, 60), boxes: [...w.querySelectorAll('input,select,textarea,[role=combobox]')].slice(0, 50).map((e) => [e.tagName.toLowerCase(), e.type || '', e.name || '', e.placeholder || '', e.getAttribute('role') || ''].join('|')) }; });
  for (const u of ['/users/student/list/', '/application/list/', '/application/commissions/?only_my_commissions=true&activeTab=all', '/provider/service/search/']) { await page.goto(h.base + u, { waitUntil: 'domcontentloaded' }); await h.nap(5000); await h.guard(); const s = await see(); if (/list|comm/.test(u)) s.buttons = s.buttons.filter((x) => !/@|\d{5}/.test(x)); pages[u] = s; }
  await page.goto(h.base + '/users/student/list/', { waitUntil: 'domcontentloaded' }); const b = page.getByRole('button', { name: /add student user/i }); await b.waitFor({ timeout: 25000 }); await b.click(); await h.nap(2500); pages.add = await see();
  return { pages, calls };
}
/* Second look: what the portal's own connection asks for when a student or an application is made. Only questions (GET, OPTIONS), nothing is created. */
export async function peek(page, job) {
  const h = H(page, job, () => {}), out = { q: {}, opt: {}, get: {} }; let tok = '';
  page.on('request', (r) => { try { const u = new URL(r.url()); if (!/\/api\/v1\//.test(u.pathname)) return; const a = r.headers().authorization; if (a) { tok = a; out.auth = a.split(' ')[0]; } for (const [k, v] of u.searchParams) if (/^(role|srz|tab|ordering|status|only_available|only_my_commissions|limit)$/.test(k)) out.q[u.pathname.replace(/\d+/g, 'N') + ' ' + k] = v; } catch { } });
  await sign(page, job, h); for (const u of ['/application/list/', '/application/commissions/?only_my_commissions=true&activeTab=all']) { await page.goto(h.base + u, { waitUntil: 'domcontentloaded' }); await h.nap(3500); }
  const shape = (v, d) => v === null ? 'null' : Array.isArray(v) ? [v.length ? shape(v[0], d + 1) : 'empty'] : typeof v === 'object' ? (d > 5 ? '…' : Object.fromEntries(Object.keys(v).slice(0, 60).map((k) => [/\d{3}|@/.test(k) ? 'key' : k, shape(v[k], d + 1)]))) : typeof v;
  const api = (m, u) => page.evaluate(async ([m, u, t]) => { const r = await fetch('/api/v1' + u, { method: m, headers: { authorization: t } }); return [r.status, await r.json().catch(() => null)]; }, [m, u, tok]);
  const fields = (f, d) => Object.fromEntries(Object.entries(f || {}).map(([k, x]) => [k, [x.type, x.required ? 'required' : '', x.read_only ? 'read' : '', x.max_length || '', x.choices ? x.choices.slice(0, 40).map((c) => c.value + '=' + (c.display_name || c.label)).join(';').slice(0, 900) : '', x.children && d < 3 ? fields(x.children, d + 1) : x.child && x.child.children && d < 3 ? [fields(x.child.children, d + 1)] : ''].filter((y) => y !== '')]));
  for (const u of ['/users/student/', '/application/', '/application-commission/', '/document/', '/application-document/', '/users/student/document/', '/season/', '/provider/season/', '/country/', '/countries/']) { const [st, j] = await api('OPTIONS', u); out.opt[u] = [st, j && j.name, j && j.parses, j && j.actions ? Object.fromEntries(Object.entries(j.actions).map(([k, v]) => [k, fields(v, 0)])) : null]; }
  const [, l] = await api('GET', '/application/?limit=1&offset=0'), a = l && l.results && l.results[0]; if (a) for (const [n, u] of [['app', '/application/' + a.id + '/'], ['student', '/users/student/' + a.user.id + '/'], ['service', '/provider/service/' + (a.service_price && a.service_price.service && a.service_price.service.id) + '/']]) { const [st, j] = await api('GET', u); out.get[n] = [st, shape(j, 0)]; }
  /* the addresses the portal itself uses, from its own program files */
  const js = await page.evaluate(async () => { const s = new Set(); for (const u of [...document.querySelectorAll('script[src]')].map((x) => x.src).filter((x) => x.startsWith(location.origin)).slice(0, 60)) { const t = await (await fetch(u)).text(); for (const m of t.matchAll(/["'`](\/?(?:api\/v1\/)?(?:users|application|document|provider|season|country|student|general|file|upload)[a-z0-9_\-\/${}.]{2,70}\/)["'`?]/gi)) s.add(m[1].replace(/\$\{[^}]*\}?/g, 'N')); } return [...s].slice(0, 260); });
  out.addresses = js; return out;
}
/* The start of every run. The code itself has no internet, so a second tab opened on our own server fetches the student's details and files with the one-time pass. None of them are in the code. */
export async function main(page, api, K, stage, state) {
  const side = await page.context().newPage(); await side.goto(api, { waitUntil: 'commit' }).catch(() => {});
  const ask = async (b) => { const r = await side.evaluate(async ([u, b]) => { const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); return [r.ok, await r.json().catch(() => ({}))]; }, [api, { ...K, ...b }]); if (!r[0]) { const e = new Error(r[1].error || 'Our own server did not answer.'); e.stop = 1; throw e; } return r[1]; };
  try { const job = await ask({ action: 'pull' }); job.state = state || {}; await page.bringToFront(); page.setDefaultTimeout(20000); await page.setViewportSize({ width: 1280, height: 900 });
    job.grab = (u) => side.evaluate(async (u) => { const r = await fetch(u); if (!r.ok) return ''; const a = new Uint8Array(await r.arrayBuffer()); let t = ''; for (let i = 0; i < a.length; i += 32768) t += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(t); }, u);
    return { ok: 1, r: await { first, papers, apply, look, peek }[stage](page, job, (b) => ask({ action: 'step', ...b })) };
  } catch (e) { let pic; try { pic = 'data:image/jpeg;base64,' + (await page.screenshot({ type: 'jpeg', quality: 50 })).toString('base64'); } catch { } return { ok: 0, stop: !!e.stop, mismatch: !!e.mismatch, unsure: !!e.unsure, m: String(e.message || e).slice(0, 400), url: page.url(), pic };
  } finally { await side.close().catch(() => {}); }
}
/* What is sent to the browser: this file as text and one line that starts it. */
export const wrap = (src, api, id, token, stage, state) => 'async ({page})=>{' + src.replace(/^export /gm, '') + '\nreturn main(page,' + JSON.stringify(api) + ',' + JSON.stringify({ id, token }) + ',' + JSON.stringify(stage) + ',' + JSON.stringify(state || {}) + ')}';
