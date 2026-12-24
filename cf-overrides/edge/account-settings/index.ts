// Supabase edge function "account-settings" (24 Dec 2026, owner: "all these settings ... inside of their portal ... they're responsible for their sub account").
// A partner, or somebody from our team, changes the settings of THEIR OWN payment account: card-statement name, customer emails, bank check, refunds, tax, policies.
//   get                      everything the screens show, in our own words
//   save  { key, value }     one setting from the list below, checked here first. Nothing else can be changed.
//   policy { kind, name, data | remove }   a PDF (at most 4 MB)
//   apply { do }             pay later, a higher limit, PayPal: list, start, open, answer, file, send, paypal
//   ack                      "I run this account and I am responsible for it", once, before the first change
// The account always comes from the signed-in person (never from the request). The owner's is the company's. Every change is written down with who made it.
// Not here on purpose: moving money, view-only, covering other accounts' debts, who owns the account. The payment company's key and name never leave the server.
import { createClient } from "jsr:@supabase/supabase-js@2";
const env = (k: string) => Deno.env.get(k) ?? "";
const KEY = env("WHOP_API_KEY").replace(/\s+/g, ""), API = "https://api.whop.com/api/v1", COMPANY = env("WHOP_ACCOUNT_ID") || "biz_340OHdZOPCa81N", CRON = env("ORB_CRON_SECRET");
const svc = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const ORIG = ["https://myorbuni.com", "https://www.myorbuni.com"];
const clean = (x: unknown, n: number) => String(x ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const hide = (x: unknown) => clean(String(x ?? "").replace(/whop/gi, "our payment partner"), 200);
async function call(method: string, path: string, body?: unknown) {
  try { const r = await fetch(API + path, { method, headers: { Authorization: "Bearer " + KEY, Accept: "application/json", "Api-Version-Date": "2026-12-18", ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000) }); return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) as any }; }
  catch { return { ok: false, status: 0, j: {} as any }; }
}
const no = (m: string): never => { throw Object.assign(new Error(m), { say: 1 }); };
const flag = (v: unknown) => (typeof v === "boolean" ? v : no("Choose on or off."));
const usd = (v: unknown, max: number) => { if (v == null || v === "") return null; const n = Math.round(Number(v)); if (!Number.isFinite(n) || n < 0 || n > max) no("Enter a whole amount between 0 and " + max + "."); return n || null; };
const isPic = (b: Uint8Array) => (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47);
const POL: Record<string, string> = { refund: "return_policy", cancel: "cancellation_policy", terms: "terms_of_service", privacy: "privacy_policy", eula: "eula" };
/* a tax number per country: [our name for it, the payment company's type]. Only countries where one number says "registered for sales tax". */
const EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
const TAXNO: Record<string, string> = { ...Object.fromEntries(EU.map((c) => [c, "eu_vat"])), GB: "gb_vat", TR: "tr_tin", NG: "ng_tin", KE: "ke_pin", GH: "gh_tin", ZA: "za_vat", AE: "ae_trn", SA: "sa_vat", US: "us_ein", CA: "ca_gst_hst", AU: "au_abn", IN: "in_gst", CH: "ch_vat", NO: "no_vat", EG: "eg_tin", UG: "ug_tin", TZ: "tz_vat", SN: "sn_ninea", CM: "cm_niu", MA: "ma_vat" };
const MAIL: Record<string, string> = { mail_renew: "renewal_reminder_emails", mail_fail: "failed_payment_emails", mail_cancel: "cancellation_emails", mail_review: "review_request_emails", mail_bill: "invoice_reminder_emails" };
/* key -> which part of the account it belongs to and what is sent. Anything that is not here is refused. */
export const SET: Record<string, (v: any) => { at: "" | "/preferences"; body: any }> = {
  descriptor: (v) => { const t = clean(v, 40).toUpperCase().replace(/[^A-Z0-9]/g, ""); if (!t) return { at: "", body: { statement_descriptor: null } }; if (t.length < 3 || t.length > 17 || !/[A-Z]/.test(t)) no("Use 3 to 17 letters or numbers, with at least one letter."); if (/WHOP/.test(t)) no("Please use your own name."); return { at: "", body: { statement_descriptor: "WHOP*" + t } }; },
  title: (v) => { const t = clean(v, 60); if (t.length < 2) no("Enter the name."); if (/whop/i.test(t)) no("Please use your own name."); return { at: "", body: { title: t } }; },
  about: (v) => ({ at: "", body: { description: clean(v, 400) || null } }),
  invoice: (v) => { const t = clean(v, 12).toUpperCase().replace(/[^A-Z0-9]/g, ""); if (t && (t.length < 3 || t.length > 8)) no("Use 3 to 8 letters or numbers."); return { at: "", body: { invoice_prefix: t || null } }; },
  mail_all: (v) => ({ at: "", body: { send_customer_emails: flag(v) } }),
  ...Object.fromEntries(Object.entries(MAIL).map(([k, f]) => [k, (v: any) => ({ at: "/preferences" as const, body: { [f]: flag(v) } })])),
  approvals: (v) => ({ at: "", body: { orchestration_enabled: flag(v) } }),
  currency: (v) => { if (v !== null && !["usd", "eur", "gbp"].includes(v)) no("Choose a currency."); return { at: "/preferences", body: { preferred_settlement_currency: v } }; },
  bank_check: (v) => ({ at: "", body: { three_ds_level: flag(v) ? "mandate_challenge" : "mandate_if_required" } }),
  alert_refund: (v) => { const n = usd(v, 1000); if (n == null) no("Enter an amount."); return { at: "/preferences", body: { dispute_alert_auto_refund_threshold_usd: n } }; },
  fighter: (v) => ({ at: "/preferences", body: { dispute_fighter_enabled: flag(v) } }),
  rules_renew: (v) => ({ at: "/preferences", body: { off_session_payment_rules: flag(v) } }),
  auto_refund: (v) => { const c = usd(v?.card, 500), f = usd(v?.later, 500), p = usd(v?.paypal, 500), m = clean(v?.message, 400); if ((c || f || p) && m.length < 5) no("Write the message your customer gets."); return { at: "", body: { payment_controls: { resolution_center_auto_refund: { card_threshold_usd: c, financing_threshold_usd: f, paypal_threshold_usd: p, message: m || null } } } }; },
  directory: (v) => ({ at: "", body: { show_user_directory: flag(v), home_preferences: v ? [] : ["hide_member_count", "hide_members_card"] } }),
  tax_type: (v) => { if (!["inclusive", "exclusive"].includes(v)) no("Choose one."); return { at: "", body: { tax_type: v } }; },
  /* who works out and pays the tax on sales: the person, or our payment partner for a fee the screen names */
  tax_by: (v) => { const m: Record<string, string> = { me: "none", file: "self", all: "whop" }; if (!Object.hasOwn(m, String(v))) no("Choose one."); return { at: "", body: { tax_remitted_by: m[v] } }; },
  tax_no: (v) => { const cc = clean(v?.country, 2).toUpperCase(), n = clean(v?.number, 40).replace(/[^A-Za-z0-9-]/g, "").toUpperCase(); if (!Object.hasOwn(TAXNO, cc)) no("Choose a country from the list."); if (n.length < 5) no("Enter the number."); return { at: "", body: { tax_identifiers: [{ tax_id_type: TAXNO[cc], tax_id_value: TAXNO[cc] === "eu_vat" && !/^[A-Z]{2}/.test(n) ? (cc === "GR" ? "EL" : cc) + n : n }] } }; },
  tax_ids: (v) => ({ at: "", body: { collect_vat_id: flag(v) } }),
  address: (v) => { const cc = clean(v?.country, 2).toUpperCase(), l1 = clean(v?.line1, 120), city = clean(v?.city, 80), nm = clean(v?.name, 120); if (!/^[A-Z]{2}$/.test(cc)) no("Choose the country."); if (l1.length < 4) no("Enter the street and number."); if (city.length < 2) no("Enter the city."); if (nm.length < 2) no("Enter your name or your business's legal name."); return { at: "", body: { business_name: nm, business_address: { line1: l1, line2: clean(v?.line2, 120) || null, city, state: clean(v?.state, 60) || null, postal_code: clean(v?.zip, 20) || null, country: cc } } }; },
};
const doc = (d: any) => (d ? { name: clean(d.filename || d.name || "Uploaded", 80) } : null);
export function show(a: any, p: any) {
  const c = a.payment_controls || {}, r = c.resolution_center_auto_refund || {}, cap = a.capabilities || {}, ver = a.verification || {}, adr = a.business_address, lim = c.checkout_limit;
  return { name: clean(a.title, 80), about: clean(a.description, 400), invoice: clean(a.invoice_prefix, 12), logo: !!(a.logo && (a.logo.id || a.logo.url || a.logo.source_url)) || !!a.logo_url, currency_now: p.preferred_settlement_currency ?? null,
    descriptor: String(a.statement_descriptor || "").replace(/^WHOP\*?/i, "").trim(), mail_all: a.send_customer_emails !== false, ...Object.fromEntries(Object.entries(MAIL).map(([k, f]) => [k, p[f] !== false])),
    approvals: a.orchestration_enabled === true, limit: lim ? Number(lim.amount) : null,
    methods: { cards: cap.accept_card_payments, bank: cap.accept_bank_payments, later: cap.accept_bnpl_payments }, payouts: { bank: cap.standard_payout, instant: cap.instant_payout, deposit: cap.bank_deposit },
    bank_check: a.three_ds_level === "mandate_challenge" || c.enforce_3ds === true, bank_check_fixed: c.enforce_3ds === true,
    alert_refund: p.dispute_alert_auto_refund_threshold_usd ?? c.dispute_alert_auto_refund?.threshold_usd ?? null, alert_min: p.dispute_alert_auto_refund_minimum_usd ?? 0, alert_locked: p.dispute_alert_auto_refund_locked === true, fighter: (p.dispute_fighter_enabled ?? a.dispute_fighter_enabled) === true, rules_renew: p.off_session_payment_rules === true,
    auto_refund: { card: r.card_threshold_usd ?? null, later: r.financing_threshold_usd ?? null, paypal: r.paypal_threshold_usd ?? null, message: r.message ? hide(r.message) : "", locked: r.locked === true },
    health: { dispute: a.dispute_rate == null ? null : Number(a.dispute_rate), reserve: c.reserve?.percentage ?? null, hold: c.reserve?.hold_period_days ?? null, alert_fee: c.dispute_alert_fee_usd ?? null, extra: c.high_risk_processing_fee_percentage ?? null, delay: c.pending_balance_delay_days ?? null, status: String(a.status || "") },
    directory: a.show_user_directory !== false, tax: { by: ({ none: "me", self: "file", whop: "all" } as any)[a.tax?.remitted_by || a.tax_remitted_by] || "me", type: a.tax?.price_behavior || a.tax_type || "exclusive", numbers: ((a.tax?.identifiers || []) as any[]).slice(0, 20).map((x) => ({ kind: clean(x.tax_id_type || x.type, 20), number: clean(x.tax_id_value || x.value, 40), ok: String(x.verification_status || x.status || "") })), ids: (a.tax?.collect_buyer_tax_id ?? a.collect_vat_id) === true },
    address: adr ? { name: clean(a.business_name, 120), line1: clean(adr.line1, 120), line2: clean(adr.line2, 120), city: clean(adr.city, 80), state: clean(adr.state, 60), zip: clean(adr.postal_code, 20), country: clean(adr.country, 2) } : null,
    policies: Object.fromEntries(Object.entries(POL).map(([k, f]) => [k, doc(a[f])])), id: String(ver.individual?.status || "not_started"), business: ver.business ? String(ver.business.status || "not_started") : "not_started", todo: (a.required_actions || []).length };
}
export async function read(acc: string, fresh?: { at: string; j: any; over?: any }) { const [a, p, k] = await Promise.all([call("GET", "/accounts/" + acc), call("GET", "/accounts/" + acc + "/preferences"), svc.from("pay_brand").select("brand, logo").eq("account_id", acc).maybeSingle()]); if (!a.ok) { console.warn("settings read", a.status); return null; } if (!p.ok) console.warn("preferences", p.status, String(p.j?.error?.message || "").slice(0, 200)); const f = fresh?.j && typeof fresh.j === "object" ? fresh.j : {}; return { ...show(fresh?.at === "" ? { ...a.j, ...f, tax: f.tax || a.j.tax } : a.j, { ...(p.ok ? p.j : {}), ...(fresh?.at === "/preferences" ? f : {}) }), ...(fresh?.over || {}), prefs: p.ok, brand: k.data?.brand || {}, img: k.data?.logo || null }; }
/* the look of myorbuni.com/pay for this seller: names from this list only, so nothing typed ever reaches the page */
const LOOK: Record<string, string[]> = { bg: ["auto", "black", "graphite", "navy", "forest", "wine", "plum", "white", "cream", "sky", "mint", "rose"], btn: ["blue", "indigo", "violet", "pink", "red", "orange", "amber", "green", "teal", "sky", "gray"], font: ["system", "classic", "rounded"], edge: ["round", "soft", "square"] };
/* what buyers meet on myorbuni.com/pay besides the look (24 Dec 2026): where they go after paying, a phone number, saying yes to the terms, who to ask for help */
const EXTRA: Record<string, (v: any) => any> = {
  after: (v) => { const t = clean(v, 300); if (!t) return null; let u: URL; try { u = new URL(/^https?:\/\//i.test(t) ? t : "https://" + t); } catch { return no("Enter a web address, for example youragency.com/thank-you."); } if (u.protocol !== "https:" || u.username || u.password || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) || /(^|\.)whop\.com$/i.test(u.hostname)) return no("Use a normal https web address."); return u.href.slice(0, 300); },
  phone: (v) => flag(v) || null, agree: (v) => flag(v) || null,
  help: (v) => { const name = clean(v?.name, 60), email = clean(v?.email, 120).toLowerCase(), phone = clean(v?.phone, 24).replace(/[^0-9+ ]/g, ""); if (!name && !email && !phone) return null; if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) return no("Check the email address."); if (!email && phone.replace(/\D/g, "").length < 7) return no("Add an email address or a phone number."); return { name, email, phone }; } };
async function extra(acc: string, key: string, v: any, who: string, me: string) {
  const { data: k } = await svc.from("pay_brand").select("brand").eq("account_id", acc).maybeSingle(), o = { ...(k?.brand || {}) }, x = EXTRA[key](v);
  if (key === "agree" && x && !o.terms) no("Add your terms of service first, under Legal. Buyers must be able to read what they accept.");
  if (x == null) delete o[key]; else o[key] = x; const { error } = await svc.from("pay_brand").upsert({ account_id: acc, brand: o, at: new Date().toISOString() });
  await svc.from("account_settings_log").insert({ account_id: acc, profile_id: who || null, by_name: me, key, value: key === "help" ? "changed" : x, ok: !error }); if (error) no("That didn't save. Try again in a minute."); return undefined;
}
async function brand(acc: string, v: any, who: string, me: string) { const { data: was } = await svc.from("pay_brand").select("brand").eq("account_id", acc).maybeSingle(); const o: any = { ...(was?.brand || {}) }; for (const k in LOOK) { const x = String(v?.[k] ?? LOOK[k][0]); if (!LOOK[k].includes(x)) no("Choose one from the list."); o[k] = x; } const { error } = await svc.from("pay_brand").upsert({ account_id: acc, brand: o, at: new Date().toISOString() }); await svc.from("account_settings_log").insert({ account_id: acc, profile_id: who || null, by_name: me, key: "brand", value: o, ok: !error }); if (error) no("That didn't save. Try again in a minute."); return undefined; }
async function save(acc: string, body: any, who: string, me: string, kind = "") {
  const f = Object.hasOwn(SET, String(body.key)) ? SET[String(body.key)] : null; if (!f) return no("That can't be changed here.");
  if (body.key === "title" && kind === "partner" && /my\s*orbuni/i.test(String(body.value))) no("Please use your agency's own name.");
  const s = f(body.value), w = await call("PATCH", "/accounts/" + acc + s.at, s.body);
  await svc.from("account_settings_log").insert({ account_id: acc, profile_id: who || null, by_name: me, key: String(body.key), value: body.key === "address" ? { country: s.body.business_address?.country } : body.key === "tax_no" ? { country: clean(body.value?.country, 2) } : body.value ?? null, ok: w.ok, error: w.ok ? null : clean(w.j?.error?.message || w.status, 300) });
  if (!w.ok && w.status === 403 && kind === "company") no("Whop lets only you change this one for the company's own account, on whop.com.");
  if (!w.ok) { console.warn("settings save", body.key, w.status, String(w.j?.error?.message || "").slice(0, 300)); no(w.status === 403 ? "This one is locked for your account right now. Write to the myORBUNI team." : w.status === 400 || w.status === 422 ? "That was not accepted: " + hide(w.j?.error?.message || "please check it") : "That didn't save. Try again in a minute."); }
  /* their answer to a change of the automatic refunds still carries the old amounts: what was accepted is what counts */
  const { payment_controls: _old, ...j } = w.j || {}, ar = s.body.payment_controls?.resolution_center_auto_refund;
  return { at: s.at, j, over: ar ? { auto_refund: { card: ar.card_threshold_usd, later: ar.financing_threshold_usd, paypal: ar.paypal_threshold_usd, message: ar.message || "", locked: false } } : {} };
}
async function policy(acc: string, b: any, who: string, me: string) {
  const pic = b.kind === "logo", f = pic ? "logo" : Object.hasOwn(POL, String(b.kind)) ? POL[String(b.kind)] : no("Which document?"); let id: string | null = null;
  if (!b.remove) {
    let bin: Uint8Array; try { bin = Uint8Array.from(atob(String(b.data || "").replace(/^data:[^,]*,/, "")), (c) => c.charCodeAt(0)); } catch { return no("That file didn't open."); }
    if (bin.length > 4194304) no("The file can be 4 MB at most."); if (pic ? !isPic(bin) : new TextDecoder("latin1").decode(bin.subarray(0, 5)) !== "%PDF-") no(pic ? "Please choose a photo." : "Please choose a PDF file.");
    const c = await call("POST", "/files", { filename: (clean(b.name, 60).replace(/[^\w .-]/g, "") || b.kind).replace(/\.(pdf|jpe?g|png)$/i, "") + (pic ? (bin[0] === 0xff ? ".jpg" : ".png") : ".pdf"), visibility: "public" }); if (!c.ok || !c.j?.upload_url) { console.warn("policy file", c.status, c.j?.error?.message); return no("The file didn't upload. Try again in a minute."); }
    const u = await fetch(c.j.upload_url, { method: "PUT", headers: c.j.upload_headers || {}, body: bin as unknown as BodyInit }); if (!u.ok) { console.warn("policy put", u.status); return no("The file didn't upload. Try again in a minute."); }
    for (let i = 0; i < 12; i++) { const g = await call("GET", "/files/" + c.j.id); if (g.j?.upload_status === "ready") break; if (g.j?.upload_status === "failed") no("The file was not accepted."); await new Promise((r) => setTimeout(r, 700)); } id = String(c.j.id);
  }
  if (pic && b.mark) { if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.mark) || b.mark.length > 59000) no("Please choose another photo."); }
  const w = await call("PATCH", "/accounts/" + acc, { [f]: id ? { id } : null });
  /* the terms are also kept where buyers can open them from our own pay page */
  if (w.ok && b.kind === "terms") { let url: string | null = null; if (!b.remove) { const key = "terms/" + crypto.randomUUID() + ".pdf", up = await svc.storage.from("site-media").upload(key, Uint8Array.from(atob(String(b.data).replace(/^data:[^,]*,/, "")), (c) => c.charCodeAt(0)), { contentType: "application/pdf" }); if (!up.error) url = env("SUPABASE_URL") + "/storage/v1/object/public/site-media/" + key; else console.warn("terms copy", up.error.message); }
    const { data: k } = await svc.from("pay_brand").select("brand").eq("account_id", acc).maybeSingle(), o = { ...(k?.brand || {}) }; if (url) o.terms = url; else { delete o.terms; delete o.agree; } await svc.from("pay_brand").upsert({ account_id: acc, brand: o, at: new Date().toISOString() }); }
  if (w.ok && pic) await svc.from("pay_brand").upsert({ account_id: acc, logo: b.remove ? null : b.mark || null, at: new Date().toISOString() });
  await svc.from("account_settings_log").insert({ account_id: acc, profile_id: who || null, by_name: me, key: "policy:" + b.kind, value: b.remove ? "removed" : clean(b.name, 60), ok: w.ok, error: w.ok ? null : clean(w.j?.error?.message || w.status, 300) }); if (!w.ok) { console.warn("policy save", w.status, w.j?.error?.message); no("The file didn't save. Try again in a minute."); }
  return { at: "", j: w.j };
}
/* Applications (24 Dec 2026, owner: "I should allow them to apply for all these things"): pay later and a higher limit go to the payment company with one form;
   PayPal cannot be asked for from outside, so our own team does that one (pay_requests). Nothing is sent before the person has read the terms and said yes. */
const FIN: Record<string, string> = { afterpay_clearpay: "Afterpay", zip: "Zip", sezzle: "Sezzle", tabby: "Tabby", tamara: "Tamara", kueski: "Kueski", addi: "Addi", klarna: "Klarna", oney: "Oney", alma: "Alma", splitit: "Splitit", claritypay: "ClarityPay", flex_pay: "Flex Pay" };
const form = (a: any) => ({ id: String(a.id), status: String(a.status), at: a.updated_at, feedback: a.feedback ? hide(a.feedback) : "", also: a.also_applied_for || [],
  ask: ((a.requirements || []) as any[]).map((r) => ({ id: r.id, field: clean(r.field, 40), need: r.required === true, text: r.text_collection_type !== "none", format: clean(r.text_format, 20), min: r.minimum_length || 0, options: r.options || [], files: r.file_collection_type !== "none", types: r.accepted_file_formats || [], value: r.money ? String(Number(r.money.amount)) : clean((r.values || [])[0], 3000), have: ((r.files || []) as any[]).map((f) => ({ id: f.id, name: clean(f.filename, 80) })) })),
  terms: a.terms ? { version: a.terms.version, say: String(a.terms.disclosure || ""), rules: (a.terms.policies || []).map((x: string) => x.replace(/your Whop balance/gi, "your balance").replace(/whop/gi, "our payment partner")), text: String(a.terms.content || "").replace(/^https?:\/\/\S+\s*/, "") } : null });
async function apps(acc: string) {
  const [p, l, q] = await Promise.all([call("GET", "/accounts/" + acc + "/financing_providers?first=50"), call("GET", "/financing_applications?account_id=" + acc + "&first=5"), svc.from("pay_requests").select("kind, status, at, note").eq("account_id", acc).order("at", { ascending: false }).limit(5)]);
  const last = ((l.j?.data || []) as any[]).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];
  return { ok: true, load: p.ok, later: ((p.j?.data || []) as any[]).filter((x) => FIN[x.provider]).map((x) => ({ name: FIN[x.provider], status: x.status, why: x.action || x.reason || null, max: ((x.currencies || []) as any[]).map((c) => c.max_amount ? Number(c.max_amount.amount) + " " + String(c.currency).toUpperCase() : "").filter(Boolean).slice(0, 3) })), last: last ? { id: last.id, status: last.status, at: last.updated_at } : null, paypal: (q.data || []).find((x: any) => x.kind === "paypal") || null };
}
/* the application must be this person's own: never trust the number that comes in */
async function mineApp(acc: string, id: unknown) { if (!/^inrq_[A-Za-z0-9]{6,40}$/.test(String(id))) no("Open the application again."); const g = await call("GET", "/financing_applications/" + id); if (!g.ok || g.j?.account_id !== acc) no("Open the application again."); return g.j; }
const said = (w: any) => hide(String(w.j?.error?.message || "").replace(/`[^`]*`/g, "")) || "please check your answers";
async function apply(acc: string, b: any, who: string, me: string): Promise<any> {
  const log = (key: string, ok: boolean, error: string | null = null) => svc.from("account_settings_log").insert({ account_id: acc, profile_id: who || null, by_name: me, key: "apply:" + key, value: null, ok, error });
  if (b.do === "list") return apps(acc);
  if (b.do === "start") { const w = await call("POST", "/financing_applications", { account_id: acc }); await log("start", w.ok, w.ok ? null : clean(w.j?.error?.message, 300)); if (!w.ok) no(w.status === 403 ? "You can't apply yet. Verify your identity first, then try again." : "You can't apply yet: " + said(w)); return { ok: true, app: form(w.j) }; }
  if (b.do === "paypal") {
    const a = b.answers || {}, site = clean(a.site, 200), what = clean(a.what, 2000), sales = clean(a.sales, 1000); if (site.length < 4) no("Add your website or a social media page."); if (what.length < 100) no("Tell a little more about what you sell (at least 100 characters)."); if (a.yes !== true) no("Please say yes to the rules first.");
    const { data: open } = await svc.from("pay_requests").select("id").eq("account_id", acc).eq("kind", "paypal").eq("status", "waiting").maybeSingle(); if (open) no("We already have your application. You hear from us as soon as there is an answer.");
    const { data: made, error } = await svc.from("pay_requests").insert({ account_id: acc, profile_id: who || null, kind: "paypal", answers: { site, what, sales } }).select("id").single(); if (error) { console.warn("paypal", error.message); no("That didn't save. Try again in a minute."); }
    await log("paypal", true); await svc.rpc("pay_request_tell", { p_id: made!.id }); return apps(acc);
  }
  const g = await mineApp(acc, b.id); if (b.do === "open") return { ok: true, app: form(g) };
  if (g.status !== "requires_collection") no("This application is already sent.");
  const req = (id: unknown) => (g.requirements || []).find((r: any) => r.id === id) || no("Open the application again.");
  if (b.do === "answer") {
    const answers = (Array.isArray(b.answers) ? b.answers : []).slice(0, 12).map((x: any) => { const r = req(x.id), t = String(x.value ?? "").replace(/[\u0000-\u0008\u000b-\u001f]/g, " ").trim().slice(0, 3000);
      if (r.field === "max_product_price") { if (!t) return { requirement_id: r.id, money: null }; const n = Math.round(Number(t) * 100) / 100; if (!(n >= 2500 && n <= 100000)) no("The highest price can be between $2,500 and $100,000."); return { requirement_id: r.id, money: { amount: String(n), currency: "usd" } }; }
      if (r.options?.length && t && !r.options.includes(t)) no("Choose one from the list."); return { requirement_id: r.id, values: t ? [t] : [] }; });
    if (!answers.length) no("Nothing to save."); const w = await call("PATCH", "/financing_applications/" + g.id, { answers }); if (!w.ok) no("That was not accepted: " + said(w)); return { ok: true, app: form(w.j) };
  }
  if (b.do === "file") {
    const r = req(b.req), had = (r.files || []).map((f: any) => f.id); let ids = had;
    if (b.remove) ids = had.filter((x: string) => x !== b.remove); else {
      if (had.length >= 6) no("Six files is enough."); let bin: Uint8Array; try { bin = Uint8Array.from(atob(String(b.data || "").replace(/^data:[^,]*,/, "")), (c) => c.charCodeAt(0)); } catch { return no("That file didn't open."); }
      const pdf = new TextDecoder("latin1").decode(bin.subarray(0, 5)) === "%PDF-"; if (!pdf && !isPic(bin)) no("Please choose a PDF or a photo."); if (bin.length > 4194304) no("The file can be 4 MB at most.");
      const c = await call("POST", "/files", { filename: (clean(b.name, 60).replace(/[^\w .-]/g, "") || "statement").replace(/\.(pdf|jpe?g|png)$/i, "") + (pdf ? ".pdf" : bin[0] === 0xff ? ".jpg" : ".png"), visibility: "private" }); if (!c.ok || !c.j?.upload_url) return no("The file didn't upload. Try again in a minute.");
      const u = await fetch(c.j.upload_url, { method: "PUT", headers: c.j.upload_headers || {}, body: bin as unknown as BodyInit }); if (!u.ok) no("The file didn't upload. Try again in a minute.");
      for (let i = 0; i < 12; i++) { const f = await call("GET", "/files/" + c.j.id); if (f.j?.upload_status === "ready") break; if (f.j?.upload_status === "failed") no("The file was not accepted."); await new Promise((z) => setTimeout(z, 700)); } ids = [...had, String(c.j.id)]; }
    const w = await call("PATCH", "/financing_applications/" + g.id, { answers: [{ requirement_id: r.id, file_ids: ids }] }); if (!w.ok) no("That was not accepted: " + said(w)); return { ok: true, app: form(w.j) };
  }
  if (b.do === "send") { if (b.yes !== true || String(b.version) !== String(g.terms?.version)) no("Please read the terms and say yes first."); const w = await call("POST", "/financing_applications/" + g.id + "/submit", { merchant_acceptance: { accepted: true, terms_version: g.terms.version } }); await log("send", w.ok, w.ok ? null : clean(w.j?.error?.message, 300)); if (!w.ok) no("It was not sent: " + said(w)); return { ok: true, app: form(w.j) }; }
  return no("unknown");
}
Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "", H = { "Access-Control-Allow-Origin": ORIG.includes(o) ? o : ORIG[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin", "content-type": "application/json", "cache-control": "no-store" };
  const J = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H }); if (req.method !== "POST") return J(405, { error: "POST only" });
  let b: any; try { const t = await req.text(); if (t.length > 6000000) return J(413, { error: "The PDF can be 4 MB at most." }); b = JSON.parse(t); if (!b || typeof b !== "object" || Array.isArray(b)) throw 0; } catch { return J(400, { error: "bad request" }); }
  if (!KEY) return J(503, { error: "Payments are not connected right now." });
  try {
    /* our own server tests on a demo agency only */
    if (CRON && req.headers.get("x-orb-secret") === CRON) { const { data: p } = await svc.from("partners").select("agency_name, whop_account_id").eq("id", String(b.partner_id || "")).maybeSingle(); if (!p?.whop_account_id || !/demo|not real/i.test(p.agency_name)) return J(403, { error: "demo agencies only" });
      const acc = p.whop_account_id, out: any = {}; for (const [k, v] of Object.entries(b.set || {})) try { await save(acc, { key: k, value: v }, "", "test"); out[k] = "ok"; } catch (e) { out[k] = String((e as Error).message); } if (b.apply) try { const r = await apply(acc, b.apply, "", "test"); if (r.app?.terms) r.app.terms.text = r.app.terms.text.length; out.apply = r; } catch (e) { out.apply = String((e as Error).message); } for (const [k, v] of Object.entries(b.extra || {})) try { await extra(acc, k, v, "", "test"); out[k] = "ok"; } catch (e) { out[k] = String((e as Error).message); }
      if (b.brand) try { await brand(acc, b.brand, "", "test"); out.brand = "ok"; } catch (e) { out.brand = String((e as Error).message); } if (b.logo) try { await policy(acc, { kind: "logo", name: "logo", data: b.logo, mark: b.logo }, "", "test"); out.logo = "ok"; } catch (e) { out.logo = String((e as Error).message); } if (b.pdf) try { await policy(acc, { kind: "refund", name: "Test policy", data: b.pdf === true ? null : b.pdf, remove: b.pdf === "remove" }, "", "test"); out.pdf = "ok"; } catch (e) { out.pdf = String((e as Error).message); } const g = await call("GET", "/accounts/" + acc); return J(200, { out, now: await read(acc), tax: g.j?.tax ?? null }); }
    const auth = req.headers.get("authorization") || ""; const user = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: u } = await user.auth.getUser(); if (!u?.user) return J(401, { error: "Sign in first." });
    const { data: me } = await svc.from("profiles").select("id, first_name, last_name, role, partner_id, is_owner, archived_at").eq("id", u.user.id).maybeSingle(); if (!me || me.archived_at) return J(403, { error: "Not allowed." });
    let acc = "", kind = "";
    if (me.role === "partner" && me.partner_id) { const { data: may } = await user.rpc("partner_can", { p_perm: "money" }); if (may !== true) return J(403, { error: "Ask your agency owner for money access." }); const { data: p } = await svc.from("partners").select("status, whop_account_id").eq("id", me.partner_id).maybeSingle(); if (p?.status !== "approved") return J(409, { error: "Your agency is not approved yet." }); acc = p.whop_account_id || ""; kind = "partner"; }
    else if (["staff", "admin"].includes(me.role)) { if (me.is_owner) { acc = COMPANY; kind = "company"; } else { const { data: w } = await svc.from("team_wallets").select("account_id").eq("profile_id", me.id).maybeSingle(); acc = w?.account_id || ""; kind = "team"; } } else return J(403, { error: "Not allowed." });
    if (!/^biz_[A-Za-z0-9]{6,40}$/.test(acc)) return J(409, { error: kind === "team" ? "Your wallet isn't open yet. Open My wallet and ask for it." : "Your wallet is still being set up.", setup: true });
    const { data: ack } = await svc.from("account_ack").select("at").eq("profile_id", me.id).eq("account_id", acc).maybeSingle(), nm = clean((me.first_name || "") + " " + (me.last_name || ""), 80);
    if (b.action === "ack") { if (!ack) await svc.from("account_ack").insert({ profile_id: me.id, account_id: acc }); return J(200, { ok: true }); }
    /* a brake: one person cannot use up the calls everybody shares */
    if (b.action !== "get") { const { count } = await svc.from("account_settings_log").select("id", { count: "exact", head: true }).eq("profile_id", me.id).gt("at", new Date(Date.now() - 60000).toISOString()); if ((count || 0) >= 30) return J(429, { error: "That was a lot of changes at once. Wait a minute and go on." }); }
    if (b.action === "apply") { if (!["list", "open"].includes(b.do) && !ack && kind !== "company") return J(409, { error: "Please read and accept first.", ack: true }); return J(200, await apply(acc, b, me.id, nm)); }
    let fresh: { at: string; j: any; over?: any } | undefined;
    if (b.action === "save" || b.action === "policy") { if (!ack && kind !== "company") return J(409, { error: "Please read and accept first.", ack: true }); /* one change at a time per account: their side loses a change that comes in while another is being written */
      const tk = crypto.randomUUID(), end = Date.now() + 28000; for (;;) { const { data: got } = await svc.rpc("settings_lock", { p_acc: acc, p_token: tk }); if (got === true) break; if (Date.now() > end) return J(409, { error: "Another change is still being saved. Try again in a moment." }); await new Promise((z) => setTimeout(z, 250 + Math.random() * 250)); }
      try { fresh = b.action === "save" && b.key === "brand" ? await brand(acc, b.value, me.id, nm) : b.action === "save" && Object.hasOwn(EXTRA, String(b.key)) ? await extra(acc, String(b.key), b.value, me.id, nm) : b.action === "save" ? await save(acc, b, me.id, nm, kind) : await policy(acc, b, me.id, nm); } finally { await svc.rpc("settings_unlock", { p_acc: acc, p_token: tk }); } }
    else if (b.action !== "get") return J(400, { error: "unknown" });
    const d = await read(acc, fresh); return d ? J(200, { ok: true, kind, ack: !!ack || kind === "company", ...d }) : J(502, { error: "The settings didn't load. Try again in a minute." });
  } catch (e) { if ((e as any).say) return J(400, { error: (e as Error).message }); console.error("settings", String(e).slice(0, 300)); return J(500, { error: "That didn't work. Try again in a minute." }); }
});
