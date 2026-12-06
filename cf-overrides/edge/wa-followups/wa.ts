// Orbuni WhatsApp: the sending helpers wa-followups needs (a trimmed copy of the shared wa.ts; the AI agent lives in
// wa-webhook's copy). Secrets: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM.
import { createClient } from "jsr:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) ?? "").trim();
const SUPABASE_URL = env("SUPABASE_URL");
const SERVICE_KEY = env("SUPABASE_SERVICE_ROLE_KEY");
const TW_SID = env("TWILIO_ACCOUNT_SID");
const TW_TOKEN = env("TWILIO_AUTH_TOKEN");
const WA_FROM = env("TWILIO_WHATSAPP_FROM") || "whatsapp:+14437025942";
const WEBHOOK_URL = "https://ytsebzdykfeiiuxbdtvr.supabase.co/functions/v1/wa-webhook";
const PORTAL = "https://myorbuni.com";

export const sb = () => createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
export function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

type SendOpts = { body?: string; contentSid?: string; vars?: Record<string, string> };
async function twilioSend(toE164: string, o: SendOpts): Promise<{ ok: boolean; sid?: string; status?: string; error?: string }> {
  const form = new URLSearchParams({ From: WA_FROM, To: "whatsapp:" + toE164, StatusCallback: WEBHOOK_URL });
  if (o.contentSid) { form.set("ContentSid", o.contentSid); if (o.vars) form.set("ContentVariables", JSON.stringify(o.vars)); }
  else form.set("Body", (o.body || "").slice(0, 1600));
  try {
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TW_SID}/Messages.json`, {
      method: "POST", headers: { Authorization: "Basic " + btoa(TW_SID + ":" + TW_TOKEN), "Content-Type": "application/x-www-form-urlencoded" }, body: form });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, error: `${j.code || r.status}: ${j.message || "Twilio refused the message"}` };
    return { ok: true, sid: j.sid, status: j.status };
  } catch (e) { return { ok: false, error: "couldn't reach Twilio: " + String(e).slice(0, 120) }; }
}

// Sends and records one outgoing message.
export async function sendAndLog(db: ReturnType<typeof sb>, contact: { id: string; phone: string },
  o: SendOpts & { author: "ai" | "staff" | "system" | "template"; templateKey?: string | null; preview?: string }) {
  const res = await twilioSend(contact.phone, o);
  const text = o.body ?? o.preview ?? (o.templateKey ? `[template: ${o.templateKey}]` : "");
  const { data } = await db.from("wa_messages").insert({
    contact_id: contact.id, direction: "out", author: o.author, body: text, template_key: o.templateKey || null,
    twilio_sid: res.sid || null, status: res.ok ? (res.status || "queued") : "failed", error: res.ok ? null : res.error,
  }).select("id").single();
  await db.from("wa_contacts").update({ last_message_at: new Date().toISOString(), last_preview: text.slice(0, 120) }).eq("id", contact.id);
  return { ...res, id: data?.id };
}

// Tells the team through the portal's own alerts (bell + push + email). Not repeated within windowMin minutes.
export async function alertStaff(db: ReturnType<typeof sb>, subject: string, body: string, contactId: string | null, windowMin = 60) {
  let q = db.from("notifications").select("id").eq("kind", "whatsapp_handoff").eq("title", subject)
    .gte("created_at", new Date(Date.now() - windowMin * 60e3).toISOString()).limit(1);
  q = contactId ? q.eq("entity_id", contactId) : q.is("entity_id", null);
  const { data: dup } = await q;
  if (dup && dup.length) return;
  await db.rpc("wa_notify_team", { p_contact: contactId, p_title: subject, p_body: (body + "\n\nOpen the WhatsApp inbox: " + PORTAL + "/#portal=admin:wa").slice(0, 1500) });
}
