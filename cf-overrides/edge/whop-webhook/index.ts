// Supabase edge function "whop-webhook" (24 Dec 2026, owner: "Use webhooks to update commission and payout status").
// Whop tells us here when a commission arrived in a partner's wallet or failed, when a partner's bank withdrawal moves, and when their ID check changes.
//   Every message must carry Whop's signature (HMAC-SHA256 over id.timestamp.body) and be younger than 5 minutes. Each id is used once (whop_events).
//   The message is only a doorbell: for money we ask Whop's API for the real state with our own key and write that down.
// Our own server (x-orb-secret): { action:"setup" } makes the webhook once and keeps its secret in the vault, never shown to anybody;
//   { action:"check" } looks at transfers still on their way, in case a message got lost.
import { createClient } from "jsr:@supabase/supabase-js@2";
const env = (k: string) => Deno.env.get(k) ?? "";
const URL_ = env("SUPABASE_URL"), KEY = env("WHOP_API_KEY").replace(/\s+/g, ""), ACC = env("WHOP_ACCOUNT_ID") || "biz_340OHdZOPCa81N", API = "https://api.whop.com/api/v1";
const CRON = env("ORB_CRON_SECRET") || env("CRON_SECRET");
const svc = createClient(URL_, env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const J = (s: number, o: unknown) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const EVENTS = ["transfer.completed", "transfer.failed", "payout.created", "payout.updated", "identity_profile.updated"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function signed(secret: string, id: string, ts: string, body: string, header: string, now = Date.now()) {
  if (!secret || !id || !/^\d{9,11}$/.test(ts) || Math.abs(now / 1000 - Number(ts)) > 300) return false;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const p of header.split(" ")) { const [v, s] = p.split(","); if (v !== "v1" || !s) continue; try { if (await crypto.subtle.verify("HMAC", k, Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), new TextEncoder().encode(id + "." + ts + "." + body))) return true; } catch { /* not base64 */ } }
  return false;
}
async function whop(path: string, init: RequestInit = {}) { const r = await fetch(API + path, { ...init, headers: { Authorization: "Bearer " + KEY, Accept: "application/json", "Content-Type": "application/json", ...(init.headers || {}) }, signal: AbortSignal.timeout(15000) }); return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) as any }; }
async function transfer(id: string) {
  const t = await whop("/transfers/" + encodeURIComponent(id)); if (!t.ok) return "could not ask (" + t.status + ")";
  const req = String(t.j?.metadata?.payout_request || ""), from = String(t.j?.origin?.id || t.j?.origin_id || ""), st = String(t.j?.status || "");
  if (!UUID.test(req) || (from && from !== ACC)) return "not a commission"; if (!["succeeded", "failed", "processing"].includes(st)) return "no state";
  const { data, error } = await svc.rpc("payout_transfer_state", { p_request: req, p_transfer: String(t.j.id), p_state: st, p_why: String(t.j.failure_reason || t.j.failure_code || "").slice(0, 200) || null });
  return error ? "database: " + error.message : String(data);
}
const partners = () => fetch(URL_ + "/functions/v1/partner-setup", { method: "POST", headers: { "content-type": "application/json", "x-orb-secret": CRON }, body: JSON.stringify({ action: "partner_alerts" }) }).then((r) => r.body?.cancel());
Deno.serve(async (req) => {
  if (req.method !== "POST") return J(405, { error: "POST only" });
  const raw = await req.text(); if (raw.length > 200000) return J(413, {});
  if (CRON && req.headers.get("x-orb-secret") === CRON) {
    const b = JSON.parse(raw || "{}");
    if (b.action === "setup") {
      const have = await svc.rpc("whop_hook_secret"); if (have.error) return J(500, { error: have.error.message }); if (have.data) return J(200, { ok: true, already: true });
      const w = await whop("/webhooks", { method: "POST", headers: { "Idempotency-Key": "orbuni-payout-hook-1" }, body: JSON.stringify({ url: URL_ + "/functions/v1/whop-webhook", events: EVENTS, child_resource_events: true, resource_id: ACC, title: "myORBUNI partner payouts" }) });
      if (!w.ok || !w.j?.webhook_secret) return J(502, { error: "Whop said " + w.status + ": " + String(w.j?.error?.message || w.j?.message || "no secret").slice(0, 300) });
      const { error } = await svc.rpc("whop_hook_secret", { p_set: String(w.j.webhook_secret) }); return J(error ? 500 : 200, error ? { error: error.message } : { ok: true, id: w.j.id, events: w.j.events, subaccounts: w.j.child_resource_events });
    }
    if (b.action === "test") { const w = await whop("/webhooks?account_id=" + ACC); const h = (w.j?.data || []).find((x: any) => String(x.url).endsWith("/whop-webhook")); if (!h) return J(404, { status: w.status }); const t = await whop("/webhooks/" + h.id + "/test", { method: "POST", body: JSON.stringify({ event: "transfer.completed" }) }); return J(200, { hook: { id: h.id, enabled: h.enabled, events: h.events, subaccounts: h.child_resource_events }, test: t.status, said: t.ok ? t.j : String(t.j?.error?.message || "").slice(0, 200) }); }
    if (b.action === "check") { const { data } = await svc.from("payout_requests").select("whop_transfer_id").eq("status", "approved").eq("transfer_status", "processing").not("whop_transfer_id", "is", null).limit(20); const out: string[] = []; for (const r of data || []) out.push(await transfer(r.whop_transfer_id)); return J(200, { looked: out.length, out }); }
    return J(400, { error: "unknown" });
  }
  const id = req.headers.get("webhook-id") || "", { data: secret } = await svc.rpc("whop_hook_secret");
  if (!await signed(String(secret || ""), id, req.headers.get("webhook-timestamp") || "", raw, req.headers.get("webhook-signature") || "")) return J(401, { error: "bad signature" });
  let e: any; try { e = JSON.parse(raw); } catch { return J(400, {}); }
  const type = String(e.type || "").slice(0, 60), ref = String(e.data?.id || "").slice(0, 80);
  const { error } = await svc.from("whop_events").insert({ id: id.slice(0, 120), type, account_id: String(e.account_id || "").slice(0, 60) || null, ref });
  if (error) return error.code === "23505" ? J(200, { ok: true, again: true }) : J(500, { error: "not saved" });
  // answer at once (Whop waits 5 seconds), then do the work; anything that fails here is picked up by "check"
  const work = (async () => { let note = "nothing to do"; try { if (/^transfer\./.test(type)) note = await transfer(ref); else if (/^(payout|identity_profile)\./.test(type)) { await partners(); note = "partner told"; } } catch (x) { note = "error: " + String(x).slice(0, 120); } await svc.from("whop_events").update({ note }).eq("id", id.slice(0, 120)); })();
  (globalThis as any).EdgeRuntime?.waitUntil?.(work); return J(200, { ok: true });
});
