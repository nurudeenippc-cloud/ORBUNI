// Supabase edge function "partner-setup" (16 Dec 2026).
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
const TIERS: [string, string[]][] = [["full", WALLET_FULL], ["send", WALLET_SEND], ["payout", WALLET_PAYOUT], ["core", WALLET_CORE]];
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
function whopErr(w: { status: number; j: any }) { return "Whop said " + w.status + ": " + scrub(w.j?.error?.message || w.j?.message || JSON.stringify(w.j)).slice(0, 220); }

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
    if (b.action !== "selftest" || !UUID.test(String(b.partner_id || ""))) return json(400, { error: "selftest + partner_id only" });
    const svc0 = createClient(URL_, SERVICE, { auth: { persistSession: false } });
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

  /* ---------- the partner's own wallet token ---------- */
  if (action === "token" || action === "status") {
    if (me.role !== "partner" || !me.partner_id) return json(403, { error: "Partners only." });
    const { data: p } = await svc.from("partners").select("id, status, whop_account_id").eq("id", me.partner_id).maybeSingle();
    if (!p || p.status !== "approved") return json(409, { error: "Your agency is not approved yet." });
    if (!p.whop_account_id) return json(200, { ready: false });
    if (action === "status") return json(200, { ready: true, account_id: p.whop_account_id });
    if (!WHOP_KEY) return json(503, { error: "Payments are not connected right now." });
    const exp = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    let t: any = null, tier = "";
    for (const [name, scopes] of TIERS) {
      t = await whop("/access_tokens", { account_id: p.whop_account_id, scoped_actions: scopes, expires_at: exp });
      if (t.ok && t.j?.token) { tier = name; break; }
      if (t.status < 400 || t.status >= 500) break;
    }
    if (!tier) return json(502, { error: "Your wallet couldn't open. Try again in a minute." });
    const caps = { send: tier === "full" || tier === "send", search: tier === "full", links: tier === "full", convert: tier === "full", addMethod: tier !== "core" };
    return json(200, { ready: true, account_id: p.whop_account_id, token: t.j.token, expires_at: t.j.expires_at || exp, caps });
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
    if (login) return json(200, { ok: true, already: true, note: "They already have a sign-in." });
    if (p.status !== "approved") return json(409, { error: "Approve them first." });
    if (!p.email) return json(409, { error: "No email on this application." });
    const { error } = await svc.auth.admin.inviteUserByEmail(p.email, { redirectTo: SITE + "/app/" });
    if (error) {
      const msg = /already been registered|already exists/i.test(error.message) ? "That email already has an account on myORBUNI." : error.message;
      await log("invite", false, msg); return json(400, { error: msg });
    }
    await svc.from("partners").update({ login_invited_at: new Date().toISOString() }).eq("id", pid);
    await log("invite", true, "sent to " + p.email);
    return json(200, { ok: true, sent_to: p.email });
  }
  return json(400, { error: "Unknown step." });
});
