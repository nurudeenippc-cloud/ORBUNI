// Wallet extras (23 Dec 2026, owner's three recordings): live numbers, Level, monthly statements, payment rules and payments waiting for a yes or no.
// Every call works on ONE account: the caller's own, decided by index.ts. The answer never names the payment company.
const env = (k: string) => Deno.env.get(k) ?? "";
const KEY = env("WHOP_API_KEY").replace(/\s+/g, ""), API = "https://api.whop.com/api/v1";
export const MONEYX = ["money_now", "money_level", "statement", "rules", "rule_add", "rule_set", "rule_del", "held_act", "customers", "summary"];
export type Res = { status: number; body: any };
export type Deps = { report: (acc: string, from: Date, to: Date) => Promise<Res>; moves: (acc: string, cursor: string, dir: string, after?: string, before?: string) => Promise<{ ok: boolean; act: any[]; fees: any[]; next: string }> };

async function call(method: string, path: string, body?: unknown, idem?: string) {
  try {
    const r = await fetch(API + path, { method, headers: { Authorization: "Bearer " + KEY, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}), ...(idem ? { "Idempotency-Key": idem } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000) });
    return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) as any };
  } catch { return { ok: false, status: 0, j: {} as any }; }
}
const words = (x: unknown, n: number) => String(x ?? "").replace(/whop/gi, "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const num = (v: any) => { const n = Number(v && typeof v === "object" ? v.amount : v); return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0; };
const bad = (status: number, error: string): Res => ({ status, body: { error } }), LATER = "That couldn't be read right now. Try again in a minute.";
const why = (w: any) => String(w.j?.error?.message || w.status).slice(0, 200);

/* ---------- payment rules: what may be checked, how, and with which value ---------- */
const NUMS = ["eq", "gte", "lte"], TEXT = ["eq", "neq"], ACT = ["block", "review", "enforce_3ds", "allow"];
const FIELD: Record<string, string[]> = { risk_score: NUMS, amount_in_usd: NUMS, card_country: TEXT, customer_email: [...TEXT, "contains", "starts_with", "ends_with"], ip_address: TEXT };
const IP = /^(\d{1,3}(\.\d{1,3}){3}|[0-9a-f:]{3,45})$/i;
export function ruleFrom(b: any): { rule?: any; error?: string } {
  const name = words(b.name, 60), action = String(b.act || ""), list = Array.isArray(b.when) ? b.when : [];
  if (!name) return { error: "Give the rule a name." }; if (!ACT.includes(action)) return { error: "Choose what should happen." };
  if (!list.length || list.length > 5) return { error: "Choose at least one condition, and five at most." };
  const all: any[] = [];
  for (const c of list) {
    const field = String(c?.field || ""), operator = String(c?.op || ""), raw = String(c?.value ?? "").trim(); if (!Object.hasOwn(FIELD, field) || !FIELD[field].includes(operator)) return { error: "One condition isn't finished." };
    if (!raw || raw.length > 120) return { error: "One condition has no value." };
    let value: any = raw;
    if (field === "risk_score") { value = Number(raw); if (!Number.isInteger(value) || value < 0 || value > 100) return { error: "The risk score goes from 0 to 100." }; }
    if (field === "amount_in_usd") { value = Number(raw); if (!Number.isFinite(value) || value < 0 || value > 1e6) return { error: "Enter an amount in US dollars." }; value = Math.round(value * 100) / 100; }
    if (field === "card_country") { value = raw.toUpperCase(); if (!/^[A-Z]{2}$/.test(value)) return { error: "Choose a country." }; }
    if (field === "ip_address" && !IP.test(raw)) return { error: "That is not an internet address (IP)." };
    if (field === "customer_email") { value = raw.toLowerCase(); if (["eq", "neq"].includes(operator) && !/^\S+@\S+\.\S+$/.test(value)) return { error: "Enter a full email address." }; if (value.length < 4) return { error: "Write at least four letters of the email address." }; }
    all.push({ field, operator, value });
  }
  /* honest students pay from everywhere: a country alone may ask for the bank check, never close the door (owner's fraud guards, 23 Dec) */
  if (action === "block" && all.every((c) => c.field === "card_country")) return { error: "Blocking a whole country turns honest students away. Use the bank check, or add another condition." };
  /* a rule that fits every payment would close or open the whole shop */
  if (["block", "allow"].includes(action) && all.every((c) => c.operator === "neq" || (typeof c.value === "number" && ((c.operator === "gte" && c.value <= 0) || (c.operator === "lte" && c.value >= (c.field === "risk_score" ? 100 : 2500)))))) return { error: "This would fit almost every payment. Make it more exact." };
  return { rule: { name, action, conditions: { all } } };
}
const showRule = (r: any) => ({ id: String(r.id), name: words(r.name, 60), act: String(r.action), on: r.status === "active", at: r.created_at, when: ((r.conditions?.all || []) as any[]).map((c) => ({ field: String(c.field), op: String(c.operator), value: Array.isArray(c.value) ? c.value.join(", ") : c.value })) });
async function ruleList(acc: string): Promise<any[] | null> {
  const out: any[] = []; for (const s of ["active", "inactive"]) { const w = await call("GET", "/payment_rules?account_id=" + acc + "&status=" + s + "&first=50"); if (!w.ok) { console.warn("rules", why(w)); return null; } out.push(...((w.j.data || []) as any[]).filter((r) => r.account_id === acc)); }
  return out;
}
/* a rule, only when it belongs to this account */
async function own(acc: string, id: string) { if (!/^prule_[A-Za-z0-9]{6,40}$/.test(id)) return null; const w = await call("GET", "/payment_rules/" + id); return w.ok && w.j?.account_id === acc && w.j?.status !== "deleted" ? w.j : null; }

/* the families of the balance summary, in the order a person reads them. A cost stands under what caused it */
const ORDER: [string, string][] = [["payments", "Payments"], ["refunds", "Refunds"], ["disputes", "Disputes"], ["disputes_back", "Disputes won back"], ["referral", "Referral earnings"], ["share", "Shared earnings"], ["transfers", "Transfers"], ["deposits", "Money added"], ["exchange", "Currency exchange"], ["cards", "Cards"], ["ads", "Ads"], ["levels", "Back from your level"], ["fees", "Other fees"], ["other", "Other"], ["payouts", "Withdrawals"], ["payouts_back", "Withdrawals that came back"]];
const NAME: Record<string, string> = Object.fromEntries(ORDER);
export function family(line: string, grouping: string, amount: number): [string, string, boolean] {
  const fee = /fee|sales_tax|interchange|markup/.test(line), g = (k: string): [string, string, boolean] => [k, NAME[k], fee && k !== "fees"];
  if (/dispute|clawback/.test(line)) return !fee && amount > 0 ? g("disputes_back") : g("disputes");
  if (/withdrawal|payout_fee/.test(line) || (grouping === "withdrawals" && !/payment/.test(line))) return !fee && amount > 0 ? g("payouts_back") : g("payouts");
  if (/revshare|revenue_share|^application_fee|platform_earning/.test(line)) return ["share", NAME.share, false];
  if (/affiliate|referral/.test(line)) return ["referral", NAME.referral, false];
  if (/refund|resolution_center/.test(line)) return g("refunds");
  if (/^card_|recipient_wallet/.test(line)) return g("cards"); if (/^ads?_/.test(line)) return g("ads"); if (/^levels/.test(line)) return g("levels");
  if (/swap|conversion|^fx_(?!percentage)/.test(line)) return g("exchange"); if (/topup|deposit|treasury_payin/.test(line)) return g("deposits"); if (/transfer|airdrop/.test(line)) return g("transfers");
  if (/payment|processing|billing|cross_border|fx_percentage|buyer_fee|3ds|three_ds|fraud|economic|orchestration|installment|sales_tax|high_risk/.test(line) || grouping === "payments") return g("payments");
  return fee || grouping === "fees" ? g("fees") : g("other");
}
/* the first moment of a day in that time zone (the second round is for days when the clocks change) */
export function midnight(y: number, m: number, d: number, tz: string): Date {
  const want = Date.UTC(y, m - 1, d), fmt = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }); let t = want;
  for (let i = 0; i < 2; i++) { const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map((x) => [x.type, +x.value])); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); }
  return new Date(t);
}
/* how many payments, refunds and so on; null when there are too many to count at once */
async function howOften(acc: string, f: Date, to: Date, cur: string): Promise<Record<string, number> | null> {
  const n: Record<string, number> = {}; let c = "";
  for (let i = 0; i < 6; i++) {
    const w = await call("GET", "/financial_activity?account_id=" + acc + "&limit=60&include_resource=false&exclude_internal_movements=true&posted_after=" + f.toISOString() + "&posted_before=" + to.toISOString() + (c ? "&cursor=" + encodeURIComponent(c) : "")); if (!w.ok || !Array.isArray(w.j?.data)) { console.warn("how often", why(w)); return null; }
    for (const x of w.j.data as any[]) { const v = Number(x.amount) || 0; if (!v || (cur !== "all" && String(x.currency?.code || "usd").toLowerCase() !== cur)) continue; const g = family(String(x.line_type || ""), "", v); if (!g[2]) n[g[0]] = (n[g[0]] || 0) + 1; }
    if (!w.j.page_info?.has_next_page) return n; c = String(w.j.page_info.end_cursor || ""); if (!c) return n;
  }
  return null;
}

export async function moneyX(acc: string, action: string, body: any, d: Deps, since: string | null): Promise<Res> {
  if (action === "money_now") { const w = await call("GET", "/accounts/" + acc); return w.ok && w.j?.total_usd != null ? { status: 200, body: { ok: true, total: num(w.j.total_usd) } } : bad(502, LATER); }
  if (action === "money_level") {
    const w = await call("GET", "/accounts/" + acc), l = w.j?.level; if (!w.ok) return bad(502, LATER); const n = (v: unknown) => Math.max(0, Math.round(Number(v) || 0)), s = l?.points_by_source || {};
    return { status: 200, body: { ok: true, level: Math.min(10, n(l?.current ?? l?.applied_level)), points: n(l?.points), cards: n(s.cards), ads: n(s.ads), invest: n(s.trading), resets: l?.resets_at || null } };
  }
  if (action === "statement") {
    const m = /^(20\d\d)-(0[1-9]|1[0-2])$/.exec(String(body.month || "")); if (!m) return bad(400, "Which month?");
    const from = new Date(Date.UTC(+m[1], +m[2] - 1, 1)), end = new Date(Date.UTC(+m[1], +m[2], 1)), now = new Date(); if (from > now || now.getTime() - from.getTime() > 1130 * 864e5) return bad(400, "There is no statement for that month.");
    const to = end > now ? now : end, cur = String(body.cursor || ""); if (cur.length > 600) return bad(400, "Nothing more to show.");
    const [r, a] = await Promise.all([cur ? null : d.report(acc, from, to), d.moves(acc, cur, "", from.toISOString(), to.toISOString())]);
    if (!a.ok || (r && r.status !== 200)) return bad(502, "The statement couldn't be made right now. Try again in a minute.");
    return { status: 200, body: { ok: true, month: m[0], from: from.toISOString(), to: to.toISOString(), done: end <= now, ...(r ? { start: r.body.start, end: r.body.end, in: r.body.in, out: r.body.out, cats: r.body.cats } : {}), act: a.act, fees: a.fees, next: a.next } };
  }
  if (action === "rules") {
    const now = Date.now(), f = new Date(now - 30 * 864e5).toISOString(), stat = (m: string) => call("GET", "/stats/time_series/" + m + "?account_id=" + acc + "&interval=month&from=" + f + "&to=" + new Date(now).toISOString() + "&breakdown_by=payment_rule_ids");
    const [l, a, b, h] = await Promise.all([ruleList(acc), stat("payment_rule_matches"), stat("payment_rule_matched_volume"), call("GET", "/payments?account_id=" + acc + "&status=authorized&first=20")]); if (!l) return bad(502, LATER);
    const add = (w: any) => { const o: Record<string, number> = {}; if (w.ok) for (const p of (w.j?.data?.points || []) as any[]) for (const x of (p.breakdown || []) as any[]) o[String(x.name)] = (o[String(x.name)] || 0) + (Number(x.value) || 0); return o; }, n = add(a), v = add(b);
    if (!a.ok) console.warn("rule matches", why(a)); if (!h.ok) console.warn("held", why(h));
    return { status: 200, body: { ok: true, rules: l.map((r) => ({ ...showRule(r), hits: Math.round(n[r.id] || 0), sum: num(v[r.id]) })), held: ((h.ok ? h.j.data : []) || []).filter((p: any) => /^pay_/.test(String(p.id)) && p.substatus === "requires_capture").map((p: any) => ({ id: p.id, who: words(p.user?.name || p.member?.name || p.billing_address?.name || "A customer", 60), amount: num(p.usd_total ?? p.total), at: p.created_at, until: p.auto_capture_at || null, risk: p.risk_score ?? null })) } };
  }
  if (action === "rule_add") {
    const r = ruleFrom(body); if (!r.rule) return bad(400, r.error || "Check the rule."); const l = await ruleList(acc); if (!l) return bad(502, LATER); if (l.length >= 20) return bad(409, "Twenty rules is the most. Remove one first.");
    const same = l.find((x) => x.action === r.rule.action && JSON.stringify((x.conditions?.all || []).map((c: any) => [c.field, c.operator, String(c.value)]).sort()) === JSON.stringify(r.rule.conditions.all.map((c: any) => [c.field, c.operator, String(c.value)]).sort())); if (same) return bad(409, "You already have this rule: " + words(same.name, 60) + ".");
    const key = String(body.key || ""), w = await call("POST", "/payment_rules", { account_id: acc, ...r.rule }, /^[A-Za-z0-9-]{8,60}$/.test(key) ? acc + "-" + key : undefined); if (!w.ok) { console.warn("rule add", why(w)); return bad(502, "The rule couldn't be saved. Try again in a minute."); }
    return { status: 200, body: { ok: true, rule: { ...showRule({ status: "active", ...w.j }), hits: 0, sum: 0 } } };
  }
  if (action === "rule_set" || action === "rule_del") {
    const r = await own(acc, String(body.id || "")); if (!r) return bad(404, "That rule was not found.");
    const w = action === "rule_del" ? await call("DELETE", "/payment_rules/" + r.id) : await call("POST", "/payment_rules/" + r.id + (body.on ? "/activate" : "/deactivate")); if (!w.ok) { console.warn(action, why(w)); return bad(502, "That didn't work. Try again in a minute."); }
    return { status: 200, body: { ok: true, id: r.id, on: action === "rule_set" ? !!body.on : undefined } };
  }
  /* everyone who paid this account: the payments themselves, trimmed; the screen adds them up per person. Names only, no email or phone */
  if (action === "customers") {
    let after = String(body.cursor || ""); if (after.length > 600) return bad(400, "Nothing more to show."); const all: any[] = []; let more = false;
    const goods = after ? Promise.resolve(null) : call("GET", "/products?account_id=" + acc + "&first=100");
    for (let i = 0; i < 4; i++) {
      const w = await call("GET", "/payments?account_id=" + acc + "&status=paid&first=100" + (after ? "&after=" + encodeURIComponent(after) : "")); if (!w.ok || !Array.isArray(w.j?.data)) { console.warn("customers", why(w)); return bad(502, "Your customers couldn't be read right now. Try again in a minute."); }
      all.push(...w.j.data); more = !!w.j.page_info?.has_next_page && !!w.j.page_info?.end_cursor; if (!more) break; after = String(w.j.page_info.end_cursor);
    }
    const g = await goods, name: Record<string, string> = {}; if (g?.ok) for (const x of (g.j?.data || []) as any[]) name[x.id] = words(x.title, 80);
    return { status: 200, body: { ok: true, names: name, next: more ? after : "", list: all.filter((p) => /^pay_/.test(String(p.id))).map((p) => {
      const t = num(p.total), sum = num(p.usd_total ?? p.total), back = t ? Math.min(sum, Math.round(sum * num(p.refunded_amount) / t * 100) / 100) : 0, who = words(p.user?.name || p.user?.username || p.billing_address?.name, 60);
      return { id: p.id, u: String(p.user?.id || p.member_id || p.member?.id || p.id), who: who || "A customer", sum, back, at: p.paid_at || p.created_at, of: String(p.product_id || p.product?.id || ""), asked: !!p.dispute_created_at };
    }).filter((p) => p.sum > 0) } };
  }
  /* Reports > Balance summary (owner's recording of 23 Dec, 15:43): start, everything that moved with how often and what it cost, payouts, end. Any dates, currency and time zone */
  if (action === "summary") {
    const dd = (v: unknown) => /^(20\d\d)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(String(v || "")), a = dd(body.from), b = dd(body.to), tz = String(body.tz || "UTC"), cur = String(body.currency || "all").toLowerCase(); if (!a || !b) return bad(400, "Choose the dates.");
    if (!/^[A-Za-z0-9_+\-/]{2,40}$/.test(tz)) return bad(400, "Choose a time zone."); try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); } catch { return bad(400, "Choose a time zone."); } if (!/^(all|[a-z]{3,5})$/.test(cur)) return bad(400, "Choose a currency.");
    const f = midnight(+a[1], +a[2], +a[3], tz), e = midnight(+b[1], +b[2], +b[3] + 1, tz), now = new Date(), to = e > now ? now : e; if (f >= to) return bad(400, "The first day must come before the last day."); if (now.getTime() - f.getTime() > 1130 * 864e5) return bad(400, "Reports go back three years.");
    const q = "account_id=" + acc, range = "&from=" + f.toISOString() + "&to=" + to.toISOString();
    const [w, n] = await Promise.all([call("GET", "/financial_reports?" + q + "&report_type=balance_activity&group_by=month&timezone=" + encodeURIComponent(tz) + (cur === "all" ? "&in_currency=usd" : "&currency=" + cur) + range), howOften(acc, f, to, cur)]);
    if (!w.ok || !Array.isArray(w.j?.rows)) { console.warn("summary", why(w)); return bad(502, "The report couldn't be made right now. Try again in a minute."); }
    const by: Record<string, { k: string; name: string; amount: number; fee: number; n: number | null }> = {}, r2 = (v: number) => Math.round(v * 100) / 100;
    for (const x of w.j.rows as any[]) { const v = Number(x.amount) || 0, l = String(x.line_category || ""); if (!v) continue; const g = family(l, String(x.grouping || ""), v), y = by[g[0]] = by[g[0]] || { k: g[0], name: g[1], amount: 0, fee: 0, n: null }; if (g[2]) y.fee += v; else y.amount += v; }
    const all = ORDER.map((o) => by[o[0]]).filter(Boolean).map((x) => ({ ...x, amount: r2(x.amount), fee: r2(x.fee), n: n ? n[x.k] || null : null })).filter((x) => x.amount || x.fee), out = all.filter((x) => x.k === "payouts" || x.k === "payouts_back"), act = all.filter((x) => !out.includes(x)), sum = (l: any[], k: string) => r2(l.reduce((s, x) => s + x[k], 0));
    return { status: 200, body: { ok: true, from: a[0], to: b[0], tz, currency: cur, start: num(w.j.beginning_balance), end: num(w.j.ending_balance), before: sum(act.filter((x) => x.k !== "fees"), "amount"), fees: r2(sum(act, "fee") + sum(act.filter((x) => x.k === "fees"), "amount")), act, out, currencies: (Array.isArray(w.j.currencies) ? w.j.currencies : []).map((c: unknown) => String(c).toLowerCase()).filter((c: string) => /^[a-z]{3,5}$/.test(c)).slice(0, 30), today: e > now } };
  }
  if (action === "held_act") {
    const id = String(body.id || ""), take = body.do === "take"; if (!/^pay_[A-Za-z0-9]{6,40}$/.test(id) || !["take", "refuse"].includes(String(body.do))) return bad(400, "Which payment?");
    const p = await call("GET", "/payments/" + id); if (!p.ok || (p.j?.account_id || p.j?.account?.id || p.j?.company?.id) !== acc) return bad(404, "That payment was not found."); if (p.j.substatus !== "requires_capture") return bad(409, "This payment was already decided.");
    const w = await call("POST", "/payments/" + id + (take ? "/capture" : "/void"), {}, id + (take ? "-take" : "-refuse")); if (!w.ok) { console.warn("held", why(w)); return bad(502, "That didn't work. Try again in a minute."); }
    return { status: 200, body: { ok: true } };
  }
  return bad(400, "Unknown action.");
}
