// Orbuni WhatsApp: automatic follow-ups (pg_cron, hourly). Each one uses a Meta-approved template and goes out once
// only (public.wa_followups.dedupe_key).
//   quiz       took the study assessment 20 min to 2 days ago and left a number
//   documents  registered 2+ days ago, file incomplete (weekly, first month only)
//   offer      an application moved to "offer received" in the last 2 days
//   checkin    wrote to us 14 days ago and has been silent since
//   partner    (18 Dec 2026) a partner agency approved in the last 3 days: a congratulations message with the portal button
//   partner_note (22 Dec 2026) a partner's ID check, withdrawal or card dispute needs them
//   team       (18 Dec 2026) tells a partner's counsellor (team WhatsApp): you have a new partner, and when that partner first signs in
//   newnumber  (6 Dec 2026) once per number: registered students and people who wrote to us in the last 90 days are
//              told about the new WhatsApp number (+1 443 702 5942), so they save it
// Never: outside 07-19 UTC, to anyone who sent STOP, to a chat active in the last 24 h, before Meta approved the
// template, or to an archived / test account (public.followup_blocked). No payment-chasing on WhatsApp (email does it).
// Safeguards (6 Dec 2026, after Meta disabled the old number):
//  - public.wa_guard_state (set by wa-guard every 30 min): manual_pause / all_paused stop everything here,
//    marketing_paused stops the MARKETING templates (check-in, assessment follow-up) but not the updates people expect;
//  - per person: at most 1 automatic WhatsApp a day and 2 a week, whatever the trigger;
//  - in total: at most DAILY_CAP automatic WhatsApps in any 24 h, well under Meta's 250-people limit;
//  - order: application updates first (offer, documents), then the new-number notice, then marketing.
// Also warns the team when the Twilio balance drops under $5.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { sb, json, sendAndLog, alertStaff } from "./wa.ts";

const CRON = (Deno.env.get("ORB_CRON_SECRET") ?? "").trim();
const SID = (Deno.env.get("TWILIO_ACCOUNT_SID") ?? "").trim();
const TOKEN = (Deno.env.get("TWILIO_AUTH_TOKEN") ?? "").trim();
const MAX_PER_RUN = 40, DAILY_CAP = 150, PER_WEEK = 2;
const MARKETING = new Set(["orbuni_checkin", "orbuni_checkin_btn", "orbuni_quiz_followup", "orbuni_quiz_followup_btn"]);
const PRIORITY: Record<string, number> = { team: -1, partner_note: 0, partner: 0, offer: 0, documents: 1, newnumber: 2, quiz: 3, checkin: 4 };
const H = 3600e3;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

// Only numbers written with a country code are usable ("+234..." or "00234...").
function intl(raw: string | null | undefined): string {
  const s = String(raw || "").trim();
  if (!/^(\+|00)/.test(s)) return "";
  const d = s.replace(/^00/, "").replace(/\D/g, "");
  return d.length >= 10 && d.length <= 15 ? "+" + d : "";
}
const first = (n: string | null | undefined) => (String(n || "").trim().split(/\s+/)[0] || "there").slice(0, 40);

Deno.serve(async (req) => {
  if (!CRON || (req.headers.get("x-orb-secret") || "") !== CRON) return json(403, { error: "forbidden" });
  const db = sb();
  const out: Record<string, unknown> = {};

  // ---- Twilio balance warning (once a day)
  try {
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${SID}/Balance.json`, { headers: { Authorization: "Basic " + btoa(SID + ":" + TOKEN) } });
    const bal = Number((await r.json()).balance);
    out.balance = bal;
    if (Number.isFinite(bal) && bal < 5) {
      await alertStaff(db, "Twilio balance is low",
        `The WhatsApp number's prepaid balance is $${bal.toFixed(2)}. When it reaches $0, WhatsApp messages (and the AI replies) stop.\n\nTop up: console.twilio.com, Billing, Add funds.`, null, 20 * 60);
    }
  } catch { /* best-effort */ }

  const hour = new Date().getUTCHours();
  if (hour < 7 || hour >= 19) return json(200, { ...out, skipped: "quiet hours" });

  // the health guard decides whether anything automatic may go out right now
  const { data: guard } = await db.from("wa_guard_state").select("manual_pause,all_paused,marketing_paused,reasons,checked_at").eq("id", 1).maybeSingle();
  if (!guard) return json(200, { ...out, skipped: "health guard has not run yet" });
  if (guard.manual_pause) return json(200, { ...out, skipped: "paused by the team" });
  if (guard.all_paused) return json(200, { ...out, skipped: "paused by the health guard", reasons: guard.reasons });
  if (Date.parse(guard.checked_at) < Date.now() - 2 * H) return json(200, { ...out, skipped: "health guard has not checked in 2 hours; not sending blind" });
  const { count: sent24 } = await db.from("wa_messages").select("id", { count: "exact", head: true })
    .eq("direction", "out").not("template_key", "is", null).gte("created_at", ago(24 * H));
  const budget = Math.max(0, DAILY_CAP - (sent24 || 0));
  out.daily_budget_left = budget;
  if (!budget) return json(200, { ...out, skipped: "daily cap reached" });

  const { data: tpls } = await db.from("wa_templates").select("key,content_sid,approval,body");
  const T: Record<string, any> = {};
  for (const t of tpls || []) if (t.approval === "approved" && t.content_sid && !(guard.marketing_paused && MARKETING.has(t.key))) T[t.key] = t;
  if (!Object.keys(T).length) return json(200, { ...out, skipped: "no approved templates yet" });

  type Job = { trigger: string; key: string; tpl: string; phone: string; name: string; profile_id?: string | null; lead_id?: string | null; vars?: Record<string, string>; team?: boolean };
  const jobs: Job[] = [];

  // a partner the owner just approved: "approved" template once Meta accepts it, until then the application-update one
  if (T.orbuni_partner_approved || T.orbuni_application_update) {
    const { data } = await db.from("partners").select("id,contact_name,phone,owner_id,login_invited_at,owner:profiles!partners_owner_id_fkey(first_name,phone,whatsapp)")
      .eq("status", "approved").not("owner_id", "is", null).gte("login_invited_at", ago(72 * H)).limit(50);
    for (const pa of data || []) {
      const pr: any = (pa as any).owner || {};
      const nm = first(pr.first_name || pa.contact_name);
      const job: Job = { trigger: "partner", key: `partner_ok:${pa.id}`, tpl: T.orbuni_partner_approved ? "orbuni_partner_approved" : "orbuni_application_update",
        phone: intl(pr.whatsapp) || intl(pr.phone) || intl(pa.phone), name: nm, profile_id: pa.owner_id };
      if (!T.orbuni_partner_approved) job.vars = { "1": nm, "2": "Partner application approved", "3": "Welcome to myORBUNI. We have emailed your sign-in details: open your partner portal and take the 1-minute tour." };
      jobs.push(job);
    }
  }
  // counsellors hear about their partners on WhatsApp: a new partner, and the moment that partner first signs in
  if (T.orbuni_team_alert_v2) {
    const { data: ev } = await db.rpc("counsellor_partner_events");
    for (const e of (ev || []) as any[]) {
      const ph = intl(e.counsellor_wa); const who = (e.contact || e.agency || "the partner") + (e.agency && e.contact && e.agency !== e.contact ? ", " + e.agency : "");
      if (e.approved_recent) jobs.push({ trigger: "team", team: true, key: `coun_new:${e.partner_id}:${e.counsellor_id}`, tpl: "orbuni_team_alert_v2", phone: ph, name: first(e.counsellor_first),
        vars: { "1": "New partner approved: " + String(e.agency || "").slice(0, 60), "2": `You are the dedicated counsellor for ${who}${e.country ? " (" + e.country + ")" : ""}.` + (e.other_partners ? ` You also look after ${String(e.other_partners).slice(0, 80)}.` : ""), "3": who.slice(0, 80), "4": "Say hello in their Space chat. We will tell you when they first sign in." } });
      if (e.first_signin_at) jobs.push({ trigger: "team", team: true, key: `coun_signin:${e.partner_id}:${e.counsellor_id}`, tpl: "orbuni_team_alert_v2", phone: ph, name: first(e.counsellor_first),
        vars: { "1": "Your partner just signed in", "2": `${who} opened the partner portal for the first time.`, "3": who.slice(0, 80), "4": "Welcome them in Space and help with their first student." } });
    }
  }
  // a student given to a counsellor (portal assignment, sign-up or partner referral): WhatsApp the counsellor once
  if (T.orbuni_team_alert_v2) {
    const { data: sa } = await db.rpc("counsellor_student_events");
    for (const e of (sa || []) as any[]) jobs.push({ trigger: "team", team: true, key: `coun_stu:${e.notification_id}:${e.counsellor_id}`, tpl: "orbuni_team_alert_v2", phone: intl(e.counsellor_wa), name: first(e.counsellor_first),
      vars: { "1": "New student for you: " + String(e.student || "").slice(0, 60), "2": (`${e.student} is now assigned to you` + (e.partner ? `, sent by our partner ${e.partner}` : "") + ". Their chat is open in the team portal.").slice(0, 300), "3": (String(e.student || "") + (e.detail ? " · " + e.detail : "")).slice(0, 110), "4": "Say hello in their chat today and check their documents." } });
  }
  // a one-off note to a teammate (team_wa_notes, written by the owner's side only): sent once
  if (T.orbuni_team_alert_v2) {
    const { data: tn } = await db.from("team_wa_notes").select("id,title,body,next_step,who:profiles!team_wa_notes_profile_id_fkey(first_name,whatsapp,phone,role,archived_at)").gte("created_at", ago(24 * H)).limit(20);
    for (const n of (tn || []) as any[]) {
      if (!n.who || n.who.archived_at || !["staff", "admin"].includes(n.who.role)) continue;
      jobs.push({ trigger: "team", team: true, key: `team_note:${n.id}`, tpl: "orbuni_team_alert_v2", phone: intl(n.who.whatsapp) || intl(n.who.phone), name: first(n.who.first_name),
        vars: { "1": String(n.title).slice(0, 80), "2": String(n.body).slice(0, 300), "3": first(n.who.first_name), "4": String(n.next_step).slice(0, 300) } });
    }
  }
  // teammates who have never signed in: a weekly nudge with what is waiting for them, until they do
  if (T.orbuni_team_alert_v2) {
    const { data: tp } = await db.rpc("team_signin_pending");
    const wk = Math.floor(Date.now() / (7 * 24 * H));
    for (const m of (tp || []) as any[]) {
      const bits: string[] = [];
      if (m.partners) bits.push(`You are the counsellor for ${String(m.partners).slice(0, 60)}.`);
      if (m.students) bits.push(`${m.students} student${m.students === 1 ? "" : "s"} assigned to you.`);
      if (m.leads) bits.push(`${m.leads} lead${m.leads === 1 ? "" : "s"} assigned to you.`);
      jobs.push({ trigger: "team", team: true, key: `team_join:${m.id}:${wk}`, tpl: "orbuni_team_alert_v2", phone: intl(m.whatsapp), name: first(m.first_name),
        vars: { "1": "Your myORBUNI team account is waiting", "2": ("We emailed you a sign-in link from myORBUNI. " + (bits.join(" ") || "Nothing is assigned to you yet.")).slice(0, 300), "3": first(m.first_name), "4": "Open the email, tap Set my password, then add myORBUNI to your home screen so every update reaches you." } });
    }
  }
  // partners: their own ID check, withdrawals and disputes (partner_notes, written by partner-setup/alerts.ts). Only what still
  // stands (void = overtaken by newer news) and only for 4 days. All the limits below apply as for everyone else.
  if (T.orbuni_partner_account) {
    const { data: pn } = await db.from("partner_notes").select("id,title,body,profile_id,partner:partners(phone,status),who:profiles!partner_notes_profile_id_fkey(first_name,whatsapp,phone)")
      .eq("void", false).not("body", "is", null).gte("created_at", ago(96 * H)).order("created_at", { ascending: false }).limit(100);
    for (const n of (pn || []) as any[]) { if (!n.who || n.partner?.status !== "approved") continue; const nm = first(n.who.first_name);
      jobs.push({ trigger: "partner_note", key: `partner_note:${n.id}`, tpl: "orbuni_partner_account", phone: intl(n.who.whatsapp) || intl(n.who.phone) || intl(n.partner?.phone), name: nm, profile_id: n.profile_id,
        vars: { "1": nm, "2": String(n.title).slice(0, 90), "3": String(n.body).slice(0, 300) } }); }
  }
  // once Meta approves it: the home-screen tip to everyone who has not installed the app yet (partners from the day
  // after approval, the team, signed-in students). Repeats every two weeks, at most 4 times; the portal marks
  // profiles.app_installed_at when it runs from the home screen, and app_tip_people leaves those people out.
  if (T.orbuni_app_tip) {
    const { data: who } = await db.rpc("app_tip_people");
    const fn = Math.floor(Date.now() / (14 * 24 * H));
    const ids = ((who || []) as any[]).map((w) => w.id);
    const { data: prev } = ids.length ? await db.from("wa_followups").select("dedupe_key").like("dedupe_key", "app_tip:%").eq("status", "sent") : { data: [] };
    const times: Record<string, number> = {};
    for (const r of (prev || []) as any[]) { const id = String(r.dedupe_key).split(":")[1]; times[id] = (times[id] || 0) + 1; }
    for (const w of (who || []) as any[]) {
      if ((times[w.id] || 0) >= 4) continue;
      jobs.push({ trigger: w.kind === "student" ? "app_tip" : "partner", team: w.kind === "team", key: `app_tip:${w.id}:${fn}`, tpl: "orbuni_app_tip", phone: intl(w.whatsapp), name: first(w.first_name), profile_id: w.kind === "team" ? null : w.id });
    }
  }
  if (T.orbuni_quiz_followup || T.orbuni_quiz_followup_btn) {
    const { data } = await db.from("leads").select("id,name,phone,student_id").not("quiz", "is", null)
      .gte("created_at", ago(48 * H)).lte("created_at", ago(20 * 60e3)).limit(200);
    for (const l of data || []) jobs.push({ trigger: "quiz", key: `quiz:${l.id}`, tpl: "orbuni_quiz_followup", phone: intl(l.phone), name: first(l.name), lead_id: l.id, profile_id: l.student_id });
  }
  if (T.orbuni_documents_needed || T.orbuni_documents_needed_btn) {
    const { data } = await db.from("student_readiness").select("profile_id,first_name,phone,whatsapp,has_photo,has_passport,personal_done,choice_count,joined_at")
      .lte("joined_at", ago(48 * H)).gte("joined_at", ago(30 * 24 * H)).limit(300);
    const week = Math.floor(Date.now() / (7 * 24 * H));
    for (const r of data || []) {
      if (r.has_photo && r.has_passport && r.personal_done && Number(r.choice_count) > 0) continue;
      jobs.push({ trigger: "documents", key: `docs:${r.profile_id}:${week}`, tpl: "orbuni_documents_needed", phone: intl(r.whatsapp) || intl(r.phone), name: first(r.first_name), profile_id: r.profile_id });
    }
  }
  /* 22 Dec 2026 (owner): the offer message says which university, until when, and that the first monthly part already opens the letter */
  if (T.orbuni_application_update) {
    const { data } = await db.rpc("offer_wa_people");
    for (const o of (data || []) as any[]) { const nm = first(o.first_name);
      jobs.push({ trigger: "offer", key: `offer:${o.application_id}`, tpl: "orbuni_application_update", phone: intl(o.whatsapp) || intl(o.phone), name: nm, profile_id: o.profile_id, vars: { "1": nm, "2": "Your offer letter is ready", "3": String(o.line || "").slice(0, 300) } }); }
  } else if (T.orbuni_offer_ready || T.orbuni_offer_ready_btn) {
    const { data } = await db.from("application_events").select("application_id,applications(profile_id,profiles(first_name,phone,whatsapp))")
      .eq("to_status", "offer_received").gte("at", ago(48 * H)).limit(200);
    for (const e of data || []) {
      const a: any = (e as any).applications || {}; const p: any = a.profiles || {};
      jobs.push({ trigger: "offer", key: `offer:${e.application_id}`, tpl: "orbuni_offer_ready", phone: intl(p.whatsapp) || intl(p.phone), name: first(p.first_name), profile_id: a.profile_id });
    }
  }
  if (T.orbuni_checkin || T.orbuni_checkin_btn) {
    const { data } = await db.from("wa_contacts").select("id,phone,wa_name,profile_id,lead_id,last_inbound_at")
      .eq("opted_out", false).gte("last_inbound_at", ago(15 * 24 * H)).lte("last_inbound_at", ago(14 * 24 * H)).limit(200);
    for (const c of data || []) jobs.push({ trigger: "checkin", key: `checkin:${c.id}:${String(c.last_inbound_at).slice(0, 10)}`, tpl: "orbuni_checkin", phone: c.phone, name: first(c.wa_name), profile_id: c.profile_id, lead_id: c.lead_id });
  }
  if (T.orbuni_new_number) {
    const { data: st } = await db.from("profiles").select("id,first_name,phone,whatsapp").eq("role", "student").is("archived_at", null).limit(500);
    for (const p of st || []) { const ph = intl(p.whatsapp) || intl(p.phone); jobs.push({ trigger: "newnumber", key: `newnumber:${ph}`, tpl: "orbuni_new_number", phone: ph, name: first(p.first_name), profile_id: p.id }); }
    const { data: wc } = await db.from("wa_contacts").select("phone,wa_name,profile_id,lead_id").eq("opted_out", false).gte("last_inbound_at", ago(90 * 24 * H)).limit(500);
    for (const c of wc || []) jobs.push({ trigger: "newnumber", key: `newnumber:${c.phone}`, tpl: "orbuni_new_number", phone: c.phone, name: first(c.wa_name), profile_id: c.profile_id, lead_id: c.lead_id });
  }

  jobs.sort((a, b) => (PRIORITY[a.trigger] ?? 9) - (PRIORITY[b.trigger] ?? 9));

  // archived accounts and test emails are never messaged
  const pIds = [...new Set(jobs.map((j) => j.profile_id).filter(Boolean))] as string[];
  const lIds = [...new Set(jobs.map((j) => j.lead_id).filter(Boolean))] as string[];
  const blocked = new Set<string>();
  if (pIds.length || lIds.length) {
    const { data: b, error } = await db.rpc("followup_blocked", { p_profiles: pIds, p_leads: lIds });
    if (error) return json(500, { ...out, error: "could not check archived accounts; nothing sent" });
    for (const x of b || []) blocked.add((x as any).id ?? x);
  }

  const sent: string[] = [], skipped: Record<string, number> = {};
  const skip = (why: string) => { skipped[why] = (skipped[why] || 0) + 1; };
  for (const j of jobs) {
    if (sent.length >= MAX_PER_RUN || sent.length >= budget) { skip("run or daily limit"); continue; }
    if (!j.phone) { skip("no number with country code"); continue; }
    if ((j.profile_id && blocked.has(j.profile_id)) || (j.lead_id && blocked.has(j.lead_id))) { skip("archived or test"); continue; }
    const { data: done } = await db.from("wa_followups").select("id").eq("dedupe_key", j.key).maybeSingle();
    if (done) { skip("already sent"); continue; }

    let { data: c } = await db.from("wa_contacts").select("*").eq("phone", j.phone).maybeSingle();
    if (c?.opted_out) { skip("sent STOP"); continue; }
    if (!j.team && c?.last_message_at && Date.parse(c.last_message_at) > Date.now() - 24 * H) { skip("messaged in the last 24 h"); continue; }
    if (c && !j.team) {
      const { count: week } = await db.from("wa_messages").select("id", { count: "exact", head: true })
        .eq("contact_id", c.id).eq("direction", "out").not("template_key", "is", null).gte("created_at", ago(7 * 24 * H));
      if ((week || 0) >= PER_WEEK) { skip("already 2 this week"); continue; }
    }
    if (!c) {
      c = (await db.from("wa_contacts").insert({ phone: j.phone, wa_name: j.name !== "there" ? j.name : null, profile_id: j.profile_id || null, lead_id: j.lead_id || null }).select("*").single()).data;
      if (!c) { skip("could not create chat"); continue; }
    }
    // claim the key first so two overlapping runs can't both send
    const claim = await db.from("wa_followups").insert({ contact_id: c.id, trigger: j.trigger, dedupe_key: j.key, status: "sending" });
    if (claim.error) { skip("already sent"); continue; }
    // the version with tap buttons once Meta has approved it, the plain one otherwise
    const tk = T[j.tpl + "_btn"] ? j.tpl + "_btn" : j.tpl, t = T[tk];
    if (!t) { await db.from("wa_followups").update({ status: "skipped: template not approved" }).eq("dedupe_key", j.key); skip("template not approved"); continue; }
    const vv = j.vars || { "1": j.name }; let pv = String(t.body); for (const [k, v] of Object.entries(vv)) pv = pv.split(`{{${k}}}`).join(v);
    const res = await sendAndLog(db, c, { author: "template", contentSid: t.content_sid, vars: vv, templateKey: tk, preview: pv });
    await db.from("wa_followups").update({ status: res.ok ? "sent" : "failed: " + (res.error || "").slice(0, 200) }).eq("dedupe_key", j.key);
    if (res.ok) sent.push(j.key); else skip("Twilio refused");
  }
  return json(200, { ...out, candidates: jobs.length, sent: sent.length, skipped });
});
