// Orbuni - prepares a Whop checkout that opens INSIDE myorbuni.com (Whop's
// embedded checkout), for:
//   { order_id }      a student's service fee (Standard / Plus / Premier), at the exact
//                     amount due (package + extras - cashback, from order_due()).
//                     Requires the Student Service Agreement for this order.
//   { booking_id }    an extra service the student booked (airport pickup, escort…),
//                     at the price stored on the booking by book_extra().
//   { housing_reservation_id }  (9 Dec 2026) the $50 deposit that reserves a room. The room is reserved ONLY by
//                     the whop_payment_to_housing trigger once Whop confirms the payment; the deposit comes off the rent.
//   { product: "masterclass" | "partner_program" | "strategy_call" }   a course, for the signed-in person
//   { partner_tier: "verified" | "growth" | "pro" | "max" }   a Verified Partner monthly plan,
//                     for the signed-in agency (agency id in the metadata)
// plus optional { return_url } (must be on myorbuni.com or localhost).
//
// -> { configured, session, plan_id, url, amount, parts }
// Whop caps one payment at whop_config.max_one_payment (2500 today): above it, at least 2 parts.
// v23 (21 Dec 2026): { parts: 2|3|4 } splits a service fee into equal monthly parts (whop_config.split_parts says how many
// each package allows). Every part is its OWN one-time Whop payment, so any method works each time (card, bank transfer, OPay,
// M-Pesa, crypto, in the buyer's currency); Whop's automatic renewals only take some of them. Same total, no extra charge.
// Calling again with the same order_id charges the NEXT part only ({ rest: true } = everything that is left). The order turns
// paid when all parts are in (trigger whop_payment_to_order); reminders come from split_reminders().
// Every checkout offers the payment methods in PMC (card, M-Pesa, Nigerian bank
// transfer / USSD / cards, OPay, bank wire, PayPal, crypto) plus Whop's defaults.
// Secrets: WHOP_API_KEY.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k) ?? "";
const SUPABASE_URL = env("SUPABASE_URL");
const SERVICE_KEY = env("SUPABASE_SERVICE_ROLE_KEY");
const ANON_KEY = env("SUPABASE_ANON_KEY");
// Pasted keys sometimes carry a line break or spaces — strip all whitespace.
const WHOP_KEY = env("WHOP_API_KEY").replace(/\s+/g, "");
// Never let a key reach a log, a table or a browser inside an error message.
const scrub = (x: unknown) => String(x).replace(/apik_[A-Za-z0-9_]+/g, "[key]").replace(/Bearer\s+[^\s"']+/g, "Bearer [key]");
const ACC = env("WHOP_ACCOUNT_ID") || "biz_340OHdZOPCa81N";
const API = "https://api.whop.com/api/v1";
const SPLIT_DEFAULT = "essential:2,3;complete:2,3;arrival:2,3,4";
// a running plan keeps the version it was signed with
async function signedVersions(sb: any, pid: string, orderId: string): Promise<string[]> {
  const { data } = await sb.from("agreement_acceptances").select("version").eq("profile_id", pid).eq("doc", "service").contains("context", { order_id: orderId });
  return (data ?? []).map((r: any) => String(r.version || "")).filter(Boolean);
}
function splitAllowed(cfg: string, pkg: string): number[] {
  const row = (cfg || SPLIT_DEFAULT).split(";").map((x) => x.split(":")).find((x) => x[0].trim() === pkg);
  return row ? String(row[1] || "").split(",").map(Number).filter((n) => Number.isInteger(n) && n >= 2 && n <= 6) : [];
}
const TIER: Record<string, string> = { essential: "standard", complete: "plus", arrival: "premier" };

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const H = () => ({ Authorization: `Bearer ${WHOP_KEY}`, "Content-Type": "application/json", Accept: "application/json" });
// Payment methods offered on every Orbuni checkout (Whop adds its own defaults for the buyer's country too).
const PMC = { enabled: ["card", "apple_pay", "google_pay", "m_pesa", "ng_bank_transfer", "ng_bank", "ng_card", "ng_ussd", "ng_wallet", "ng_market",
                        "opay", "verve", "bank_wire", "international_bank_wire", "paypal", "crypto"], disabled: [], include_platform_defaults: true };
// v16 (1 Dec 2026): local currency for buyers whose local methods only work in their own currency
// (Nigeria: bank transfer + OPay in NGN; Kenya: M-Pesa in KES). Switch: whop_config.local_currency_checkout
// = "off" (default, v15 behaviour) | "on". When on and the buyer looks Nigerian/Kenyan (request geo header,
// else the browser's time zone hint), one-time checkouts use a hidden one-time plan created through the API
// with adaptive_pricing_enabled = true (documented on POST /plans), so Whop shows the price in NGN/KES by IP
// and the local methods appear; ORBUNI still receives the USD price. Any failure falls back to the v15 path.
const LOCAL_CC = ["NG", "KE"];
const TZ_CC: Record<string, string> = { "Africa/Lagos": "NG", "Africa/Nairobi": "KE" };
function buyerCountry(req: Request, body: any): string {
  for (const h of ["cf-ipcountry", "x-country", "x-nf-country", "x-vercel-ip-country", "x-geo-country"]) {
    const v = (req.headers.get(h) || "").trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(v) && v !== "XX") return v;
  }
  return TZ_CC[String(body?.tz || "")] || "";
}
async function localPlan(o: { productId: string; usd: number; title: string; meta: Record<string, unknown> }) {
  const r = await fetch(API + "/plans", { signal: AbortSignal.timeout(20000), method: "POST", headers: H(), body: JSON.stringify({
    account_id: ACC, product_id: o.productId, currency: "usd", plan_type: "one_time", initial_price: o.usd,
    visibility: "hidden", title: o.title.slice(0, 80), metadata: o.meta, payment_method_configuration: PMC, adaptive_pricing_enabled: true }) });
  if (!r.ok) throw new Error("local plan " + r.status + ": " + scrub(await r.text()).slice(0, 300));
  const p = await r.json();
  if (!p?.id) throw new Error("local plan: no id");
  return String(p.id);
}
async function planPrice(planId: string): Promise<{ usd: number; productId: string } | null> {
  try {
    const r = await fetch(API + "/plans/" + encodeURIComponent(planId), { signal: AbortSignal.timeout(15000), headers: H() });
    if (!r.ok) return null;
    const p = await r.json();
    const cur = String(p?.currency || "").toLowerCase(), type = String(p?.plan_type || p?.billing_type || "");
    const usd = Number(p?.initial_price), productId = String(p?.product?.id || p?.product_id || "");
    if (cur !== "usd" || type !== "one_time" || !(usd >= 1) || !productId) return null;
    return { usd, productId };
  } catch (_) { return null; }
}
const planFromLink = (u: string) => (String(u || "").match(/plan_[A-Za-z0-9]+/) || [""])[0];

function safeReturn(u: unknown, fallback: string): string {
  try {
    const x = new URL(String(u || ""));
    const okProto = x.protocol === "https:" || (x.protocol === "http:" && x.hostname === "localhost");
    if (okProto && (/^(www\.)?myorbuni\.com$/.test(x.hostname) || x.hostname === "localhost")) return x.toString();
  } catch (_) { /* ignore */ }
  return fallback;
}

async function makeCheckout(body: Record<string, unknown>) {
  const withPm: Record<string, unknown> = { payment_method_configuration: PMC, ...body };
  if (withPm.plan && typeof withPm.plan === "object") withPm.plan = { payment_method_configuration: PMC, ...(withPm.plan as Record<string, unknown>) };
  const r = await fetch(API + "/checkout_configurations", { signal: AbortSignal.timeout(20000), method: "POST", headers: H(), body: JSON.stringify(withPm) });
  if (!r.ok) throw new Error("checkout " + r.status + ": " + scrub(await r.text()).slice(0, 300));
  const cc = await r.json();
  return { session: cc.id || "", plan_id: cc.plan?.id || (body.plan_id as string) || "", url: cc.purchase_url || "" };
}

// ORBUNI M2 (8 Dec 2026, sec-dec8): CORS allow-list. Browsers on other sites can no longer read these responses.
// Server-to-server callers (webhooks, cron) send no Origin and are unaffected. Undo: redeploy sec-dec8/fn-before/<fn>/index.ts
const __ORB_ORIGINS = ["https://myorbuni.com", "https://www.myorbuni.com", "https://orbuni-stage.orbuni.workers.dev", "https://orbuni-site.orbuni.workers.dev"];
function __orbCors(req: Request, res: Response): Response {
  const o = req.headers.get("origin");
  const h = new Headers(res.headers);
  h.set("Access-Control-Allow-Origin", o && __ORB_ORIGINS.includes(o) ? o : __ORB_ORIGINS[0]);
  h.append("Vary", "Origin");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
// deno-lint-ignore no-explicit-any
function __orbServe(handler: (req: Request, info?: any) => Response | Promise<Response>) {
  // deno-lint-ignore no-explicit-any
  return Deno.serve(async (req: Request, info: any) => __orbCors(req, await handler(req, info)));
}

__orbServe(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json(401, { error: "Sign in first." });
  const asUser = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await asUser.auth.getUser();
  if (!u?.user) return json(401, { error: "Sign in first." });

  let body: any = {};
  try { body = await req.json(); } catch (_) { /* empty */ }
  const sb = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const { data: cfgRows } = await sb.from("whop_config").select("key,value");
  const cfg: Record<string, string> = {};
  (cfgRows ?? []).forEach((r: any) => { cfg[r.key] = r.value || ""; });
  const country = buyerCountry(req, body);
  const local = String(cfg["local_currency_checkout"] || "off").trim().toLowerCase() === "on" && LOCAL_CC.includes(country);

  // ---------- a Verified Partner plan (monthly), for the signed-in agency ----------
  // The agency id travels in the payment's metadata, so the plan switches on
  // even when they pay with a different email (trigger whop_payment_match_partner).
  if (body.partner_tier) {
    const tier = String(body.partner_tier);
    const PLAN: Record<string, string> = { verified: "plan_QkbDz7cq98h8q", growth: "plan_m0amEOKZhd1H7", pro: "plan_L980IT6ghiKXP", max: "plan_FQpB8zywWjsJ5" };
    if (!PLAN[tier]) return json(400, { error: "Unknown plan." });
    const url = "https://whop.com/checkout/" + PLAN[tier] + "/";
    const { data: pid } = await asUser.rpc("my_partner_id");
    if (!pid) return json(403, { error: "This sign-in is not linked to an approved agency yet." });
    const ret = safeReturn(body.return_url, "https://myorbuni.com/?whop=paid&pkg=partner_" + tier + "#portal=partner:settings");
    if (!WHOP_KEY) return json(200, { configured: false, plan_id: PLAN[tier], url });
    try {
      const c = await makeCheckout({ mode: "payment", plan_id: PLAN[tier], redirect_url: ret,
        metadata: { orbuni_partner_id: String(pid), orbuni_profile_id: u.user.id, orbuni_tier: tier, orbuni_kind: "partner_subscription" } });
      return json(200, { configured: true, ...c, plan_id: c.plan_id || PLAN[tier], amount: null, parts: 1 });
    } catch (e) {
      return json(200, { configured: false, plan_id: PLAN[tier], url, error: scrub(e).slice(0, 200) });
    }
  }

  // ---------- a course ----------
  if (body.product) {
    const key = String(body.product);
    if (!["masterclass", "partner_program", "strategy_call"].includes(key)) return json(400, { error: "Unknown product." });
    const plan = planFromLink(cfg["checkout_" + key]);
    if (!plan) return json(200, { configured: false, error: "This course is not on sale yet." });
    const ret = safeReturn(body.return_url, "https://myorbuni.com/?whop=paid&pkg=" + key);
    if (!WHOP_KEY) return json(200, { configured: false, plan_id: plan, url: cfg["checkout_" + key] });
    const cmeta = { orbuni_profile_id: u.user.id, orbuni_tier: key };
    if (WHOP_KEY && local) {
      try {
        const pp = await planPrice(plan);
        if (pp) {
          const lp = await localPlan({ productId: pp.productId, usd: pp.usd, title: "ORBUNI " + key.replace("_", " "), meta: { ...cmeta, orbuni_local: country } });
          const c = await makeCheckout({ mode: "payment", plan_id: lp, redirect_url: ret, metadata: { ...cmeta, orbuni_local: country } });
          return json(200, { configured: true, ...c, plan_id: c.plan_id || lp, amount: null, parts: 1, local: country });
        }
      } catch (e) { console.error("local course checkout: " + scrub(e).slice(0, 200)); }
    }
    try {
      const c = await makeCheckout({ mode: "payment", plan_id: plan, redirect_url: ret,
        metadata: cmeta });
      return json(200, { configured: true, ...c, plan_id: c.plan_id || plan, amount: null, parts: 1 });
    } catch (e) {
      return json(200, { configured: false, plan_id: plan, url: cfg["checkout_" + key], error: scrub(e).slice(0, 200) });
    }
  }

  // ---------- an extra service booking ----------
  if (body.booking_id) {
    const bid = String(body.booking_id);
    if (!/^[0-9a-f-]{36}$/.test(bid)) return json(400, { error: "Which booking?" });
    const { data: b } = await sb.from("service_bookings").select("*").eq("id", bid).maybeSingle();
    if (!b || b.profile_id !== u.user.id) return json(404, { error: "That booking is not yours." });
    if (b.status !== "pending_payment") return json(409, { error: "That booking is already " + b.status.replace("_", " ") + "." });
    const amount = Math.round(Number(b.price) * 100) / 100;
    if (!(amount >= 1)) return json(400, { error: "Nothing to pay on this booking." });
    const productId = cfg["product_extras"] || "";
    if (!WHOP_KEY || !productId) return json(200, { configured: false, error: "Extra services cannot be paid online yet — your counsellor will send the link." });
    const { data: ad } = await sb.from("service_addons").select("name").eq("id", b.addon_id).maybeSingle();
    const meta = { orbuni_booking_id: bid, orbuni_profile_id: b.profile_id, orbuni_tier: "extra", orbuni_addon: b.addon_id };
    const ret = safeReturn(body.return_url, "https://myorbuni.com/?whop=paid&pkg=extra#portal=student:extras");
    if (local) {
      try {
        const lp = await localPlan({ productId, usd: amount, title: String(ad?.name || "Orbuni extra service"), meta: { ...meta, orbuni_local: country } });
        const c = await makeCheckout({ mode: "payment", plan_id: lp, metadata: { ...meta, orbuni_local: country }, redirect_url: ret });
        return json(200, { configured: true, ...c, plan_id: c.plan_id || lp, amount, parts: 1, local: country });
      } catch (e) { console.error("local extra checkout: " + scrub(e).slice(0, 200)); }
    }
    try {
      const c = await makeCheckout({ mode: "payment", metadata: meta, redirect_url: ret,
        plan: { account_id: ACC, product_id: productId, currency: "usd", plan_type: "one_time",
                initial_price: amount, visibility: "hidden", title: String(ad?.name || "Orbuni extra service").slice(0, 80) } });
      return json(200, { configured: true, ...c, amount, parts: 1 });
    } catch (e) {
      return json(200, { configured: false, amount, error: scrub(e).slice(0, 240) });
    }
  }

  // ---------- the $50 housing reservation deposit (9 Dec 2026) ----------
  if (body.housing_reservation_id) {
    const rid = String(body.housing_reservation_id);
    if (!/^[0-9a-f-]{36}$/.test(rid)) return json(400, { error: "Which reservation?" });
    const { data: hr } = await sb.from("housing_reservations").select("*").eq("id", rid).maybeSingle();
    let mine = !!hr && hr.student_id === u.user.id;
    // 22 Dec 2026: an agency pays for a room it booked itself, for its own student or for someone else (the database says whose it is)
    if (hr && !mine && hr.partner_id) {
      const [{ data: pid }, { data: can }] = await Promise.all([asUser.rpc("my_partner_id"), asUser.rpc("partner_can", { p_perm: "students" })]);
      mine = !!pid && pid === hr.partner_id && can === true;
    }
    if (!hr || !mine) return json(404, { error: "That reservation is not yours." });
    if (hr.status !== "pending_payment") return json(409, { error: hr.status === "reserved" ? "This room is already reserved." : "This reservation is " + hr.status.replace("_", " ") + "." });
    const amount = Math.round(Number(hr.deposit_usd) * 100) / 100;
    if (!(amount >= 1)) return json(400, { error: "Nothing to pay on this reservation." });
    const productId = cfg["product_housing"] || cfg["product_extras"] || "";
    if (!WHOP_KEY || !productId) return json(200, { configured: false, error: "Reservations cannot be paid online yet. The housing team will send you the link." });
    const { data: hl } = await sb.from("housing_listings").select("name").eq("id", hr.listing_id).maybeSingle();
    const title = ("Room reservation deposit · " + String(hl?.name || "Orbuni housing").replace(/\s*\([^)]*\)\s*$/, "")).slice(0, 80);
    const meta = { orbuni_housing_reservation_id: rid, orbuni_profile_id: hr.student_id || u.user.id, orbuni_tier: "housing", orbuni_kind: "housing_deposit" };
    const ret = safeReturn(body.return_url, "https://myorbuni.com/?whop=paid&pkg=housing#portal=student:housing");
    if (local) {
      try {
        const lp = await localPlan({ productId, usd: amount, title, meta: { ...meta, orbuni_local: country } });
        const c = await makeCheckout({ mode: "payment", plan_id: lp, metadata: { ...meta, orbuni_local: country }, redirect_url: ret });
        return json(200, { configured: true, ...c, plan_id: c.plan_id || lp, amount, parts: 1, local: country });
      } catch (e) { console.error("local housing checkout: " + scrub(e).slice(0, 200)); }
    }
    try {
      const c = await makeCheckout({ mode: "payment", metadata: meta, redirect_url: ret,
        plan: { account_id: ACC, product_id: productId, currency: "usd", plan_type: "one_time",
                initial_price: amount, visibility: "hidden", title } });
      return json(200, { configured: true, ...c, amount, parts: 1 });
    } catch (e) {
      return json(200, { configured: false, amount, error: scrub(e).slice(0, 240) });
    }
  }

  // ---------- a service fee ----------
  const orderId = String(body.order_id || "");
  if (!/^[0-9a-f-]{36}$/.test(orderId)) return json(400, { error: "Which order?" });
  const { data: o } = await sb.from("student_orders").select("*").eq("id", orderId).maybeSingle();
  if (!o || o.profile_id !== u.user.id) return json(404, { error: "That order is not yours." });
  if (o.status !== "pending") return json(409, { error: "That order is already " + o.status + "." });
  const tier = TIER[o.package_id];
  if (!tier) return json(400, { error: "Unknown package." });
  // has a part already arrived? then only what is left can be charged
  const { data: gotRaw, error: gotErr } = await sb.rpc("order_paid_so_far", { p_order: orderId });
  if (gotErr) return json(500, { error: "Could not check what is already paid. Try again in a minute." });
  const running = /^Part payment on Whop/.test(String(o.notes || "")) && Number(gotRaw) > 0;
  const got = running ? Math.round(Number(gotRaw) * 100) / 100 : 0;

  // the agreement must be accepted, for this order, in this version
  const { data: agr } = await sb.from("agreement_acceptances").select("id").eq("profile_id", u.user.id)
    .eq("doc", "service").in("version", running ? [cfg["agreement_version"] || "", ...(await signedVersions(sb, u.user.id, orderId))] : [cfg["agreement_version"] || ""])
    .contains("context", { order_id: orderId }).limit(1);
  if (!agr || !agr.length) return json(412, { error: "Please read and accept the Student Service Agreement first.", need_agreement: true });

  // the total is fixed once a plan has started; before that it is worked out fresh (package + extras - cashback)
  let amount = Math.round(Number(o.total) * 100) / 100;
  if (!running) {
    const { data: due, error: dueErr } = await sb.rpc("order_due", { p_order: orderId });
    if (dueErr || due == null) return json(500, { error: "Could not work out the amount due." });
    amount = Math.round(Number(due) * 100) / 100;
  }
  if (amount < 1) return json(400, { error: "Nothing to pay on this order." });
  if (Number(o.total) !== amount) await sb.from("student_orders").update({ total: amount }).eq("id", orderId);

  const productId = cfg["product_" + tier] || "";
  const maxOne = Number(cfg["max_one_payment"]) || 2500;
  let parts = running ? Number(o.split_parts) || 2 : body.parts == null ? 1 : Number(body.parts);
  if (!Number.isInteger(parts) || parts < 1) return json(400, { error: "How many parts?" });
  if (!running && parts > 1 && (!splitAllowed(cfg["split_parts"], o.package_id).includes(parts) || amount < 400)) return json(400, { error: "This package cannot be paid in " + parts + " parts." });
  if (amount > maxOne && parts < 2) parts = 2;
  // equal parts in cents; what does not divide goes on the first part, so the total is exact
  const each = Math.floor(Math.round(amount * 100) / parts) / 100;
  const first = Math.round((amount - each * (parts - 1)) * 100) / 100;
  const left = Math.round((amount - got) * 100) / 100;
  if (running && left < 0.5) return json(409, { error: "Everything is paid. It can take a minute to show." });
  let now = parts === 1 ? amount : running ? Math.min(each, left) : first;
  if (running && body.rest === true) now = Math.min(left, maxOne);
  if (running && left - now > 0 && left - now < 1) now = left; // never leave a few cents behind
  const part = running ? Math.min(parts, Math.floor((got + 0.02) / each) + 1) : 1;
  if (!running && Number(o.split_parts || 1) !== parts) await sb.from("student_orders").update({ split_parts: parts }).eq("id", orderId);
  // the ready-made link only fits the plain price in one go
  const plain = parts === 1 && !running;
  const fixedPlan = plain ? planFromLink(cfg["checkout_" + tier]) : "";
  const say = { amount: running ? now : amount, now, parts: running ? 1 : parts, first, each, part, of: parts, left };
  if (!WHOP_KEY || !productId) {
    // Not connected yet: the fixed plan still works when the total is the plain price.
    return json(200, { configured: false, plan_id: fixedPlan, ...say,
                       error: WHOP_KEY ? "The Whop product for this package is not set yet." : "Whop is not connected yet." });
  }
  const meta = { orbuni_order_id: orderId, orbuni_profile_id: o.profile_id, orbuni_tier: tier, orbuni_parts: String(parts), orbuni_part: String(part) };
  const title = parts > 1 ? "Orbuni service fee, part " + part + " of " + parts : "Orbuni service fee";
  const ret = safeReturn(body.return_url, "https://myorbuni.com/?whop=paid&pkg=" + tier + "#portal=student:pay");
  try {
    let c;
      if (local) {
        try {
          const lp = await localPlan({ productId, usd: now, title, meta: { ...meta, orbuni_local: country } });
          c = await makeCheckout({ mode: "payment", plan_id: lp, metadata: { ...meta, orbuni_local: country }, redirect_url: ret });
          if (!c.plan_id) c.plan_id = lp;
        } catch (e) { console.error("local service checkout: " + scrub(e).slice(0, 200)); c = undefined; }
      }
      if (!c) c = await makeCheckout({ mode: "payment", metadata: meta, redirect_url: ret,
        plan: { account_id: ACC, product_id: productId, currency: "usd", plan_type: "one_time",
                initial_price: now, visibility: "hidden", title } });
    if (c.url) await sb.from("student_orders").update({ checkout_url: c.url }).eq("id", orderId);
    return json(200, { configured: true, ...c, ...say });
  } catch (e) {
    return json(200, { configured: false, plan_id: fixedPlan, ...say, error: scrub(e).slice(0, 240) });
  }
});
