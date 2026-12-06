// Orbuni WhatsApp: creates the message templates in Twilio, submits them to Meta for approval, and keeps
// public.wa_templates in step with Meta's decision. Called by pg_cron (x-orb-secret); safe to run any number of
// times: a template that already exists is only re-checked, never duplicated.
//
// 6 Dec 2026, new number (+1 443 702 5942, Twilio subaccount "ORBUNI WhatsApp 2"). Meta disabled the old account after
// rejecting a batch of image "poster" templates as SCAM. This set is deliberately small and plain:
//  - professional wording, no emoji, no images, no links in the text;
//  - where the student should act, ONE tap button ("Open my portal") instead of a link;
//  - marketing messages carry Yes / Not now / Stop buttons so people can opt out in one tap;
//  - no payment-chasing or checkout templates (email handles those);
//  - the same keys and the same variables as before, so every sender keeps working unchanged.
// {{1}} is the person's first name, except in orbuni_staff_alert / orbuni_team_alert_v2 (sent to the team).
// Meta rule: a variable may not start or end the message, so every body ends with fixed text.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const sb = () => createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false } });
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const SID = (Deno.env.get("TWILIO_ACCOUNT_SID") ?? "").trim();
const TOKEN = (Deno.env.get("TWILIO_AUTH_TOKEN") ?? "").trim();
const CRON = (Deno.env.get("ORB_CRON_SECRET") ?? "").trim();
const AUTH = { Authorization: "Basic " + btoa(SID + ":" + TOKEN) };
const PORTAL = "https://myorbuni.com/app/";

type Btn = { title: string; id?: string; url?: string };
export const TEMPLATES: { key: string; category: "UTILITY" | "MARKETING"; body: string; vars?: Record<string, string>; quick?: Btn[]; link?: Btn }[] = [
  { key: "orbuni_welcome", category: "UTILITY",
    body: "Hello {{1}}, thank you for contacting Orbuni. We help international students apply to universities in Türkiye, Northern Cyprus and Germany. Reply to this message with your question and our team will help you." },
  // sent once to registered students and recent WhatsApp contacts, so they save the new number (wa-followups "newnumber")
  { key: "orbuni_new_number", category: "UTILITY",
    body: "Hello {{1}}, this is Orbuni. This is our new WhatsApp number for your application updates and messages from your counsellor. Please save it, and reply here any time if you need help." },
  { key: "orbuni_team_reply", category: "UTILITY",
    body: "Hello {{1}}, this is the Orbuni team following up on your message. Reply here and we will continue where we left off." },
  { key: "orbuni_application_update", category: "UTILITY",
    body: "Hello {{1}},\n\nThere is an update on your application.\n\n*{{2}}*\n{{3}}\n\nYour counsellor is following your file. Tap the button below to see the details.",
    vars: { "1": "Aisha", "2": "Istinye University: offer received", "3": "Your offer letter is ready in your portal." },
    link: { title: "Open my portal", url: PORTAL } },
  { key: "orbuni_partner_update", category: "UTILITY",
    body: "Hello {{1}},\n\nThere is an update on one of your students.\n\n*{{2}}*\n{{3}}\n\nTap the button below to open the full file.",
    vars: { "1": "Lagos Study Hub", "2": "Aisha Bello: offer received", "3": "Istinye University sent the offer letter." },
    link: { title: "Open partner portal", url: PORTAL } },
  { key: "orbuni_documents_needed", category: "UTILITY",
    body: "Hello {{1}}, your Orbuni application is waiting for one or more documents. Please upload them in your Orbuni portal under Documents so we can send your file to the university. Reply here if you need help." },
  { key: "orbuni_documents_needed_btn", category: "UTILITY",
    body: "Hello {{1}}, your Orbuni application is waiting for one or more documents. Please upload them under Documents so we can send your file to the university.",
    link: { title: "Upload documents", url: PORTAL } },
  { key: "orbuni_offer_ready", category: "UTILITY",
    body: "Hello {{1}}, there is an update on your university application. Please open your Orbuni portal to see it, and reply here if you have any questions." },
  { key: "orbuni_offer_ready_btn", category: "UTILITY",
    body: "Hello {{1}}, there is an update on your university application. Tap the button below to see it, and reply here if you have any questions.",
    link: { title: "See the update", url: PORTAL } },
  { key: "orbuni_payment_received", category: "UTILITY",
    body: "Hello {{1}}, thank you. We have received your payment of {{2}} for {{3}}. Your receipt has been sent to your email and is also in your Orbuni portal.",
    vars: { "1": "Aisha", "2": "$250.00", "3": "the Standard package" } },
  { key: "orbuni_checkin_btn", category: "MARKETING",
    body: "Hello {{1}}, this is Orbuni. Are you still planning to study abroad? Choose an option below and we will help with your next step.",
    quick: [{ title: "Yes, still planning", id: "YES" }, { title: "Maybe later", id: "LATER" }, { title: "Stop messages", id: "STOP" }] },
  { key: "orbuni_quiz_followup_btn", category: "MARKETING",
    body: "Hello {{1}}, thank you for completing the Orbuni study assessment. Would you like a counsellor to help you choose a university?",
    quick: [{ title: "Yes, help me", id: "YES" }, { title: "Not now", id: "LATER" }, { title: "Stop messages", id: "STOP" }] },
  { key: "orbuni_team_alert_v2", category: "UTILITY",
    body: "*Orbuni team alert*\n\n*{{1}}*\n{{2}}\n\nWho: {{3}}\nNext step: {{4}}\n\nThis alert was sent automatically by the Orbuni system.",
    vars: { "1": "A WhatsApp chat needs a reply", "2": "A student asked about their application.", "3": "Aisha Bello", "4": "Reply in the WhatsApp inbox" },
    link: { title: "Open team portal", url: PORTAL } },
  { key: "orbuni_staff_alert", category: "UTILITY",
    body: "Orbuni team alert: {{1}}. Details: {{2}}. Please open the Orbuni portal to follow up.",
    vars: { "1": "Call booked with Aisha Bello", "2": "Monday 14:00 Türkiye time" } },
];

function typesFor(t: typeof TEMPLATES[number]) {
  if (t.quick) return { "twilio/quick-reply": { body: t.body, actions: t.quick.map((q) => ({ title: q.title, id: q.id || q.title })) } };
  if (t.link) return { "twilio/call-to-action": { body: t.body, actions: [{ type: "URL", title: t.link.title, url: t.link.url }] } };
  return { "twilio/text": { body: t.body } };
}
async function tw(url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { ...AUTH, ...(init.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}

Deno.serve(async (req) => {
  if (!CRON || (req.headers.get("x-orb-secret") || "") !== CRON) return json(403, { error: "forbidden" });
  const db = sb();
  const { data: rows } = await db.from("wa_templates").select("*");
  const have: Record<string, any> = {};
  for (const r of rows || []) have[r.key] = r;
  const report: any[] = [];
  for (const t of TEMPLATES) {
    let row = have[t.key];
    // 1. create the content in Twilio once
    if (!row?.content_sid) {
      const c = await tw("https://content.twilio.com/v1/Content", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendly_name: t.key, language: "en", variables: t.vars || { "1": "Aisha" }, types: typesFor(t) }) });
      if (!c.ok) { report.push({ key: t.key, step: "create", error: c.j.message || c.status }); continue; }
      row = { key: t.key, content_sid: c.j.sid, approval: "not_submitted", body: t.body, meta_name: t.key };
      await db.from("wa_templates").upsert({ ...row, next_sid: null, next_approval: null, updated_at: new Date().toISOString() });
    }
    // 2. submit to Meta once
    if (row.approval === "not_submitted") {
      const s = await tw(`https://content.twilio.com/v1/Content/${row.content_sid}/ApprovalRequests/whatsapp`, { method: "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: t.key, category: t.category }) });
      if (!s.ok) { report.push({ key: t.key, step: "submit", error: s.j.message || s.status }); continue; }
      row.approval = "received";
      await db.from("wa_templates").update({ approval: "received", updated_at: new Date().toISOString() }).eq("key", t.key);
    }
    // 3. read Meta's decision
    const a = await tw(`https://content.twilio.com/v1/Content/${row.content_sid}/ApprovalRequests`);
    const st = String(a.j?.whatsapp?.status || row.approval || "").toLowerCase();
    const why = a.j?.whatsapp?.rejection_reason || null;
    if (st && st !== row.approval) await db.from("wa_templates").update({ approval: st, updated_at: new Date().toISOString() }).eq("key", t.key);
    report.push({ key: t.key, approval: st, ...(why ? { why } : {}) });
  }
  return json(200, { templates: report });
});
