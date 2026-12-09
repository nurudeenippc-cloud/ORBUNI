// Orbuni WhatsApp health guard (pg_cron every 30 min). Reads what Meta and our own logs say about the number and sets
// public.wa_guard_state, which every automatic WhatsApp sender checks before sending a template:
//   all_paused        nothing automatic goes out (replies to people who wrote to us still do)
//   marketing_paused  MARKETING templates (check-ins, assessment follow-ups) stop; updates people expect still go
//   manual_pause      set by hand by the team; the guard never clears it
// It pauses BEFORE Meta acts (Meta lowers quality, then limits, then disables), tells the team only when the state
// changes, and resumes by itself once the numbers are healthy again. Thresholds below; why in README.md.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) ?? "").trim();
const CRON = env("ORB_CRON_SECRET"), SID = env("TWILIO_ACCOUNT_SID"), TOKEN = env("TWILIO_AUTH_TOKEN");
const FROM = (env("TWILIO_WHATSAPP_FROM") || "whatsapp:+14437025942").replace(/\s/g, "");
const NEW_NUMBER_SINCE = "2026-12-06T00:00:00Z"; // failures on the old, disabled number don't count
const H = 3600e3;
const json = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });
const since = (ms: number) => new Date(Math.max(Date.now() - ms, Date.parse(NEW_NUMBER_SINCE))).toISOString();

// thresholds
const FAIL_RATE = 0.2, FAIL_MIN = 10;        // >= 20% of 24 h template sends failed (with at least 10 sent)
const STOP_RATE = 0.05, STOP_MIN = 3;        // >= 5% of people messaged in 7 days said STOP (and at least 3 did)
const THROTTLE_MIN = 5;                      // >= 5 "Meta chose not to deliver" (63049) in 24 h
const BLOCKING = /^(63051|63112|63110|63111)/; // account / sender disabled or restricted

Deno.serve(async (req) => {
  if (!CRON || (req.headers.get("x-orb-secret") || "") !== CRON) return json(403, { error: "forbidden" });
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const { data: prev } = await db.from("wa_guard_state").select("*").eq("id", 1).maybeSingle();

  // 1. what Meta says about the sender (status, quality rating, messaging limit)
  let sender: { status?: string; quality?: string; limit?: string; ok: boolean } = { ok: false };
  try {
    const r = await fetch("https://messaging.twilio.com/v2/Channels/Senders?Channel=whatsapp&PageSize=50", { headers: { Authorization: "Basic " + btoa(SID + ":" + TOKEN) } });
    const j = await r.json().catch(() => ({}));
    const s = (j.senders || []).find((x: any) => String(x.sender_id || "").replace(/\s/g, "") === FROM);
    if (r.ok && s) sender = { ok: true, status: String(s.status || "").toUpperCase(), quality: String(s.properties?.quality_rating || "UNKNOWN").toUpperCase(), limit: String(s.properties?.messaging_limit || "") };
  } catch { /* keep the last known values */ }

  // 2. what our own logs say
  const { data: out } = await db.from("wa_messages").select("contact_id,status,error,template_key,created_at")
    .eq("direction", "out").not("template_key", "is", null).gte("created_at", since(7 * 24 * H)).limit(5000);
  const day = (out || []).filter((m) => Date.parse(m.created_at) >= Date.parse(since(24 * H)));
  const failed = day.filter((m) => ["failed", "undelivered"].includes(String(m.status)));
  const code = (m: any) => String(m.error || "").trim();
  const throttled = day.filter((m) => code(m).startsWith("63049")).length;
  const blockingErr = day.filter((m) => BLOCKING.test(code(m))).length;
  const reached7 = new Set((out || []).map((m) => m.contact_id)).size;
  const { count: stops7 } = await db.from("wa_contacts").select("id", { count: "exact", head: true }).gte("opted_out_at", since(7 * 24 * H));
  const { data: tpl } = await db.from("wa_templates").select("key,approval").in("approval", ["paused", "disabled"]);
  const metrics = { sent24: day.length, failed24: failed.length, fail_rate24: day.length ? +(failed.length / day.length).toFixed(3) : 0,
    throttled24: throttled, blocking_errors24: blockingErr, reached7: reached7, stops7: stops7 || 0,
    stop_rate7: reached7 ? +((stops7 || 0) / reached7).toFixed(3) : 0, paused_templates: (tpl || []).map((t) => t.key), sender_check: sender.ok ? "ok" : "failed" };

  // 3. decide
  const quality = sender.ok ? sender.quality! : (prev?.quality || "UNKNOWN");
  const status = sender.ok ? sender.status! : (prev?.sender_status || "UNKNOWN");
  const all: string[] = [], mkt: string[] = [];
  if (sender.ok && status !== "ONLINE") all.push(`the WhatsApp sender is ${status}, not ONLINE`);
  if (["LOW", "RED"].includes(quality)) all.push("Meta rates our quality LOW");
  if (blockingErr) all.push(`${blockingErr} message(s) failed with an account-disabled error in the last 24 hours`);
  if (["MEDIUM", "YELLOW"].includes(quality)) mkt.push("Meta lowered our quality rating to MEDIUM");
  if (day.length >= FAIL_MIN && failed.length / day.length >= FAIL_RATE) mkt.push(`${failed.length} of ${day.length} template messages failed in the last 24 hours`);
  if (throttled >= THROTTLE_MIN) mkt.push(`Meta held back ${throttled} messages in 24 hours (error 63049: too many marketing messages to these people)`);
  if ((stops7 || 0) >= STOP_MIN && reached7 && (stops7 || 0) / reached7 >= STOP_RATE) mkt.push(`${stops7} of ${reached7} people messaged this week asked us to stop`);
  if ((tpl || []).length) mkt.push(`Meta paused template(s): ${(tpl || []).map((t) => t.key).join(", ")}`);

  const next = { id: 1, sender_status: status, quality, messaging_limit: sender.ok ? sender.limit : (prev?.messaging_limit || null),
    all_paused: all.length > 0, marketing_paused: all.length > 0 || mkt.length > 0, manual_pause: prev?.manual_pause ?? false,
    reasons: { all, marketing: mkt }, metrics, checked_at: new Date().toISOString(),
    changed_at: prev?.changed_at || new Date().toISOString() };
  const changed = !prev || prev.all_paused !== next.all_paused || prev.marketing_paused !== next.marketing_paused || prev.quality !== next.quality;
  if (changed) next.changed_at = new Date().toISOString();
  await db.from("wa_guard_state").upsert(next);

  // 4. tell the team only when something changed (not every 30 minutes)
  if (changed && prev) {
    let title: string, body: string;
    if (next.all_paused) { title = "WhatsApp: automatic messages paused"; body = "To protect the number, no automatic WhatsApp messages are going out. Replies to people who write to us still work.\n\nWhy:\n- " + all.join("\n- ") + "\n\nIt resumes by itself once this clears."; }
    else if (next.marketing_paused) { title = "WhatsApp: check-in messages paused"; body = "To protect the number, check-ins and assessment follow-ups are paused. Application updates, documents and offer messages still go out.\n\nWhy:\n- " + mkt.join("\n- ") + "\n\nIt resumes by itself once this clears."; }
    else { title = "WhatsApp: all automatic messages running again"; body = `The number is healthy again (quality ${quality}). Follow-ups have resumed.`; }
    if (prev.quality !== quality && !next.all_paused && !next.marketing_paused) body += `\n\nMeta quality rating: ${prev.quality || "unknown"} -> ${quality}.`;
    await db.rpc("raise_notification", { p_kind: "system_alert", p_title: title, p_body: body, p_subject_id: null, p_entity_type: "wa_guard", p_entity_id: null, p_payload: { reasons: next.reasons, metrics } });
  }
  return json(200, { ...next, changed });
});
