// Supabase edge function "payout-whop": pays an APPROVED withdrawal request (public.payout_requests, method 'whop')
// by moving money from the ORBUNI Whop balance to the requester's Whop balance (Whop POST /transfers).
// Auth: the caller's Supabase JWT (verify_jwt) + finance access (can_open('finance')) checked with the caller's own token.
// Safe to retry: the request id is the Whop idempotence key, so a retry never pays twice.
// After Whop confirms, mark_payout_paid() is called AS THE CALLER, so the same finance rule, the paid rows and the
// notification all come from the database function. Never returns or logs the Whop key.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k) ?? "";
const URL_ = env("SUPABASE_URL"), SERVICE = env("SUPABASE_SERVICE_ROLE_KEY"), ANON = env("SUPABASE_ANON_KEY");
const WHOP_KEY = env("WHOP_API_KEY").replace(/\s+/g, "");
const ACC = env("WHOP_ACCOUNT_ID") || "biz_340OHdZOPCa81N";
const API = "https://api.whop.com/api/v1";
const ORIGINS = ["https://myorbuni.com", "https://www.myorbuni.com"];
const scrub = (x: unknown) => String(x).replace(/apik_[A-Za-z0-9_]+/g, "[key]").replace(/Bearer\s+[^\s"']+/g, "Bearer [key]");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cors(o: string | null) {
  return { "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Vary": "Origin" };
}

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const json = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "content-type": "application/json", "cache-control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return json(405, { error: "POST only" });
  const auth = req.headers.get("authorization") || "";
  if (!/^Bearer [A-Za-z0-9._-]{20,}$/.test(auth)) return json(401, { error: "Sign in first." });
  const asUser = createClient(URL_, ANON, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await asUser.auth.getUser();
  if (!u?.user) return json(401, { error: "Sign in first." });
  const { data: fin } = await asUser.rpc("can_open", { p_section: "finance" });
  if (fin !== true) return json(403, { error: "Only finance can pay withdrawals." });
  if (!WHOP_KEY) return json(503, { error: "Whop is not connected (WHOP_API_KEY missing)." });

  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }
  const id = String(body.id || "");
  if (!UUID.test(id)) return json(400, { error: "Which request?" });
  const svc = createClient(URL_, SERVICE, { auth: { persistSession: false } });
  const { data: r } = await svc.from("payout_requests").select("*").eq("id", id).maybeSingle();
  if (!r) return json(404, { error: "Request not found." });
  if (r.status !== "approved") return json(409, { error: "Approve the request first." });
  if (r.method !== "whop") return json(409, { error: "This request is not a Whop payout. Pay it, then mark it paid." });
  if (String(r.currency || "USD").toUpperCase() !== "USD") return json(409, { error: "Whop payouts here are in USD only." });
  const fail = async (msg: string) => { await svc.from("payout_requests").update({ error: msg.slice(0, 300) }).eq("id", id); return json(502, { error: msg }); };

  // resolve the Whop username (or user_ id) the requester gave
  let dest = String(r.whop_user_id || r.destination || "").trim();
  if (!/^user_[A-Za-z0-9]{6,40}$/.test(dest)) {
    if (!/^[A-Za-z0-9_.-]{2,40}$/.test(dest)) return fail("The Whop username on this request is not valid.");
    const ur = await fetch(API + "/users/" + encodeURIComponent(dest), { headers: { Authorization: "Bearer " + WHOP_KEY, Accept: "application/json" } });
    const uj: any = await ur.json().catch(() => ({}));
    if (!ur.ok || !/^user_/.test(String(uj.id || ""))) return fail("No Whop user called \"" + dest + "\". Ask them to check their Whop username.");
    dest = uj.id;
    await svc.from("payout_requests").update({ whop_user_id: dest }).eq("id", id);
  }

  const tr = await fetch(API + "/transfers", { method: "POST",
    headers: { Authorization: "Bearer " + WHOP_KEY, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ type: "balance", amount: Number(r.amount), currency: "usd", origin_id: ACC, destination_id: dest,
      idempotence_key: "orbuni-payout-" + id, notes: "ORBUNI withdrawal", metadata: { payout_request: id } }) });
  const tj: any = await tr.json().catch(() => ({}));
  if (!tr.ok || !tj.id) return fail("Whop said " + tr.status + ": " + scrub(tj.message || tj.error?.message || JSON.stringify(tj)).slice(0, 200));
  await svc.from("payout_requests").update({ whop_transfer_id: String(tj.id), error: null }).eq("id", id);
  const { error: pe } = await asUser.rpc("mark_payout_paid", { p_id: id, p_ref: String(tj.id) });
  if (pe) return json(200, { ok: true, transfer: tj.id, warning: "Paid on Whop, but marking it paid failed: " + pe.message });
  return json(200, { ok: true, transfer: tj.id });
});
