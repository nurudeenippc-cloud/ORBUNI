// Orbuni WhatsApp: creates the message templates in Twilio, submits them to Meta for approval, and keeps
// public.wa_templates in step with Meta's decision. Called by pg_cron (x-orb-secret); safe to run any number of times.
//
// 6 Dec 2026, new number (+1 443 702 5942). Meta disabled the old account after rejecting a batch of image "poster"
// templates as SCAM. Safeguards here:
//  - every template must pass the safety gate (lint.js, the same rules the automated checks run) or it is not submitted;
//  - at most 3 submissions per run, and nothing new while 20 or more are waiting for Meta (no bulk submissions);
//  - a template Meta rejected or paused is never resubmitted automatically; the team is alerted instead;
//  - the list itself (templates.js) is small, plain and reviewed in code like everything else.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { TEMPLATES } from "./templates.js";
import { lintTemplate } from "./lint.js";

const sb = () => createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false } });
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const SID = (Deno.env.get("TWILIO_ACCOUNT_SID") ?? "").trim();
const TOKEN = (Deno.env.get("TWILIO_AUTH_TOKEN") ?? "").trim();
const CRON = (Deno.env.get("ORB_CRON_SECRET") ?? "").trim();
const AUTH = { Authorization: "Basic " + btoa(SID + ":" + TOKEN) };
const MAX_SUBMIT_PER_RUN = 3, MAX_WAITING = 20;
const BAD = new Set(["rejected", "paused", "disabled"]);

type T = { key: string; category: "UTILITY" | "MARKETING"; body: string; vars?: Record<string, string>; quick?: { title: string; id?: string }[]; link?: { title: string; url: string }; media?: string };
function typesFor(t: T) {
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
  let waiting = (rows || []).filter((r) => ["received", "pending", "in_review", "submitted"].includes(String(r.approval))).length;
  let submitted = 0;
  const report: any[] = [];
  const tell = async (title: string, body: string) => {
    await db.rpc("raise_notification", { p_kind: "system_alert", p_title: title, p_body: body, p_subject_id: null, p_entity_type: "wa_template", p_entity_id: null, p_payload: {} });
  };

  for (const t of TEMPLATES as T[]) {
    let row = have[t.key];
    // 0. the safety gate
    const problems = lintTemplate(t);
    if (problems.length) { report.push({ key: t.key, blocked: problems }); continue; }
    // never resubmit something Meta refused
    if (row && BAD.has(String(row.approval))) { report.push({ key: t.key, approval: row.approval, held: "Meta refused it: fix the wording under a new key, it is not resubmitted automatically" }); continue; }
    // 1. create the content in Twilio once (and only within the submission budget)
    if (!row?.content_sid) {
      if (submitted >= MAX_SUBMIT_PER_RUN || waiting >= MAX_WAITING) { report.push({ key: t.key, held: "submission budget for this run is used up; next run" }); continue; }
      const c = await tw("https://content.twilio.com/v1/Content", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendly_name: t.key, language: "en", variables: t.vars || { "1": "Aisha" }, types: typesFor(t) }) });
      if (!c.ok) { report.push({ key: t.key, step: "create", error: c.j.message || c.status }); continue; }
      row = { key: t.key, content_sid: c.j.sid, approval: "not_submitted", body: t.body, meta_name: t.key };
      await db.from("wa_templates").upsert({ ...row, next_sid: null, next_approval: null, updated_at: new Date().toISOString() });
    }
    // 2. submit to Meta once
    if (row.approval === "not_submitted") {
      if (submitted >= MAX_SUBMIT_PER_RUN || waiting >= MAX_WAITING) { report.push({ key: t.key, held: "submission budget for this run is used up; next run" }); continue; }
      const s = await tw(`https://content.twilio.com/v1/Content/${row.content_sid}/ApprovalRequests/whatsapp`, { method: "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: t.key, category: t.category }) });
      if (!s.ok) { report.push({ key: t.key, step: "submit", error: s.j.message || s.status }); continue; }
      row.approval = "received"; submitted++; waiting++;
      await db.from("wa_templates").update({ approval: "received", updated_at: new Date().toISOString() }).eq("key", t.key);
    }
    // 3. read Meta's decision; tell the team the moment one is refused or paused
    const a = await tw(`https://content.twilio.com/v1/Content/${row.content_sid}/ApprovalRequests`);
    const st = String(a.j?.whatsapp?.status || row.approval || "").toLowerCase();
    const why = a.j?.whatsapp?.rejection_reason || null;
    if (st && st !== row.approval) {
      await db.from("wa_templates").update({ approval: st, updated_at: new Date().toISOString() }).eq("key", t.key);
      if (BAD.has(st)) await tell(`WhatsApp template ${st}: ${t.key}`,
        `Meta ${st} the WhatsApp template "${t.key}"${why ? ". Reason: " + why : ""}. It will not be sent or resubmitted. Rewrite it more plainly under a new name; do not resubmit the same wording.`);
    }
    report.push({ key: t.key, approval: st, ...(why ? { why } : {}) });
  }
  return json(200, { submitted, waiting, templates: report });
});
