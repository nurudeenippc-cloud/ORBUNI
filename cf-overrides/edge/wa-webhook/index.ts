// Orbuni WhatsApp webhook — Twilio calls this for every incoming WhatsApp message
// and for every delivery update (sent / delivered / read / failed).
//
// Incoming message → saved in the inbox → (if the AI is on for that chat) Claude
// writes a reply and it goes out from +1 443 702 5942 (since 6 Dec 2026). Anything sensitive (refund,
// complaint, visa refused, "I want a person"…) is handed to Nurudeen / Godfrey:
// the chat is flagged in the portal inbox and they get an email.
// STOP / START work as the student expects.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { sb, e164, twilioValid, sendAndLog, sendRich, alertStaff, runAgent, HANDOFF_WORDS, storeIncomingMedia, twilioTyping, LINKS } from "./wa.ts";
import { teamAnswer, teamDecide } from "./team.ts";

const TWIML_EMPTY = '<?xml version="1.0" encoding="UTF-8"?><Response></Response>';
const twiml = () => new Response(TWIML_EMPTY, { headers: { "Content-Type": "text/xml" } });

const STOP_WORDS = /^\s*(stop|unsubscribe|stopall|arrêt|arret|stop messages|stop receiving)\s*[.!]*\s*$/i;
const START_WORDS = /^\s*(start|unstop|resume)\s*[.!]*\s*$/i;
// Opt-out (11 Nov 2026): "STOP" alone was the only thing that worked, so "Stop sending me this"
// was ignored. Now: a short message that is just an opt-out word, or a short message (≤ 12 words)
// that contains a clear opt-out phrase. "Don't stop…", long messages and questions about
// cancelling an application do not count.
const OPT_OUT_WHOLE = new Set([
  "stop", "stopall", "stop all", "unsubscribe", "cancel", "end", "quit", "opt out", "optout", "opt-out",
  "stop it", "stop this", "stop now", "stop messages", "stop receiving", "stop please", "please stop", "pls stop",
  "arret", "arrêt", "durdur", "dur", "iptal", "توقف", "الغاء", "إلغاء", "الغاء الاشتراك", "إلغاء الاشتراك",
]);
const OPT_OUT_PHRASE = new RegExp([
  "\\bstop+\\s+(sending|messaging|messages|texting|contacting|spamming|writing|calling|this|these|the messages|it)\\b",
  "\\b(don'?t|do not|dont|pls don'?t|please don'?t)\\s+(message|text|contact|whatsapp|write to|send me|spam|call)\\b",
  "\\bunsubscribe\\b", "\\bopt[\\s-]?out\\b", "\\bremove me\\b", "\\btake me off\\b", "\\bleave me alone\\b",
  "\\bno more (messages|texts|whatsapp)\\b", "\\bnot interested,? stop\\b",
  "mesaj (göndermeyin|atmayın|gondermeyin|atmayin)", "rahatsız etmeyin", "rahatsiz etmeyin",
].join("|"), "i");
const NEG_STOP = /\b(don'?t|do not|dont|never|not|didn'?t|won'?t)\s+stop\b/i;
function isOptOut(raw: string): boolean {
  const t = raw.replace(/[’‘`]/g, "'").toLowerCase().replace(/\s+/g, " ").trim();
  if (!t) return false;
  const bare = t.replace(/[^\p{L}\p{N}' -]+/gu, " ").replace(/\s+/g, " ").trim();
  if (OPT_OUT_WHOLE.has(bare)) return true;
  if (bare.split(" ").length > 12) return false;
  if (NEG_STOP.test(t)) return false;
  return OPT_OUT_PHRASE.test(t);
}

// what the AI knows about our programmes: a live overview, and a live search it can call
async function programmes(db: ReturnType<typeof sb>) {
  const { data } = await db.rpc("ai_programme_overview");
  return { overview: typeof data === "string" ? data : "", find: async (q: Record<string, unknown>) => { const { data, error } = await db.rpc("ai_find_programmes", { p: q }); return error ? { error: error.message } : data; } };
}

// Twilio's delivery states, in order; never move a message backwards.
const RANK: Record<string, number> = { failed: 9, undelivered: 9, read: 5, delivered: 4, sent: 3, queued: 1, accepted: 1, sending: 2 };

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("ok");
  const raw = await req.text();
  // private check of the AI's answers (our own server key only): the question route sends and saves nothing
  const key = Deno.env.get("ORB_CRON_SECRET") || "";
  if (req.headers.get("x-orb-secret")) {
    if (!key || req.headers.get("x-orb-secret") !== key) return new Response("forbidden", { status: 403 });
    const b = JSON.parse(raw || "{}"), db = sb(), trace: unknown[] = [];
    // a message the owner asked us to send to one person; only while their 24-hour window is open, never after STOP, never twice
    if (b.send?.contact_id && b.send?.body) {
      const { data: c } = await db.from("wa_contacts").select("*").eq("id", b.send.contact_id).maybeSingle();
      const why = !c ? "no such chat" : c.opted_out ? "sent STOP" : !c.last_inbound_at || Date.parse(c.last_inbound_at) < Date.now() - 23.5 * 3600e3 ? "24-hour window closed" : "";
      const { count } = await db.from("wa_messages").select("id", { count: "exact", head: true }).eq("contact_id", b.send.contact_id).eq("body", String(b.send.body));
      if (why || count) return new Response(JSON.stringify({ sent: false, why: why || "already sent" }), { status: 409, headers: { "content-type": "application/json" } });
      const r = await sendAndLog(db, c, { author: "system", body: String(b.send.body).slice(0, 1500) });
      return new Response(JSON.stringify({ sent: r.ok, error: r.error || null }), { headers: { "content-type": "application/json" } });
    }
    const [{ data: lib }, p] = await Promise.all([db.from("wa_media").select("key,kind,title,url,use_when,level").eq("active", true).order("sort"), programmes(db)]);
    const t0 = Date.now(), out = await runAgent(b.history || [{ role: "user", content: String(b.text || "Hello") }], b.file || {}, b.name || "", { library: lib || [], ...p, trace });
    return new Response(JSON.stringify({ out, trace, ms: Date.now() - t0, overview: (p.overview || "").length }), { headers: { "content-type": "application/json" } });
  }
  const params: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(raw)) params[k] = v;

  if (!(await twilioValid(req, params))) {
    console.warn("wa-webhook: bad Twilio signature");
    return new Response("forbidden", { status: 403 });
  }
  const db = sb();

  // ---- delivery update for a message we sent
  // (incoming messages always carry a Body field, even when empty; status callbacks never do)
  if (params.MessageStatus && !("Body" in params)) {
    const sid = params.MessageSid || params.SmsSid;
    const st = params.MessageStatus;
    if (sid) {
      const { data: m } = await db.from("wa_messages").select("id,status").eq("twilio_sid", sid).maybeSingle();
      if (m && (RANK[st] ?? 0) >= (RANK[m.status || ""] ?? 0)) {
        await db.from("wa_messages").update({
          status: st,
          error: params.ErrorCode ? `${params.ErrorCode}${params.ErrorMessage ? ": " + params.ErrorMessage : ""}` : null,
        }).eq("id", m.id);
      }
    }
    return twiml();
  }

  // ---- incoming message from a student
  const phone = e164(params.From || "");
  if (!phone) return twiml();
  const body = (params.Body || "").trim();
  const nMedia = Number(params.NumMedia || 0);
  const media = nMedia > 0
    ? Array.from({ length: nMedia }, (_, i) => ({ url: params[`MediaUrl${i}`], type: params[`MediaContentType${i}`] }))
    : null;
  const now = new Date().toISOString();

  // find or create the chat
  let { data: contact } = await db.from("wa_contacts").select("*").eq("phone", phone).maybeSingle();
  if (!contact) {
    const { data: ctx } = await db.rpc("wa_person_context", { p_phone: phone });
    const ins = await db.from("wa_contacts").insert({
      phone, wa_name: params.ProfileName || null,
      profile_id: ctx?.profile_id || null, lead_id: ctx?.lead_id || null,
    }).select("*").single();
    contact = ins.data;
    if (!contact) { // lost a race with a second message — read it back
      contact = (await db.from("wa_contacts").select("*").eq("phone", phone).single()).data;
    }
  }
  if (!contact) return twiml();

  // skip Twilio retries of a message we already saved
  const sid = params.MessageSid || params.SmsSid || null;
  if (sid) {
    const { data: dup } = await db.from("wa_messages").select("id").eq("twilio_sid", sid).maybeSingle();
    if (dup) return twiml();
  }
  // they answered one exact message (swiped it): keep which one, so the team sees it above their words
  const oSid = String(params.OriginalRepliedMessageSid || "");
  const replied = /^[A-Z]{2}[0-9a-f]{32}$/i.test(oSid) ? (await db.from("wa_messages").select("id").eq("twilio_sid", oSid).eq("contact_id", contact.id).maybeSingle()).data : null;
  const { data: saved } = await db.from("wa_messages").insert({
    contact_id: contact.id, direction: "in", author: "student",
    reply_to: replied?.id || null,
    body: body || (media ? `[${media.map((m) => (m.type || "file").split("/")[0]).join(", ")}]` : ""),
    media, twilio_sid: sid, status: "received",
  }).select("id").single();
  // came from an ad or a tracked link (myorbuni.com/chat?src=…): the first message ends with "(ref: …)"
  const ref = (body.match(/\(ref:\s*([a-z0-9_-]{2,24})\)\s*$/i) || [])[1];
  const labels: string[] = Array.isArray(contact.labels) ? contact.labels : [];
  if (ref && !labels.includes("from:" + ref.toLowerCase())) labels.push("from:" + ref.toLowerCase());
  await db.from("wa_contacts").update({
    wa_name: params.ProfileName || contact.wa_name,
    ...(ref ? { labels } : {}),
    last_inbound_at: now, last_message_at: now,
    last_preview: (body || "[attachment]").slice(0, 120),
    unread: (contact.unread || 0) + 1,
  }).eq("id", contact.id);

  // STOP / START
  if (STOP_WORDS.test(body) || isOptOut(body) || /^stop/i.test(String(params.ButtonPayload || ""))) {
    const already = !!contact.opted_out;
    await db.from("wa_contacts").update({ opted_out: true, opted_out_at: already ? (contact.opted_out_at || now) : now }).eq("id", contact.id);
    if (!already) await sendAndLog(db, contact, { author: "system", body: "You won't get any more messages from myORBUNI here. Reply START any time to turn them back on." });
    return twiml();
  }
  if (START_WORDS.test(body) && contact.opted_out) {
    await db.from("wa_contacts").update({ opted_out: false, opted_out_at: null }).eq("id", contact.id);
    await sendAndLog(db, contact, { author: "system", body: "You're back on. How can we help?" });
    return twiml();
  }

  // Photos / documents: copy them into our own storage after Twilio has its answer.
  if (media && saved?.id && sid) {
    // @ts-ignore EdgeRuntime is provided by Supabase
    EdgeRuntime.waitUntil(storeIncomingMedia(db, contact.id, sid, media as any).then((m) =>
      db.from("wa_messages").update({ media: m }).eq("id", saved.id)));
  }

  // A team member writing from their own number: the team assistant, never the student AI (team.ts).
  const { data: staffId } = await db.rpc("staff_by_phone", { p_phone: phone });
  if (staffId) {
    if (!labels.includes("team")) await db.from("wa_contacts").update({ labels: [...labels, "team"], unread: 0 }).eq("id", contact.id);
    else await db.from("wa_contacts").update({ unread: 0 }).eq("id", contact.id);
    const pay = String(params.ButtonPayload || "");
    const typed = body.toLowerCase().replace(/[^a-z]/g, "");
    const decision = pay === "ai_approve" || (!pay && ["approve", "approved", "approveit"].includes(typed) && !media) ? "approve"
      : pay === "ai_reject" || (!pay && ["reject", "rejected", "rejectit"].includes(typed) && !media) ? "reject" : null;
    // @ts-ignore EdgeRuntime is provided by Supabase
    if (sid) EdgeRuntime.waitUntil(twilioTyping(sid));
    // @ts-ignore EdgeRuntime is provided by Supabase
    EdgeRuntime.waitUntil(decision ? teamDecide(contact, staffId, decision, params.OriginalRepliedMessageSid || null) : teamAnswer(contact.id, staffId));
    return twiml();
  }

  // Handed over to a person: the AI stays out of it, but the student is never left
  // in silence — at most one short note every 30 minutes — and the team is reminded.
  if (contact.needs_human && !contact.opted_out) {
    // @ts-ignore EdgeRuntime is provided by Supabase
    EdgeRuntime.waitUntil(holding(contact.id, body));
    return twiml();
  }

  // AI reply runs after Twilio gets its answer (Twilio waits only 15s).
  if (contact.ai_on) {
    // the student sees "typing…" straight away, while the AI writes
    // @ts-ignore EdgeRuntime is provided by Supabase
    if (sid) EdgeRuntime.waitUntil(twilioTyping(sid));
    // @ts-ignore EdgeRuntime is provided by Supabase
    EdgeRuntime.waitUntil(answer(contact.id, saved?.id || null));
  }
  return twiml();
});

async function answer(contactId: string, messageId: string | null) {
  const db = sb();
  // Students often send 2–3 short messages in a row: wait, then answer once.
  await new Promise((r) => setTimeout(r, 6000));
  const { data: latest } = await db.from("wa_messages").select("id").eq("contact_id", contactId).eq("direction", "in")
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (messageId && latest && latest.id !== messageId) return;   // a newer message will answer

  const { data: c } = await db.from("wa_contacts").select("*").eq("id", contactId).single();
  if (!c || !c.ai_on || c.needs_human || c.opted_out) return;   // a person took over meanwhile

  // Cost guard: someone flooding the number must not run up AI and WhatsApp bills.
  // After 40 AI replies to one chat in 24 hours, or 400 across all chats in an hour,
  // the AI pauses and a person takes over.
  const dayAgo = new Date(Date.now() - 24 * 3600e3).toISOString(), hourAgo = new Date(Date.now() - 3600e3).toISOString();
  const [{ count: mine }, { count: all }] = await Promise.all([
    db.from("wa_messages").select("id", { count: "exact", head: true }).eq("contact_id", contactId).eq("author", "ai").gte("created_at", dayAgo),
    db.from("wa_messages").select("id", { count: "exact", head: true }).eq("author", "ai").gte("created_at", hourAgo),
  ]);
  if ((mine ?? 0) >= 40 || (all ?? 0) >= 400) {
    await handOver(db, c, (mine ?? 0) >= 40 ? "Unusually many messages from this chat in 24 hours; the AI paused to protect costs."
      : "Unusually many WhatsApp chats this hour; the AI paused to protect costs.", "");
    return;
  }

  // Only what was said since a person last pressed "Done" — an issue the team already
  // handled must not make the AI hand the chat over again.
  let mq = db.from("wa_messages").select("direction,author,body,created_at").eq("contact_id", contactId);
  if (c.resolved_at) mq = mq.gte("created_at", c.resolved_at);
  const { data: msgs } = await mq.order("created_at", { ascending: false }).limit(24);
  const rows = (msgs || []).reverse();

  // Claude wants alternating turns starting with the student.
  const history: { role: "user" | "assistant"; content: string }[] = [];
  for (const m of rows) {
    const role = m.direction === "in" ? "user" : "assistant";
    const text = (m.author === "staff" ? "[Orbuni team member] " : "") + (m.body || "");
    if (!text.trim()) continue;
    const last = history[history.length - 1];
    if (last && last.role === role) last.content += "\n" + text;
    else history.push({ role, content: text });
  }
  while (history.length && history[0].role !== "user") history.shift();
  if (!history.length || history[history.length - 1].role !== "user") return;
  if (c.resolved_at) history[0].content = "[Note: the Orbuni team already handled this student's earlier issue.]\n" + history[0].content;

  const { data: file } = await db.rpc("wa_person_context", { p_phone: c.phone });
  if (file && (!c.profile_id && file.profile_id || !c.lead_id && file.lead_id)) {
    await db.from("wa_contacts").update({ profile_id: c.profile_id || file.profile_id, lead_id: c.lead_id || file.lead_id }).eq("id", c.id);
  }

  const lastText = history[history.length - 1].content;
  // what the AI may attach, where this person stands with the webinar, and what was already sent
  const [{ data: lib }, { data: web }, { data: sentRows }] = await Promise.all([
    db.from("wa_media").select("key,kind,title,url,use_when,level").eq("active", true).order("sort"),
    db.rpc("wa_webinar_status", { p_phone: c.phone }),
    db.from("wa_messages").select("media").eq("contact_id", contactId).eq("direction", "out").not("media", "is", null).limit(200),
  ]);
  const sentMedia = [...new Set((sentRows || []).flatMap((r: any) => (Array.isArray(r.media) ? r.media : []).map((x: any) => x?.name).filter(Boolean)))] as string[];
  const out = await runAgent(history, file, c.wa_name || "", { library: lib || [], webinar: web, sentMedia, ...(await programmes(db)) });

  if (!out) {
    // AI unavailable: never leave the student unanswered, and tell the team.
    await sendAndLog(db, c, { author: "system", body: "Thanks for your message! A member of the myORBUNI team will reply here shortly." });
    await handOver(db, c, "The AI assistant could not answer (service error).", lastText);
    return;
  }

  // "Save my free seat" tapped: register them for the webinar right here (their own request is the consent)
  let seatLink: string | null = (web as any)?.seat_link || null;
  if (!out.handoff && out.action === "register_webinar" && (web as any)?.webinar_open && !(web as any)?.registered) {
    const f: any = file || {};
    const name = f.student?.first_name ? `${f.student.first_name} ${f.student.last_name || ""}`.trim() : (f.lead?.name || c.wa_name || "");
    const { data: reg } = await db.rpc("webinar_register_wa", { p_phone: c.phone, p_name: name, p_level: f.lead?.level || null, p_country: f.lead?.country || null });
    if ((reg as any)?.seat_link) seatLink = (reg as any).seat_link;
    else console.warn("webinar_register_wa", JSON.stringify(reg));
  }

  // the reply: text, plus at most one video/file, plus buttons or one link
  const quick = out.handoff ? [] : out.buttons;
  let link = out.handoff || out.link === "none" ? null : out.link === "seat" ? (seatLink ? { title: "Open my seat", url: seatLink } : LINKS.webinar) : LINKS[out.link] || null;
  // the VIP button opens the VIP page (video, free vs VIP, one button): /v/<token> instead of the seat /s/<token>
  if (out.link === "seat" && out.media === "vip_offer" && seatLink) link = { title: "Get VIP · $10", url: seatLink.replace("/s/", "/v/") };
  const m = !out.handoff && out.media !== "none" && !sentMedia.includes(out.media) ? (lib || []).find((x: any) => x.key === out.media) : null;
  await sendRich(db, c, { author: "ai", body: out.reply, quick: link ? [] : quick, link, media: m ? { key: m.key, kind: m.kind, url: m.url, title: m.title } : null });

  const forced = HANDOFF_WORDS.test(lastText);
  if (out.handoff || forced) {
    await handOver(db, c, out.reason || (forced ? "Sensitive topic (refund / complaint / visa / asked for a person)." : "AI asked for a human."), lastText);
  }
}

async function handOver(db: ReturnType<typeof sb>, c: any, reason: string, lastText: string) {
  await db.from("wa_contacts").update({ needs_human: true, handoff_reason: reason.slice(0, 300), handoff_at: new Date().toISOString(), held_ack_at: new Date().toISOString() }).eq("id", c.id);
  const who = c.wa_name || c.phone;
  await alertStaff(db, `WhatsApp: ${who} needs a person`,
    `${who} (${c.phone}) needs a reply from the team.\nWhy: ${reason}\nTheir last message: "${lastText.slice(0, 400)}"\nThe AI has paused on this chat until someone presses Done.`,
    c.id, 60);
}

// A student writes while the chat is waiting for the team.
async function holding(contactId: string, text: string) {
  const db = sb();
  const { data: c } = await db.from("wa_contacts").select("*").eq("id", contactId).single();
  if (!c || !c.needs_human) return;
  const last = c.held_ack_at ? Date.parse(c.held_ack_at) : 0;
  if (Date.now() - last > 30 * 60e3) {
    await sendAndLog(db, c, { author: "system", body: "Thanks for your message — a member of the myORBUNI team has your chat and will reply here personally soon." });
    await db.from("wa_contacts").update({ held_ack_at: new Date().toISOString() }).eq("id", c.id);
  }
  const who = c.wa_name || c.phone;
  await alertStaff(db, `WhatsApp: ${who} is still waiting`,
    `${who} (${c.phone}) wrote again while waiting for the team: "${String(text || "[file]").slice(0, 400)}"\nWhy it was handed over: ${c.handoff_reason || "-"}`,
    c.id, 60);
}
