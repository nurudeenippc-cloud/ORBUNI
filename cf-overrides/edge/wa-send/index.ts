// myORBUNI WhatsApp: what the WhatsApp app in the team portal calls when a team member acts.
// POST (signed-in team only) with one of:
//   { action:"reply",    contact_id, body, reply_to }       free text (only within 24h of their last message); reply_to = the message it answers
//   { action:"template", contact_id | phone, key, vars }    an approved message (works any time; starts a new chat)
//   { action:"ai",       contact_id, on:true|false }        the AI answers here, or a person does
//   { action:"resolve",  contact_id }                       done with the handover, the AI may answer again
//   { action:"read",     contact_id }                       clear the unread count
//   { action:"media",    contact_id, path, type, name }     a file the browser put in wa-media/out/<contact>/
//   { action:"typing",   contact_id }                       "typing" on their phone while a team member writes
//   { action:"library",  contact_id, key }                  a video / picture / PDF from public.wa_media
// 22 Dec 2026: only people who may see a chat may act in it (admins: all; everyone else: their own students).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { sb, json, CORS, e164, sendAndLog, sendRich, signedUrl, twilioTyping, SUPABASE_URL, ANON_KEY } from "../wa-webhook/wa.ts";

const DAY = 24 * 3600 * 1000;
const STOPPED = "They asked us to stop. You can write again when they send START.";
const LATE = "Their last message is more than 24 hours old, so WhatsApp only takes an approved message now.";
const NO = "WhatsApp did not accept it. Try again in a minute.";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { error: "POST only" });
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json(401, { error: "Please sign in first." });

  const asUser = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await asUser.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) return json(401, { error: "Please sign in first." });
  const { data: staff } = await asUser.rpc("is_staff");
  if (!staff) return json(403, { error: "This is only for the myORBUNI team." });

  let b: any;
  try { b = await req.json(); } catch { return json(400, { error: "Something was missing. Try again." }); }
  const db = sb();
  const action = String(b.action || "");
  const { data: all } = await asUser.rpc("staff_can", { p_section: "wa" });

  let contact: any = null;
  if (b.contact_id) {
    if (!all) {
      const { data: mine } = await asUser.rpc("wa_contact_mine", { p_contact: b.contact_id });
      if (!mine) return json(403, { error: "This chat belongs to another counsellor." });
    }
    contact = (await db.from("wa_contacts").select("*").eq("id", b.contact_id).maybeSingle()).data;
    if (!contact) return json(404, { error: "This chat was not found." });
  }
  if (["read", "ai", "resolve", "reply", "media", "typing", "library"].includes(action) && !contact) return json(400, { error: "Pick a chat first." });

  const open = () => !!contact?.last_inbound_at && Date.now() - Date.parse(contact.last_inbound_at) <= DAY;
  const answered = () => db.from("wa_contacts").update({ unread: 0, assigned_to: contact.assigned_to || uid }).eq("id", contact.id);

  if (action === "typing") {
    if (contact.opted_out || !open()) return json(200, { ok: false });
    const { data: m } = await db.from("wa_messages").select("twilio_sid").eq("contact_id", contact.id).eq("direction", "in")
      .not("twilio_sid", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (m?.twilio_sid) await twilioTyping(m.twilio_sid);
    return json(200, { ok: !!m?.twilio_sid });
  }
  if (action === "read") { await db.from("wa_contacts").update({ unread: 0 }).eq("id", contact.id); return json(200, { ok: true }); }
  if (action === "ai") { await db.from("wa_contacts").update({ ai_on: !!b.on }).eq("id", contact.id); return json(200, { ok: true, ai_on: !!b.on }); }
  if (action === "resolve") {
    await db.from("wa_contacts").update({ needs_human: false, handoff_reason: null, handoff_at: null, held_ack_at: null, unread: 0, resolved_at: new Date().toISOString() }).eq("id", contact.id);
    return json(200, { ok: true });
  }

  // from here on something is really sent: never while sending is paused, never after STOP
  if (["reply", "media", "library", "template"].includes(action)) {
    const { data: g } = await db.from("wa_guard_state").select("all_paused,manual_pause").limit(1).maybeSingle();
    if (g?.all_paused || g?.manual_pause) return json(409, { error: "Sending is paused to protect our number." });
    if (contact?.opted_out) return json(409, { error: STOPPED });
    if (action !== "template" && !open()) return json(409, { error: LATE, needs_template: true });
  }

  if (action === "reply") {
    const text = String(b.body || "").trim();
    if (!text) return json(400, { error: "Write a message first." });
    if (text.length > 1500) return json(400, { error: "This message is too long for WhatsApp. Send it in two parts." });
    /* answering one exact message: our provider can't attach WhatsApp's own quote to what a business sends, so the message
       is quoted as text on their phone ("> ..." is drawn as a quote there) and as a real reply in our app */
    let q: any = null;
    if (/^[0-9a-f-]{36}$/i.test(String(b.reply_to || ""))) q = (await db.from("wa_messages").select("id,body,media").eq("id", b.reply_to).eq("contact_id", contact.id).maybeSingle()).data;
    const said = q ? (String(q.body || "").replace(/^>.*\n+/gm, "").replace(/\s+/g, " ").trim() || (/image/.test(q.media?.[0]?.type || "") ? "Photo" : /audio/.test(q.media?.[0]?.type || "") ? "Voice message" : "File")) : "";
    const r = await sendAndLog(db, contact, { author: "staff", staffId: uid, body: q ? "> " + (said.length > 120 ? said.slice(0, 117) + "..." : said) + "\n\n" + text : text });
    if (q && r.id) await db.from("wa_messages").update({ body: text, reply_to: q.id }).eq("id", r.id);
    if (q) await db.from("wa_contacts").update({ last_preview: ("You: " + text).slice(0, 120) }).eq("id", contact.id);
    await answered();
    return r.ok ? json(200, { ok: true, id: r.id }) : json(502, { error: NO, detail: r.error });
  }
  if (action === "library") {
    const { data: m } = await db.from("wa_media").select("key,kind,url,caption").eq("key", String(b.key || "")).eq("active", true).maybeSingle();
    if (!m) return json(404, { error: "That one is no longer available." });
    const caption = String(b.caption ?? m.caption ?? "").trim().slice(0, 1000);
    const r = await sendRich(db, contact, { author: "staff", staffId: uid, body: caption, media: { key: m.key, kind: m.kind, url: m.url } });
    await answered();
    return r.ok ? json(200, { ok: true, id: r.id }) : json(502, { error: NO, detail: r.error });
  }
  if (action === "media") {
    const path = String(b.path || ""), type = String(b.type || "application/octet-stream").slice(0, 80);
    if (!/^out\/[\w\-./]+$/.test(path) || path.includes("..") || path.split("/")[1] !== contact.id) return json(400, { error: "That file can't be sent." });
    const url = await signedUrl(db, path, 3600);
    if (!url) return json(400, { error: "The file did not arrive. Try again." });
    const r = await sendAndLog(db, contact, { author: "staff", staffId: uid, body: String(b.caption || "").trim(), mediaUrls: [url], media: [{ path, type, name: String(b.name || "").slice(0, 120) }] });
    await answered();
    return r.ok ? json(200, { ok: true, id: r.id }) : json(502, { error: NO, detail: r.error });
  }
  if (action === "template") {
    const key = String(b.key || "");
    const { data: t } = await db.from("wa_templates").select("*").eq("key", key).maybeSingle();
    if (!t?.content_sid) return json(400, { error: "That message was not found." });
    if (t.approval !== "approved") return json(409, { error: "WhatsApp has not approved this message yet." });
    if (!contact) {
      const phone = e164(String(b.phone || ""));
      if (phone.length < 9) return json(400, { error: "Type the full number with its country code, like +234." });
      const { data: f } = await asUser.rpc("wa_find", { p_phone: phone });
      if (!f?.ok) return json(403, { error: "This chat belongs to another counsellor." });
      contact = f.id ? (await db.from("wa_contacts").select("*").eq("id", f.id).maybeSingle()).data : null;
      if (!contact) {
        const { data: ctx } = await db.rpc("wa_person_context", { p_phone: phone });
        contact = (await db.from("wa_contacts").insert({ phone, wa_name: b.name || f.name || null, profile_id: ctx?.profile_id || null, lead_id: ctx?.lead_id || null, assigned_to: uid }).select("*").single()).data;
      }
      if (contact?.opted_out) return json(409, { error: STOPPED });
    }
    // one approved message a day to a person who has not answered: more than that costs us our number
    if (!open()) {
      const { count } = await db.from("wa_messages").select("id", { count: "exact", head: true }).eq("contact_id", contact.id).eq("direction", "out").eq("author", "template")
        .not("staff_id", "is", null).neq("status", "failed").gte("created_at", new Date(Date.now() - DAY).toISOString());
      if (count) return json(409, { error: "An approved message already went out today. Wait for their answer, or call them." });
    }
    const vars: Record<string, string> = {};
    for (const [k, v] of Object.entries(b.vars || {})) if (/^\d$/.test(k)) vars[k] = String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
    let preview = String(t.body || "");
    for (const [k, v] of Object.entries(vars)) preview = preview.split(`{{${k}}}`).join(v);
    if (/\{\{\d\}\}/.test(preview)) return json(400, { error: "Fill in every line first." });
    const r = await sendAndLog(db, contact, { author: "template", staffId: uid, contentSid: t.content_sid, vars, templateKey: key, preview });
    return r.ok ? json(200, { ok: true, id: r.id, contact_id: contact.id }) : json(502, { error: NO, detail: r.error });
  }
  return json(400, { error: "Something was missing. Try again." });
});
