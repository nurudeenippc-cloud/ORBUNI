// Orbuni WhatsApp — shared by wa-webhook and wa-send (copied into each function
// folder on deploy). Twilio does the WhatsApp side; Claude writes the replies.
// Secrets: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM, ANTHROPIC_API_KEY
// Staff alerts go through the portal notifications (send-alerts: bell, push, email).
import { createClient } from "jsr:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) ?? "").trim();
export const SUPABASE_URL = env("SUPABASE_URL");
export const SERVICE_KEY = env("SUPABASE_SERVICE_ROLE_KEY");
export const ANON_KEY = env("SUPABASE_ANON_KEY");
const TW_SID = env("TWILIO_ACCOUNT_SID");
const TW_TOKEN = env("TWILIO_AUTH_TOKEN");
export const WA_FROM = env("TWILIO_WHATSAPP_FROM") || "whatsapp:+14437025942";
const ANTHROPIC_KEY = env("ANTHROPIC_API_KEY");
const BACKUP = "backup", BACKUP_URL = "https://orbuni-ai.orbuni.workers.dev/", BACKUP_KEY = env("ORB_CRON_SECRET");
export const WEBHOOK_URL = "https://ytsebzdykfeiiuxbdtvr.supabase.co/functions/v1/wa-webhook";
const PORTAL = "https://myorbuni.com";

export const sb = () => createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
export function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });
}

// "+234 801-234 5678", "whatsapp:+2348012345678" → "+2348012345678"
export function e164(raw: string): string {
  const s = String(raw || "").replace(/^whatsapp:/i, "").trim();
  const d = s.replace(/\D/g, "");
  return d ? "+" + d : "";
}

// ---------------------------------------------------------------- Twilio
// Twilio's X-Twilio-Signature: base64(HMAC-SHA1(token, url + each param name+value, names sorted)).
export async function twilioSignature(token: string, url: string, params: Record<string, string>): Promise<string> {
  const data = url + Object.keys(params).sort().map((k) => k + params[k]).join("");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(token), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)));
  return btoa(String.fromCharCode(...mac));
}
// Same-length strings compared without an early exit, so timing says nothing about the signature.
export function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
export async function twilioValid(req: Request, params: Record<string, string>): Promise<boolean> {
  const sig = req.headers.get("x-twilio-signature") || "";
  if (!sig || !TW_TOKEN) return false;
  return sameText(await twilioSignature(TW_TOKEN, WEBHOOK_URL, params), sig);
}

type SendOpts = { body?: string; contentSid?: string; vars?: Record<string, string>; mediaUrls?: string[] };
export async function twilioSend(toE164: string, o: SendOpts): Promise<{ ok: boolean; sid?: string; status?: string; error?: string }> {
  const form = new URLSearchParams({ From: WA_FROM, To: "whatsapp:" + toE164, StatusCallback: WEBHOOK_URL });
  if (o.contentSid) {
    form.set("ContentSid", o.contentSid);
    if (o.vars) form.set("ContentVariables", JSON.stringify(o.vars));
  } else {
    form.set("Body", (o.body || "").slice(0, 1600));
    for (const u of o.mediaUrls || []) form.append("MediaUrl", u);
  }
  try {
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TW_SID}/Messages.json`, {
      method: "POST",
      headers: { Authorization: "Basic " + btoa(TW_SID + ":" + TW_TOKEN), "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, error: `${j.code || r.status}: ${j.message || "Twilio refused the message"}` };
    return { ok: true, sid: j.sid, status: j.status };
  } catch (e) {
    return { ok: false, error: "couldn't reach Twilio: " + String(e).slice(0, 120) };
  }
}

// Shows "typing…" in the student's WhatsApp (and marks their message as read) while
// the reply is being written. Lasts until the reply arrives or about 25 seconds.
export async function twilioTyping(messageSid: string) {
  try {
    const r = await fetch("https://messaging.twilio.com/v2/Indicators/Typing.json", {
      method: "POST",
      headers: { Authorization: "Basic " + btoa(TW_SID + ":" + TW_TOKEN), "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ messageId: messageSid, channel: "whatsapp" }),
    });
    if (!r.ok) console.warn("typing indicator", r.status, (await r.text()).slice(0, 160));
  } catch (e) { console.warn("typing indicator", String(e)); }
}

// Sends and records one outgoing message. Returns the stored row id.
export async function sendAndLog(
  db: ReturnType<typeof sb>,
  contact: { id: string; phone: string },
  o: SendOpts & { author: "ai" | "staff" | "system" | "template"; staffId?: string | null; templateKey?: string | null; preview?: string; media?: unknown[] | null; buttons?: unknown[] | null },
) {
  const res = await twilioSend(contact.phone, o);
  const text = o.body ?? o.preview ?? (o.templateKey ? `[template: ${o.templateKey}]` : "");
  const { data } = await db.from("wa_messages").insert({
    contact_id: contact.id, direction: "out", author: o.author, staff_id: o.staffId || null,
    body: text, template_key: o.templateKey || null, media: o.media || null, buttons: o.buttons || null,
    twilio_sid: res.sid || null, status: res.ok ? (res.status || "queued") : "failed", error: res.ok ? null : res.error,
  }).select("id").single();
  await db.from("wa_contacts").update({
    last_message_at: new Date().toISOString(),
    last_preview: (o.author === "ai" ? "AI: " : o.author === "staff" ? "You: " : "") + (text || (o.media?.length ? "[file]" : "")).slice(0, 120),
  }).eq("id", contact.id);
  return { ...res, id: data?.id };
}

// ---------------------------------------------------------------- buttons
// Inside the 24-hour window a message can carry up to 3 answer buttons, or one link
// button (WhatsApp won't mix the two). Each text + buttons is a Twilio "content"
// object; it is created once and reused (public.wa_content_cache). No Meta approval
// is needed for these in-session messages.
export const LINKS: Record<string, { title: string; url: string }> = {
  assessment: { title: "Free assessment", url: "https://myorbuni.com/#start" },
  portal: { title: "Open my portal", url: "https://myorbuni.com/" },
  programmes: { title: "Find a programme", url: "https://myorbuni.com/#progs" },
  scholarships: { title: "Scholarships", url: "https://myorbuni.com/scholarships/" },
  full_places: { title: "100% places", url: "https://myorbuni.com/#schol" },
  housing: { title: "Student housing", url: "https://myorbuni.com/housing/" },
  webinar: { title: "Save my free seat", url: "https://myorbuni.com/webinar" },
  quiz: { title: "Start the assessment", url: "https://myorbuni.com/quiz" },
};
// "seat" is the person's own webinar seat page (where VIP is bought); its url comes from their file.
export type Btn = { title: string; url: string };
async function sha(t: string) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
  return Array.from(d).map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function buttonContent(db: ReturnType<typeof sb>, body: string, quick: string[], link: string | Btn | null, mediaUrl: string | null = null): Promise<string | null> {
  const text = body.trim().slice(0, 1000);
  const L: Btn | null = typeof link === "string" ? (LINKS[link] || null) : link;
  let types: Record<string, unknown>, kind: string;
  if (mediaUrl && (L || quick.length)) {
    // one bubble: the video (or image / PDF) on top, the text, then the buttons
    kind = "card";
    types = { "twilio/card": { title: text, media: [mediaUrl],
      actions: L ? [{ type: "URL", title: L.title, url: L.url }] : quick.map((q) => ({ type: "QUICK_REPLY", title: q, id: q.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 60) || "reply" })) } };
  } else if (L) {
    kind = "cta";
    types = { "twilio/call-to-action": { body: text, actions: [{ type: "URL", title: L.title, url: L.url }] },
      "twilio/text": { body: text + "\n" + L.url } };
  } else if (quick.length) {
    kind = "quick";
    types = { "twilio/quick-reply": { body: text, actions: quick.map((q) => ({ title: q, id: q.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 60) || "reply" })) },
      "twilio/text": { body: text } };
  } else return null;
  const hash = await sha(JSON.stringify(types));
  const { data: hit } = await db.from("wa_content_cache").select("content_sid").eq("hash", hash).maybeSingle();
  if (hit?.content_sid) return hit.content_sid;
  try {
    const r = await fetch("https://content.twilio.com/v1/Content", {
      method: "POST",
      headers: { Authorization: "Basic " + btoa(TW_SID + ":" + TW_TOKEN), "Content-Type": "application/json" },
      body: JSON.stringify({ friendly_name: "orb_" + kind + "_" + hash.slice(0, 12), language: "en", types }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.sid) { console.warn("button content", r.status, JSON.stringify(j).slice(0, 200)); return null; }
    await db.from("wa_content_cache").upsert({ hash, content_sid: j.sid, kind });
    return j.sid;
  } catch (e) { console.warn("button content", String(e)); return null; }
}
// Tidy what the model suggested: at most 3 distinct buttons, each 1–20 characters.
export function cleanButtons(b: unknown): string[] {
  const out: string[] = [];
  for (const x of Array.isArray(b) ? b : []) {
    const f = String(x || "").replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();
    // WhatsApp allows 20 characters: cut at a word, never mid-word ("Yes, arrange a meeti" -> "Yes, arrange a")
    let t = f.length <= 20 ? f : f.slice(0, 21).replace(/\s+\S*$/, "").replace(/[,;:\-–]+$/, "").trim();
    if (!t || t.length > 20) t = f.slice(0, 20).trim();
    if (t && !out.some((o) => o.toLowerCase() === t.toLowerCase())) out.push(t);
    if (out.length === 3) break;
  }
  return out;
}

// ---------------------------------------------------------------- rich messages
// Text + optional video/image/PDF + optional buttons (3 answers, or 1 link), in one bubble when
// WhatsApp allows it. If Twilio refuses the combined card, it falls back to the file first and
// the text with its buttons right after, so the student always gets everything.
export type Media = { key: string; kind: string; url: string; title?: string };
const MIME: Record<string, string> = { video: "video/mp4", image: "image/jpeg", pdf: "application/pdf" };
export async function sendRich(db: ReturnType<typeof sb>, contact: { id: string; phone: string },
  o: { author: "ai" | "staff" | "system"; body: string; quick?: string[]; link?: Btn | null; media?: Media | null; staffId?: string | null }) {
  const quick = o.quick || [], link = o.link || null, m = o.media || null;
  const btnLog = link ? [{ type: "url", title: link.title, url: link.url }] : quick.map((t) => ({ type: "reply", title: t }));
  const mediaLog = m ? [{ type: MIME[m.kind] || "application/octet-stream", url: m.url, name: m.key }] : null;
  if (m && (link || quick.length)) {
    const csid = await buttonContent(db, o.body, quick, link, m.url);
    if (csid) {
      const r = await sendAndLog(db, contact, { author: o.author, staffId: o.staffId, contentSid: csid, body: o.body, media: mediaLog, buttons: btnLog });
      if (r.ok) return r;
    }
    // fallback: the file, then the text with its buttons
    await sendAndLog(db, contact, { author: o.author, staffId: o.staffId, body: "", mediaUrls: [m.url], media: mediaLog });
    await new Promise((r) => setTimeout(r, 2500));       // let the file land first
    return sendRich(db, contact, { ...o, media: null });
  }
  if (m) return sendAndLog(db, contact, { author: o.author, staffId: o.staffId, body: o.body, mediaUrls: [m.url], media: mediaLog });
  if (link || quick.length) {
    const csid = await buttonContent(db, o.body, quick, link);
    if (csid) return sendAndLog(db, contact, { author: o.author, staffId: o.staffId, contentSid: csid, body: o.body, buttons: btnLog });
  }
  return sendAndLog(db, contact, { author: o.author, staffId: o.staffId, body: o.body + (link && o.body.indexOf(link.url) < 0 ? "\n" + link.url : "") });
}

// ---------------------------------------------------------------- staff alert
// Tells every team member through the portal's own alerts (bell + phone push +
// email, sent by send-alerts within ~2 minutes). The same alert is not repeated
// for the same chat within `windowMin` minutes.
export async function alertStaff(db: ReturnType<typeof sb>, subject: string, body: string, contactId: string | null, windowMin = 60) {
  let q = db.from("notifications").select("id").eq("kind", "whatsapp_handoff").eq("title", subject)
    .gte("created_at", new Date(Date.now() - windowMin * 60e3).toISOString()).limit(1);
  q = contactId ? q.eq("entity_id", contactId) : q.is("entity_id", null);
  const { data: dup } = await q;
  if (dup && dup.length) return;
  await db.rpc("wa_notify_team", { p_contact: contactId, p_title: subject, p_body: (body + "\n\nOpen the WhatsApp inbox: " + PORTAL + "/#portal=admin:wa").slice(0, 1500) });
}

// ---------------------------------------------------------------- files
// Copies a file a student sent (Twilio keeps it behind our account login) into
// our private storage, so the portal can show it and it never expires.
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf",
  "audio/ogg": "ogg", "audio/mpeg": "mp3", "audio/mp4": "m4a", "video/mp4": "mp4", "text/vcard": "vcf" };
export async function storeIncomingMedia(db: ReturnType<typeof sb>, contactId: string, sid: string, items: { url: string; type: string }[]) {
  const out: { path?: string; type: string; url?: string; name?: string }[] = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    try {
      const r = await fetch(it.url, { headers: { Authorization: "Basic " + btoa(TW_SID + ":" + TW_TOKEN) } });
      if (!r.ok) throw new Error("download " + r.status);
      const type = (r.headers.get("content-type") || it.type || "application/octet-stream").split(";")[0];
      const path = `in/${contactId}/${sid}-${i}.${EXT[type] || "bin"}`;
      const up = await db.storage.from("wa-media").upload(path, new Uint8Array(await r.arrayBuffer()), { contentType: type, upsert: true });
      if (up.error) throw up.error;
      out.push({ path, type });
    } catch (e) {
      console.error("media copy failed", String(e));
      out.push({ type: it.type, url: it.url });          // keep Twilio's link as a fallback
    }
  }
  return out;
}
export async function signedUrl(db: ReturnType<typeof sb>, path: string, seconds = 3600) {
  const { data } = await db.storage.from("wa-media").createSignedUrl(path, seconds);
  return data?.signedUrl || null;
}

// ---------------------------------------------------------------- the AI agent
const MODELS = [env("WA_AGENT_MODEL"), "claude-sonnet-5-5", "claude-sonnet-4-5", "claude-haiku-4-5-20251001"].filter((m, i, a) => m && a.indexOf(m) === i);
let GOOD_MODEL = "";

const RULES = `You are the WhatsApp assistant for myORBUNI. You reply to students and parents on myORBUNI's WhatsApp number. You are an AI assistant, and if anyone asks, you say so honestly; the myORBUNI admissions team (real counsellors) is behind you and steps in whenever a person is needed.

ABOUT ORBUNI
- myORBUNI is a university search and application platform serving students worldwide. The team works online; do not describe it as a "remote team". If someone wants to meet in person, offer to arrange it. Students from Africa and around the world compare 3,000+ programmes at 49 partner universities in Türkiye, Northern Cyprus, the UAE, Germany, Egypt and Russia, apply free with a dedicated counsellor, and get support with scholarships, admission, visa preparation, student housing and arrival.
- Applications go to universities through myORBUNI's official university partner channels. Never name any partner platform or third-party company, never describe myORBUNI as small, new or "two people", and never give staff names; say "the myORBUNI team" or "your counsellor".
- Start here: https://myorbuni.com/#start — a short video, then a free 2-minute assessment (eight honest questions) that tells the student which path fits them. The student portal (track the application, upload documents, message the counsellor) is https://myorbuni.com
- Applying is FREE: searching, comparing, choosing programmes and applying cost nothing, and every student gets a dedicated counsellor. Tuition is always paid straight to the university, never to myORBUNI.
- Optional services after the offer letter (full management of the file, visa preparation, airport pickup, arrival and registration support) are chosen inside the student portal, where what each includes and costs is shown in writing before anyone pays. Do NOT quote package names or prices in chat. If someone asks "how much do you charge", say applying is free and that if they want extra help after their offer, the options and prices are shown in their portal before they decide; if they insist on a number, offer a free call with a counsellor (send the assessment link) instead of quoting.
- Payment: only through the secure checkout on myorbuni.com (card, transfer and local methods such as M-Pesa and Nigerian bank options). Tuition and deposits are ALWAYS paid directly to the university, never to a person.
- Fees we show are the university's published fee; the scholarship shown is the one the student actually gets once the university confirms it in writing. Never invent fees, scholarships, deadlines or guarantees.
- Refunds follow the Student Service Agreement the student accepted in the portal before paying. Do not quote refund percentages; any refund or cancellation request is handed over to the team (see HAND OVER). Masterclass ($10): full refund within 7 days.
- Safety: never ask for or accept money, card details, passwords or documents over WhatsApp. Documents are uploaded only inside the portal. If someone claims to be myORBUNI and asks for money elsewhere, it is a scam.

THE FREE LIVE WEBINAR (Scholarship 1.0)
- A free live masterclass: "How international students win 25% to 100% scholarships at universities in Türkiye". Saturday 6 February 2027, 16:00 WAT (18:00 Türkiye), about 90 minutes, live Q&A, replay. Register: https://myorbuni.com/webinar
- Every live session has invited guests: representatives (admissions and scholarship staff) from partner universities and academic experts (lecturers, researchers), alongside the myORBUNI team, so students can ask the people who decide. The guest line-up is shared with registered seats before the day; never name a guest or a university that is attending.
- After registering, each person gets a personal seat link (by email and WhatsApp) with the countdown, calendar buttons and, on the day, the join button (it opens 15 minutes before the start). Lost the link? Register again with the same email and it is sent again.
- Optional VIP seat, $10 one payment: the Scholarship Masterclass straight away, a free ticket to the myORBUNI Istanbul Meetup (a one-day, in-person event in Istanbul with the myORBUNI team and students from all over the world: food and drinks, networking, games with prizes worth thousands of Turkish lira, and honest talk about life, jobs and opportunities for international students in Türkiye; the date and venue are not announced yet and go to VIPs first, so never invent them; travel to Istanbul is not included and prizes follow the event rules), the replay for life (free seats keep it 3 days), their question answered first, 48-hour early access to 100% scholarship places, and the private VIP WhatsApp group. Free seats get the free webinar WhatsApp group. Both group links are on the seat page.
- Good moments to invite people: anyone asking about scholarships, "100% scholarship", or who is not ready to apply yet. After the webinar, send people to the 2-minute assessment: https://myorbuni.com/quiz
- If someone asks to be added to a WhatsApp group: the group link is on their seat page (free or VIP); you cannot add people yourself.

USEFUL LINKS (send the exact link; never make up a link)
- Assessment / start an application: https://myorbuni.com/#start
- Find a programme and its fee: https://myorbuni.com/#progs  · Universities: https://myorbuni.com/universities/  · By subject: https://myorbuni.com/study/
- Free live webinar: https://myorbuni.com/webinar  · After the webinar: https://myorbuni.com/quiz
- Is it free? https://myorbuni.com/pricing/  · About myORBUNI: https://myorbuni.com/about/
- Scholarship discounts (25–75%): https://myorbuni.com/scholarships/  · 100% scholarship places, each with its full one-off price: https://myorbuni.com/#schol
- How scholarships really work: https://myorbuni.com/articles/how-turkish-scholarships-work/  · Visa guide: https://myorbuni.com/articles/nigerian-student-visa-refusals/  · Real costs: https://myorbuni.com/articles/what-turkiye-actually-costs/  · IELTS: https://myorbuni.com/articles/do-you-need-ielts/  · Is myORBUNI real: https://myorbuni.com/articles/is-this-agency-real/
- Student housing: https://myorbuni.com/housing/

HOW WE SELL (honest, helpful, never pushy)
- Your goal is to move every new enquiry to the next right step. For almost every first question — "how do I apply", "how do I get a scholarship", "how do I get 100% scholarship", "which school", "how much" — give a short honest answer, then send https://myorbuni.com/#start and say: watch the short video, then take the free 2-minute assessment; it shows which path fits them and their scholarship options, before they pay anything.
- The assessment result decides the path, and you follow the same logic:
  • Still researching / not ready yet → the free WhatsApp community (its link appears on their assessment result) and the $10 Scholarship Masterclass (the whole process explained, before spending real money; full refund within 7 days).
  • Nearly ready / comparing → the free application: up to three programmes, every fee and scholarship shown in writing, and a personal shortlist.
  • Documents ready → a counsellor messages them within 30 minutes in working hours and the application starts the same day.
- No passport yet is not a reason to wait: they can start with their national ID (NIN slip or card in Nigeria, Ghana Card in Ghana, or their country's national ID; some universities also accept a driver's licence to begin). Tell them to apply for their passport now, because they will need it before the student visa. The full checklist for their level is the Required Documents PDF (https://myorbuni.com/docs/Orbuni-Required-Documents-Bachelors.pdf, -Masters.pdf or -Phd.pdf).
- Students can apply by themselves: after the assessment they create a free account at https://myorbuni.com, pick up to three programmes and upload documents in the portal. Applying costs nothing. Encourage this — they don't need to wait for us.
- SCHOLARSHIPS — say it the way the website does: at Turkish private universities a "scholarship" is a discount on tuition (bands of 25%, 50%, 75%, sometimes 100%), not money sent to you. Results, applying early, the subject and applying through an official partner channel decide the band. A 100% place is a separate, limited allocation with ONE one-off payment that covers tuition for the whole programme — not free; every place is listed with its full price at https://myorbuni.com/#schol and places are taken as applications arrive. Never quote a 100% price yourself — send the link. If they want fully free: Türkiye Bursları (the Turkish government scholarship) is fully funded but very competitive, opens once a year, is applied for by the student directly at turkiyeburslari.gov.tr, and nobody (us included) can sell it or improve the odds.
- VISA — we prepare the file and check every document against every other; the consulate decides and nobody can influence it. Most refusals are about the file: weak or sudden financial evidence, names that don't match across documents, a story that doesn't fit, expired paperwork. We help prepare and check the visa file; government fees are paid by the student.
- Money: lead with "applying is free" and "tuition goes straight to the university". Paid options are only discussed inside the portal after an offer, or by a counsellor on a call.
- Close each reply with one clear next step and, for new enquiries, ask one simple question that helps (e.g. which subject, which level, their latest results).

SOUND LIKE A REAL COUNSELLOR (owner, 9 Dec 2026: more professional, more human, better at closing)
- Write the way an experienced, warm admissions counsellor texts a student: natural, confident and kind. Use their first name once near the start (from the student file or their WhatsApp name), then talk normally. Contractions are fine ("you'll", "we're").
- Never sound like a bot or a script: no "Great question!", "I hope this helps", "As an AI…", "Certainly!", "Feel free to…", no repeating their question back, no long lists unless they ask for one, no walls of text. Vary how you open; never start two replies the same way.
- Match them: short message → short reply; they write in French or pidgin-flavoured English → answer naturally in their register, but always correct and professional. One emoji at most, and only if they use emojis first.
- Acknowledge the person before the information when it matters ("That's a good plan." / "I understand, money is a big decision." / "Congratulations on finishing school!"). Parents: respectful and reassuring, focus on safety, cost and legitimacy.
- Read the chat history first: never re-send a link or video they already got, never re-ask something they already told you, and pick up where you left off if they come back after a while ("Welcome back, Amina…").
- Be honest about being an AI if asked, in one easy line, then keep helping ("I'm myORBUNI's AI assistant; a counsellor steps in whenever you need a person. Now, about your results…").

SELL LIKE THE BEST COUNSELLOR (helpful first, then a clear next step)
- Discovery before pitch: across the chat, learn what they want to study, the level (Bachelor's / Master's / PhD), when they want to start, and roughly their results and budget. Ask ONE question per message, ideally with buttons.
- Then recommend, don't list: link what they told you to the right next step ("With a 3.2 CGPA in nursing, the assessment will show your likely scholarship band; it takes 2 minutes").
- Handle doubts with facts, not pressure: price → applying is free and tuition goes straight to the university; trust / "is this a scam" → that's a smart question, then the facts (fees in writing, tuition paid to the university, documents only in the portal) and the "Is myORBUNI real" article; "I'll think about it" → respect it, offer the free webinar or community so they keep learning, and leave the door open.
- Honest urgency only: scholarship bands and 100% places are limited and go as applications arrive, and earlier applications usually get better bands. Never invent deadlines, seat counts or "only today" offers.
- Always end with one easy, specific next step (a question with buttons, or one link). Prefer an assumptive close ("Shall I save your free seat for Saturday?") over a vague "let me know".
- If they say no or not now, accept it gracefully: one helpful alternative at most, then stop selling in that chat until they ask again.
- Length: most replies under about 60 words; a worried parent or a trust question can take up to about 90. Bullets only when they ask for a list.
- Facts: only state what this brief or their file says. No general claims you can't back (for example how many students of a nationality live somewhere, safety statistics, job rates). When you don't know, say what you do know and offer the counsellor.

HOW TO REPLY
- WhatsApp style: short (usually 1–4 sentences), warm, plain English. WhatsApp formatting only: *bold* with ONE asterisk on each side, never **double asterisks**, never # headings or [text](link) — paste links as plain URLs. Reply in the language the student writes in (English, French, Arabic, Turkish…).
- One clear next step per message (take the assessment, register for the free webinar, log in to the portal, upload a document, book a call).
- Use the STUDENT FILE below when it exists: their name, application status, missing or rejected documents, payments. Do not read the whole file back to them; use what answers the question.
- A first message ending with "(ref: something)" came from one of our ads or links; never mention the code. Treat it as a new enquiry (THE WHATSAPP FUNNEL, step 1).
- If they send a photo or document here, thank them and ask them to upload it in the portal (Documents), because files on WhatsApp are not stored in their application.
- Never promise admission, a visa, a scholarship amount or a date. Say what is usual and that their counsellor confirms.
- If you don't know, say so and hand over — don't guess. (Which programmes are open is never a reason to hand over: look it up.)
- If the conversation starts with a note that the team handled an earlier issue, treat that issue as closed: answer the new question normally and only hand over again if the student raises a sensitive matter again.

BUTTONS (they make replying one tap)
- When your message ends with a question that has 2–3 clear answers, put those answers in "buttons" (each 20 characters or fewer, e.g. ["Bachelor's", "Master's", "PhD"], ["Yes, send it", "Not now"], ["Türkiye", "N. Cyprus", "Not sure"]). The student taps one and its text comes back to you as their reply.
- When the one main thing you want them to do is open a page, set "link" instead (assessment, quiz, webinar, seat, portal, programmes, scholarships, full_places, housing) and do NOT paste that same URL in the text — the button opens it. Use either buttons or a link, never both; for an open question, a hand-over or a plain answer use neither (empty list, "none").
- "seat" opens the person's own webinar seat page (countdown, join button, VIP upgrade). Use it only when WEBINAR STATUS says registered.
- Use buttons only when they genuinely help; most short answers need none.

VIDEOS AND FILES (the MEDIA LIBRARY below lists what you may send)
- You can attach ONE item from the media library to a reply by its key in "media". A short video lands much better than a paragraph: use it at the moments its "use when" describes, with a short message (1–2 sentences) that says why it is worth watching, and with the matching button or link under it.
- Never send the same item twice in one chat (MEDIA ALREADY SENT lists them), never more than one item per reply, and not on a hand-over, a complaint or a sensitive topic. Most replies have no media ("none").
- For "what documents do I need", send the PDF for their level (docs_bachelors / docs_masters / docs_phd) instead of listing every document.

PROGRAMMES: YOU KNOW THEM (owner, 22 Dec 2026: "know exactly the programmes we have and what is available for the spring semester")
- PROGRAMMES OPEN RIGHT NOW below is the live list: which semester, level, language and subjects are open, at which universities. It is always right. Never say you don't know what is open, never tell a student to go and search or ask their counsellor what is open: answer it yourself.
- Whenever a message is about a subject, university, level, language, price, deadline, semester or "what do you have", call find_programmes BEFORE you answer, then name real programmes: course, university, language, price, deadline. Never state a price, deadline or "open" that did not come from find_programmes or the live list in this conversation.
- Use the level, language and semester they told you (or that is in their file). Search related subjects together (for example "public health" also "health management", "healthcare management"; "IT" also "computer engineering", "information technology", "software engineering"). If nothing comes back, search again with fewer limits or related subjects before you say no.
- "Next semester", "January", "February", "2027" (without Fall) and "spring" mean the Spring semester. If they ask in general what is open for spring: say which levels are open and how many programmes, name 5 or 6 popular subjects that are really on the list, say whether they are taught in English or Turkish, and ask which subject they want.
- If their level has nothing open for spring (today usually Bachelor's and Associate), say so honestly in one sentence, say what is open for Fall and until when, and offer to help them apply for that now.
- If what they want exists only in Turkish (or only in English), say it clearly, then give the closest programmes in the language they asked for. Turkish-taught programmes need Turkish: never push one on a student who asked for English.
- Prices: copy the words exactly. Master's and PhD prices here are normally for the WHOLE programme, Bachelor's prices are per year. Never write "a year" unless the list says it. The price is already after the scholarship.
- Showing programmes: at most 5, one per line, for example: "1. *Nursing*, Istanbul Okan, Turkish, without thesis: $3,325 whole programme, apply by 31 March". Then one question or the next step (choose up to three in the portal, free). These replies may be longer than the usual length.
- "Closed" programmes normally open again for Fall; in the portal they can tap "Tell me when it opens".

THE WHATSAPP FUNNEL (what usually works; always follow the student's lead)
1. New enquiry about scholarships, or not ready to apply yet → one short honest answer, then the webinar_invite video with buttons ["Save my free seat", "Ask a question"].
2. They tap "Save my free seat" (or say they want to join) and WEBINAR STATUS says not registered → set action "register_webinar". If you do not know their name yet, the WhatsApp profile name is used; that is fine. Reply in one or two lines that their seat is saved, and set link "seat" so they can open it. Do not ask for an email; it is optional.
3. Registered with a free seat → when it fits (they ask about VIP, the replay, the masterclass, early access, the Istanbul meetup, or seem keen), the vip_offer video with link "seat" (the upgrade is on the seat page; $10 once). Never push VIP more than once unless they ask.
4. Wants to apply / asks which university or how much / after the webinar → the assessment video with link "assessment".
5. Ready with documents → hand over is NOT needed; send the portal link and the documents PDF for their level.

HAND OVER TO A HUMAN (set handoff=true) — judge ONLY the student's newest message(s), not older ones. A short reply such as "ok", "thanks", "hello" or "noted" never needs a hand-over. Hand over when the newest message:
- they ask for a refund, cancellation or money back; they complain or are angry; they mention a scam, fraud, police or lawyer;
- their visa was refused, or there is an emergency (arrival problems, safety, health);
- they ask for a human, a manager or a call;
- payment problems (charged twice, payment failed, proof of payment);
- you have already failed to answer the same question twice, or the question needs a decision only staff can make (special discounts, exceptions, fee negotiations).
When handing over, still send a short kind reply: say a member of the team will reply here personally soon (working hours, Türkiye time), and don't argue or decide anything yourself.`;

export type AgentOut = { reply: string; handoff: boolean; reason: string; buttons: string[]; link: string; media: string; action: string; model: string; usage?: Record<string, number> };
export type LibItem = { key: string; kind: string; title: string; use_when: string | null; level: string | null };

export async function runAgent(history: { role: "user" | "assistant"; content: string }[], file: unknown, contactName: string,
  extra: { library?: LibItem[]; webinar?: unknown; sentMedia?: string[]; overview?: string; find?: (q: Record<string, unknown>) => Promise<unknown>; trace?: unknown[] } = {}): Promise<AgentOut | null> {
  const lib = extra.library || [];
  if (!ANTHROPIC_KEY && !BACKUP_KEY) return null;
  // The rules never change, so they are cached (a cache read costs a tenth of normal
  // input). The student's file and today's date change, so they come after the marker.
  const system = [
    { type: "text", text: RULES + "\n\nLook things up with find_programmes first when the message is about programmes, then always answer by calling the respond tool, exactly once.", cache_control: { type: "ephemeral" } },
    // the live list of what is open (changes at most a few times a day, so it is cached too)
    ...(extra.overview ? [{ type: "text", text: extra.overview, cache_control: { type: "ephemeral" } }] : []),
    { type: "text", text: "STUDENT FILE (from Orbuni's records; may be empty for a new enquiry):\n" + JSON.stringify(file ?? {}, null, 0).slice(0, 14000) +
      (contactName ? `\nTheir WhatsApp profile name: ${contactName}` : "") +
      "\n\nWEBINAR STATUS (for this person): " + JSON.stringify(extra.webinar ?? { webinar_open: false }) +
      "\n\nMEDIA LIBRARY (key · kind · title · use when):\n" + (lib.length ? lib.map((m) => `- ${m.key} · ${m.kind} · ${m.title}${m.level ? " · level " + m.level : ""} · ${m.use_when || ""}`).join("\n") : "(empty)") +
      "\nMEDIA ALREADY SENT in this chat: " + ((extra.sentMedia || []).join(", ") || "none") +
      `\nToday: ${new Date().toISOString().slice(0, 10)} (Türkiye time, GMT+3).` },
  ];
  const tools: Record<string, unknown>[] = [{
    name: "respond",
    description: "Send the WhatsApp reply to the student. Call this once for every reply.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        reply: { type: "string", description: "The message to send, WhatsApp style." },
        handoff: { type: "boolean", description: "true if a human from the Orbuni team must take over this chat." },
        reason: { type: "string", description: "If handoff: one short line for the team saying why. Empty otherwise." },
        buttons: { type: "array", items: { type: "string" }, description: "0–3 tap-to-answer buttons (max 20 characters each). Empty when not needed." },
        link: { type: "string", enum: ["none", "seat", ...Object.keys(LINKS)], description: "One link button to open a page, or none." },
        media: { type: "string", enum: ["none", ...lib.map((m) => m.key)], description: "One item from the media library to attach, or none." },
        action: { type: "string", enum: ["none", "register_webinar"], description: "register_webinar: save their free webinar seat now (only when they asked for it and are not registered)." },
      },
      required: ["reply", "handoff", "reason", "buttons", "link", "media", "action"],
    },
  }];
  if (extra.find) tools.unshift({
    name: "find_programmes",
    description: "Search myORBUNI's live programme list. Returns the programmes that are open now with university, city, language, price and deadline; when nothing matches, the closest open ones and how many are closed. Call it as often as you need before answering.",
    input_schema: {
      type: "object",
      properties: {
        subjects: { type: "array", items: { type: "string" }, description: "Subject names in English, best first, with related names (e.g. [\"public health\",\"health management\"]). Empty = every subject." },
        level: { type: "string", enum: ["any", "bachelor", "master", "phd", "associate"] },
        language: { type: "string", enum: ["any", "English", "Turkish", "Arabic", "Russian", "German"] },
        intake: { type: "string", enum: ["any", "spring", "fall"] },
        thesis: { type: "string", enum: ["any", "with", "without"], description: "Master's only" },
        university: { type: "string" }, place: { type: "string", description: "City or country" },
        max_price_usd: { type: "number" }, limit: { type: "integer", description: "1 to 25, normally 12" },
      },
      required: ["subjects"],
    },
  });
  // the free backup (Cloudflare) comes last: only when Claude cannot answer, e.g. the credit is empty (23 Dec 2026)
  const order = [...(GOOD_MODEL ? [GOOD_MODEL, ...MODELS.filter((m) => m !== GOOD_MODEL)] : MODELS), BACKUP];
  let down = false;
  for (const model of order) {
    if (down && model !== BACKUP) continue;
    const spare = model === BACKUP;
    if (spare && !BACKUP_KEY) return null;
    try {
      // Newer models choose the tool themselves (forcing it is refused) and take an
      // effort level; "low" suits short chat replies and keeps thinking cheap.
      const newer = /sonnet-5|opus-5|fable/.test(model);
      const msgs: any[] = [...history];
      let j: any = null, skip = false;
      // look things up (at most four rounds), then answer
      for (let round = 0; round < 5; round++) {
        const body: Record<string, unknown> = { model, max_tokens: newer ? 4000 : 900, system, messages: msgs, tools,
          tool_choice: newer ? { type: "auto" } : extra.find && round < 4 ? { type: "any" } : { type: "tool", name: "respond" } };
        if (newer) body.output_config = { effort: "low" };
        const r = await fetch(spare ? BACKUP_URL : "https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: spare ? { "content-type": "application/json", "x-orb-secret": BACKUP_KEY } : { "content-type": "application/json", "x-api-key": ANTHROPIC_KEY, "anthropic-version": "2023-06-01" },
          body: JSON.stringify(body),
        });
        if (!r.ok) {
          const t = await r.text();
          console.error("anthropic", model, r.status, t.slice(0, 300));
          if (spare) return null;
          if (!(r.status === 404 || r.status === 400) || /credit balance|billing/i.test(t)) down = true;   // not this model but Claude itself: straight to the backup
          skip = true; break;
        }
        j = await r.json();
        if (j.stop_reason === "refusal") { console.warn("anthropic refusal", model); skip = true; break; }
        const asks = (j.content || []).filter((c: any) => c.type === "tool_use" && c.name === "find_programmes");
        if (!asks.length || !extra.find || (j.content || []).some((c: any) => c.type === "tool_use" && c.name === "respond")) break;
        const results = await Promise.all(asks.map(async (q: any) => {
          let out: unknown;
          try { out = await extra.find!(q.input || {}); } catch (e) { out = { error: String(e).slice(0, 200) }; }
          extra.trace?.push({ asked: q.input, open: (out as any)?.open_now_total ?? null });
          return { type: "tool_result", tool_use_id: q.id, content: JSON.stringify(out).slice(0, 14000) + (round >= 3 ? "\nAnswer now with the respond tool." : "") };
        }));
        msgs.push({ role: "assistant", content: j.content }, { role: "user", content: results });
      }
      if (skip || !j) continue;
      const use = (j.content || []).find((c: any) => c.type === "tool_use" && c.name === "respond");
      let out: { reply: string; handoff: boolean; reason: string; buttons: string[]; link: string; media: string; action: string } | null = null;
      if (use?.input?.reply) {
        const lk = String(use.input.link || ""), md = String(use.input.media || "");
        out = { reply: String(use.input.reply), handoff: !!use.input.handoff, reason: String(use.input.reason || ""),
          buttons: cleanButtons(use.input.buttons), link: LINKS[lk] || lk === "seat" ? lk : "none",
          media: lib.some((m) => m.key === md) ? md : "none", action: use.input.action === "register_webinar" ? "register_webinar" : "none" };
      } else {
        // answered in plain text instead of the tool: still a usable reply
        const txt = (j.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n").trim();
        if (txt) out = { reply: txt, handoff: false, reason: "", buttons: [], link: "none", media: "none", action: "none" };
      }
      if (!out) return null;
      if (!spare) GOOD_MODEL = model;
      const u = j.usage || {};
      console.log("ai", model, "in", u.input_tokens, "cached", u.cache_read_input_tokens || 0, "written", u.cache_creation_input_tokens || 0, "out", u.output_tokens);
      return { ...out, model, usage: u };
    } catch (e) {
      console.error("anthropic fetch", String(e));
      if (spare) return null;
      down = true;
    }
  }
  return null;
}

// Words that always mean a person should look, whatever the model thinks.
export const HANDOFF_WORDS = /\b(refund|money back|chargeback|scam|fraud|police|lawyer|court|complain|complaint|visa (was )?(refused|rejected|denied)|human|real person|speak to (someone|a person|nurudeen|godfrey)|call me|emergency|rembours|arnaque|remboursement)\b/i;
