// The ASKUNI robot against our own practice form: node tests/askuni-robot.mjs
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import { wrap } from '../cf-overrides/edge/askuni-worker/robot.js'; import fs from 'fs'; const SRC = fs.readFileSync(new URL('../cf-overrides/edge/askuni-worker/robot.js', import.meta.url), 'utf8'); import { PRACTICE } from '../cf-overrides/edge/askuni-worker/practice.js';
const API = 'https://api.test/robot', pdf = Buffer.alloc(400, 'a'), base = 'https://practice.test';
const F = { first_name: 'Chidi', last_name: 'Òkafor', email: 'chidi@example.com', gender: 'male', phone: '+234 803 555 0134', passport_number: 'B01234567', date_of_birth: '2004-05-06', country_of_birth: 'Nigeria', country: 'Türkiye', nationality: 'Ivory Coast', city: 'Lagos', address_line: '12 Palm Street', mother_name: 'Ada Okafor', father_name: 'Emeka Okafor', passport_issue_date: '2023-02-03', passport_expiry: '2033-02-02' };
const f = (n) => ({ url: 'https://api.test/files/' + n, name: n + '.pdf', type: 'application/pdf' });
const JOB = { base, login: { email: 'p@example.com', password: 'practice' }, fields: F, files: { photo: f('photo'), passport: f('passport'), diploma: f('diploma'), transcript: f('transcript') }, course: 'Business Administration', level: 'Master Non-Thesis', language: 'English', uni: 'Istanbul Nişantaşı University', season: '2026-2027 Spring' };
const b = await chromium.launch(); let bad = 0;
const fake = {};
async function serve(r) { const q = r.request(), h = { 'access-control-allow-origin': '*' }; if (/files/.test(q.url())) return r.fulfill({ body: pdf, headers: h }); if (q.method() !== 'POST') return r.fulfill({ status: 405, contentType: 'application/json', body: '{}' }); const b = JSON.parse(q.postData()); if (b.action === 'step') fake.steps.push(b.step); return r.fulfill({ contentType: 'application/json', headers: h, body: JSON.stringify(b.action === 'pull' ? fake.job : { ok: 1 }) }); }
async function run(name, x, job, want, keep) {
  const c = keep || await b.newContext(), p = await c.newPage(); await c.route('https://api.test/**', serve); await c.route(base + '/**', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: PRACTICE })); await p.goto(base + '/login/'); await p.evaluate((x) => { localStorage.x = JSON.stringify(x); localStorage.removeItem('in'); }, x);
  fake.job = { ...JOB, ...job, fields: { ...F, ...(job.fields || {}) } }; fake.steps = []; let st = {}, r, t = Date.now();
  for (const s of ['first', 'papers', 'apply']) { r = await (0, eval)('(' + wrap(SRC, API, 'i', 't', s, st) + ')')({ page: p }); if (!r.ok) break; Object.assign(st, r.r); delete st.pic; }
  const s = await p.evaluate(() => JSON.parse(localStorage.s || '{"st":[],"ap":[]}')), got = r.ok ? 'sent' : r.m, ok = want(got, s, st); if (!ok) bad++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name + ' | ' + ((Date.now() - t) / 1000).toFixed(1) + 's | ' + got.slice(0, 150) + (ok ? '' : ' | ' + JSON.stringify({ st, s, steps: fake.steps }).slice(0, 900))); await p.close(); return c;
}
await Promise.resolve();
const all = [async () => {
  const c = await run('new student, everything right', {}, {}, (g, s, st) => { const v = s.st[0]?.v, a = s.ap[0]; return g === 'sent' && v.b === '2004-05-06' && v.x === '2033-02-02' && v.i === '2023-02-03' && v.c1 === 'Nigeria' && v.c2 === 'Turkey' && v.c3 === "Côte d'Ivoire" && v.l === 'Òkafor' && a.p.includes('Without Thesis') && !a.p.includes('Finance') && a.p.includes('Nisantasi') && a.q === '2026-2027 Spring' && st.sent === '9000' && fake.steps.join() === 'login,account,info,docs,programme,compare,apply'; });
  await run('same again: found, not sent twice', {}, {}, (g, s, st) => g === 'sent' && s.ap.length === 1 && s.st.length === 1 && st.before === 1, c);
  await run('known student, other programme', {}, { course: 'Nursing', level: 'Bachelor degree', language: 'Turkish', uni: 'Istanbul Kent University' }, (g, s) => g === 'sent' && s.st.length === 1 && s.ap.length === 2 && s.ap[1].p.includes('Turkish') && s.ap[1].p.includes('Istanbul Kent'), c);
}, async () => {
  await run('wrong password', {}, { login: { email: 'a', password: 'b' } }, (g, s) => /did not let us sign in/.test(g) && !s.st.length);
  await run('robot check: stops', { captcha: 1 }, {}, (g, s) => /robot check/.test(g) && !s.st.length);
  await run('programme not open', {}, { course: 'Dentistry' }, (g, s) => /not open at ASKUNI/.test(g) && !s.ap.length);
  await run('two that look the same', { twins: 1 }, { course: 'Nursing', level: 'Bachelor degree', uni: 'Istanbul Kent University' }, (g, s) => /look the same|more than one/.test(g) && !s.ap.length);
  await run('other intake', { season: ['2027 Fall (September 2027)'] }, {}, (g, s) => /another intake/.test(g) && !s.ap.length);
  await run('ASKUNI refuses the passport', { refuse: 'Passport number already exists' }, {}, (g, s) => /already exists/.test(g) && !s.st.length);
  await run('file refused', { badfile: 1 }, {}, (g, s) => /did not take/.test(g) && !s.st.length);
  await run('country it does not know', {}, { fields: { nationality: 'Atlantis' } }, (g, s) => /no “Atlantis”/.test(g) && !s.st.length);
  await run('look only: never pressed', {}, { look: 1 }, (g, s, st) => g === 'sent' && !s.ap.length && /Without Thesis/.test(st.looked));
}];
/* both halves side by side; the page text and our fake server are per run */
const only = process.argv[2]; for (const [i, a] of all.entries()) if (!only || only === String(i + 1)) await a(); await b.close(); console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
