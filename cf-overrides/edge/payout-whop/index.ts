// Supabase edge function "payout-whop": pays an APPROVED withdrawal request (public.payout_requests, method 'whop')
// by moving money from the ORBUNI Whop balance to the requester's Whop balance (Whop POST /transfers).
// v6 (8 Dec 2026, two-person rule, migration orb_047): pays ONLY when two DIFFERENT finance people (neither the requester)
// approved. Checked twice before any Whop call: public.payout_whop_claim() (locks the row, checks status, approvals and the
// caller, claims it so only one call is in flight) and a direct count of public.payout_approvals here. The DB triggers refuse
// a transfer id / paid status without 2 approvals as well. {"id", "dry_run": true} runs every check and returns what would
// be paid, with no Whop call. Amounts and Whop settings are unchanged from v5.
// v7 (16 Dec 2026): a partner who has their own myORBUNI Whop sub-account (partners.whop_account_id, made by partner-setup)
// is paid into THAT account, so the money shows in the wallet inside their portal and they withdraw it from there.
// Everything else (two-person rule, idempotence, marking paid) is unchanged.
// v9 (24 Dec 2026, owner: "once per commission"): a commission has its own key for life, so it can never leave twice; it counts as paid only when
// Whop says the money arrived (payout_transfer_state, also called by whop-webhook), never because the order was accepted.
// v10 (24 Dec 2026): writes down what the transfer really cost (a real 50 cent transfer cost 0).
// v14 (30 Dec 2026): a transfer that FAILED can be tried again as a new one (its own key per try). First we ask how the failed one really is; only a sure "failed" is sent again.
// v15 (31 Dec 2026, owner: "It's only 1 person that has to approve it ... I can just command you to do everything"): how many approvals are needed comes from the
// database (payout_approval_need). With the server's own secret an ALREADY APPROVED request can be sent without a browser; it is written down in the name of the person who approved it.
// Auth: the caller's Supabase JWT (verify_jwt) + finance access (can_open('finance')) checked with the caller's own token.
// Safe to retry: the request id is the Whop idempotence key, so a retry never pays twice.
// The paid rows and the notification come from the database function. Never returns or logs the Whop key.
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
  const auth = req.headers.get("authorization") || "", CRON = env("ORB_CRON_SECRET"), server = CRON.length > 20 && req.headers.get("x-orb-secret") === CRON;
  if (!server && !/^Bearer [A-Za-z0-9._-]{20,}$/.test(auth)) return json(401, { error: "Sign in first." });
  const asUser = createClient(URL_, ANON, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  let actor = server ? "" : (await asUser.auth.getUser()).data?.user?.id || "";
  if (!server && !actor) return json(401, { error: "Sign in first." });
  if (!server && (await asUser.rpc("can_open", { p_section: "finance" })).data !== true) return json(403, { error: "Only finance can pay withdrawals." });

  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }
  // v10: what is in the company account now, so finance sees it before approving
  if (body.action === "balance") {
    const r = await fetch(API + "/accounts/" + ACC, { headers: { Authorization: "Bearer " + WHOP_KEY, Accept: "application/json", "Api-Version-Date": "2026-12-18" } }), j: any = await r.json().catch(() => ({}));
    const ok = r.ok && Array.isArray(j.balances), usd = ((j.balances || []) as any[]).filter((x) => /^usd/i.test(String(x.symbol || ""))).reduce((n, x) => n + (Number(x.breakdown?.available) || 0), 0);
    return json(200, ok ? { ok: true, usd: Math.floor(usd * 100) / 100 } : { ok: false });
  }
  const id = String(body.id || "");
  const dry = body.dry_run === true;
  if (!UUID.test(id)) return json(400, { error: "Which request?" });
  const svc = createClient(URL_, SERVICE, { auth: { persistSession: false } });
  const { data: r } = await svc.from("payout_requests").select("*").eq("id", id).maybeSingle();
  if (!r) return json(404, { error: "Request not found." });
  if (r.requester_id === actor) return json(403, { error: "Someone else in finance must pay your own withdrawal." });
  // approvals, check 1: distinct approvers other than the requester
  const [{ data: ap }, { data: nd }] = await Promise.all([svc.from("payout_approvals").select("approver_id").eq("request_id", id).order("approved_at"), svc.rpc("payout_approval_need")]);
  const approvers = [...new Set((ap || []).map((a: any) => String(a.approver_id)).filter((a: string) => a !== String(r.requester_id)))] as string[], need = Number(nd) >= 1 ? Number(nd) : 2;
  if (approvers.length < need) return json(409, { error: "Somebody in finance must approve this withdrawal first.", approvals: approvers.length });
  if (server) actor = approvers[approvers.length - 1];
  if (r.status !== "approved" && r.status !== "paid") return json(409, { error: "Approve the request first." });
  if (r.method !== "whop") return json(409, { error: "This request is not a Whop payout. Pay it, then mark it paid." });
  if (String(r.currency || "USD").toUpperCase() !== "USD") return json(409, { error: "Whop payouts here are in USD only." });
  // v8 (23 Dec 2026, owner): 1% processing on a partner's commission. The database set it when the request was made (payout_requests.fee) and never changes it.
  // Checked before the request is claimed, so a wrong amount never leaves it locked.
  const net = r.fee == null ? NaN : Math.round((Number(r.amount) - Number(r.fee)) * 100) / 100;
  if (!(net > 0 && net <= Number(r.amount))) return json(409, { error: "The amount of this withdrawal is not right." });
  // approvals, check 2 (database, row locked): status, approvals, caller; claims the request unless dry run
  const { data: cl, error: ce } = await svc.rpc("payout_whop_claim", { p_id: id, p_actor: actor, p_dry: dry });
  if (ce || !cl) return json(409, { error: (ce?.message || "This withdrawal cannot be paid now.").slice(0, 300) });
  if (cl.state === "already_paid") return json(200, { ok: true, already: true, transfer: cl.transfer });

  // v7: a partner with their own myORBUNI Whop account is paid into it
  let dest = String(r.whop_user_id || r.destination || "").trim();
  const { data: rq } = await svc.from("profiles").select("partner_id").eq("id", r.requester_id).maybeSingle();
  if (rq?.partner_id) {
    const { data: pp } = await svc.from("partners").select("whop_account_id").eq("id", rq.partner_id).maybeSingle();
    if (pp?.whop_account_id && /^biz_/.test(pp.whop_account_id)) dest = pp.whop_account_id;
  }
  // v11 (24 Dec 2026, owner: "I'll send it to their own account"): somebody of the team is paid into their own wallet, never anywhere else
  else {
    const { data: tw } = await svc.from("team_wallets").select("account_id").eq("profile_id", r.requester_id).maybeSingle();
    if (tw?.account_id && /^biz_/.test(tw.account_id) && tw.account_id !== ACC) dest = tw.account_id;
  }
  if (dry) return json(200, { ok: true, dry_run: true, would_pay: { amount: net, commission: Number(r.amount), processing: Number(r.fee || 0), currency: "USD", to: /^biz_/.test(dest) ? (rq?.partner_id ? "partner wallet" : "team wallet") : "whop user" }, approvals: cl.approvals });
  const look = async (t: string) => { const g = await fetch(API + "/transfers/" + encodeURIComponent(t), { headers: { Authorization: "Bearer " + WHOP_KEY, Accept: "application/json" } }); return g.ok ? await g.json().catch(() => ({})) as any : {}; };
  // tells the database what really happened; the answer to the screen is the same thing in words
  const settle = async (t: any) => {
    let x = t; if (!["processing", "succeeded", "failed"].includes(String(x?.status))) x = { ...x, ...(await look(String(t.id))) };
    const st = ["succeeded", "failed"].includes(String(x.status)) ? String(x.status) : "processing", why = scrub(x.failure_reason || x.failure_code || "").slice(0, 200) || null;
    const { error } = await svc.rpc("payout_transfer_state", { p_request: id, p_transfer: String(t.id), p_state: st, p_why: why });
    const cost = Number(x.fee?.amount); if (Number.isFinite(cost)) await svc.from("payout_requests").update({ transfer_cost: cost }).eq("id", id);
    if (error) return json(200, { ok: true, transfer: t.id, state: st, warning: "The money moved, but writing it down failed: " + error.message });
    return st === "failed" ? json(502, { error: "The payment did not go through" + (why ? ": " + why : "") + ". Nothing left the balance." }) : json(200, { ok: true, transfer: t.id, state: st });
  };
  if (cl.state === "already_sent") return settle({ id: cl.transfer }); // never sent again: only ask how it is
  if (cl.state !== "claimed") return json(409, { error: "This withdrawal cannot be paid now." });
  const fail = async (msg: string) => { await svc.from("payout_requests").update({ error: msg.slice(0, 300), whop_claimed_at: null }).eq("id", id); return json(502, { error: msg }); };
  if (!WHOP_KEY) return fail("Whop is not connected (WHOP_API_KEY missing).");

  // a second try: the first transfer must really have failed, otherwise we only write down how it is
  if (r.whop_transfer_id) {
    const old = await look(String(r.whop_transfer_id));
    if (!old.id) return fail("We could not check the first payment. Try again in a minute.");
    if (old.status !== "failed") return settle(old);
  }

  // resolve the Whop username (or user_ id) the requester gave, unless it is the partner's own biz_ account
  if (!/^biz_[A-Za-z0-9]{6,40}$/.test(dest) && !/^user_[A-Za-z0-9]{6,40}$/.test(dest)) {
    if (!/^[A-Za-z0-9_.-]{2,40}$/.test(dest)) return fail("The Whop username on this request is not valid.");
    const ur = await fetch(API + "/users/" + encodeURIComponent(dest), { headers: { Authorization: "Bearer " + WHOP_KEY, Accept: "application/json" } });
    const uj: any = await ur.json().catch(() => ({}));
    if (!ur.ok || !/^user_/.test(String(uj.id || ""))) return fail("No Whop user called \"" + dest + "\". Ask them to check their Whop username.");
    dest = uj.id;
    await svc.from("payout_requests").update({ whop_user_id: dest }).eq("id", id);
  }

  const tr = await fetch(API + "/transfers", { method: "POST",
    headers: { Authorization: "Bearer " + WHOP_KEY, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ type: "balance", amount: net, currency: "usd", origin_id: ACC, destination_id: dest,
      idempotence_key: (r.commission_tx ? "orbuni-commission-" + r.commission_tx : "orbuni-payout-" + id) + (Number(r.transfer_tries) > 0 ? "-try" + r.transfer_tries : ""), notes: r.partner_id ? "myORBUNI commission" : "myORBUNI team pay", metadata: { payout_request: id } }) });
  const tj: any = await tr.json().catch(() => ({}));
  if (!tr.ok || !tj.id) return fail("Whop said " + tr.status + ": " + scrub(tj.message || tj.error?.message || JSON.stringify(tj)).slice(0, 200));
  return settle(tj);
});
