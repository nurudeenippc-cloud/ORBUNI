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
async function serviceProduct(svc: any, s: any, acc: string): Promise<{ id?: string; error?: string }> {
  const about = { title: String(s.title || "Service").slice(0, 80), headline: String(s.summary || "").slice(0, 80) || null, description: String(s.details || s.summary || "").slice(0, 1500) || null };
  if (s.product_id) { await whopCall("PATCH", "/products/" + s.product_id, about).catch(() => null); return { id: s.product_id }; }
  const pr = await whop("/products", { account_id: acc, ...about, visibility: "hidden", metadata: { orbuni_service_id: s.id, orbuni_partner_id: s.partner_id, kind: "service", category: s.category || "" } }, "orbuni-svc-" + s.id);
  if (!pr.ok || !/^prod_/.test(String(pr.j?.id || ""))) { const e = whopErr(pr); await svc.from("market_services").update({ product_error: e.slice(0, 300) }).eq("id", s.id); return { error: e }; }
  await svc.from("market_services").update({ product_id: String(pr.j.id), product_error: null }).eq("id", s.id);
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
/* the payment link of one request: its own product, its own amount, never typed by hand. A second tap gives the same link. */
async function serviceLink(svc: any, p: any, o: any, s: any, by: string | null): Promise<{ status: number; body: any }> {
  if (!p.whop_account_id) return { status: 409, body: { error: "Your wallet is still being set up." } };
  if (!WHOP_KEY) return { status: 503, body: { error: "Payments are not connected right now." } };
  const amount = Math.round(Number(o.price) * 100) / 100;
  if (!(amount >= 1 && amount <= 50000)) return { status: 400, body: { error: "This service needs a price between $1 and $50,000 first." } };
  const { data: old } = await svc.from("pay_links").select("code, amount").eq("order_id", o.id).is("disabled_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (old && Number(old.amount) === amount) return { status: 200, body: { ok: true, code: old.code, url: SITE + "/pay/" + old.code, amount, again: true } };
  const pr = await serviceProduct(svc, s, p.whop_account_id);
  if (!pr.id) return { status: 502, body: { error: "The payment link couldn't be made. Try again in a minute." } };
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 10), title = String(o.title || s.title).slice(0, 80);
  const ck = await whop("/checkout_configurations", { account_id: p.whop_account_id, variant: { account_id: p.whop_account_id, product_id: pr.id, currency: "usd", description: title, force_create_new_plan: true, billing_type: "one_time", initial_price: amount },
    redirect_url: SITE + "/paid/", metadata: { orbuni_partner_id: p.id, orbuni_service_id: s.id, orbuni_order_id: o.id, pay_code: code } }, "orbuni-pay-" + code);
  const url = String(ck.j?.purchase_url || "");
  if (!ck.ok || !/^https:\/\/(www\.)?whop\.com\//.test(url)) return { status: 502, body: { error: "The payment link couldn't be made. Try again in a minute." } };
  const { error } = await svc.from("pay_links").insert({ code, partner_id: p.id, created_by: by, title, amount, billing: "one_time", target_url: url, checkout_id: String(ck.j?.id || ""), service_id: s.id, order_id: o.id });
  if (error) return { status: 500, body: { error: "The link was made but couldn't be saved. Try again." } };
  return { status: 200, body: { ok: true, code, url: SITE + "/pay/" + code, amount, product: pr.id } };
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
        body: "You're approved. Start with the 1-minute tour, share your link or add your first student. You get the full university commission for every student you bring.",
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
    /* "service_sync": every ten minutes while someone still has to pay: did the payment come in? */
    if (b.action === "service_sync") {
      const ids = new Set<string>();
      const { data: wait } = await svc0.from("market_orders").select("service_id").eq("status", "to_pay").gte("updated_at", new Date(Date.now() - 21 * 864e5).toISOString()).limit(60);
      (wait || []).forEach((x: any) => ids.add(x.service_id));
      const { data: late } = await svc0.from("market_sales").select("service_id").gte("paid_at", new Date(Date.now() - 45 * 864e5).toISOString()).limit(200);
      if (new Date().getUTCMinutes() < 10) (late || []).forEach((x: any) => ids.add(x.service_id)); /* refunds: once an hour */
      const out: any = { services: ids.size, paid: 0, failed: 0 };
      for (const id of [...ids].slice(0, 40)) {
        const { data: s } = await svc0.from("market_services").select("id, partner_id, product_id").eq("id", id).maybeSingle(); if (!s?.product_id) continue;
        const { data: p } = await svc0.from("partners").select("whop_account_id").eq("id", s.partner_id).maybeSingle();
        const r = await serviceSales(svc0, s, p?.whop_account_id || ""); out.paid += r.paid.length; if (!r.ok) out.failed++;
      }
      return json(200, out);
    }
    /* "service_test": the whole path on a demo agency only: product, same product again, payment link, reading its payments */
    if (b.action === "service_test" && UUID.test(String(b.service_id || "")) && UUID.test(String(b.order_id || ""))) {
      const { data: s } = await svc0.from("market_services").select("*").eq("id", b.service_id).maybeSingle();
      const { data: p } = s ? await svc0.from("partners").select("id, agency_name, whop_account_id").eq("id", s.partner_id).maybeSingle() : { data: null };
      const { data: o } = await svc0.from("market_orders").select("*").eq("id", b.order_id).maybeSingle();
      if (!s || !p || !o || o.service_id !== s.id || !/not real|demo/i.test(String(p.agency_name || ""))) return json(403, { error: "demo agencies only" });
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
  const auth = req.headers.get("authorization") || "";
  if (!/^Bearer [A-Za-z0-9._-]{20,}$/.test(auth)) return json(401, { error: "Sign in first." });
  const asUser = createClient(URL_, ANON, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await asUser.auth.getUser();
  if (!u?.user) return json(401, { error: "Sign in first." });
  const svc = createClient(URL_, SERVICE, { auth: { persistSession: false } });
  const { data: me } = await svc.from("profiles").select("id, role, partner_id").eq("id", u.user.id).maybeSingle();
  if (!me) return json(403, { error: "No profile." });
  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }
  const action = String(body.action || "");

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
      const { data: p } = await svc.from("partners").select("whop_account_id").eq("id", s.partner_id).maybeSingle(); if (!p?.whop_account_id) return json(409, { error: "This agency's wallet is not set up yet." });
      const r = await serviceProduct(svc, s, p.whop_account_id); return json(r.id ? 200 : 502, r.id ? { ok: true } : { error: "The product couldn't be made. It is made again with the first payment link." });
    }
    const { data: o } = await svc.from("market_orders").select("*").eq("id", id).maybeSingle(); if (!o) return json(404, { error: "That request was not found." });
    const seller = me.role === "partner" && !!me.partner_id && me.partner_id === o.partner_id;
    const { data: s } = await svc.from("market_services").select("*").eq("id", o.service_id).maybeSingle();
    const { data: p } = await svc.from("partners").select("id, status, agency_name, whop_account_id").eq("id", o.partner_id).maybeSingle();
    if (!s || !p) return json(404, { error: "That request was not found." });
    if (action === "service_pay") {
      if (!seller) return json(403, { error: "Only the seller can send the payment link." });
      const { data: a } = await asUser.rpc("partner_can", { p_perm: "money" }), { data: l } = a ? { data: true } : await asUser.rpc("partner_can", { p_perm: "links" }); if (!a && !l) return json(403, { error: "Ask your agency owner for money access." });
      if (p.status !== "approved") return json(409, { error: "Your agency is not approved yet." });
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
  /* money screens: only the owner and members with "money" (links also allow "links") */
  if (["token", "request", "links", "claim_link"].includes(action) && me.role === "partner") {
    const need = action === "token" || action === "claim_link" ? ["money"] : ["money", "links"];
    let ok = false;
    for (const n of need) { const { data } = await asUser.rpc("partner_can", { p_perm: n }); if (data) { ok = true; break; } }
    if (!ok) return json(403, { error: "Ask your agency owner for money access." });
  }

  /* ---------- Request payment: a payment link on the partner's own account (myorbuni.com/pay/<code>) ---------- */
  if (action === "request" || action === "links") {
    if (me.role !== "partner" || !me.partner_id) return json(403, { error: "Partners only." });
    const { data: p } = await svc.from("partners").select("id, status, agency_name, whop_account_id, whop_product_id").eq("id", me.partner_id).maybeSingle();
    if (!p || p.status !== "approved") return json(409, { error: "Your agency is not approved yet." });
    if (action === "links") {
      const { data: l } = await svc.from("pay_links").select("code, title, amount, currency, billing, created_at").eq("partner_id", p.id).is("disabled_at", null).order("created_at", { ascending: false }).limit(30);
      return json(200, { links: (l || []).map((x: any) => ({ ...x, url: SITE + "/pay/" + x.code })) });
    }
    if (!p.whop_account_id) return json(409, { error: "Your wallet is still being set up." });
    if (!WHOP_KEY) return json(503, { error: "Payments are not connected right now." });
    const amount = Math.round(Number(body.amount) * 100) / 100;
    if (!(amount >= 1 && amount <= 50000)) return json(400, { error: "Enter an amount between $1 and $50,000." });
    const title = String(body.title || "").trim().slice(0, 80) || "Payment to " + (p.agency_name || "your agent");
    const billing = body.billing === "monthly" ? "monthly" : "one_time";
    let prod = p.whop_product_id as string | null;
    if (!prod) {
      const pr = await whop("/products", { account_id: p.whop_account_id, title: ((p.agency_name || "Payments") + "").slice(0, 70) + " payments", visibility: "hidden" }, "orbuni-prod-" + p.id);
      if (!pr.ok || !/^prod_/.test(String(pr.j?.id || ""))) return json(502, { error: "The payment link couldn't be made. Try again in a minute." });
      prod = String(pr.j.id);
      await svc.from("partners").update({ whop_product_id: prod }).eq("id", p.id);
    }
    const variant: any = { account_id: p.whop_account_id, product_id: prod, currency: "usd", description: title, force_create_new_plan: true };
    if (billing === "monthly") { variant.billing_type = "renewal"; variant.renewal_price = amount; variant.billing_period = 30; }
    else { variant.billing_type = "one_time"; variant.initial_price = amount; }
    const code = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
    const ck = await whop("/checkout_configurations", { account_id: p.whop_account_id, variant, redirect_url: SITE + "/paid/", metadata: { orbuni_partner_id: p.id, pay_code: code } }, "orbuni-pay-" + code);
    const url = String(ck.j?.purchase_url || "");
    if (!ck.ok || !/^https:\/\/(www\.)?whop\.com\//.test(url)) return json(502, { error: "The payment link couldn't be made. Try again in a minute." });
    const { error: ie } = await svc.from("pay_links").insert({ code, partner_id: p.id, created_by: me.id, title, amount, billing, target_url: url, checkout_id: String(ck.j?.id || "") });
    if (ie) return json(500, { error: "The link was made but couldn't be saved. Try again." });
    return json(200, { ok: true, code, url: SITE + "/pay/" + code, title, amount, billing });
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
    const people = top ? await peoplePass(p.whop_account_id, exp) : "";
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
