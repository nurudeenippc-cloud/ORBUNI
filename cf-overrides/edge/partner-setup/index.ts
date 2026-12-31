// Supabase edge function "partner-setup" (16 Dec 2026; team actions 18 Dec 2026).
// 3) Team: { action:"team_invite"|"team_revoke"|"team_remove"|"team_perms" } (agency owner only, seat limit from the level).
// 1) One-tap Accept for a partner application, run one step at a time so the team screen can show each one finishing:
//      { action:"accept", partner_id, step:"approve" | "whop" | "invite" }   (admins only)
//      { action:"check",  partner_id }                                      (admins only, dry run, no Whop call)
//    "whop" creates the partner's own Whop sub-account under myORBUNI with the platform key (Idempotency-Key = partner id,
//    external_id = partner id, so a retry or a second tap returns the same account, never a second one).
// 2) The partner's "mini Whop" in the portal: { action:"token" } returns a short-lived Whop access token for THEIR OWN
//    sub-account only, scoped to the wallet screens (balance, activity, withdraw, add a payout method, identity check).
//    The platform key never leaves this function and is never logged.
import { PAY_ACTIONS, payAction, payCron } from "./payout.ts";
import { partnerAlerts, idCheckTest } from "./alerts.ts";
import { MONEYX, moneyX, type Deps } from "./moneyx.ts";
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k) ?? "";
const URL_ = env("SUPABASE_URL"), SERVICE = env("SUPABASE_SERVICE_ROLE_KEY"), ANON = env("SUPABASE_ANON_KEY");
const WHOP_KEY = env("WHOP_API_KEY").replace(/\s+/g, "");
const API = "https://api.whop.com/api/v1";
const SITE = env("SITE_URL") || "https://myorbuni.com";
const ORIGINS = ["https://myorbuni.com", "https://www.myorbuni.com"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const scrub = (x: unknown) => String(x).replace(/apik_[A-Za-z0-9_]+/g, "[key]").replace(/Bearer\s+[^\s"']+/g, "Bearer [key]");
// The wallet token is minted in tiers: the fullest set the platform key can grant wins, and the screen turns off
// whatever the granted tier can't do (never falls back to "inherit everything").
const WALLET_CORE = ["company:balance:read", "payout:account:read", "payout:withdraw_funds", "identity:read", "identity:write"];
const WALLET_PAYOUT = [...WALLET_CORE, "payout:destination:read", "payout:create_destination"];
const WALLET_SEND = [...WALLET_PAYOUT, "payout:transfer_funds"];
const WALLET_FULL = [...WALLET_SEND, "company:authorized_user:read", "member:basic:read", "airdrop_link:manage", "crypto_wallet:swap"];
const WALLET_PLUS = [...WALLET_FULL, "payout:withdrawal:read", "payout:transfer:read", "stats:read"];
// Whop splits "Pay" between two kinds of pass (proved with the selftest probe, 21 Dec 2026): a pass for the sub-account alone is
// refused by the recipients list whatever scopes it holds, and a pass tied to the account's owner is refused by the list of
// supported banks. So the screen gets both: `token` for the wallet, banks and withdrawals, `people_token` for paying people.
const PEOPLE = ["company:balance:read", "payout:account:read", "payout:withdraw_funds", "payout:transfer_funds", "payout:transfer:read", "payout:destination:read", "company:authorized_user:read", "member:basic:read"];
const TIERS: [string, string[]][] = [["plus", WALLET_PLUS], ["full", WALLET_FULL], ["send", WALLET_SEND], ["payout", WALLET_PAYOUT], ["core", WALLET_CORE]];
const COUNTRY: Record<string, string> = { nigeria: "NG", ghana: "GH", kenya: "KE", "south africa": "ZA", cameroon: "CM", turkey: "TR", "türkiye": "TR", turkiye: "TR", pakistan: "PK", india: "IN", bangladesh: "BD", egypt: "EG", morocco: "MA", "united kingdom": "GB", uk: "GB", "united states": "US", usa: "US", uae: "AE", "united arab emirates": "AE", "saudi arabia": "SA", ethiopia: "ET", uganda: "UG", tanzania: "TZ", rwanda: "RW", senegal: "SN", "ivory coast": "CI", "côte d'ivoire": "CI", zambia: "ZM", zimbabwe: "ZW", sudan: "SD", somalia: "SO", niger: "NE", mali: "ML", chad: "TD", iran: "IR", iraq: "IQ", jordan: "JO", azerbaijan: "AZ", kazakhstan: "KZ", uzbekistan: "UZ", indonesia: "ID", malaysia: "MY" };

function cors(o: string | null) {
  return { "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Vary": "Origin" };
}
async function whop(path: string, body: unknown, idem?: string) {
  const r = await fetch(API + path, { method: "POST", headers: { Authorization: "Bearer " + WHOP_KEY, "Content-Type": "application/json", Accept: "application/json", ...(idem ? { "Idempotency-Key": idem } : {}) }, body: JSON.stringify(body) });
  const j: any = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}
/* ---------- Marketplace (22 Dec 2026): every service is its own product on the partner's own account, so its sales can be followed one by one ----------
   serviceProduct: made once (the service id is the idempotency key), kept in step with the service's name.
   serviceSales: reads the paid payments of that product and records each one once (market_paid decides what is new). */
async function whopCall(method: string, path: string, body?: unknown) {
  const r = await fetch(API + path, { method, headers: { Authorization: "Bearer " + WHOP_KEY, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const j: any = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}
const cash = (v: any): number => { const n = Number(v && typeof v === "object" ? v.amount : v); return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0; };
/* who sells it and where the money lands: a partner's own wallet, a team member's own wallet, or (company) our own account */
async function sellerOf(svc: any, x: any): Promise<{ id: string; team: boolean; company: boolean; name: string; ok: boolean; whop_account_id: string | null } | null> {
  if (x?.partner_id) { const { data: p } = await svc.from("partners").select("id, status, agency_name, whop_account_id").eq("id", x.partner_id).maybeSingle(); return p ? { id: p.id, team: false, company: false, name: p.agency_name || "", ok: p.status === "approved", whop_account_id: p.whop_account_id || null } : null; }
  if (!x?.seller_id) return null;
  const { data: m } = await svc.from("profiles").select("id, first_name, last_name, role, archived_at, is_owner").eq("id", x.seller_id).maybeSingle(); if (!m) return null;
  const own = !!x.company || !!m.is_owner; /* the owner has one account: ours */
  const { data: w } = own ? { data: { account_id: PLATFORM_BIZ } } : await svc.from("team_wallets").select("account_id, biz_account_id").eq("profile_id", m.id).maybeSingle();
  /* a teammate's sales land in the business account once it is open; a service made before that keeps the wallet it was made in */
  let made: string | null = null; if (!own && w?.biz_account_id) { const sid = x.service_id || (x.product_id ? x.id : null); if (sid) { const { data: q } = await svc.from("market_services").select("product_id, product_account").eq("id", sid).maybeSingle(); if (q?.product_id) made = q.product_account || w.account_id; } }
  return { id: m.id, team: true, company: own, name: own ? "myORBUNI" : ((m.first_name || "") + " " + (m.last_name || "")).trim(), ok: ["staff", "admin"].includes(m.role) && !m.archived_at, whop_account_id: own ? w?.account_id || null : made || (w as any)?.biz_account_id || w?.account_id || null };
}
async function serviceProduct(svc: any, s: any, acc: string): Promise<{ id?: string; error?: string }> {
  const about = { title: String(s.title || "Service").slice(0, 80), headline: String(s.summary || "").slice(0, 80) || null, description: String(s.details || s.summary || "").slice(0, 1500) || null };
  if (s.product_id) { await whopCall("PATCH", "/products/" + s.product_id, about).catch(() => null); return { id: s.product_id }; }
  const pr = await whop("/products", { account_id: acc, ...about, visibility: "hidden", metadata: { orbuni_service_id: s.id, ...(s.partner_id ? { orbuni_partner_id: s.partner_id } : { orbuni_team_id: s.seller_id }), kind: "service", category: s.category || "" } }, "orbuni-svc-" + s.id);
  if (!pr.ok || !/^prod_/.test(String(pr.j?.id || ""))) { const e = whopErr(pr); await svc.from("market_services").update({ product_error: e.slice(0, 300) }).eq("id", s.id); return { error: e }; }
  await svc.from("market_services").update({ product_id: String(pr.j.id), product_account: acc, product_error: null }).eq("id", s.id);
  return { id: String(pr.j.id) };
}
async function serviceSales(svc: any, s: any, acc: string): Promise<{ ok: boolean; seen: number; paid: string[] }> {
  const out = { ok: false, seen: 0, paid: [] as string[] };
  if (!s?.product_id || !acc) return out;
  let after = "";
  for (let i = 0; i < 5; i++) {
    const w = await whopCall("GET", "/payments?account_id=" + acc + "&product_id=" + s.product_id + "&status=paid&first=100" + (after ? "&after=" + encodeURIComponent(after) : ""));
    if (!w.ok) return out; out.ok = true;
    for (const p of (w.j?.data || []) as any[]) {
      if (p.status !== "paid" || !/^pay_/.test(String(p.id)) || (p.product_id && p.product_id !== s.product_id)) continue;
      out.seen++;
      const oid = String(p.metadata?.orbuni_order_id || "");
      const { data } = await svc.rpc("market_paid", { p_service: s.id, p_payment: String(p.id), p_amount: cash(p.usd_total ?? p.total), p_refunded: cash(p.refunded_amount), p_currency: p.usd_total ? "usd" : String(p.currency || "usd"), p_paid_at: p.paid_at || null, p_order: UUID.test(oid) ? oid : null });
      if (data === "paid") out.paid.push(oid);
    }
    if (!w.j?.page_info?.has_next_page) break; after = String(w.j.page_info.end_cursor || ""); if (!after) break;
  }
  return out;
}
/* the payment company refuses a single payment above this on new accounts (its checkout limit, read 23 Dec 2026) */
const MAX_ONE = 2500;
/* the payment link of one request: its own product, its own amount, never typed by hand. A second tap gives the same link. */
async function serviceLink(svc: any, p: any, o: any, s: any, by: string | null): Promise<{ status: number; body: any }> {
  if (!p.whop_account_id) return { status: 409, body: { error: p.team ? "Your wallet isn't open yet. Open My wallet and ask for it." : "Your wallet is still being set up.", wallet: true } };
  if (!WHOP_KEY) return { status: 503, body: { error: "Payments are not connected right now." } };
  const amount = Math.round(Number(o.price) * 100) / 100;
  if (!(amount >= 1 && amount <= MAX_ONE)) return { status: 400, body: { error: "One payment can be between $1 and $2,500. Lower the price, or split the service in two." } };
  /* our part (24 Dec 2026, owner): 20% for a customer from our marketplace, plus 2% processing; their own student costs only the 2%. Taken at the checkout itself, so the
     seller gets the rest straight away. Never on our own services. The numbers live in the database (orb_fee_pct). */
  let fee: number | null = null;
  if (!p.company) { let what = "market"; if (!p.team && o.buyer_id) { const { data: by_ } = await svc.from("profiles").select("partner_id").eq("id", o.buyer_id).maybeSingle(); if (by_?.partner_id && by_.partner_id === p.id) what = "own"; }
    const { data: f, error: fe } = await svc.rpc("orb_fee", { p_what: what, p_amount: amount }); const n = Number(f); if (fe || f == null || !(n >= 0 && n < amount)) return { status: 503, body: { error: "The payment link couldn't be made. Try again in a minute." } }; fee = n || null; }
  const { data: old } = await svc.from("pay_links").select("code, amount, fee").eq("order_id", o.id).is("disabled_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (old && Number(old.amount) === amount && (old.fee == null ? null : Number(old.fee)) === fee) return { status: 200, body: { ok: true, code: old.code, url: SITE + "/pay/" + old.code, amount, again: true } };
  const pr = await serviceProduct(svc, s, p.whop_account_id);
  if (!pr.id) return { status: 502, body: { error: "The payment link couldn't be made. Try again in a minute." } };
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 10), title = String(o.title || s.title).slice(0, 80);
  const ck = await whop("/checkout_configurations", { account_id: p.whop_account_id, variant: { account_id: p.whop_account_id, product_id: pr.id, currency: "usd", description: title, force_create_new_plan: true, billing_type: "one_time", initial_price: amount, ...(fee ? { application_fee_amount: fee } : {}) },
    redirect_url: SITE + "/paid/", metadata: { ...(p.team ? { orbuni_team_id: p.id } : { orbuni_partner_id: p.id }), orbuni_service_id: s.id, orbuni_order_id: o.id, pay_code: code } }, "orbuni-pay-" + code);
  const url = String(ck.j?.purchase_url || "");
  if (!ck.ok || !/^https:\/\/(www\.)?whop\.com\//.test(url)) return { status: 502, body: { error: "The payment link couldn't be made. Try again in a minute." } };
  const { data: made, error } = await svc.from("pay_links").insert({ code, ...(p.team ? { seller_id: p.id } : { partner_id: p.id }), created_by: by, title, amount, billing: "one_time", target_url: url, checkout_id: String(ck.j?.id || ""), service_id: s.id, order_id: o.id, fee }).select("created_at").single();
  if (error) return { status: 500, body: { error: "The link was made but couldn't be saved. Try again." } };
  /* only the newest link of a request can be paid (another price, or one from before the 5%): the older ones close here and at the payment company, and a buyer
     who is already asked to pay gets the new one */
  const { data: gone, error: ge } = await svc.from("pay_links").update({ disabled_at: new Date().toISOString() }).eq("order_id", o.id).is("disabled_at", null).neq("code", code).lt("created_at", made.created_at).select("checkout_id");
  if (ge) console.error("old link not closed", o.id, ge.message);
  for (const g of gone || []) if (/^[a-zA-Z]+_[A-Za-z0-9]+$/.test(String(g.checkout_id || ""))) await whopCall("DELETE", "/checkout_configurations/" + g.checkout_id).catch(() => null);
  if (gone?.length) await svc.from("market_orders").update({ pay_url: SITE + "/pay/" + code }).eq("id", o.id).eq("status", "to_pay");
  return { status: 200, body: { ok: true, code, url: SITE + "/pay/" + code, amount, product: pr.id } };
}

/* ---------- Bills and payment links (22 Dec 2026) ----------
   A link is for anyone; a bill is for one person, with a number, a due day and our own email. Both open on myorbuni.com/pay/<code>.
   METHODS: what the partner can switch off. Everything is on unless they say otherwise; at least one always stays. */
const METHODS: Record<string, string[]> = {
  card: ["card", "ng_card", "kr_card", "verve"],
  bank: ["ng_bank_transfer", "ng_bank", "ng_ussd", "us_bank_transfer", "us_bank_account", "eu_bank_transfer", "gb_bank_transfer", "ca_bank_transfer", "au_bank_transfer", "id_bank_transfer", "international_bank_wire", "bank_wire", "sepa_debit", "pay_by_bank", "bacs_debit", "acss_debit", "au_becs_debit", "ideal", "bancontact", "pix", "upi", "netbanking"],
  phone: ["apple_pay", "google_pay", "samsung_pay", "opay", "ng_wallet", "m_pesa", "cashapp", "venmo", "paypal", "paypal_express", "link", "amazon_pay", "alipay", "wechat_pay", "revolut_pay", "gcash", "grabpay"],
  later: ["klarna", "klarna_pay_later", "klarna_pay_now", "affirm", "afterpay_clearpay", "sezzle", "zip", "splitit", "claritypay", "sunbit", "flex_pay", "alma", "alma_3x", "alma_4x", "tabby", "tamara", "scalapay", "card_installments_three", "card_installments_six", "card_installments_twelve"],
  crypto: ["crypto", "crypto_subscription", "coinbase", "coinflow"],
};
const esc = (x: unknown) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
const usd = (n: number) => "$" + (Number.isInteger(n) ? n.toLocaleString("en-US") : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const dayText = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
/* one line of plain words: no links, no line breaks, so a bill can never be used to send someone to another website */
const plain = (x: unknown, n: number) => String(x ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const hasLink = (x: string) => /https?:|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|me|ly|link|xyz|info|app|shop|site|online|top|ru|cn)\b/i.test(x);
async function billMail(l: any, agency: string, replyTo: string | null, kind: "new" | "remind"): Promise<boolean> {
  const key = env("RESEND_API_KEY"); if (!key || !l.to_email) return false;
  const addr = (/<([^>]+)>/.exec(env("RESEND_FROM")) || [])[1] || "hello@myorbuni.com", url = SITE + "/pay/" + l.code, first = String(l.to_name || "").split(" ")[0] || "there";
  const F = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif", amt = usd(Number(l.amount)), per = l.billing === "monthly" ? " a month" : "", late = l.due_on && l.due_on < new Date().toISOString().slice(0, 10);
  const row = (a: string, b: string) => `<tr><td style="padding:11px 0;border-top:1px solid #ECEFF3;font:400 15px/1.4 ${F};color:#6B7280">${a}</td><td align="right" style="padding:11px 0;border-top:1px solid #ECEFF3;font:600 15px/1.4 ${F};color:#0F1419">${b}</td></tr>`;
  const html = `<!doctype html><html><head><meta name="color-scheme" content="light"></head><body style="margin:0;background:#F4F5F7"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F5F7"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" style="width:520px;max-width:100%;background:#fff;border-radius:20px"><tr><td style="padding:30px 30px 28px">
<div style="font:800 18px/1 ${F};color:#0F1419"><i style="font-family:Georgia,serif;font-weight:400;color:#B8791A">my</i>ORBUNI</div>
<p style="margin:26px 0 6px;font:400 16px/1.5 ${F};color:#374151">Hi ${esc(first)}, ${kind === "remind" ? `a reminder from <b>${esc(agency)}</b>:` : `<b>${esc(agency)}</b> sent you a bill.`}</p>
<div style="margin:0 0 4px;font:800 40px/1.15 ${F};letter-spacing:-1px;color:#0F1419">${amt}<span style="font-size:17px;font-weight:500;letter-spacing:0;color:#6B7280">${per}</span></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0 0">${row("For", esc(l.title))}${Number(l.buyer_fee) ? row("Price", usd(Number(l.amount) - Number(l.buyer_fee))) + row("Processing fee", usd(Number(l.buyer_fee))) : ""}${l.due_on ? row(late ? "Was due" : "Pay by", dayText(l.due_on)) : ""}${row("Bill number", String(l.bill_no).padStart(4, "0"))}</table>
${l.note ? `<p style="margin:14px 0 0;padding:14px 16px;border-radius:14px;background:#F4F5F7;font:400 15px/1.55 ${F};color:#374151">${esc(l.note)}</p>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td align="center" bgcolor="#1D4ED8" style="border-radius:14px"><a href="${url}" style="display:block;padding:17px 20px;font:700 17px/1 ${F};color:#fff;text-decoration:none">Pay ${amt}</a></td></tr></table>
<p style="margin:18px 0 0;font:400 13px/1.6 ${F};color:#6B7280">The page opens on myorbuni.com, and nowhere else. Not expecting this bill? Ignore this email, nothing is charged.</p>
</td></tr></table></td></tr></table></body></html>`;
  const name = agency.replace(/["<>\\,;:@()\[\]\r\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 50) || "A partner";
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" },
    body: JSON.stringify({ from: `"${name} via myORBUNI" <${addr}>`, reply_to: replyTo || env("RESEND_REPLY_TO") || undefined, to: [l.to_email],
      subject: (kind === "remind" ? "Reminder: " : "") + `Bill from ${name}: ${amt}${per}`, html, text: `${agency} sent you a bill.\n${amt}${per} for ${l.title}${l.due_on ? "\nPay by " + dayText(l.due_on) : ""}\n\nPay here: ${url}\n\nNot expecting this bill? Ignore this email, nothing is charged.` }) }).catch(() => null);
  if (r && !r.ok) console.warn("bill mail", r.status, scrub(await r.text().catch(() => "")).slice(0, 200));
  return !!r?.ok;
}
async function payProduct(svc: any, p: any): Promise<string | null> {
  if (p.whop_product_id) return p.whop_product_id;
  const pr = await whop("/products", { account_id: p.whop_account_id, title: ((p.agency_name || "Payments") + "").slice(0, 70) + " payments", visibility: "hidden" }, "orbuni-prod-" + (p.team || p.id));
  if (!pr.ok || !/^prod_/.test(String(pr.j?.id || ""))) return null;
  if (p.team) await svc.from("team_wallets").update({ pay_product_id: String(pr.j.id) }).eq("profile_id", p.team); else await svc.from("partners").update({ whop_product_id: String(pr.j.id) }).eq("id", p.id);
  return String(pr.j.id);
}
/* the company as a sender of bills: our own account and the hidden product "ORBUNI" that was already there (nothing new is made) */
const COMPANY = { id: null, company: true, status: "approved", agency_name: "myORBUNI", email: null, whop_account_id: "biz_340OHdZOPCa81N", whop_product_id: "prod_pLQrv5DcKBzbl" };
const mineBy = (p: any): [string, any] => p.company ? ["company", true] : p.team ? ["seller_id", p.team] : ["partner_id", p.id];
/* a teammate as a sender: their own wallet, the one the owner opened for them */
async function teamPayer(svc: any, uid: string): Promise<any | null> {
  const [{ data: w }, { data: m }] = await Promise.all([svc.from("team_wallets").select("account_id, pay_product_id").eq("profile_id", uid).maybeSingle(), svc.from("profiles").select("first_name, last_name, archived_at").eq("id", uid).maybeSingle()]);
  if (!w?.account_id || !m || m.archived_at) return null;
  return { id: null, team: uid, status: "approved", agency_name: ((m.first_name || "") + " " + (m.last_name || "")).trim() + ", myORBUNI", email: null, whop_account_id: w.account_id, whop_product_id: w.pay_product_id || null };
}
/* makes the link or the bill, saves it, emails a bill. Checks are here so nobody can skip them. */
async function makePay(svc: any, p: any, by: string | null, body: any): Promise<{ status: number; body: any }> {
  const no = (s: number, m: string) => ({ status: s, body: { error: m } });
  if (!p.whop_account_id) return no(409, "Your wallet is still being set up.");
  if (!WHOP_KEY) return no(503, "Payments are not connected right now.");
  /* 23 Dec 2026, owner's third video: the person who pays can also pay the processing fee: 5% on top, the same rate the payment company uses for this */
  const base = Math.round(Number(body.amount) * 100) / 100, fee = body.bill && body.pay_fee === true ? Math.round(base * 5) / 100 : 0, amount = Math.round((base + fee) * 100) / 100;
  if (!(base >= 1 && amount <= MAX_ONE)) return no(400, "One payment can be between $1 and $2,500" + (fee ? ", with the fee" : "") + ". Ask for the rest in a second bill.");
  const title = plain(body.title, 80) || "Payment to " + (p.agency_name || "your agent"), billing = body.billing === "monthly" ? "monthly" : "one_time";
  const want = Array.isArray(body.methods) ? [...new Set(body.methods.map(String).filter((m: string) => METHODS[m]))] as string[] : Object.keys(METHODS);
  if (!want.length) return no(400, "Leave at least one way to pay switched on.");
  const all = want.length === Object.keys(METHODS).length, row: any = { kind: "link", title, amount, billing, methods: all ? null : want };
  if (body.bill) {
    const b = body.bill; row.kind = "bill"; let name = plain(b.name, 60), email = String(b.email || "").trim().toLowerCase().slice(0, 120), who: string | null = null;
    if (b.student_id) {
      if (!UUID.test(String(b.student_id))) return no(400, "Pick the student again.");
      const { data: s } = await svc.from("profiles").select("id, first_name, last_name, email, partner_id, role").eq("id", b.student_id).maybeSingle();
      if (!s || s.role !== "student" || (!p.company && !p.team && s.partner_id !== p.id)) return no(403, "That is not one of your students.");
      name = plain([s.first_name, s.last_name].filter(Boolean).join(" "), 60) || name; email = String(s.email || "").toLowerCase(); who = s.id;
    }
    if (!name) return no(400, "Who is this bill for?");
    if (!/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(email)) return no(400, "Check the email address.");
    if (!who) { let q = svc.from("profiles").select("id").eq("role", "student"); if (!p.company && !p.team) q = q.eq("partner_id", p.id); const { data: s } = await q.ilike("email", email.replace(/[%_\\]/g, "\\$&")).maybeSingle(); who = s?.id || null; }
    const note = plain(b.note, 300); if (hasLink(note) || hasLink(title) || hasLink(name)) return no(400, "Take the web address out. The bill already has its own button.");
    const today = new Date().toISOString().slice(0, 10), far = new Date(Date.now() + 366 * 864e5).toISOString().slice(0, 10), due = /^\d{4}-\d\d-\d\d$/.test(String(b.due || "")) ? String(b.due) : null;
    if (due && (due < today || due > far)) return no(400, "Pick a pay-by day from today up to one year ahead.");
    const day = new Date(Date.now() - 864e5).toISOString(), { count } = await svc.from("pay_links").select("code", { count: "exact", head: true }).eq(...mineBy(p)).eq("kind", "bill").gte("created_at", day);
    if ((count || 0) >= 40) return no(429, "You sent 40 bills today. Send more tomorrow.");
    const { count: same } = await svc.from("pay_links").select("code", { count: "exact", head: true }).eq("kind", "bill").eq("to_email", email).gte("created_at", day);
    if ((same || 0) >= 5) return no(429, "This person got 5 bills today already. Try again tomorrow.");
    Object.assign(row, { to_name: name, to_email: email, to_profile: who, note: note || null, due_on: due, buyer_fee: fee, auto_remind: body.auto_remind === true });
  }
  /* a customer the seller brought: only our 2% processing (24 Dec 2026, owner). Never on the company's own links. */
  let ours = 0; if (!p.company) { const { data: f, error: fe } = await svc.rpc("orb_fee", { p_what: "own", p_amount: amount }); ours = Number(f); if (fe || f == null || !(ours >= 0 && ours < amount)) return no(503, "That couldn't be made. Try again in a minute."); }
  const prod = await payProduct(svc, p); if (!prod) return no(502, "That couldn't be made. Try again in a minute.");
  const variant: any = { account_id: p.whop_account_id, product_id: prod, currency: "usd", description: title, force_create_new_plan: true };
  if (billing === "monthly") { variant.billing_type = "renewal"; variant.renewal_price = amount; variant.billing_period = 30; } else { variant.billing_type = "one_time"; variant.initial_price = amount; }
  if (ours) variant.application_fee_amount = ours;
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 12), cfg: any = { account_id: p.whop_account_id, variant, redirect_url: SITE + "/paid/?c=" + code, metadata: p.company || p.team ? { pay_code: code, orbuni_bill: p.team ? "team" : "company" } : { orbuni_partner_id: p.id, pay_code: code } }; if (p.company) variant.visibility = "hidden";
  if (!all) cfg.payment_method_configuration = { enabled: [], disabled: Object.keys(METHODS).filter((m) => !want.includes(m)).flatMap((m) => METHODS[m]), include_platform_defaults: true };
  const ck = await whop("/checkout_configurations", cfg, "orbuni-pay-" + code), url = String(ck.j?.purchase_url || "");
  if (!ck.ok || !/^https:\/\/(www\.)?whop\.com\//.test(url)) { console.warn("pay", whopErr(ck)); return no(502, "That couldn't be made. Try again in a minute."); }
  Object.assign(row, { code, fee: ours || null, partner_id: p.id, ...(p.company ? { company: true } : p.team ? { seller_id: p.team } : {}), created_by: by, target_url: url, checkout_id: String(ck.j?.id || "") });
  let saved = false;
  for (let i = 0; i < 4 && !saved; i++) {
    if (row.kind === "bill") { const { data: n } = await p.team ? svc.rpc("next_bill_no_team", { p_seller: p.team }) : svc.rpc("next_bill_no", { p_partner: p.id }); row.bill_no = n; }
    const { error } = await svc.from("pay_links").insert(row); if (!error) saved = true; else if (error.code !== "23505") break;
  }
  if (!saved) return no(500, "It was made but couldn't be saved. Try again.");
  let mailed = false;
  if (row.kind === "bill") {
    mailed = await billMail(row, p.agency_name || "Your agent", p.email || null, "new");
    if (mailed) await svc.from("pay_links").update({ sent_at: new Date().toISOString() }).eq("code", code);
    if (row.to_profile) await svc.rpc("notify_one", { p_to: row.to_profile, p_kind: "system_alert", p_title: "Bill from " + (p.agency_name || "your agent") + ": " + usd(amount), p_body: title + (row.due_on ? " · pay by " + dayText(row.due_on) : ""), p_entity_type: "bill", p_entity_id: null, p_payload: { go: "bill", code } });
  }
  return { status: 200, body: { ok: true, code, url: SITE + "/pay/" + code, title, amount, fee, billing, kind: row.kind, no: row.bill_no || null, to: row.to_name || null, due: row.due_on || null, mailed } };
}
/* reminders that go by themselves: 3, 7 and 14 days after the pay-by day (or after the bill was sent, when there is none), by day only, never on top of a fresh one. The payments were read just before this. */
const AUTO = [3, 7, 14];
async function autoRemind(svc: any): Promise<number> {
  const now = new Date(), h = now.getUTCHours(); if (h < 8 || h >= 17) return 0; const today = Date.parse(now.toISOString().slice(0, 10)); let n = 0;
  const { data: l } = await svc.from("pay_links").select("*").eq("kind", "bill").eq("auto_remind", true).is("paid_at", null).is("disabled_at", null).lt("auto_sent", AUTO.length).gte("created_at", new Date(now.getTime() - 400 * 864e5).toISOString()).limit(300);
  for (const x of (l || []) as any[]) {
    const day = Math.round((today - Date.parse(x.due_on || String(x.sent_at || x.created_at).slice(0, 10))) / 864e5), step = AUTO.filter((d) => day >= d).length, last = Date.parse(x.reminded_at || x.sent_at || x.created_at);
    if (step <= x.auto_sent || x.reminders >= 5 || now.getTime() - last < 20 * 36e5 || day > 60 || n >= 40) continue;
    /* take it first, so two runs at the same moment can never send two */
    const { data: mine } = await svc.from("pay_links").update({ auto_sent: step, reminded_at: now.toISOString(), reminders: x.reminders + 1 }).eq("code", x.code).eq("auto_sent", x.auto_sent).is("paid_at", null).select("code"); if (!mine?.length) continue;
    const { data: p } = x.company ? { data: COMPANY as any } : x.seller_id ? { data: await teamPayer(svc, x.seller_id) } : await svc.from("partners").select("agency_name, email, status").eq("id", x.partner_id).maybeSingle(); if (!p || p.status !== "approved") continue;
    if (await billMail(x, p.agency_name || "Your agent", p.email || null, "remind")) n++; else console.warn("auto remind mail", x.code);
  }
  return n;
}
/* reads the paid payments of the agency's payments product; pay_record keeps each one once and tells the agency */
async function paySales(svc: any, p: any, pages = 3): Promise<{ ok: boolean; seen: number; paid: string[] }> {
  const out = { ok: false, seen: 0, paid: [] as string[] }; if (!p?.whop_product_id || !p.whop_account_id) return out;
  let after = "";
  for (let i = 0; i < pages; i++) {
    const w = await whopCall("GET", "/payments?account_id=" + p.whop_account_id + "&product_id=" + p.whop_product_id + "&status=paid&first=100" + (after ? "&after=" + encodeURIComponent(after) : ""));
    if (!w.ok) return out; out.ok = true;
    for (const x of (w.j?.data || []) as any[]) {
      const code = String(x.metadata?.pay_code || ""); if (x.status !== "paid" || !/^pay_/.test(String(x.id)) || !/^[a-z0-9]{6,20}$/.test(code)) continue;
      out.seen++;
      const { data } = await svc.rpc("pay_record", { p_code: code, p_payment: String(x.id), p_amount: cash(x.usd_total ?? x.total), p_refunded: cash(x.refunded_amount), p_currency: x.usd_total ? "usd" : String(x.currency || "usd"), p_paid_at: x.paid_at || null });
      if (data === "paid") out.paid.push(code);
    }
    if (!w.j?.page_info?.has_next_page) break; after = String(w.j.page_info.end_cursor || ""); if (!after) break;
  }
  return out;
}
/* money report: our own words for every kind of movement; anything unknown is "Other" */
const FEEISH = /fee|sales_tax|interchange|markup/;
const BUCKET: Record<string, string> = { payments: "Payments", refunds: "Refunds", transfers: "Transfers", withdrawals: "Withdrawals", deposits: "Money added", disputes: "Disputes", affiliate_earnings: "Referral earnings", affiliate_payouts: "Referral payouts", ads: "Ads", swaps: "Currency exchange", revenue_share: "Shared earnings", fees: "Payment fees", levels: "Back from your level", cards: "Cards" };
async function moneyReport(acc: string, range: string, month?: [Date, Date]): Promise<{ status: number; body: any }> {
  const R: Record<string, [number, string]> = { "1M": [30, "day"], "6M": [182, "month"], "1Y": [365, "month"], ALL: [1095, "month"] }, r: [number, string] = month ? [0, "day"] : R[range] || R["6M"], to = month ? month[1] : new Date(), from = month ? new Date(month[0]) : new Date(to.getTime() - r[0] * 864e5);
  if (r[1] === "month") { from.setUTCDate(1); from.setUTCHours(0, 0, 0, 0); if (range === "6M") from.setTime(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() - 5, 1)); if (range === "1Y") from.setTime(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() - 11, 1)); } else from.setUTCHours(0, 0, 0, 0);
  const w = await whopCall("GET", "/financial_reports?account_id=" + acc + "&report_type=balance_activity&group_by=" + r[1] + "&in_currency=usd&from=" + from.toISOString() + "&to=" + to.toISOString());
  if (!w.ok) { console.warn("report", whopErr(w)); return { status: 502, body: { error: "The report couldn't be read right now. Try again in a minute." } }; }
  const per: Record<string, { in: number; out: number; c: Record<string, number> }> = {}, cat: Record<string, { k: string; name: string; dir: string; amount: number }> = {};
  for (const x of (w.j?.rows || []) as any[]) {
    const a = Number(x.amount) || 0; if (!a) continue; const d = String(x.period).slice(0, 10), dir = a > 0 ? "in" : "out", line = String(x.line_category || ""), k = FEEISH.test(line) && a < 0 && x.grouping !== "withdrawals" ? "fees" : BUCKET[x.grouping] ? String(x.grouping) : "other";
    const y = per[d] = per[d] || { in: 0, out: 0, c: {} }; y[dir as "in" | "out"] += Math.abs(a); y.c[dir + k] = Math.round(((y.c[dir + k] || 0) + Math.abs(a)) * 100) / 100;
    const c = cat[dir + k] = cat[dir + k] || { k, name: BUCKET[k] || "Other", dir, amount: 0 }; c.amount += Math.abs(a);
  }
  const days: any[] = []; for (const t = new Date(from); t <= to; r[1] === "day" ? t.setUTCDate(t.getUTCDate() + 1) : t.setUTCMonth(t.getUTCMonth() + 1)) { const d = t.toISOString().slice(0, 10); days.push({ d, in: Math.round((per[d]?.in || 0) * 100) / 100, out: Math.round((per[d]?.out || 0) * 100) / 100, c: per[d]?.c }); }
  let bars = days; if (range === "ALL") { const i = days.findIndex((x) => x.in || x.out); bars = i > 0 ? days.slice(Math.min(i, days.length - 6)) : days.slice(-6); }
  const cats = Object.values(cat).map((c) => ({ ...c, amount: Math.round(c.amount * 100) / 100 })).filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount), sum = (d: string) => Math.round(cats.filter((c) => c.dir === d).reduce((n, c) => n + c.amount, 0) * 100) / 100;
  return { status: 200, body: { ok: true, range, by: r[1], from: from.toISOString(), to: to.toISOString(), start: cash(w.j?.beginning_balance), end: cash(w.j?.ending_balance), in: sum("in"), out: sum("out"), bars, cats } };
}

const XD: Deps = { report: (acc, from, to) => moneyReport(acc, "", [from, to]), moves: (acc, c, dir, a, b) => moneyMoves(acc, c, dir, a, b) };
/* Earnings > Balances (23 Dec 2026): the total, what is held, the line over time and every movement, in our own words.
   Fees of a payment or a withdrawal come back beside it (fees), never as rows of their own. */
const MOVE: [RegExp, string, string][] = [[/^payment_gross$|^legacy.*payment$|^platform_balance_payment$/, "payment", "Payment received"], [/refund/, "refund", "Refund"], [/dispute/, "dispute", "Dispute"], [/^withdrawal|^internal_withdrawal/, "withdrawal", "Withdrawal"], [/transfer_(platform_)?incoming|transfer_incoming/, "transfer", "Transfer received"], [/transfer_outgoing/, "transfer", "Transfer sent"],
  [/^topup|^onchain_deposit|^treasury_payin$|^deposit$|load_deposit/, "deposit", "Money added"], [/^card_spend/, "card", "Card payment"], [/conversion|swap/, "exchange", "Currency exchange"], [/^ad_/, "ads", "Ads"], [/referral|affiliate|revshare/, "referral", "Referral earnings"], [/^airdrop/, "transfer", "Payment link"], [/^levels/, "level", "Back from your level"]];
const clean = (v: unknown, n = 60) => plain(String(v || "").replace(/whop/gi, "").replace(/\s+/g, " ").trim(), n);
async function moneyMoves(acc: string, cursor: string, dir: string, after = "", before = ""): Promise<{ ok: boolean; act: any[]; fees: any[]; next: string }> {
  const w = await whopCall("GET", "/financial_activity?account_id=" + acc + "&limit=60&exclude_internal_movements=true" + (dir === "in" ? "&direction=money_in" : dir === "out" ? "&direction=money_out" : "") + (after ? "&posted_after=" + encodeURIComponent(after) : "") + (before ? "&posted_before=" + encodeURIComponent(before) : "") + (cursor ? "&cursor=" + encodeURIComponent(cursor) : ""));
  if (!w.ok) { console.warn("moves", whopErr(w)); return { ok: false, act: [], fees: [], next: "" }; }
  const act: any[] = [], fees: any[] = [];
  for (const x of (w.j?.data || []) as any[]) {
    const line = String(x.line_type || ""), native = Number(x.amount) / (Number(x.currency?.precision) || 1e8), a = x.usd_amount != null ? Number(x.usd_amount) : native; if (!isFinite(a) || !a) continue;
    const s = x.source || {}, r = x.resource || {}, of = String(x.payment_id || s.id || "");
    if (FEEISH.test(line) && a < 0) { fees.push({ of, amount: Math.abs(a), at: x.posted_at }); continue; }
    const m = MOVE.find((y) => y[0].test(line)), kind = m ? m[1] : "other", what = m ? m[2] : a > 0 && FEEISH.test(line) ? "Fee returned" : "Other", cc = String(x.currency?.code || "usd").toLowerCase();
    const who = kind === "withdrawal" ? clean(r.nickname || r.institution_name || s.payout_token_nickname) : r.id === PLATFORM_BIZ ? "myORBUNI" : clean(x.user_name || r.title || r.name || r.username || r.merchant_name);
    act.push({ id: String(x.id).slice(-28), of, kind, what, name: who || what, amount: Math.round(a * 100) / 100, at: x.posted_at, ready: x.available_at || null, note: clean(x.plan_name || x.product_name || s.notes, 120), status: kind === "withdrawal" ? clean(s.status, 20) : "", local: cc !== "usd" ? { amount: native, currency: cc } : null });
  }
  return { ok: true, act, fees, next: w.j?.page_info?.has_next_page ? String(w.j.page_info.end_cursor || "") : "" };
}
async function balanceLine(acc: string, range: string): Promise<any | null> {
  const H = 36e5, D = 864e5, now = Date.now(), R: Record<string, [string, number]> = { "1D": ["hour", now - D], "1W": ["day", now - 7 * D], "1M": ["day", now - 30 * D], "1Y": ["week", now - 364 * D], ALL: ["month", now - 1095 * D] }, r = R[range] || R["1M"], by = r[0], f = new Date(r[1]);
  if (by === "hour") f.setUTCMinutes(0, 0, 0); else f.setUTCHours(0, 0, 0, 0);
  if (by === "week") f.setUTCDate(f.getUTCDate() - (f.getUTCDay() + 6) % 7); if (by === "month") f.setUTCDate(1);
  const w = await whopCall("GET", "/financial_reports?account_id=" + acc + "&report_type=balance_activity&group_by=" + by + "&in_currency=usd&from=" + f.toISOString() + "&to=" + new Date(now).toISOString());
  if (!w.ok) { console.warn("line", whopErr(w)); return null; }
  const sum: Record<string, number> = {}; for (const x of (w.j?.rows || []) as any[]) { const t = Date.parse(String(x.period).slice(0, 19).replace(" ", "T") + (String(x.period).length > 10 ? "Z" : "T00:00:00Z")); if (isFinite(t)) sum[t] = (sum[t] || 0) + (Number(x.amount) || 0); }
  let v = Number(w.j?.beginning_balance) || 0; const start = v, pts: any[] = [{ t: f.getTime(), v: Math.round(v * 100) / 100 }], c = new Date(f);
  while (c.getTime() < now) { const a = c.getTime(); if (by === "month") c.setUTCMonth(c.getUTCMonth() + 1); else c.setTime(a + (by === "hour" ? H : by === "day" ? D : 7 * D)); for (const k in sum) if (+k >= a && +k < c.getTime()) { v += sum[k]; delete sum[k]; } pts.push({ t: Math.min(c.getTime(), now), v: Math.round(v * 100) / 100 }); }
  const end = Number(w.j?.ending_balance ?? v) || 0; pts[pts.length - 1].v = Math.round(end * 100) / 100;
  let out = pts; if (range === "ALL") { const i = pts.findIndex((x) => x.v); out = pts.slice(Math.max(0, Math.min(i < 0 ? pts.length : i - 1, pts.length - 4))); }
  return { range, by, start: Math.round(start * 100) / 100, end: Math.round(end * 100) / 100, pts: out };
}
/* Earnings > Analytics: the same six numbers the payment company's own dashboard shows for this account, with the same window (today and the 30 days before it),
   next to the window before. One call per number covers both windows. Empty periods are left out by the source: they are zero. */
async function walletStats(acc: string, range: string): Promise<any | null> {
  const D = 864e5, now = new Date(), day0 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()), R: Record<string, [string, number]> = { "1D": ["hour", 1], "1W": ["day", 7], "1M": ["day", 30], "1Y": ["month", 365], ALL: ["month", 1095] }, r = R[range] || R["1M"], by = r[0], hour0 = Math.floor(now.getTime() / 36e5) * 36e5;
  const start = by === "hour" ? hour0 - 24 * 36e5 : by === "day" ? day0 - r[1] * D : range === "1Y" ? Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1) : Date.UTC(now.getUTCFullYear() - 2, now.getUTCMonth(), 1);
  const back = range === "ALL" ? start : by === "month" ? Date.UTC(new Date(start).getUTCFullYear() - 1, new Date(start).getUTCMonth(), 1) : start - (by === "hour" ? D : (r[1] + 1) * D);
  const steps: number[] = []; for (const c = new Date(start); c.getTime() <= now.getTime(); by === "hour" ? c.setTime(c.getTime() + 36e5) : by === "day" ? c.setTime(c.getTime() + D) : c.setUTCMonth(c.getUTCMonth() + 1)) steps.push(c.getTime());
  const M: [string, string, boolean][] = [["gross", "gross_revenue", true], ["net", "net_revenue", true], ["mrr", "monthly_recurring_revenue", true], ["new", "new_users", false]];
  const got = await Promise.all(M.map(async ([k, m, money]) => {
    const w = await whopCall("GET", "/stats/time_series/" + m + "?account_id=" + acc + "&interval=" + by + "&from=" + new Date(k === "mrr" ? start : back).toISOString() + "&to=" + now.toISOString() + (money ? "&convert_to=usd" : ""));
    if (!w.ok) { console.warn("stats " + m, whopErr(w)); return null; }
    const v: Record<number, number> = {}; let prev = 0; for (const p of (w.j?.data?.points || []) as any[]) { const t = Number(p.timestamp) * 1000, x = Number(p.value) || 0; if (t < start) prev += x; else v[t] = (v[t] || 0) + x; }
    const n = (x: number) => money ? Math.round(x * 100) / 100 : Math.round(x); let last = 0; const pts = steps.map((t) => { if (k === "mrr") { if (t in v) last = v[t]; return { t, v: n(last) }; } return { t, v: n(v[t] || 0) }; });
    return { k, money, total: k === "mrr" ? pts[pts.length - 1].v : n(pts.reduce((a, b) => a + b.v, 0)), prev: k === "mrr" ? pts[0].v : range === "ALL" ? null : n(prev), pts };
  }));
  /* visitors: every person counted once for the whole window, as the dashboard does. Days alone would count someone who came twice, twice. */
  const iso = (t: number) => new Date(t).toISOString(), stat = (m: string, f: number, t: number, i: string, x = "") => whopCall("GET", "/stats/time_series/" + m + "?account_id=" + acc + "&interval=" + i + "&from=" + iso(f) + "&to=" + iso(t) + x), PB = "&breakdown_by=metric";
  const seen = async (): Promise<any | null> => {
    const v: Record<number, number> = {}; let total = 0, prev: number | null = null;
    if (by !== "month") {
      const f = Math.max(start, now.getTime() - 30 * D + 6e4), len = now.getTime() - f, [a, b, c] = await Promise.all([stat("traffic_people", f, now.getTime(), by), stat("traffic_people", f, now.getTime(), "year"), stat("traffic_people", f - len, f, "year")]); if (!a.ok || !b.ok) return null;
      const add = (w: any) => ((w.j?.data?.points || []) as any[]).reduce((n, p) => n + (Number(p.value) || 0), 0); for (const p of (a.j?.data?.points || []) as any[]) v[Number(p.timestamp) * 1000] = Number(p.value) || 0; total = add(b); prev = c.ok ? add(c) : null;
    } else {
      const tot = (w: any) => Number(((w.j?.data?.totals || []) as any[]).find((x) => x.name === "people")?.value) || 0, wins: number[] = []; for (let t = start; t < now.getTime(); t += 360 * D) wins.push(t);
      const r = await Promise.all(wins.map((t) => stat("people", t, Math.min(t + 360 * D, now.getTime()), "month", PB))); if (r.every((x) => !x.ok)) return null;
      for (const w of r) { total += tot(w); for (const p of (w.j?.data?.points || []) as any[]) { const t = Number(p.timestamp) * 1000; v[t] = (v[t] || 0) + (Number((p.breakdown || []).find((b: any) => b.name === "people")?.value) || 0); } }
      if (range === "1Y") { const c = await stat("people", start - 360 * D, start, "month", PB); prev = c.ok ? tot(c) : null; }
    }
    return { k: "seen", money: false, total, prev, pts: steps.map((t) => ({ t, v: v[t] || 0 })) };
  };
  const l = got.filter(Boolean) as any[]; if (!l.length) return null;
  const sn = await seen().catch(() => null); if (sn) l.push(sn);
  const m = l.find((x) => x.k === "mrr"); if (m) l.splice(l.indexOf(m) + 1, 0, { ...m, k: "arr", total: Math.round(m.total * 1200) / 100, prev: Math.round(m.prev * 1200) / 100, pts: m.pts.map((p: any) => ({ t: p.t, v: Math.round(p.v * 1200) / 100 })) });
  return { range, by, list: l };
}
async function walletHome(acc: string, range: string): Promise<{ status: number; body: any }> {
  const [a, line, mv] = await Promise.all([whopCall("GET", "/accounts/" + acc), balanceLine(acc, range), moneyMoves(acc, "", "")]);
  if (!a.ok && !line) return { status: 502, body: { error: "Your balance couldn't be read right now. Try again in a minute." } };
  const n = (v: unknown) => Math.round((Number(v) || 0) * 100) / 100, hold = ((a.j?.balances || []) as any[]).map((b) => ({ symbol: plain(b.symbol, 12), name: clean(b.name, 40) || plain(b.symbol, 12), units: Number(b.balance) || 0, usd: b.value_usd == null ? null : n(b.value_usd), ready: Number(b.breakdown?.available) || 0, pending: Number(b.breakdown?.pending) || 0, held: Number(b.breakdown?.reserve) || 0, days: ((b.breakdown?.pending_settlements || []) as any[]).slice(0, 5).map((d) => ({ date: String(d.date).slice(0, 10), amount: Number(d.amount) || 0 })) })).filter((b) => b.units || b.symbol === "USD");
  return { status: 200, body: { ok: true, total: a.j?.total_usd != null ? n(a.j.total_usd) : line ? line.end : 0, hold, line, act: mv.act, fees: mv.fees, next: mv.next, act_ok: mv.ok, since: a.j?.created_at || null } };
}

/* ---------- Team wallets (23 Dec 2026, owner: "like the personal account on Whop … controlled through the API only, and even if they try, only view, but you can
   know this is operation or this is creative"). One account per team member under ours, opened by the owner with one tap, named after their work. The platform
   switches (view only for their own people, no emails) cover these accounts too. A member sees and uses only their own wallet; the owner sees the list. ---------- */
const jobLabel = (t: unknown) => { const j = String(t || ""); return /creative|design/i.test(j) ? "Creative" : /founder|managing|chief|ceo|coo/i.test(j) ? "Leadership" : /media|content|social/i.test(j) ? "Media" : /operat/i.test(j) ? "Operations" : /financ|account/i.test(j) ? "Finance" : /counsel|admission/i.test(j) ? "Admissions" : /market|sales|growth/i.test(j) ? "Marketing" : "Team"; };
async function walletPass(acc: string): Promise<{ token: string; expires_at: string; tier: string } | null> {
  const exp = new Date(Date.now() + 3 * 60 * 60 * 1000 - 60 * 1000).toISOString();
  for (const [name, scopes] of TIERS) { const t = await whop("/access_tokens", { account_id: acc, scoped_actions: scopes, expires_at: exp }); if (t.ok && t.j?.token) return { token: String(t.j.token), expires_at: t.j.expires_at || exp, tier: name }; if (t.status < 400 || t.status >= 500) break; }
  return null;
}
/* where crypto can be sent to fill one wallet. The caller passes an account it looked up itself, never one named in a request */
async function depositWays(acc: string): Promise<{ status: number; body: any }> {
  let r = await whopCall("POST", "/deposits", { destination: acc }); if (r.status === 429) { await new Promise((z) => setTimeout(z, 900)); r = await whopCall("POST", "/deposits", { destination: acc }); }
  if (!r.ok || r.j?.account_id !== acc) return { status: 502, body: { error: "The addresses couldn't be read right now. Try again in a minute." } };
  const ways = ((r.j?.methods?.crypto || []) as any[]).map((m) => ({ net: String(m.name || "").slice(0, 40), address: String(m.deposit_address || ""), coins: ((m.supported_currencies || []) as any[]).map((c) => String(c.name || "").slice(0, 12)).filter(Boolean) })).filter((m) => m.net && /^[A-Za-z0-9:]{20,120}$/.test(m.address) && m.coins.length);
  return { status: 200, body: { ok: true, ways, min: 10 } };
}
async function teamWallet(svc: any, uid: string, action: string, body: any): Promise<{ status: number; body: any }> {
  const { data: me } = await svc.from("profiles").select("id, first_name, last_name, email, role, job_title, is_owner").eq("id", uid).maybeSingle();
  if (!me || !["staff", "admin"].includes(me.role)) return { status: 403, body: { error: "Team only." } };
  /* the owner has no second business: their wallet is the company's own account (23 Dec 2026, owner: "you should only just use one") */
  const { data: mine } = me.is_owner ? { data: { account_id: PLATFORM_BIZ, label: "Company", asked_at: null } as any } : await svc.from("team_wallets").select("account_id, label, asked_at, opened_at, biz_account_id, biz_asked_at, biz_opened_at").eq("profile_id", uid).maybeSingle();
  /* two accounts for everybody in the team (30 Dec 2026, owner: "for the team they should have 2 accounts"): Personal is the wallet they have, Business is a second one for what they sell. Each opens only with the owner's own double tap */
  const biz = body.of === "business" && !me.is_owner, askedAt = biz ? mine?.biz_asked_at : mine?.asked_at, openAcc = biz ? mine?.biz_account_id : mine?.account_id;
  if (action === "tw_ask") {
    if (openAcc) return { status: 200, body: { ok: true, already: true } };
    if (biz && !mine?.account_id) return { status: 409, body: { error: "Your personal wallet opens first." } };
    if (askedAt && Date.now() - new Date(askedAt).getTime() < 24 * 36e5) return { status: 200, body: { ok: true, asked: true } };
    const { data: o } = await svc.from("profiles").select("id").eq("is_owner", true).limit(3), now = new Date().toISOString();
    if (biz) await svc.from("team_wallets").update({ biz_asked_at: now }).eq("profile_id", uid); else await svc.from("team_wallets").upsert({ profile_id: uid, label: jobLabel(me.job_title), asked_at: now }, { onConflict: "profile_id" });
    for (const x of o || []) await svc.rpc("notify_one", { p_to: x.id, p_kind: "system_alert", p_title: (me.first_name || "A team member") + (biz ? " asks for a business account" : " asks for a wallet"), p_body: "Open it from More tools, My wallet.", p_entity_type: "team_wallet", p_entity_id: null, p_payload: { go: "team_wallet" } });
    return { status: 200, body: { ok: true, asked: true } };
  }
  if (action === "tw_list" || action === "tw_open") {
    if (!me.is_owner) return { status: 403, body: { error: "Only the owner can see the team's wallets." } };
    if (action === "tw_open") {
      const pid = String(body.profile_id || ""); if (!UUID.test(pid)) return { status: 400, body: { error: "Whose wallet?" } };
      if (body.kind === "partner") {
        const x = (await agencyOwners(svc)).find((y: any) => y.o.id === pid); if (!x || !x.o.email) return { status: 400, body: { error: "Personal accounts are for the owner of an approved agency." } };
        const { data: h } = await svc.from("partner_personal").select("account_id").eq("profile_id", pid).maybeSingle();
        if (!h?.account_id) {
          const nm = ((x.o.first_name || "") + " " + (x.o.last_name || "")).trim() || x.o.email;
          const w = await whop("/accounts", { email: x.o.email, title: (nm + " \u00b7 Personal").slice(0, 80), external_id: "partner_personal_" + pid, metadata: { orbuni_profile_id: pid, kind: "personal" } }, "orbuni-partner-personal-" + pid), id = String(w.j?.id || "");
          if (!w.ok || !/^biz_/.test(id)) { console.warn("partner personal", whopErr(w)); return { status: 502, body: { error: "The account couldn't be opened right now. Try again in a minute." } }; }
          if (id === x.p.whop_account_id || id === PLATFORM_BIZ) { console.error("partner personal: the same account came back", id); return { status: 409, body: { error: "That would be the agency's account again, so nothing was changed. Tell support." } }; }
          const { error } = await svc.from("partner_personal").upsert({ profile_id: pid, partner_id: x.p.id, account_id: id, opened_at: new Date().toISOString(), opened_by: uid }, { onConflict: "profile_id" });
          if (error) { console.error("partner personal save", error.message, id); return { status: 500, body: { error: "The account was made but not saved. Tell support." } }; }
          await svc.rpc("notify_one", { p_to: pid, p_kind: "system_alert", p_title: "Your personal account is open", p_body: "Keep your own money apart from the agency's, and move it between the two whenever you like.", p_entity_type: "team_wallet", p_entity_id: null, p_payload: { go: "wallet" } });
        }
        return teamWallet(svc, uid, "tw_list", {});
      }
      const { data: p } = await svc.from("profiles").select("id, first_name, last_name, email, role, job_title, archived_at, is_owner").eq("id", pid).maybeSingle(); if (p?.is_owner) return { status: 409, body: { error: "Your wallet is My Orbuni. It is already open." } }; if (!p || !["staff", "admin"].includes(p.role) || p.archived_at || !p.email) return { status: 400, body: { error: "Wallets are for the team." } };
      const { data: h } = await svc.from("team_wallets").select("account_id, biz_account_id").eq("profile_id", pid).maybeSingle();
      if (body.kind === "business") {
        if (!h?.account_id) return { status: 409, body: { error: "Open their personal wallet first." } };
        if (!h.biz_account_id) {
          const nm = ((p.first_name || "") + " " + (p.last_name || "")).trim() || p.email;
          const w = await whop("/accounts", { email: p.email, title: (nm + " \u00b7 Business").slice(0, 80), external_id: "team_business_" + pid, metadata: { orbuni_team_id: pid, kind: "business" } }, "orbuni-team-business-" + pid), id = String(w.j?.id || "");
          if (!w.ok || !/^biz_/.test(id)) { console.warn("team business", whopErr(w)); return { status: 502, body: { error: "The business account couldn't be opened right now. Try again in a minute." } }; }
          if (id === h.account_id || id === PLATFORM_BIZ) { console.error("team business: the same account came back", id); return { status: 409, body: { error: "That would be the same account again, so nothing was changed. Tell support." } }; }
          const { error } = await svc.from("team_wallets").update({ biz_account_id: id, biz_opened_at: new Date().toISOString(), biz_opened_by: uid }).eq("profile_id", pid).is("biz_account_id", null);
          if (error) { console.error("team business save", error.message, id); return { status: 500, body: { error: "The account was made but not saved. Tell support." } }; }
          await svc.rpc("notify_one", { p_to: pid, p_kind: "system_alert", p_title: "Your business account is open", p_body: "Money from what you sell, apart from your personal money. More tools, My wallet.", p_entity_type: "team_wallet", p_entity_id: null, p_payload: { go: "team_wallet" } });
        }
      } else if (!h?.account_id) {
        const label = jobLabel(p.job_title), nm = ((p.first_name || "") + " " + (p.last_name || "")).trim() || p.email;
        const w = await whop("/accounts", { email: p.email, title: ("myORBUNI " + label + " \u00b7 " + nm).slice(0, 80), external_id: "team_" + pid, metadata: { orbuni_team_id: pid, team: label } }, "orbuni-team-" + pid);
        if (!w.ok || !/^biz_/.test(String(w.j?.id || ""))) { console.warn("team wallet", whopErr(w)); return { status: 502, body: { error: "The wallet couldn't be opened right now. Try again in a minute." } }; }
        const { error } = await svc.from("team_wallets").upsert({ profile_id: pid, account_id: String(w.j.id), label, opened_at: new Date().toISOString(), opened_by: uid }, { onConflict: "profile_id" });
        if (error) { console.error("team wallet save", error.message, w.j.id); return { status: 500, body: { error: "The wallet was made but not saved. Tell support." } }; }
        if (pid !== uid) await svc.rpc("notify_one", { p_to: pid, p_kind: "system_alert", p_title: "Your wallet is open", p_body: "See your balance, get paid and withdraw. More tools, My wallet.", p_entity_type: "team_wallet", p_entity_id: null, p_payload: { go: "team_wallet" } });
      }
    }
    const [{ data: ppl }, { data: tw }, co] = await Promise.all([svc.from("profiles").select("id, first_name, last_name, photo_path, job_title, is_owner").in("role", ["staff", "admin"]).is("archived_at", null).not("is_owner", "is", true).order("created_at"), svc.from("team_wallets").select("profile_id, account_id, asked_at, biz_account_id, biz_asked_at"), whopCall("GET", "/accounts/" + PLATFORM_BIZ)]);
    const by: Record<string, any> = {}; for (const x of tw || []) by[x.profile_id] = x;
    const list = await Promise.all((ppl || []).map(async (p: any) => { const w = by[p.id], [a, b] = await Promise.all([w?.account_id ? whopCall("GET", "/accounts/" + w.account_id) : null, w?.biz_account_id ? whopCall("GET", "/accounts/" + w.biz_account_id) : null]); return { id: p.id, name: ((p.first_name || "") + " " + (p.last_name || "")).trim(), photo: p.photo_path || null, job: p.job_title || "", label: jobLabel(p.job_title), me: p.id === uid, open: !!w?.account_id, asked: !!w?.asked_at && !w?.account_id, total: a && a.ok ? cash(a.j?.total_usd) : null, biz: { open: !!w?.biz_account_id, asked: !!w?.biz_asked_at && !w?.biz_account_id, total: b && b.ok ? cash(b.j?.total_usd) : null } }; }));
    const own = await agencyOwners(svc), { data: pp } = own.length ? await svc.from("partner_personal").select("profile_id, account_id, asked_at").in("profile_id", own.map((x: any) => x.o.id)) : { data: [] };
    const partners = await Promise.all(own.map(async (x: any) => { const w = (pp || []).find((y: any) => y.profile_id === x.o.id), a = w?.account_id ? await whopCall("GET", "/accounts/" + w.account_id) : null; return { id: x.o.id, name: ((x.o.first_name || "") + " " + (x.o.last_name || "")).trim() || x.p.agency_name, agency: x.p.agency_name || "", photo: x.o.photo_path || null, open: !!w?.account_id, asked: !!w?.asked_at && !w?.account_id, total: a && a.ok ? cash(a.j?.total_usd) : null }; }));
    return { status: 200, body: { ok: true, company: co.ok ? cash(co.j?.total_usd) : null, list, partners } };
  }
  /* the company's own account: the owner looks at it here, moving its money stays with the approval rules */
  const company = body.of === "company" || !!me.is_owner; if (company && !me.is_owner) return { status: 403, body: { error: "Only the owner can see this." } };
  if (action === "tw_mine") { /* both accounts at a glance, for the switch at the top of the wallet */
    const one = async (id: string | null | undefined, asked: any) => { const a = id ? await whopCall("GET", "/accounts/" + id) : null; return { open: !!id, asked: !!asked && !id, total: a && a.ok ? cash(a.j?.total_usd) : null, free: a && a.ok ? cash(((a.j?.balances || []) as any[]).find((x) => String(x.symbol) === "USD")?.breakdown?.available) : null }; };
    const [p1, b1] = await Promise.all([one(mine?.account_id, mine?.asked_at), me.is_owner ? null : one(mine?.biz_account_id, mine?.biz_asked_at)]);
    return { status: 200, body: { ok: true, owner: !!me.is_owner, personal: p1, business: b1 } };
  }
  if (action === "move_own") return me.is_owner ? { status: 403, body: { error: "You have one account, the company's. Its money leaves through Withdrawals." } } : moveOwn(svc, uid, { personal: mine?.account_id || null, business: mine?.biz_account_id || null }, body);
  const acc = company ? PLATFORM_BIZ : openAcc;
  if (!acc) return { status: 409, body: { error: biz ? "Your business account isn't open yet." : "Your wallet isn't open yet.", setup: true, business: biz, asked: !!askedAt, owner: !!me.is_owner, label: jobLabel(me.job_title) } };
  if (action === "wallet") { const r = await walletHome(acc, String(body.range || "1M")); if (r.body?.ok) Object.assign(r.body, { label: company ? "Company" : biz ? "Business" : jobLabel(me.job_title), owner: !!me.is_owner }); return r; }
  if (action === "wallet_line") { const l = await balanceLine(acc, String(body.range || "1M")); return l ? { status: 200, body: { ok: true, line: l } } : { status: 502, body: { error: "That couldn't be read right now." } }; }
  if (action === "wallet_moves") { const c = String(body.cursor || ""); if (c.length > 600) return { status: 400, body: { error: "Nothing more to show." } }; const m = await moneyMoves(acc, c, String(body.dir || "")); return m.ok ? { status: 200, body: m } : { status: 502, body: { error: "That couldn't be read right now." } }; }
  if (action === "deposit_ways") return company ? { status: 403, body: { error: "View only." } } : depositWays(acc);
  if (action === "token") { if (company) return { status: 403, body: { error: "View only." } }; const t = await walletPass(acc); return t ? { status: 200, body: { ready: true, account_id: acc, token: t.token, expires_at: t.expires_at, caps: { send: ["plus", "full", "send"].includes(t.tier), convert: ["plus", "full"].includes(t.tier) } } } : { status: 502, body: { error: "Your wallet couldn't open. Try again in a minute." } }; }
  if (MONEYX.includes(action)) { /* the rules of a wallet are set by whoever it belongs to; the company's by the owner */ const r = await moneyX(acc, action, body, XD, null); if (action === "statement" && r.body?.ok) r.body.since = company ? null : (biz ? mine?.biz_opened_at : mine?.opened_at) || null; return r; }
  return { status: 400, body: { error: "Unknown action." } };
}

/* ---------- Two accounts of one person, and Transfer between them (30 Dec 2026, owner: a partner has their agency and their own personal account, like the team).
   PARTNER: the agency's wallet is the one they have; the personal one belongs to the agency's owner alone and opens only with OUR owner's own double tap (tw_open, kind "partner").
   TRANSFER (move_own): only ever between these two accounts of the same person, never to anybody else. `key` comes from the screen: a second tap or a retry gives back the first transfer. ---------- */
type Two = { personal: string | null; business: string | null };
async function moveOwn(svc: any, uid: string, a: Two, body: any): Promise<{ status: number; body: any }> {
  const from = body.from === "personal" ? "personal" : body.from === "business" ? "business" : "", amount = Math.round(Number(body.amount) * 100) / 100, key = String(body.key || "");
  if (!from) return { status: 400, body: { error: "From which account?" } };
  if (!UUID.test(key)) return { status: 400, body: { error: "Close this and open Transfer again." } };
  if (!(amount >= 1 && amount <= 25000)) return { status: 400, body: { error: "Enter an amount between $1 and $25,000." } };
  const o = from === "personal" ? a.personal : a.business, d = from === "personal" ? a.business : a.personal;
  if (!o || !d || o === d) return { status: 409, body: { error: "Both accounts have to be open first.", setup: true } };
  const { data: was } = await svc.from("own_moves").select("*").eq("key", key).maybeSingle();
  if (was && (was.profile_id !== uid || was.from_account !== o || was.to_account !== d || Number(was.amount) !== amount)) return { status: 409, body: { error: "Close this and open Transfer again." } };
  const done = (st: string, more: any = {}) => ({ status: st === "failed" ? 502 : 200, body: st === "failed" ? { error: "The transfer didn't go through. Nothing left your account.", failed: true, ...more } : { ok: true, state: st, amount, ...more } });
  if (was && ["succeeded", "failed"].includes(was.status)) return done(was.status);
  const settle = async (t: any) => {
    let x = t; for (let i = 0; i < 3 && !["succeeded", "failed"].includes(String(x?.status)); i++) { if (i) await new Promise((r) => setTimeout(r, 900)); const g = await whopCall("GET", "/transfers/" + encodeURIComponent(String(t.id))); if (g.ok) x = g.j; }
    const st = ["succeeded", "failed"].includes(String(x?.status)) ? String(x.status) : "processing";
    const { error } = await svc.from("own_moves").update({ status: st, transfer_id: String(t.id), fee: cash(x?.fee), done_at: st === "processing" ? null : new Date().toISOString() }).eq("key", key); if (error) console.error("own move save", error.message, t.id);
    return done(st);
  };
  if (was?.transfer_id) return settle({ id: was.transfer_id });
  const b = await whopCall("GET", "/accounts/" + o); if (!b.ok) return { status: 502, body: { error: "Your balance couldn't be read right now. Try again in a minute." } };
  const free = cash(((b.j?.balances || []) as any[]).find((x) => String(x.symbol) === "USD")?.breakdown?.available);
  if (!was && amount > free) return { status: 402, body: { error: free > 0 ? "You have " + usd(free) + " ready to move." : "There is no money ready to move in this account yet.", free } };
  if (((b.j?.required_actions || []) as any[]).some((x) => x.action === "verify_identity" && x.status === "required" && (x.blocked_capabilities || []).includes("transfer"))) return { status: 409, body: { error: "Verify your identity first. Then you can move money.", verify: true, from } };
  if (!was) { const { error } = await svc.from("own_moves").insert({ key, profile_id: uid, direction: from === "personal" ? "to_business" : "to_personal", from_account: o, to_account: d, amount, status: "started" }); if (error) return { status: 409, body: { error: "This transfer is already on its way. Wait a moment." } }; }
  /* a pass for this one account that can do nothing but this, for ten minutes */
  const t = await whop("/access_tokens", { account_id: o, scoped_actions: ["company:balance:read", "payout:transfer_funds", "payout:transfer:read"], expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString() });
  if (!t.ok || !t.j?.token) return { status: 502, body: { error: "The transfer couldn't start. Try again in a minute." } };
  const r = await fetch(API + "/transfers", { method: "POST", headers: { Authorization: "Bearer " + t.j.token, "Content-Type": "application/json", Accept: "application/json", "Api-Version-Date": "2026-12-18" }, body: JSON.stringify({ type: "balance", amount, currency: "usd", origin_id: o, destination_id: d, idempotence_key: "orbuni-own-" + key, notes: from === "personal" ? "From personal" : "To personal", metadata: { own_move: key } }) });
  const j: any = await r.json().catch(() => ({}));
  if (r.ok && j.id) return settle(j);
  const m = scrub(j?.error?.message || j?.message || "").slice(0, 200); console.warn("move_own", r.status, m);
  if (r.status >= 400 && r.status < 500 && r.status !== 409 && r.status !== 429) await svc.from("own_moves").update({ status: "failed", note: m, done_at: new Date().toISOString() }).eq("key", key); /* a clear no: nothing moved. Anything else stays open and the same key asks again */
  if (/insufficient|balance|enough|funds/i.test(m)) return { status: 402, body: { error: "There isn't enough ready in this account.", failed: true } };
  if (/verif|identity|kyc|two.?factor|2fa/i.test(m)) return { status: 409, body: { error: "Verify your identity first. Then you can move money.", verify: true, from, failed: true } };
  return { status: 502, body: { error: "The transfer didn't go through. Nothing left your account.", failed: r.status < 500 } };
}
async function partnerOwn(svc: any, asUser: any, me: any, action: string, body: any): Promise<{ status: number; body: any }> {
  if (me.role !== "partner" || !me.partner_id) return { status: 403, body: { error: "Partners only." } };
  const [{ data: p }, { data: t }, { data: w }, { data: pr }] = await Promise.all([svc.from("partners").select("id, status, agency_name, whop_account_id").eq("id", me.partner_id).maybeSingle(), asUser.rpc("my_partner_team"), svc.from("partner_personal").select("account_id, asked_at, opened_at").eq("profile_id", me.id).maybeSingle(), svc.from("profiles").select("first_name, last_name").eq("id", me.id).maybeSingle()]);
  if (!p || p.status !== "approved") return { status: 409, body: { error: "Your agency is not approved yet." } };
  if (!t?.is_owner) return { status: 403, body: { error: "The personal account belongs to the owner of the agency.", member: true } };
  if (action === "pp_mine") {
    const one = async (id: string | null | undefined, asked: any) => { const a = id ? await whopCall("GET", "/accounts/" + id) : null; return { open: !!id, asked: !!asked && !id, total: a && a.ok ? cash(a.j?.total_usd) : null, free: a && a.ok ? cash(((a.j?.balances || []) as any[]).find((x) => String(x.symbol) === "USD")?.breakdown?.available) : null }; };
    const [b1, p1] = await Promise.all([one(p.whop_account_id, null), one(w?.account_id, w?.asked_at)]);
    return { status: 200, body: { ok: true, agency: p.agency_name || "", business: b1, personal: p1 } };
  }
  if (action === "pp_ask") {
    if (w?.account_id) return { status: 200, body: { ok: true, already: true } };
    if (!p.whop_account_id) return { status: 409, body: { error: "Your agency's wallet opens first." } };
    if (w?.asked_at && Date.now() - new Date(w.asked_at).getTime() < 24 * 36e5) return { status: 200, body: { ok: true, asked: true } };
    await svc.from("partner_personal").upsert({ profile_id: me.id, partner_id: p.id, asked_at: new Date().toISOString() }, { onConflict: "profile_id" });
    const { data: o } = await svc.from("profiles").select("id").eq("is_owner", true).limit(3);
    if (!/demo|not real/i.test(p.agency_name || "")) for (const x of o || []) await svc.rpc("notify_one", { p_to: x.id, p_kind: "system_alert", p_title: (pr?.first_name || "A partner") + " asks for a personal account", p_body: (p.agency_name || "Their agency") + ". Open it from More tools, My wallet.", p_entity_type: "team_wallet", p_entity_id: null, p_payload: { go: "team_wallet" } });
    return { status: 200, body: { ok: true, asked: true } };
  }
  if (action === "move_own") return moveOwn(svc, me.id, { personal: w?.account_id || null, business: p.whop_account_id || null }, body);
  const acc = w?.account_id; if (!acc) return { status: 409, body: { error: "Your personal account isn't open yet.", setup: true, asked: !!w?.asked_at } };
  if (action === "wallet") return walletHome(acc, String(body.range || "1M"));
  if (action === "wallet_line") { const l = await balanceLine(acc, String(body.range || "1M")); return l ? { status: 200, body: { ok: true, line: l } } : { status: 502, body: { error: "That couldn't be read right now." } }; }
  if (action === "wallet_moves") { const c = String(body.cursor || ""); if (c.length > 600) return { status: 400, body: { error: "Nothing more to show." } }; const m = await moneyMoves(acc, c, String(body.dir || "")); return m.ok ? { status: 200, body: m } : { status: 502, body: { error: "That couldn't be read right now." } }; }
  if (action === "deposit_ways") return depositWays(acc);
  if (action === "token") { const k = await walletPass(acc); return k ? { status: 200, body: { ready: true, account_id: acc, token: k.token, expires_at: k.expires_at, caps: { send: ["plus", "full", "send"].includes(k.tier), convert: ["plus", "full"].includes(k.tier) } } } : { status: 502, body: { error: "Your account couldn't open. Try again in a minute." } }; }
  if (MONEYX.includes(action)) { const r = await moneyX(acc, action, body, XD, null); if (action === "statement" && r.body?.ok) r.body.since = w?.opened_at || null; return r; }
  return { status: 400, body: { error: "Unknown action." } };
}
/* the people who own an approved agency: the only partners who can have a personal account */
async function agencyOwners(svc: any): Promise<any[]> {
  const { data: ps } = await svc.from("partners").select("id, agency_name, email, owner_id, whop_account_id").eq("status", "approved").not("whop_account_id", "is", null).order("created_at");
  const ids = (ps || []).map((x: any) => x.id); if (!ids.length) return [];
  const [{ data: pr }, { data: mem }] = await Promise.all([svc.from("profiles").select("id, first_name, last_name, photo_path, email, partner_id").eq("role", "partner").is("archived_at", null).in("partner_id", ids), svc.from("partner_members").select("profile_id").in("partner_id", ids)]);
  const m = new Set((mem || []).map((x: any) => x.profile_id));
  return (ps || []).map((p: any) => { const l = (pr || []).filter((x: any) => x.partner_id === p.id), o = l.find((x: any) => String(x.email || "").toLowerCase() === String(p.email || "").toLowerCase()) || l.find((x: any) => !m.has(x.id)); return o ? { p, o } : null; }).filter(Boolean);
}

/* welcome gift (18 Dec 2026): the database gives every approved partner Growth free for 14 days (partner_gifts, on approval);
   here we make their own one-time Whop code, 50% off any partner plan for 3 months, valid 60 days after the free period. */
const PLATFORM_BIZ = "biz_340OHdZOPCa81N", PARTNER_PRODUCT = "prod_NAI3V7tvDGR7B";
async function giftCode(svc: any, pid: string): Promise<string> {
  const { data: g } = await svc.from("partner_gifts").select("partner_id, trial_until, promo_code").eq("partner_id", pid).maybeSingle();
  if (!g) return "no gift";
  if (g.promo_code) return "already " + g.promo_code;
  if (!WHOP_KEY) return "no key";
  const code = "welcome-" + pid.replace(/-/g, "").slice(0, 8);
  const exp = new Date(new Date(g.trial_until).getTime() + 60 * 864e5).toISOString();
  const w = await whop("/promo_codes", { account_id: PLATFORM_BIZ, code, promo_type: "percentage", amount_off: 50, base_currency: "usd", promo_duration_months: 3,
    product_id: PARTNER_PRODUCT, stock: 1, one_per_customer: true, expires_at: exp }, "orbuni-gift-" + pid);
  if (w.ok && /^promo_/.test(String(w.j?.id || ""))) { await svc.from("partner_gifts").update({ promo_code: code, promo_id: String(w.j.id), promo_error: null }).eq("partner_id", pid); return "made " + code; }
  const e = whopErr(w); await svc.from("partner_gifts").update({ promo_error: e }).eq("partner_id", pid); return e;
}
/* the pass that can look up and pay people: tied to the sub-account's own owner, this one account only. "" when Whop says no. */
async function peoplePass(acc: string, exp: string): Promise<string> {
  try {
    const r = await fetch(API + "/accounts/" + acc, { headers: { Authorization: "Bearer " + WHOP_KEY, Accept: "application/json" } });
    const a: any = await r.json().catch(() => ({})), uid = String(a?.owner_user?.id || a?.owner?.id || a?.user?.id || "");
    if (!r.ok || !/^user_/.test(uid)) return "";
    const t = await whop("/access_tokens", { account_id: acc, user_id: uid, scoped_actions: PEOPLE, expires_at: exp });
    return t.ok && t.j?.token ? String(t.j.token) : "";
  } catch (_) { return ""; }
}
function whopErr(w: { status: number; j: any }) { return "Whop said " + w.status + ": " + scrub(w.j?.error?.message || w.j?.message || JSON.stringify(w.j)).slice(0, 220); }


/* login + welcome email + in-portal welcome notice for an approved partner (used by the team's Approve button and the
   server-to-server "welcome" action). The counsellor is assigned by the database the moment owner_id is set; the WhatsApp
   welcome is sent by wa-followups within the hour (quiet hours and limits apply). */
async function welcomeLogin(svc0: any, pw: any, CRON: string, send = true) {
  const out: any = { steps: {} as any };
    const email = String(pw.email).trim().toLowerCase();
    const first = String(pw.contact_name || pw.agency_name || "").trim().split(/\s+/)[0] || null;
    let uid: string | null = null;
    const { data: ex } = await svc0.from("profiles").select("id, role, partner_id").ilike("email", email.replace(/[%_\\]/g, "\\$&")).maybeSingle();
    if (ex) { uid = ex.id; if (ex.role !== "partner" || ex.partner_id !== pw.id) { out.steps.login = "email already used by a " + ex.role + " account"; return out; } out.steps.login = "already there"; }
    else {
      const last = String(pw.contact_name || "").trim().split(/\s+/).slice(1).join(" ") || null;
      const { data: cu, error: ce } = await svc0.auth.admin.createUser({ email, email_confirm: true, user_metadata: { first_name: first, last_name: last } });
      if (ce || !cu?.user) { out.steps.login = "could not create: " + scrub(ce?.message || ""); return out; }
      uid = cu.user.id; out.steps.login = "created";
    }
    await svc0.from("partners").update({ owner_id: uid, login_invited_at: new Date().toISOString() }).eq("id", pw.id);
    try { out.steps.gift = await giftCode(svc0, pw.id); } catch (e) { out.steps.gift = "failed: " + scrub(String(e)).slice(0, 120); }
    if (send) {
      const exp = new Date(Date.now() + 14 * 864e5);
      const r = await fetch(URL_ + "/functions/v1/team-welcome", { method: "POST", headers: { "content-type": "application/json", "x-orb-secret": CRON },
        body: JSON.stringify({ action: "create", user_id: uid, expires_at: exp.toISOString(), send: true, by: "owner-approve", until_text: exp.toUTCString().slice(0, 16) }) }).catch(() => null);
      const j: any = r ? await r.json().catch(() => ({})) : {};
      out.steps.email = j && j.ok && j.sent && !/^resend/.test(String(j.sent)) ? "sent" : "not sent: " + JSON.stringify(j).slice(0, 160);
    }
  out.user_id = uid;
  if (send && uid) {
    try {
      const { data: n } = await svc0.from("notifications").insert({ kind: "system_alert", title: "Welcome to myORBUNI partners",
        body: "You're approved. Start with the 1-minute tour, share your link or add your first student. You get the university commission for every student you bring, minus 5% for processing.",
        entity_type: "partner", entity_id: pw.id, payload: { go: "overview", welcome: true } }).select("id").single();
      if (n?.id) await svc0.from("notification_recipients").insert({ notification_id: n.id, profile_id: uid });
      out.steps.notice = "added";
    } catch (_) { out.steps.notice = "failed"; }
  }
  return out;
}

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const json = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "content-type": "application/json", "cache-control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return json(405, { error: "POST only" });
  /* server-to-server self test (x-orb-secret), ONLY for demo agencies ("not real" / "demo" in the name): runs the real Whop
     steps end to end - sub-account, wallet token tiers, product + $1 checkout link - and reports what worked. Never a token. */
  const CRON = env("ORB_CRON_SECRET");
  if (CRON && req.headers.get("x-orb-secret") === CRON) {
    let b: any = {}; try { b = await req.json(); } catch (_) { /* empty */ }
    const svc0 = createClient(URL_, SERVICE, { auth: { persistSession: false } });
    /* "gift": make the welcome-gift code for an approved partner who already has their login (backfill) */
    if (b.action === "gift" && UUID.test(String(b.partner_id || ""))) return json(200, { gift: await giftCode(svc0, b.partner_id) });
    /* "partner_alerts": every 15 minutes, our own messages about ID checks, withdrawals, disputes and payments ("dry" only lists them) */
    if (b.action === "partner_alerts") return json(200, await partnerAlerts(svc0, b.dry !== true));
    /* "service_sync": every ten minutes while someone still has to pay: did the payment come in? */
    if (b.action === "service_sync") {
      const ids = new Set<string>();
      const { data: wait } = await svc0.from("market_orders").select("service_id").eq("status", "to_pay").gte("updated_at", new Date(Date.now() - 21 * 864e5).toISOString()).limit(60);
      (wait || []).forEach((x: any) => ids.add(x.service_id));
      const { data: late } = await svc0.from("market_sales").select("service_id").gte("paid_at", new Date(Date.now() - 45 * 864e5).toISOString()).limit(200);
      if (new Date().getUTCMinutes() < 10) (late || []).forEach((x: any) => ids.add(x.service_id)); /* refunds: once an hour */
      const out: any = { services: ids.size, paid: 0, failed: 0 };
      for (const id of [...ids].slice(0, 40)) {
        const { data: s } = await svc0.from("market_services").select("id, partner_id, seller_id, company, product_id").eq("id", id).maybeSingle(); if (!s?.product_id) continue;
        const p = await sellerOf(svc0, s);
        const r = await serviceSales(svc0, s, p?.whop_account_id || ""); out.paid += r.paid.length; if (!r.ok) out.failed++;
      }
      /* bills and payment links: agencies with something still open (or paid lately, once an hour, for refunds) */
      const agencies = new Set<string>(), since = new Date(Date.now() - 45 * 864e5).toISOString();
      const { data: open } = await svc0.from("pay_links").select("partner_id, company, seller_id, kind, paid_at").is("disabled_at", null).is("service_id", null).or("created_at.gte." + since + ",sent_at.gte." + since + ",opened_at.gte." + since).limit(500);
      (open || []).forEach((x: any) => { if (x.kind === "link" || !x.paid_at) agencies.add(x.company ? "company" : x.seller_id ? "team:" + x.seller_id : x.partner_id); });
      if (new Date().getUTCMinutes() < 10) { const { data: got } = await svc0.from("pay_sales").select("partner_id, code").gte("paid_at", since).limit(500); (got || []).forEach((x: any) => { if (x.partner_id) agencies.add(x.partner_id); else agencies.add("company"); }); }
      out.agencies = agencies.size; out.payouts = (await payCron(svc0)).checked;
      for (const id of [...agencies].slice(0, 40)) { const { data: p } = id === "company" ? { data: COMPANY as any } : id.startsWith("team:") ? { data: await teamPayer(svc0, id.slice(5)) } : await svc0.from("partners").select("id, whop_account_id, whop_product_id").eq("id", id).maybeSingle(); if (!p?.whop_product_id) continue; const r = await paySales(svc0, p); out.paid += r.paid.length; if (!r.ok) out.failed++; }
      out.reminded = await autoRemind(svc0);
      return json(200, out);
    }
    /* "bill_test": a real bill on a demo agency only, to a mailbox that does not exist outside the email tool; then its report and payments */
    /* "company_bill_test": one real $1 bill from the company to a mailbox that only exists in the email tool, read back, then cancelled */
    if (b.action === "company_bill_test") {
      const r = await makePay(svc0, COMPANY, null, { amount: 1, title: "Self check", bill: { name: "Test Mailbox", email: "delivered@resend.dev", due: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10) } }), code = String(r.body?.code || "");
      const pg = code ? (await svc0.rpc("pay_page", { p_code: code })).data : null, s = await paySales(svc0, COMPANY, 1); if (code) await svc0.from("pay_links").update({ disabled_at: new Date().toISOString() }).eq("code", code);
      return json(200, { made: r, page: pg, sales: s });
    }
    /* "tw_test": only reads the owner's list and one member's closed wallet; opens nothing */
    if (b.action === "tw_test") {
      const { data: o } = await svc0.from("profiles").select("id").eq("is_owner", true).limit(1).maybeSingle(), { data: m } = await svc0.from("profiles").select("id").eq("role", "staff").is("archived_at", null).limit(1).maybeSingle();
      const l = await teamWallet(svc0, o?.id, "tw_list", {}), c = await teamWallet(svc0, o?.id, "wallet", { of: "company", range: "1M" });
      return json(200, { list: { status: l.status, company: l.body.company, list: (l.body.list || []).map((x: any) => [x.label, x.open, x.asked, x.total]) }, company: { status: c.status, total: c.body.total, label: c.body.label, pts: c.body.line?.pts?.length, acts: c.body.act?.length },
        member: { list: (await teamWallet(svc0, m?.id, "tw_list", {})).status, open: (await teamWallet(svc0, m?.id, "tw_open", { profile_id: m?.id })).status, company: (await teamWallet(svc0, m?.id, "wallet", { of: "company" })).status, own: (await teamWallet(svc0, m?.id, "wallet", {})).body } });
    }
    /* "own_test": the demo agency's owner only. Reads both accounts, asks, and tries a transfer that must be refused (no second account, or no ID check). Opens nothing */
    if (b.action === "own_test") {
      const { data: d } = await svc0.from("profiles").select("id, role, partner_id").eq("id", "45aebbf1-414b-42db-8d5e-d18a1232516f").maybeSingle(), { data: pa } = await svc0.from("partners").select("agency_name").eq("id", d?.partner_id).maybeSingle(); if (!/demo|not real/i.test(pa?.agency_name || "")) return json(400, { error: "demo only" });
      const as = (o: boolean) => ({ rpc: () => Promise.resolve({ data: { is_owner: o } }) }), k = crypto.randomUUID(), { data: ow } = await svc0.from("profiles").select("id").eq("is_owner", true).limit(1).maybeSingle();
      const l = await teamWallet(svc0, ow?.id, "tw_list", {});
      return json(200, { mine: await partnerOwn(svc0, as(true), d, "pp_mine", {}), member: await partnerOwn(svc0, as(false), d, "pp_mine", {}), closed: await partnerOwn(svc0, as(true), d, "wallet", { of: "personal" }), move: await partnerOwn(svc0, as(true), d, "move_own", { from: "business", amount: 1, key: k }),
        idcheck: await moveOwn(svc0, d.id, { business: "biz_VkRCRlIWv7hkGY", personal: PLATFORM_BIZ }, { from: "business", amount: 1, key: k }), partner_opens: (await teamWallet(svc0, d.id, "tw_open", { profile_id: d.id, kind: "partner" })).status, owner_list: (l.body.partners || []).map((x: any) => [x.agency, x.open, x.asked]), rows: (await svc0.from("own_moves").select("key, status, note").eq("profile_id", d.id)).data });
    }
    /* "tw_remove_owner": takes away the extra business once made for the owner by mistake; only that one, only while it is empty and unused */
    if (b.action === "tw_remove_owner") {
      const { data: o } = await svc0.from("profiles").select("id").eq("is_owner", true).limit(1).maybeSingle(), { data: w } = await svc0.from("team_wallets").select("account_id").eq("profile_id", o?.id).maybeSingle();
      if (!o || !w?.account_id || w.account_id === PLATFORM_BIZ) return json(200, { ok: true, none: true });
      const a = await whopCall("GET", "/accounts/" + w.account_id), n = a.j || {};
      if (!a.ok || n.external_id !== "team_" + o.id || n.parent_account?.id !== PLATFORM_BIZ) return json(409, { error: "not the account we made", status: a.status });
      if (cash(n.total_usd) !== 0 || cash(n.total_earned_usd) !== 0 || ((n.balances || []) as any[]).some((x) => Number(x.balance) !== 0)) return json(409, { error: "it is not empty" });
      if (b.dry) return json(200, { dry: true, id: w.account_id, title: n.title, total: n.total_usd });
      const d = await whopCall("DELETE", "/accounts/" + w.account_id); if (!d.ok) return json(502, { error: whopErr(d), status: d.status });
      await svc0.from("team_wallets").delete().eq("profile_id", o.id).eq("account_id", w.account_id);
      return json(200, { ok: true, deleted: w.account_id, title: n.title, gone: (await whopCall("GET", "/accounts/" + w.account_id)).status });
    }
    /* "wallet_test": only reads the balance, the line and the movements of a demo agency */
    if (b.action === "wallet_test" && UUID.test(String(b.partner_id || ""))) {
      const { data: p } = await svc0.from("partners").select("agency_name, whop_account_id").eq("id", b.partner_id).maybeSingle();
      if (!p?.whop_account_id || !/not real|demo/i.test(String(p.agency_name))) return json(403, { error: "demo agencies only" });
      const lines: any = {}; for (const r of ["1D", "1W", "1Y", "ALL"]) lines[r] = await balanceLine(p.whop_account_id, r);
      const stats: any = {}; for (const r of ["1D", "1W", "1M", "1Y", "ALL"]) stats[r] = ((await walletStats(b.own === true ? PLATFORM_BIZ : p.whop_account_id, r))?.list || []).map((x: any) => [x.k, x.total, x.prev, x.pts.length]);
      return json(200, { home: (await walletHome(p.whop_account_id, "1M")).body, lines, stats });
    }
    /* "moneyx_test": the same wallet extras on a demo agency only; rules it makes are switched off and removed again */
    if (b.action === "moneyx_test" && UUID.test(String(b.partner_id || ""))) {
      const { data: p } = await svc0.from("partners").select("agency_name, whop_account_id").eq("id", b.partner_id).maybeSingle();
      if (!p?.whop_account_id || !/not real|demo/i.test(String(p.agency_name))) return json(403, { error: "demo agencies only" });
      const acc = p.whop_account_id, x = async (a: string, q: any = {}) => { const r = await moneyX(acc, a, q, XD, null); return { s: r.status, ...r.body }; }, t0 = Date.now(), out: any = { now: await x("money_now"), level: await x("money_level"), customers: await x("customers"), sum: await x("summary", { from: b.from || "2026-12-01", to: b.to || "2026-12-31", tz: b.tz || "Africa/Lagos", currency: b.currency || "all" }), st: await x("statement", { month: b.month || new Date().toISOString().slice(0, 7) }) };
      const nm = "Self check " + t0, a = await x("rule_add", { name: nm, act: "block", when: [{ field: "customer_email", op: "eq", value: "self-check-" + t0 + "@example.com" }], key: "self-" + t0 }), again = await x("rule_add", { name: nm, act: "block", when: [{ field: "customer_email", op: "eq", value: "self-check-" + t0 + "@example.com" }] });
      out.add = a; out.again = again; if (a.rule) { out.off = await x("rule_set", { id: a.rule.id, on: false }); out.list = await x("rules"); out.on = await x("rule_set", { id: a.rule.id, on: true }); const f = await moneyX(PLATFORM_BIZ, "rule_del", { id: a.rule.id }, XD, null); out.foreign = f.status; out.del = await x("rule_del", { id: a.rule.id }); out.after = await x("rules"); }
      out.country = await x("rule_add", { name: "x", act: "block", when: [{ field: "card_country", op: "eq", value: "NG" }] });
      if (b.own === true) out.own = { sum: (await moneyX(PLATFORM_BIZ, "summary", { from: "2026-07-01", to: "2026-12-31", tz: "Europe/Istanbul", currency: "all" }, XD, null)).body, level: (await moneyX(PLATFORM_BIZ, "money_level", {}, XD, null)).body, rules: (await moneyX(PLATFORM_BIZ, "rules", {}, XD, null)).body, st: (await moneyX(PLATFORM_BIZ, "statement", { month: b.month || new Date().toISOString().slice(0, 7) }, XD, null)).body };
      return json(200, out);
    }
    if (b.action === "bill_test" && UUID.test(String(b.partner_id || ""))) {
      const { data: p } = await svc0.from("partners").select("id, agency_name, email, whop_account_id, whop_product_id").eq("id", b.partner_id).maybeSingle();
      if (!p || !/not real|demo/i.test(String(p.agency_name || ""))) return json(403, { error: "demo agencies only" });
      const r = await makePay(svc0, { ...p, email: null }, null, { amount: b.amount || 25, title: b.title || "Application fee", methods: b.methods, billing: b.billing, bill: b.link ? undefined : { name: "Test Student", email: "delivered@resend.dev", due: b.due, note: b.note } });
      return json(200, { made: r, sales: await paySales(svc0, p, 1), report: b.report ? (await moneyReport(p.whop_account_id, "6M")).body : undefined });
    }
    /* "service_test": the whole path on a demo agency only: product, same product again, payment link, reading its payments */
    if (b.action === "service_test" && UUID.test(String(b.service_id || "")) && UUID.test(String(b.order_id || ""))) {
      const { data: s } = await svc0.from("market_services").select("*").eq("id", b.service_id).maybeSingle();
      const p = s ? await sellerOf(svc0, s) : null;
      const { data: o } = await svc0.from("market_orders").select("*").eq("id", b.order_id).maybeSingle();
      if (!s || !p || !o || o.service_id !== s.id || p.team || !p.whop_account_id || !/not real|demo/i.test(p.name)) return json(403, { error: "demo agencies only" });
      const a1 = await serviceProduct(svc0, s, p.whop_account_id), { data: s2 } = await svc0.from("market_services").select("*").eq("id", s.id).single(), a2 = await serviceProduct(svc0, s2, p.whop_account_id);
      const l1 = await serviceLink(svc0, p, o, s2, null), l2 = await serviceLink(svc0, p, o, s2, null), sales = await serviceSales(svc0, s2, p.whop_account_id);
      return json(200, { product: a1, same: a1.id === a2.id, link: l1.body, again: l2.body, sales });
    }
    /* "welcome": the owner approved a partner; set everything up and send the welcome email (server-to-server only) */
    if (b.action === "welcome" && UUID.test(String(b.partner_id || ""))) {
      const { data: pw } = await svc0.from("partners").select("*").eq("id", b.partner_id).maybeSingle();
      if (!pw || pw.status !== "approved" || !pw.email) return json(409, { error: "approved partner with an email only" });
      const out: any = { agency: pw.agency_name, steps: {} };
      let acc = pw.whop_account_id as string | null;
      if (!acc && WHOP_KEY) {
        const cc = COUNTRY[String(pw.country || "").trim().toLowerCase()] || (String(pw.phone || "").replace(/\s/g, "").startsWith("+90") ? "TR" : undefined);
        const w = await whop("/accounts", { email: pw.email, title: pw.agency_name || pw.contact_name || pw.email, external_id: "partner_" + pw.id, metadata: { orbuni_partner_id: pw.id, agency: pw.agency_name || "" }, ...(cc ? { country: cc } : {}) }, "orbuni-partner-" + pw.id);
        if (w.ok && /^biz_/.test(String(w.j?.id || ""))) { acc = String(w.j.id); await svc0.from("partners").update({ whop_account_id: acc, whop_created_at: new Date().toISOString() }).eq("id", pw.id); out.steps.wallet = "created"; }
        else out.steps.wallet = whopErr(w);
      } else out.steps.wallet = acc ? "already there" : "no key";
      const wl = await welcomeLogin(svc0, pw, CRON, b.send !== false);
      Object.assign(out.steps, wl.steps); if (wl.user_id) out.user_id = wl.user_id;
      return json(200, out);
    }
    if (b.action !== "selftest" || !UUID.test(String(b.partner_id || ""))) return json(400, { error: "selftest + partner_id only" });
    const { data: p0 } = await svc0.from("partners").select("*").eq("id", b.partner_id).maybeSingle();
    if (!p0 || !/not real|demo/i.test(String(p0.agency_name || ""))) return json(403, { error: "demo agencies only" });
    const out: any = { agency: p0.agency_name, steps: {} };
    let acc = p0.whop_account_id as string | null;
    if (!acc) {
      const w = await whop("/accounts", { email: p0.email, title: p0.agency_name, external_id: "partner_" + p0.id, metadata: { orbuni_partner_id: p0.id, demo: "true" } }, "orbuni-partner-" + p0.id);
      if (w.ok && /^biz_/.test(String(w.j?.id || ""))) { acc = String(w.j.id); await svc0.from("partners").update({ whop_account_id: acc, whop_created_at: new Date().toISOString() }).eq("id", p0.id); out.steps.account = "created"; }
      else { out.steps.account = whopErr(w); return json(200, out); }
    } else out.steps.account = "already there";
    const exp = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    for (const [name, scopes] of TIERS) {
      const t = await whop("/access_tokens", { account_id: acc, scoped_actions: scopes, expires_at: exp });
      if (t.ok && t.j?.token) { out.steps.wallet_token = "ok (" + name + " tier)"; break; }
      out.steps["token_" + name] = whopErr(t);
      if (t.status < 400 || t.status >= 500) break;
    }
    /* probe: what the platform key and each wallet pass may really do on this account, and the exact calls the Pay screen makes.
       Reports yes/no and error text only, never a token or a recipient. */
    if (b.probe) {
      const get = async (path: string, tok: string) => { const r = await fetch(API + path, { headers: { Authorization: "Bearer " + tok, Accept: "application/json" } }); return { status: r.status, j: await r.json().catch(() => ({})) as any }; };
      const acts = [...new Set([...WALLET_FULL, "payout:withdrawal:read", "payout:transfer:read", "stats:read", "member:email:read"])];
      const perms = async (tok: string, rid: string) => { const r = await get("/permissions?resource_id=" + rid + "&actions=" + encodeURIComponent(acts.join(",")), tok);
        return r.status === 200 ? { missing: (r.j.data || []).filter((x: any) => !(x.granted ?? x.allowed ?? x.has_permission)).map((x: any) => x.action), sample: (r.j.data || [])[0] } : r.status + " " + scrub(JSON.stringify(r.j)).slice(0, 200); };
      const rec = async (tok: string, q: string) => { const r = await get("/transfers/recipients?origin_id=" + acc + q, tok); return r.status === 200 ? "ok " + (r.j.data || []).length : r.status + " " + scrub(r.j?.error?.message || JSON.stringify(r.j)).slice(0, 220); };
      out.key = { on_partner: await perms(WHOP_KEY, acc), on_platform: await perms(WHOP_KEY, PLATFORM_BIZ), recipients: await rec(WHOP_KEY, "") };
      out.tiers = {};
      for (const [name, scopes] of [...TIERS, ["plus", [...WALLET_FULL, "payout:withdrawal:read", "payout:transfer:read", "stats:read"]]] as [string, string[]][]) {
        const t = await whop("/access_tokens", { account_id: acc, scoped_actions: scopes, expires_at: exp });
        if (!t.ok) { out.tiers[name] = whopErr(t); continue; }
        const tk = String(t.j.token);
        out.tiers[name] = { granted: t.j.scoped_actions || null, perms: await perms(tk, acc), recipients: await rec(tk, ""), search: await rec(tk, "&query=an"), saved_methods: await (async () => { const r = await get("/payout_methods?account_id=" + acc, tk); return r.status === 200 ? "ok" : r.status + " " + scrub(r.j?.error?.message || "").slice(0, 200); })() };
      }
      if (b.final) {
        const pp = await peoplePass(acc as string, exp); const at = await whop("/access_tokens", { account_id: acc, scoped_actions: WALLET_PLUS, expires_at: exp });
        const st = async (path: string, tk: string) => { const r = await get(path, tk); return r.status === 200 ? "ok" : r.status + " " + scrub(r.j?.error?.message || "").slice(0, 160); };
        out.final = { people_pass: !!pp, recipients: pp ? await rec(pp, "") : "-", search: pp ? await rec(pp, "&query=an") : "-", account_pass: at.ok };
        if (at.ok) { out.final.banks = await st("/payouts/supported_methods?account_id=" + acc, at.j.token); out.final.saved = await st("/payouts/methods?account_id=" + acc, at.j.token); }
        const lt = await whop("/access_tokens", { account_id: acc, scoped_actions: ["airdrop_link:manage", "company:balance:read", "payout:transfer_funds"], expires_at: exp });
        if (lt.ok) { const r = await fetch(API + "/transfers", { method: "POST", headers: { Authorization: "Bearer " + lt.j.token, "Content-Type": "application/json" }, body: JSON.stringify({ type: "claim_link", origin_id: acc, amount: 4999, currency: "usd", redeemable_count: 1 }) }); const j: any = await r.json().catch(() => ({})); out.final.claim_link = r.status + " " + scrub(j?.error?.message || j?.object || "").slice(0, 200); }
        else out.final.claim_link = whopErr(lt);
        if (b.id_check && at.ok) out.final.id_check = await idCheckTest(acc as string, String(at.j.token));
        return json(200, { agency: out.agency, final: out.final });
      }
      if (b.user) {
        /* a pass tied to the account's owner (account_id + user_id), and the other calls the Pay screens make */
        const ac = await get("/accounts/" + acc, WHOP_KEY);
        const uid = String(ac.j?.owner_user?.id || ac.j?.owner?.id || ac.j?.user?.id || "");
        out.user = { account_status: ac.status, account_keys: Object.keys(ac.j || {}).slice(0, 60), has_owner: /^user_/.test(uid) };
        const tryT = async (body: Record<string, unknown>) => { const t = await whop("/access_tokens", { expires_at: exp, ...body }); if (!t.ok) return whopErr(t); const tk = String(t.j.token);
          const st = async (path: string) => { const r = await get(path, tk); return r.status === 200 ? "ok" : r.status + " " + scrub(r.j?.error?.message || "").slice(0, 160); };
          return { recipients: await rec(tk, ""), search: await rec(tk, "&query=an"), supported_methods: await st("/payouts/supported_methods?account_id=" + acc), saved: await st("/payout_methods?account_id=" + acc), transfers: await st("/transfers?origin_id=" + acc) }; };
        if (/^user_/.test(uid)) { out.user.account_and_user = await tryT({ account_id: acc, user_id: uid, scoped_actions: WALLET_FULL }); 
          /* leave out whatever the owner's own role may not grant, one refusal at a time */
          let sc = [...WALLET_FULL, "payout:withdrawal:read", "payout:transfer:read", "stats:read"], res: any = null; const dropped: string[] = [];
          for (let i = 0; i < 12; i++) { res = await tryT({ account_id: acc, user_id: uid, scoped_actions: sc }); const m = typeof res === "string" ? res.match(/following actions?: ([a-z_:, ]+)/) : null; if (!m) break;
            const bad = m[1].split(",").map((x) => x.trim()); dropped.push(...bad); sc = sc.filter((x) => !bad.includes(x)); }
          out.user.trimmed = { dropped, res }; }
        out.user.account_only = await tryT({ account_id: acc, scoped_actions: WALLET_FULL });
        const ks = await get("/transfers/recipients?origin_id=" + acc + "&query=an", WHOP_KEY); out.user.key_search = ks.status === 200 ? "ok " + (ks.j.data || []).length : ks.status;
      }
      return json(200, out);
    }
    if (b.link) {
      let prod = p0.whop_product_id as string | null;
      if (!prod) { const pr = await whop("/products", { account_id: acc, title: String(p0.agency_name).slice(0, 70) + " payments", visibility: "hidden" }, "orbuni-prod-" + p0.id);
        if (pr.ok && /^prod_/.test(String(pr.j?.id || ""))) { prod = String(pr.j.id); await svc0.from("partners").update({ whop_product_id: prod }).eq("id", p0.id); out.steps.product = "created"; } else { out.steps.product = whopErr(pr); return json(200, out); } }
      const code = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
      const ck = await whop("/checkout_configurations", { account_id: acc, variant: { account_id: acc, product_id: prod, currency: "usd", billing_type: "one_time", initial_price: 1, description: "Test payment (demo)", force_create_new_plan: true }, redirect_url: SITE + "/paid/", metadata: { orbuni_partner_id: p0.id, pay_code: code, demo: "true" } }, "orbuni-pay-" + code);
      const url = String(ck.j?.purchase_url || "");
      if (ck.ok && /^https:\/\/(www\.)?whop\.com\//.test(url)) { await svc0.from("pay_links").insert({ code, partner_id: p0.id, title: "Test payment (demo)", amount: 1, billing: "one_time", target_url: url, checkout_id: String(ck.j?.id || "") }); out.steps.payment_link = SITE + "/pay/" + code; }
      else out.steps.payment_link = whopErr(ck);
    }
    return json(200, out);
  }
  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }
  const action = String(body.action || "");
  /* the pay page asks "did it arrive?" right after someone pays. Open to anyone with the link, says only yes or no, and looks at most every 8 seconds. */
  if (action === "pay_check") {
    const code = String(body.code || ""); if (!/^[a-z0-9]{6,20}$/.test(code)) return json(400, { error: "Which bill?" });
    const s0 = createClient(URL_, SERVICE, { auth: { persistSession: false } });
const pay = /^pay_[A-Za-z0-9]{4,40}$/.test(String(body.payment || "")) ? String(body.payment) : "";
    const { data: l } = await s0.from("pay_links").select("code, kind, partner_id, company, seller_id, checked_at, service_id, order_id").eq("code", code).maybeSingle(); if (!l) return json(404, { error: "Not found." });
    /* a link can be paid by many people, so it is this payment, or one from the last ten minutes, that counts */
    const arrived = async () => {
      if (l.service_id) { const { data: o } = await s0.from("market_orders").select("paid_at").eq("id", l.order_id).maybeSingle(); return !!o?.paid_at; }
      let q = s0.from("pay_sales").select("payment_id").eq("code", code).limit(1); if (pay) q = q.eq("payment_id", pay); else if (l.kind !== "bill") q = q.gte("paid_at", new Date(Date.now() - 6e5).toISOString());
      return !!((await q).data || []).length;
    };
    if (await arrived()) return json(200, { paid: true });
    if (!l.checked_at || Date.now() - new Date(l.checked_at).getTime() > 8000) {
      await s0.from("pay_links").update({ checked_at: new Date().toISOString() }).eq("code", code);
      if (l.service_id) { const { data: s } = await s0.from("market_services").select("id, partner_id, seller_id, company, product_id").eq("id", l.service_id).maybeSingle(); await serviceSales(s0, s, (await sellerOf(s0, s))?.whop_account_id || ""); }
      else { const { data: p } = l.company ? { data: COMPANY as any } : l.seller_id ? { data: await teamPayer(s0, l.seller_id) } : await s0.from("partners").select("id, whop_account_id, whop_product_id").eq("id", l.partner_id).maybeSingle(); await paySales(s0, p, 1); }
      return json(200, { paid: await arrived() });
    }
    return json(200, { paid: false });
  }
  const auth = req.headers.get("authorization") || "";
  if (!/^Bearer [A-Za-z0-9._-]{20,}$/.test(auth)) return json(401, { error: "Sign in first." });
  const asUser = createClient(URL_, ANON, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await asUser.auth.getUser();
  if (!u?.user) return json(401, { error: "Sign in first." });
  const svc = createClient(URL_, SERVICE, { auth: { persistSession: false } });
  const { data: me } = await svc.from("profiles").select("id, role, partner_id").eq("id", u.user.id).maybeSingle();
  if (!me) return json(403, { error: "No profile." });

  /* ---------- our own team's personal wallets ---------- */
  if (["tw_list", "tw_open", "tw_ask", "tw_mine"].includes(action) || (["staff", "admin"].includes(me.role) && ["wallet", "wallet_line", "wallet_moves", "token", "move_own", "deposit_ways", ...MONEYX].includes(action))) { if (!WHOP_KEY) return json(503, { error: "Payments are not connected right now." }); const r = await teamWallet(svc, me.id, action, body); return json(r.status, r.body); }

  /* ---------- a partner's own personal account, next to the agency's ---------- */
  if (["pp_mine", "pp_ask", "move_own"].includes(action) || (me.role === "partner" && body.of === "personal")) { if (!WHOP_KEY) return json(503, { error: "Payments are not connected right now." }); const r = await partnerOwn(svc, asUser, me, action, body); return json(r.status, r.body); }

  /* ---------- Team: the agency owner adds up to their level's seats (max 5), sets what each person can do, removes them ---------- */
  const PERMS = ["students", "messages", "links", "money", "ai"];
  if (action.startsWith("team_")) {
    if (me.role !== "partner" || !me.partner_id) return json(403, { error: "Partners only." });
    const { data: t } = await asUser.rpc("my_partner_team");
    if (!t) return json(403, { error: "No agency." });
    if (!t.is_owner) return json(403, { error: "Only the agency owner can change the team." });
    const pid = me.partner_id as string;
    const perms = (Array.isArray(body.perms) ? body.perms : []).map(String).filter((x: string) => PERMS.includes(x));
    if (action === "team_invite") {
      const email = String(body.email || "").trim().toLowerCase(), likeE = email.replace(/[%_\\]/g, "\\$&"), first = String(body.first_name || "").trim().slice(0, 60);
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) return json(400, { error: "Enter a real email address." });
      if (!first) return json(400, { error: "Add their first name." });
      if (!perms.length) return json(400, { error: "Choose at least one thing they can do." });
      const used = (t.members || []).length + (t.invites || []).length;
      if (used >= Number(t.seats || 0)) return json(409, { error: Number(t.seats || 0) ? "All " + t.seats + " seats are used. Upgrade your plan for more." : "Team members come with the Verified plan and up.", upgrade: true });
      const { data: ex } = await svc.from("profiles").select("id, role, partner_id").ilike("email", likeE).maybeSingle();
      if (ex && !(ex.role === "partner" && !ex.partner_id)) return json(409, { error: ex.partner_id === pid ? "They're already on your team." : "That email already has a myORBUNI account. Use a different email." });
      await svc.from("partner_invites").update({ revoked_at: new Date().toISOString() }).eq("partner_id", pid).ilike("email", likeE).is("accepted_at", null).is("revoked_at", null);
      const { data: inv, error: ie } = await svc.from("partner_invites").insert({ partner_id: pid, email, first_name: first, perms, invited_by: me.id }).select("id").single();
      if (ie) return json(500, { error: "The invite couldn't be saved. Try again." });
      let uid = ex?.id as string | undefined;
      if (uid) { // a past member coming back: re-attach and let them sign in again
        await svc.from("profiles").update({ partner_id: pid, first_name: first }).eq("id", uid);
        await svc.from("partner_members").upsert({ profile_id: uid, partner_id: pid, perms, added_by: me.id }, { onConflict: "profile_id" });
        await svc.from("partner_invites").update({ accepted_at: new Date().toISOString() }).eq("id", inv.id);
        await svc.auth.admin.updateUserById(uid, { ban_duration: "none" });
      } else {
        const { data: cu, error: ce } = await svc.auth.admin.createUser({ email, email_confirm: true, user_metadata: { first_name: first } });
        if (ce || !cu?.user) { await svc.from("partner_invites").update({ revoked_at: new Date().toISOString() }).eq("id", inv.id); return json(400, { error: /already/i.test(ce?.message || "") ? "That email already has a myORBUNI account." : "Their account couldn't be made. Try again." }); }
        uid = cu.user.id;
      }
      // the welcome email with a set-password link (kept for 14 days)
      let sent = false;
      const CR = env("ORB_CRON_SECRET");
      if (CR) {
        const exp = new Date(Date.now() + 14 * 864e5);
        const r = await fetch(URL_ + "/functions/v1/team-welcome", { method: "POST", headers: { "content-type": "application/json", "x-orb-secret": CR },
          body: JSON.stringify({ action: "create", user_id: uid, expires_at: exp.toISOString(), send: true, by: "partner:" + me.id, until_text: exp.toUTCString().slice(0, 16) }) }).catch(() => null);
        const j: any = r ? await r.json().catch(() => ({})) : {};
        sent = !!(j && j.ok && j.sent && j.sent !== false && !/^resend/.test(String(j.sent)));
      }
      return json(200, { ok: true, sent, email });
    }
    if (action === "team_revoke") {
      if (!UUID.test(String(body.id || ""))) return json(400, { error: "Which invite?" });
      const { data: iv } = await svc.from("partner_invites").select("id, email, accepted_at").eq("id", body.id).eq("partner_id", pid).maybeSingle();
      if (!iv) return json(404, { error: "That invite is gone." });
      await svc.from("partner_invites").update({ revoked_at: new Date().toISOString() }).eq("id", iv.id);
      // their account was made at invite time; if they never signed in, it goes away with the invite
      const { data: pr } = await svc.from("profiles").select("id").ilike("email", String(iv.email).replace(/[%_\\]/g, "\\$&")).eq("partner_id", pid).maybeSingle();
      if (pr) { const { data: au } = await svc.auth.admin.getUserById(pr.id); if (au?.user && !au.user.last_sign_in_at) { await svc.from("partner_members").delete().eq("profile_id", pr.id); await svc.from("profiles").update({ partner_id: null }).eq("id", pr.id); await svc.auth.admin.updateUserById(pr.id, { ban_duration: "876000h" }); } }
      return json(200, { ok: true });
    }
    const who = String(body.profile_id || "");
    if (!UUID.test(who) || who === me.id) return json(400, { error: "Which person?" });
    const { data: mem } = await svc.from("partner_members").select("profile_id").eq("profile_id", who).eq("partner_id", pid).maybeSingle();
    if (!mem) return json(404, { error: "They're not on your team." });
    if (action === "team_perms") {
      if (!perms.length) return json(400, { error: "Choose at least one thing they can do." });
      await svc.from("partner_members").update({ perms }).eq("profile_id", who);
      return json(200, { ok: true, perms });
    }
    if (action === "team_remove") {
      await svc.from("partner_members").delete().eq("profile_id", who);
      await svc.from("profiles").update({ partner_id: null }).eq("id", who);
      await svc.auth.admin.updateUserById(who, { ban_duration: "876000h" });   // signed out of the agency for good; re-adding them lifts it
      return json(200, { ok: true });
    }
    return json(400, { error: "Unknown action." });
  }
 /* ---------- Marketplace ---------- */
  if (action === "service_product" || action === "service_pay" || action === "service_paid") {
    const id = String(action === "service_product" ? body.service_id : body.order_id || ""); if (!UUID.test(id)) return json(400, { error: "Which one?" });
    if (action === "service_product") {
      const { data: can } = await asUser.rpc("staff_can", { p_section: "partners" }); if (!can) return json(403, { error: "Admins only." });
      const { data: s } = await svc.from("market_services").select("*").eq("id", id).maybeSingle(); if (!s || s.status !== "live") return json(409, { error: "Approve the service first." });
      const p = await sellerOf(svc, s); if (!p?.whop_account_id) return json(200, { ok: true, no_wallet: true, team: !!p?.team, who: p?.team ? { id: p.id, name: p.name } : null });
      const r = await serviceProduct(svc, s, p.whop_account_id); return json(r.id ? 200 : 502, r.id ? { ok: true } : { error: "The product couldn't be made. It is made again with the first payment link." });
    }
    const { data: o } = await svc.from("market_orders").select("*").eq("id", id).maybeSingle(); if (!o) return json(404, { error: "That request was not found." });
    const { data: mine } = await asUser.rpc("market_mine", { p_partner: o.partner_id, p_seller: o.seller_id, p_company: !!o.company }), seller = !!mine;
    const { data: s } = await svc.from("market_services").select("*").eq("id", o.service_id).maybeSingle();
    const p = await sellerOf(svc, o);
    if (!s || !p) return json(404, { error: "That request was not found." });
    if (action === "service_pay") {
      if (!seller) return json(403, { error: "Only the seller can send the payment link." });
      if (!p.team) { const { data: a } = await asUser.rpc("partner_can", { p_perm: "money" }), { data: l } = a ? { data: true } : await asUser.rpc("partner_can", { p_perm: "links" }); if (!a && !l) return json(403, { error: "Ask your agency owner for money access." }); }
      if (!p.ok) return json(409, { error: p.team ? "This seller is not on the team anymore." : "Your agency is not approved yet." });
      if (!["asked", "accepted", "to_pay"].includes(o.status)) return json(409, { error: "This request is past the payment step." });
      const r = await serviceLink(svc, p, o, s, me.id); return json(r.status, r.body);
    }
    let ok = seller || o.buyer_id === me.id; if (!ok) { const { data: can } = await asUser.rpc("staff_can", { p_section: "partners" }); ok = !!can; }
    if (!ok) return json(404, { error: "That request was not found." });
    if (o.paid_at) return json(200, { ok: true, paid: true, status: o.status });
    const r = await serviceSales(svc, s, p.whop_account_id || ""); if (s.product_id && !r.ok) return json(502, { error: "We couldn't check right now. Try again in a minute." });
    const { data: n } = await svc.from("market_orders").select("status, paid_at").eq("id", o.id).maybeSingle();
    return json(200, { ok: true, paid: !!n?.paid_at, status: n?.status || o.status });
  }
  /* the agency's own subscription: see it, stop it at the end of the paid month, or keep it after all. Only the owner, only their own. */
  if (["plan_info", "plan_stop", "plan_keep"].includes(action)) {
    const { data: t } = await asUser.rpc("my_partner_team"); if (me.role !== "partner" || !me.partner_id || !t?.is_owner) return json(403, { error: "Only the agency owner can change the plan." });
    const { data: w } = await svc.from("whop_payments").select("id, raw, amount, paid_at").eq("partner_id", me.partner_id).eq("product_id", PARTNER_PRODUCT).order("paid_at", { ascending: false, nullsFirst: false }).limit(12);
    const mid = (w || []).map((x: any) => String(x.raw?.membership_id || x.raw?.membership?.id || "")).find((x: string) => /^mem_/.test(x)); if (!mid) return json(200, { ok: true, found: false });
    const get = async () => (await whopCall("GET", "/memberships/" + mid)); let m = await get(); if (!m.ok || (m.j?.product_id || m.j?.product?.id || PARTNER_PRODUCT) !== PARTNER_PRODUCT) return json(200, { ok: true, found: false });
    if (action !== "plan_info") { const r = await whopCall("PATCH", "/memberships/" + mid, { cancel_at_period_end: action === "plan_stop" }); if (!r.ok) { console.warn(action, whopErr(r)); return json(502, { error: "That didn't work here. Write to the myORBUNI team and we do it the same day." }); } m = await get(); }
    const { data: pp } = await svc.from("partner_plans").select("tier").eq("partner_id", me.partner_id).maybeSingle(), alive = ["active", "trialing", "canceling", "past_due"].includes(String(m.j?.status || ""));
    return json(200, { ok: true, found: alive, tier: pp?.tier || "", price: cash(m.j?.renewal_price ?? w?.[0]?.amount), until: m.j?.current_period_end || m.j?.renewal_period_end || null, stopping: !!m.j?.cancel_at_period_end || m.j?.status === "canceling" });
  }
  /* money screens: only the owner and members with "money" (links also allow "links") */
  if ([...PAY_ACTIONS, "token", "request", "links", "claim_link", "bill_act", "report", "report_more", "wallet", "wallet_line", "wallet_moves", "wallet_stats", "deposit_ways", ...MONEYX].includes(action) && me.role === "partner") {
    const need = PAY_ACTIONS.includes(action) || ["token", "claim_link", "report", "report_more", "wallet", "wallet_line", "wallet_moves", "wallet_stats", "deposit_ways", ...MONEYX].includes(action) ? ["money"] : ["money", "links"];
    let ok = false;
    for (const n of need) { const { data } = await asUser.rpc("partner_can", { p_perm: n }); if (data) { ok = true; break; } }
    if (!ok) return json(403, { error: "Ask your agency owner for money access." });
  }

  /* ---------- Bill pay: pay a bank account from the wallet (payout.ts) ---------- */
  if (PAY_ACTIONS.includes(action)) { if (me.role !== "partner" || !me.partner_id) return json(403, { error: "Partners only." }); const r = await payAction(svc, me, body); return json(r.status, r.body); }

  /* ---------- Request payment: a payment link on the partner's own account (myorbuni.com/pay/<code>) ---------- */
  if (["request", "links", "bill_act", "report", "report_more", "wallet", "wallet_line", "wallet_moves", "wallet_stats", "deposit_ways", ...MONEYX].includes(action)) {
    /* 23 Dec 2026: myORBUNI sends bills too, from the company's own account. Only the owner, or whoever manages Finance */
    const co = ["staff", "admin"].includes(me.role) && ["request", "links", "bill_act"].includes(action);
    /* bills of a teammate wait for the owner's answer (23 Dec): switch TEAM_BILLS on, and show the row in wallet.js */ const TEAM_BILLS = false, own = TEAM_BILLS && co && body.of !== "company" ? await teamPayer(svc, me.id) : null;
    if (own) { /* a teammate's own bills */ } else if (co) { const { data: may } = await asUser.rpc("can_manage_section", { p_section: "finance" }); if (may !== true) return json(403, { error: body.of === "company" ? "Only the owner, or whoever manages Finance, can send bills from myORBUNI." : "Your wallet isn't open yet." }); }
    else if (me.role !== "partner" || !me.partner_id) return json(403, { error: "Partners only." });
    const { data: p } = own ? { data: own } : co ? { data: COMPANY as any } : await svc.from("partners").select("id, status, agency_name, email, whop_account_id, whop_product_id, whop_created_at").eq("id", me.partner_id).maybeSingle();
    if (!p || p.status !== "approved") return json(409, { error: "Your agency is not approved yet." });
    const COLS = "code, kind, bill_no, title, amount, currency, billing, to_name, to_email, to_profile, due_on, note, methods, created_at, sent_at, reminded_at, reminders, opened_at, paid_at, disabled_at, buyer_fee, auto_remind, auto_sent";
    const full = async (l: any[]) => { const codes = l.map((x) => x.code), { data: s } = codes.length ? await svc.from("pay_sales").select("code, amount, refunded, paid_at").in("code", codes) : { data: [] };
      return l.map((x) => { const m = (s || []).filter((y: any) => y.code === x.code); return { ...x, url: SITE + "/pay/" + x.code, payments: m.length, received: cash(m.reduce((n: number, y: any) => n + Number(y.amount) - Number(y.refunded), 0)), refunded: cash(m.reduce((n: number, y: any) => n + Number(y.refunded), 0)) }; }); };
    if (MONEYX.includes(action)) { if (!p.whop_account_id) return json(409, { error: "Your wallet is still being set up.", setup: true }); const r = await moneyX(p.whop_account_id, action, body, XD, null); return json(r.status, r.body); }
    if (action === "links") {
      const { data: l } = await svc.from("pay_links").select(COLS).eq(...mineBy(p)).is("service_id", null).order("created_at", { ascending: false }).limit(200);
      return json(200, { links: await full(l || []) });
    }
    /* 31 Dec 2026: where crypto can be sent to fill this wallet: one address per network, and the coins each network takes. Always the caller's own account, never one named in the request */
    if (action === "deposit_ways") {
      if (!p.whop_account_id) return json(409, { error: "Your wallet is still being set up.", setup: true });
      const d = await depositWays(p.whop_account_id); return json(d.status, d.body);
    }
    if (["wallet", "wallet_line", "wallet_moves", "wallet_stats"].includes(action)) {
      if (!p.whop_account_id) return json(409, { error: "Your wallet is still being set up.", setup: true });
      if (action === "wallet") { const r = await walletHome(p.whop_account_id, String(body.range || "1M")); return json(r.status, r.body); }
      if (action === "wallet_line") { const l = await balanceLine(p.whop_account_id, String(body.range || "1M")); return l ? json(200, { ok: true, line: l }) : json(502, { error: "That couldn't be read right now." }); }
      if (action === "wallet_stats") { const l = await walletStats(p.whop_account_id, String(body.range || "1M")); return l ? json(200, { ok: true, stats: l }) : json(502, { error: "Those numbers couldn't be read right now." }); }
      const cur = String(body.cursor || ""); if (cur.length > 600) return json(400, { error: "Nothing more to show." });
      const m = await moneyMoves(p.whop_account_id, cur, String(body.dir || "")); return m.ok ? json(200, m) : json(502, { error: "That couldn't be read right now." });
    }
    if (action === "report") { if (!p.whop_account_id) return json(409, { error: "Your wallet is still being set up." }); const r = await moneyReport(p.whop_account_id, String(body.range || "6M")); if (r.body?.ok) r.body.since = p.whop_created_at || null; return json(r.status, r.body); }
    if (action === "report_more") {
      const k = String(body.bucket || ""), dir = body.dir === "in" ? "money_in" : "money_out", f = new Date(String(body.from || "")), to = new Date(String(body.to || ""));
      if (!["payments", "refunds", "transfers", "withdrawals", "disputes"].includes(k) || isNaN(+f) || isNaN(+to) || !p.whop_account_id) return json(400, { error: "Nothing more to show for this one." });
      const w = await whopCall("GET", "/financial_reports/breakdown?account_id=" + p.whop_account_id + "&bucket=" + k + "&currency=usd&direction=" + dir + "&from=" + f.toISOString() + "&to=" + to.toISOString());
      if (!w.ok) return json(502, { error: "That couldn't be read right now." });
      const items = ((w.j?.items || []) as any[]).map((x) => ({ name: plain(String(x.name || "Someone").replace(/whop/gi, "wallet"), 60), amount: Math.abs(cash(x.amount)) })); const o = Math.abs(cash(w.j?.other_amount)); if (o) items.push({ name: "Other", amount: o });
      return json(200, { ok: true, items });
    }
    if (action === "bill_act") {
      const code = String(body.code || ""), what = String(body.do || ""); if (!/^[a-z0-9]{6,20}$/.test(code)) return json(400, { error: "Which bill?" });
      const get = async () => (await svc.from("pay_links").select(COLS).eq("code", code).eq(...mineBy(p)).is("service_id", null).maybeSingle()).data;
      const l: any = await get(); if (!l) return json(404, { error: "That was not found." });
      if (what === "check") { if (p.whop_product_id && !l.disabled_at) await paySales(svc, p, 1); return json(200, { ok: true, link: (await full([await get()]))[0] }); }
      if (what === "cancel") {
        if (l.kind === "bill" && l.paid_at) return json(409, { error: "This bill is paid already." });
        if (p.whop_product_id) await paySales(svc, p, 1); const n: any = await get(); if (n.kind === "bill" && n.paid_at) return json(409, { error: "It was paid just now, so it can't be cancelled.", link: (await full([n]))[0] });
        await svc.from("pay_links").update({ disabled_at: new Date().toISOString() }).eq("code", code); return json(200, { ok: true, link: (await full([await get()]))[0] });
      }
      if (what === "auto") { if (l.kind !== "bill") return json(400, { error: "Only bills can be reminded." }); await svc.from("pay_links").update({ auto_remind: body.on === true }).eq("code", code); return json(200, { ok: true, link: (await full([await get()]))[0] }); }
      if (what === "remind") {
        if (l.kind !== "bill" || !l.to_email) return json(400, { error: "Only bills can be reminded." });
        if (l.disabled_at) return json(409, { error: "This bill was cancelled." }); if (l.paid_at) return json(409, { error: "This bill is paid already." });
        if (l.reminders >= 5) return json(429, { error: "You sent 5 reminders. Try a message or a call." });
        const lastAt = l.reminded_at || l.sent_at; if (lastAt && Date.now() - new Date(lastAt).getTime() < 20 * 36e5) return json(429, { error: "They got an email about this in the last day. Try again tomorrow." });
        if (!await billMail(l, p.agency_name || "Your agent", p.email || null, "remind")) return json(502, { error: "The email didn't go. Try again in a minute." });
        await svc.from("pay_links").update({ reminded_at: new Date().toISOString(), reminders: l.reminders + 1, sent_at: l.sent_at || new Date().toISOString() }).eq("code", code);
        if (l.to_profile) await svc.rpc("notify_one", { p_to: l.to_profile, p_kind: "system_alert", p_title: "Reminder: bill from " + (p.agency_name || "your agent"), p_body: usd(Number(l.amount)) + " for " + l.title, p_entity_type: "bill", p_entity_id: null, p_payload: { go: "bill", code } });
        return json(200, { ok: true, link: (await full([await get()]))[0] });
      }
      return json(400, { error: "What should happen with it?" });
    }
    const r = await makePay(svc, p, me.id, body); return json(r.status, r.body);
  }

  /* ---------- claim link: money for anyone who opens the link, out of the partner's own wallet ----------
     Made with a ten-minute pass for this one account that can do nothing else. `key` comes from the screen so a second tap or
     a retry never makes a second link. */
  if (action === "claim_link") {
    if (me.role !== "partner" || !me.partner_id) return json(403, { error: "Partners only." });
    const amount = Math.round(Number(body.amount) * 100) / 100, key = String(body.key || "");
    if (!(amount >= 1 && amount <= 5000)) return json(400, { error: "Enter an amount between $1 and $5,000." });
    if (!UUID.test(key)) return json(400, { error: "Close this and open Pay again." });
    const { data: p } = await svc.from("partners").select("id, status, whop_account_id").eq("id", me.partner_id).maybeSingle();
    if (!p || p.status !== "approved" || !p.whop_account_id) return json(409, { error: "Your wallet is still being set up." });
    if (!WHOP_KEY) return json(503, { error: "Payments are not connected right now." });
    const t = await whop("/access_tokens", { account_id: p.whop_account_id, scoped_actions: ["airdrop_link:manage", "company:balance:read", "payout:transfer_funds"], expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString() });
    if (!t.ok || !t.j?.token) return json(502, { error: "The link couldn't be made. Try again in a minute." });
    const r = await fetch(API + "/transfers", { method: "POST", headers: { Authorization: "Bearer " + t.j.token, "Content-Type": "application/json", Accept: "application/json", "Idempotency-Key": "orbuni-claim-" + p.id + "-" + key },
      body: JSON.stringify({ type: "claim_link", origin_id: p.whop_account_id, amount, currency: "usd", redeemable_count: 1, expires_at: new Date(Date.now() + 7 * 864e5).toISOString() }) });
    const j: any = await r.json().catch(() => ({}));
    if (r.ok && /^https:\/\//.test(String(j.claim_url || ""))) return json(200, { ok: true, url: j.claim_url, amount, expires_at: j.expires_at || null });
    const m = scrub(j?.error?.message || "").slice(0, 200); console.warn("claim_link", r.status, m);
    if (/insufficient|balance|enough|funds/i.test(m)) return json(402, { error: "There isn't enough in your wallet for that. Add money first." });
    if (/verif|identity|kyc/i.test(m)) return json(409, { error: "Verify your identity first, then you can send money.", verify: true });
    return json(502, { error: "The link couldn't be made. Nothing left your wallet." });
  }

  /* ---------- the partner's own wallet token ---------- */
  if (action === "token" || action === "status") {
    if (me.role !== "partner" || !me.partner_id) return json(403, { error: "Partners only." });
    const { data: p } = await svc.from("partners").select("id, status, whop_account_id").eq("id", me.partner_id).maybeSingle();
    if (!p || p.status !== "approved") return json(409, { error: "Your agency is not approved yet." });
    if (!p.whop_account_id) return json(200, { ready: false });
    if (action === "status") return json(200, { ready: true, account_id: p.whop_account_id });
    if (!WHOP_KEY) return json(503, { error: "Payments are not connected right now." });
    const exp = new Date(Date.now() + 3 * 60 * 60 * 1000 - 60 * 1000).toISOString();   // Whop allows up to 3 hours
    let t: any = null, tier = "";
    for (const [name, scopes] of TIERS) {
      t = await whop("/access_tokens", { account_id: p.whop_account_id, scoped_actions: scopes, expires_at: exp });
      if (t.ok && t.j?.token) { tier = name; break; }
      if (t.status < 400 || t.status >= 500) break;
    }
    if (!tier) return json(502, { error: "Your wallet couldn't open. Try again in a minute." });
    const top = tier === "plus" || tier === "full";
    const people = "";   // 22 Dec 2026: sub-accounts are view-only for their own people (owner: nobody signs in there), so this pass is refused; banks, mobile money, crypto and links use the other one
    const caps = { send: top || tier === "send", search: !!people, people: !!people, links: top, convert: top, addMethod: tier !== "core" };
    return json(200, { ready: true, account_id: p.whop_account_id, token: t.j.token, people_token: people || undefined, expires_at: t.j.expires_at || exp, caps });
  }

  /* ---------- one-tap Accept (admins) ---------- */
  if (action !== "accept" && action !== "check") return json(400, { error: "Unknown action." });
  if (me.role !== "admin") return json(403, { error: "Only an admin can accept a partner." });
  const pid = String(body.partner_id || "");
  if (!UUID.test(pid)) return json(400, { error: "Which partner?" });
  const { data: p } = await svc.from("partners").select("*").eq("id", pid).maybeSingle();
  if (!p) return json(404, { error: "That application no longer exists." });
  const { data: login } = await svc.from("profiles").select("id").eq("partner_id", pid).limit(1).maybeSingle();
  const log = async (step: string, ok: boolean, note: string) => {
    const l = Array.isArray(p.setup_log) ? p.setup_log : [];
    l.push({ step, ok, note: note.slice(0, 240), by: me.id, at: new Date().toISOString() });
    await svc.from("partners").update({ setup_log: l.slice(-40) }).eq("id", pid);
  };

  if (action === "check") {
    return json(200, { ok: true, agency: p.agency_name, email: p.email, status: p.status,
      steps: { approve: p.status === "approved" ? "done" : "todo", whop: p.whop_account_id ? "done" : (p.email ? "todo" : "blocked: no email"), invite: login ? "done (signed in)" : p.login_invited_at ? "sent before" : "todo" } });
  }

  const step = String(body.step || "");
  if (step === "approve") {
    if (p.status === "approved") return json(200, { ok: true, already: true });
    const { error } = await svc.from("partners").update({ status: "approved", approved_by: me.id }).eq("id", pid);
    if (error) { await log("approve", false, error.message); return json(500, { error: "Couldn't approve: " + error.message }); }
    await log("approve", true, "approved");
    return json(200, { ok: true });
  }
  if (step === "whop") {
    if (p.whop_account_id) return json(200, { ok: true, already: true, account_id: p.whop_account_id });
    if (p.status !== "approved") return json(409, { error: "Approve them first." });
    if (!p.email) return json(409, { error: "This application has no email, so Whop can't make their account." });
    if (!WHOP_KEY) return json(503, { error: "Whop is not connected (key missing on the server)." });
    const cc = COUNTRY[String(p.country || "").trim().toLowerCase()];
    const w = await whop("/accounts", { email: p.email, title: p.agency_name || p.contact_name || p.email, external_id: "partner_" + pid,
      metadata: { orbuni_partner_id: pid, agency: p.agency_name || "" }, ...(cc ? { country: cc } : {}) }, "orbuni-partner-" + pid);
    if (!w.ok || !/^biz_/.test(String(w.j?.id || ""))) { const m = whopErr(w); await log("whop", false, m); return json(502, { error: m }); }
    await svc.from("partners").update({ whop_account_id: String(w.j.id), whop_created_at: new Date().toISOString() }).eq("id", pid);
    await log("whop", true, String(w.j.id));
    return json(200, { ok: true, account_id: String(w.j.id) });
  }
  if (step === "invite") {
    if (p.status !== "approved") return json(409, { error: "Approve them first." });
    if (!p.email) return json(409, { error: "No email on this application." });
    if (p.owner_id && p.login_invited_at) return json(200, { ok: true, already: true, note: "They already have their login and welcome email." });
    const wl = await welcomeLogin(svc, p, env("ORB_CRON_SECRET"), true);
    const st = wl.steps || {};
    if (!wl.user_id) { await log("invite", false, String(st.login || "no login")); return json(400, { error: String(st.login || "Their login couldn't be made.") }); }
    await log("invite", true, "login " + st.login + ", email " + st.email);
    if (!/^sent/.test(String(st.email || ""))) return json(502, { error: "Their login is ready but the welcome email didn't send. Try again." });
    return json(200, { ok: true, sent_to: p.email });
  }
  return json(400, { error: "Unknown step." });
});
