// team-welcome: a welcome link for a new teammate that keeps working until a date we choose (e.g. "until Monday").
//
// Why: Supabase's own invite / password links expire within 24 hours. This link does not sign anyone in by itself:
// each click checks the link in team_welcome_links and only then asks Supabase for a FRESH password link and
// forwards to it. The person lands on myorbuni.com, chooses a password, and is in their portal.
// Once the person has signed in, the link stops working (they use email + password from then on).
//
//   GET  /team-welcome?t=TOKEN                 -> 302 to a fresh password link (or a friendly page if not valid)
//   POST /team-welcome  (x-orb-secret only)    -> {action:"create", user_id, expires_at, send?:true}
//                                                 makes a link; send:true also emails it (Resend, Orbuni design)
//                                              -> {action:"check", user_id}  dry run: where would the link land
// Only the SHA-256 of a token is stored. verify_jwt is off because the person clicking is not signed in.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) ?? "").trim();
const SITE = "https://myorbuni.com";
const LANDING = SITE + "/app/?welcome=1";          // the app reads the token and asks for a new password
const LINK_BASE = SITE + "/welcome/?t=";            // the worker forwards /welcome/ to this function
const CRON = env("ORB_CRON_SECRET");
const sb = () => createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

async function sha256(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function token() {
  const b = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

function page(title: string, text: string, cta = "Go to sign in", href = SITE + "/app/#login/team") {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · myORBUNI</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&display=swap">
<style>:root{color-scheme:dark}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(120% 80% at 50% 0%,#1b2440,#0d0f13 60%);color:#fff;font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
.c{width:min(420px,calc(100% - 32px));padding:32px 28px;border-radius:24px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(20px);text-align:center}
.wm{display:inline-block;position:relative;font-weight:800;font-size:22px;letter-spacing:-.01em;margin:6px 0 18px}.wm em{position:absolute;left:0;bottom:70%;font:italic 400 22px/1 'Instrument Serif',Georgia,serif;color:#F2B544;transform:rotate(-7deg)}
h1{font-size:22px;margin:0 0 8px}p{color:#aab4c8;margin:0 0 22px}a{display:inline-block;padding:14px 26px;border-radius:999px;background:#F2B544;color:#1a1204;font-weight:700;text-decoration:none}</style></head>
<body><div class="c"><div class="wm"><em>my</em>ORBUNI</div><h1>${esc(title)}</h1><p>${esc(text)}</p><a href="${href}">${esc(cta)}</a></div></body></html>`,
    { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}

async function freshLink(db: ReturnType<typeof sb>, userId: string, open = false) {
  const { data: u, error } = await db.auth.admin.getUserById(userId);
  if (error || !u?.user?.email) return { error: "no user" };
  const { data, error: e2 } = await db.auth.admin.generateLink(open ? { type: "magiclink", email: u.user.email, options: { redirectTo: SITE + "/app/" } } : { type: "recovery", email: u.user.email, options: { redirectTo: LANDING } });
  if (e2 || !data?.properties?.action_link) return { error: e2?.message || "no link" };
  return { user: u.user, link: data.properties.action_link as string };
}

function emailHtml(first: string, link: string, until: string, partner = false, reset = false, note: string[] = [], intro: string[] = []) {
  const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const step = (n: number, t: string, d: string) => `<tr><td valign="top" style="padding:0 14px 16px 0;width:34px"><div style="width:30px;height:30px;border-radius:15px;background:#F2B544;color:#0E1626;font:800 14px/30px ${SANS};text-align:center">${n}</div></td><td valign="top" style="padding:0 0 16px;font:400 15px/1.55 ${SANS};color:#3B475A"><b style="color:#111826">${t}</b><br>${d}</td></tr>`;
  const partnerBody = `
<p style="margin:0 0 18px">Congratulations, your agency is approved as a <b>myORBUNI partner</b>. Your portal, your referral link and your own wallet are ready.</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#F2B544" style="border-radius:12px"><a href="${link}" style="display:block;padding:16px 30px;font:800 16px/1 ${SANS};color:#0E1626;text-decoration:none">Set my password &rarr;</a></td></tr></table>
<p style="margin:12px 0 26px;font-size:13px;color:#6B778C">This button works until ${esc(until)}. After your first sign-in, use your email and password.</p>
<h2 style="margin:0 0 14px;font:800 19px/1.3 ${SANS};color:#111826">Your first 10 minutes, step by step</h2>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%">
${step(1, "Set your password", "Tap the gold button above and choose a password (at least 8 characters).")}
${step(2, "Sign in on your phone", "Open <a href=\"https://myorbuni.com/app/\" style=\"color:#B8791A\">myorbuni.com/app</a>, choose <b>Partner</b>, swipe up and sign in with this email.")}
${step(3, "Add the app to your home screen", "<b>iPhone:</b> in Safari tap <b>Share</b>, then <b>Add to Home Screen</b>. <b>Android:</b> in Chrome tap the <b>&#8942;</b> menu, then <b>Install app</b>. Updates and messages then reach you straight away.")}
${step(4, "Take the 1-minute tour", "It opens by itself the first time and shows you where everything is, including how to reach the myORBUNI team.")}
${step(5, "Bring your first student", "Tap <b>Add a student</b> (name, email, WhatsApp), or share your link. Everyone who signs up through your link is your student.")}
${step(6, "Open your wallet", "Go to <b>Earnings &rarr; Wallet</b> and verify your ID once. Then you can withdraw to your bank, mobile money or crypto.")}
${step(7, "Talk to us anytime", "Open <b>Space</b> to message the myORBUNI team, or reply to this email.")}
</table>
<h2 style="margin:10px 0 12px;font:800 19px/1.3 ${SANS};color:#111826">How we work together</h2>
<ul style="margin:0 0 6px;padding-left:20px;font:400 15px/1.6 ${SANS};color:#3B475A">
<li style="margin-bottom:8px"><b>You get the full university commission</b> for every student you bring. We take nothing out of it.</li>
<li style="margin-bottom:8px"><b>Service fees:</b> students pay myORBUNI for services such as applications, visa support, housing and airport pickup. If you handle some of these yourself (for example meeting your student at the airport), you share in the service fee for that service. We agree it with you first.</li>
<li style="margin-bottom:8px"><b>Prefer to rest?</b> Our team handles everything from A to Z, and you still get the full commission.</li>
<li><b>Your own account and wallet</b>, with every payment and withdrawal in your portal.</li>
</ul>
<p style="margin:18px 0 0;padding:14px 16px;border-radius:12px;background:#EAF3FF;font-size:14.5px;color:#3B475A"><b style="color:#111826">Your welcome gift:</b> Growth is free for your first 14 days: the blue tick, myORBUNI AI and statements. After that, keep it at 50% off for 3 months with your own one-time code, waiting in your portal under More, then Your plan.</p>`;
  const teamBody = `
<p style="margin:0 0 18px">Your myORBUNI team account is ready. Tap the button, choose your password, and you are in your portal.</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#F2B544" style="border-radius:12px"><a href="${link}" style="display:block;padding:16px 30px;font:800 16px/1 ${SANS};color:#0E1626;text-decoration:none">Set my password &rarr;</a></td></tr></table>
<p style="margin:18px 0 0;font-size:14px;color:#6B778C">This link works until ${esc(until)}. After you have signed in once, sign in with your email and password.</p><p style="margin:16px 0 0;padding:14px 16px;border-radius:12px;background:#FFF7E6;font-size:14.5px;color:#3B475A"><b style="color:#111826">Get the app:</b> on iPhone open myorbuni.com/app in Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>. On Android open it in Chrome, tap the <b>&#8942;</b> menu, then <b>Install app</b>.</p>${note.length ? `<h2 style="margin:24px 0 10px;font:800 18px/1.3 ${SANS};color:#111826">Waiting for you</h2><ul style="margin:0;padding-left:20px;font:400 15px/1.6 ${SANS};color:#3B475A">${note.map((n) => `<li style="margin-bottom:6px">${esc(n)}</li>`).join("")}</ul>` : ""}`;
  return `<!doctype html><html><body style="margin:0;background:#EEF1F6"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF1F6"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%">
<tr><td style="background:#0E1626;border-radius:16px 16px 0 0;padding:18px 28px;font:800 19px/1 ${SANS};color:#fff"><i style="font-family:Georgia,serif;font-weight:400;color:#F2B544">my</i>ORBUNI</td></tr>
<tr><td style="background:#fff;padding:30px 32px;border-left:1px solid #E4E8EF;border-right:1px solid #E4E8EF;font:400 16px/1.6 ${SANS};color:#3B475A">
<h1 style="margin:0 0 14px;font:800 26px/1.2 ${SANS};color:#111826">${reset ? "Set a new password, " : partner ? "Welcome, " : "Welcome to the team, "}${esc(first)}</h1>
${intro.length ? `<div style="margin:0 0 20px;padding:16px 18px;border-radius:12px;background:#F5F7FA;border-left:4px solid #F2B544">${intro.map((x) => `<p style="margin:0 0 10px;font:400 15.5px/1.6 ${SANS};color:#3B475A">${esc(x)}</p>`).join("")}</div>` : ""}
${reset ? teamBody.replace("Your myORBUNI team account is ready.", "Here is the link you asked for.") : partner ? partnerBody : teamBody}
</td></tr>
<tr><td style="background:#0E1626;border-radius:0 0 16px 16px;padding:18px 32px;font:400 12px/1.6 ${SANS};color:#7183A0">&copy; 2026 <i style="font-family:Georgia,serif;color:#F2B544">my</i>ORBUNI &middot; Istanbul</td></tr>
</table></td></tr></table></body></html>`;
}

/* ---------- 22 Dec 2026: "email me a link" for everyone ----------
   Some phones cannot finish the robot check (it asks for a tap, or an in-app browser blocks it), and then nobody could sign up, sign in
   or reset a password. The portal now offers a link by email instead. Nothing here says whether an address has an account, the link goes
   only to that inbox, works for two hours, and there are limits per address, per connection and for the whole site. */
const CORS = { "access-control-allow-origin": SITE, "access-control-allow-headers": "content-type, apikey, authorization, x-client-info", "access-control-allow-methods": "POST, OPTIONS", vary: "origin" };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });
function linkMail(first: string, link: string, kind: string, until: string, lines: string[] = []) {
  const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const h = kind === "reset" ? "Choose a new password" : kind === "signup" ? "Your account is ready" : "Your sign-in link";
  const p = kind === "reset" ? "Tap the button, choose a new password, and you are in." : kind === "signup" ? "Tap the button to confirm your email. Your portal opens straight away." : "Tap the button and your portal opens. No password needed.";
  return `<!doctype html><html><body style="margin:0;background:#EEF1F6"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF1F6"><tr><td align="center" style="padding:24px 10px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:560px;max-width:100%">
<tr><td style="background:#0E1626;border-radius:16px 16px 0 0;padding:18px 28px;font:800 19px/1 ${SANS};color:#fff"><i style="font-family:Georgia,serif;font-weight:400;color:#F2B544">my</i>ORBUNI</td></tr>
<tr><td style="background:#fff;padding:30px 32px;border:1px solid #E4E8EF;border-top:0;font:400 16px/1.6 ${SANS};color:#3B475A"><h1 style="margin:0 0 12px;font:800 26px/1.2 ${SANS};color:#111826">${h}</h1>
<p style="margin:0 0 18px">Hi ${esc(first)}. ${p}</p>${lines.map((x) => `<p style="margin:0 0 12px">${esc(x)}</p>`).join("")}
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#F2B544" style="border-radius:12px"><a href="${link}" style="display:block;padding:16px 30px;font:800 16px/1 ${SANS};color:#0E1626;text-decoration:none">${kind === "reset" ? "Choose my password" : "Open my portal"} &rarr;</a></td></tr></table>
<p style="margin:18px 0 0;font-size:14px;color:#6B778C">The button works until ${esc(until)}. Do not forward this email: whoever taps it opens your account. Did not ask for it? Ignore it, nothing changes.</p></td></tr>
<tr><td style="background:#0E1626;border-radius:0 0 16px 16px;padding:18px 32px;font:400 12px/1.6 ${SANS};color:#7183A0">&copy; 2026 <i style="font-family:Georgia,serif;color:#F2B544">my</i>ORBUNI &middot; Istanbul</td></tr></table></td></tr></table></body></html>`;
}
async function sendLink(db: ReturnType<typeof sb>, u: { id: string; email: string; first: string }, kind: string, hours: number, uses: number, by: string, o: { subject?: string; lines?: string[]; until?: string } = {}) {
  const t = token();
  const { error } = await db.from("team_welcome_links").insert({ token_hash: await sha256(t), user_id: u.id, expires_at: new Date(Date.now() + hours * 3600e3).toISOString(), created_by: by, kind: kind === "reset" ? "reset" : "signin", max_uses: uses });
  if (error) { console.warn("link", error.message); return false; }
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env("RESEND_API_KEY"), "content-type": "application/json" },
    body: JSON.stringify({ from: (env("RESEND_FROM") || "myORBUNI <hello@myorbuni.com>").replace(/^"?Orbuni"?(?= <)/, "myORBUNI"), reply_to: env("RESEND_REPLY_TO") || undefined, to: [u.email],
      subject: o.subject || (kind === "reset" ? "Choose a new myORBUNI password" : kind === "signup" ? "Confirm your email and open myORBUNI" : "Your myORBUNI sign-in link"), html: linkMail(u.first || "there", LINK_BASE + t, kind, o.until || "two hours from now", o.lines) }) });
  if (!r.ok) console.warn("link mail", r.status);
  return r.ok ? ((await r.json()).id || true) : false;
}
async function publicLink(req: Request, db: ReturnType<typeof sb>, b: any) {
  const kind = ["signin", "signup", "reset"].includes(b.kind) ? b.kind : "signin", email = String(b.email || "").trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return out({ ok: false, error: "That does not look like a complete email address." }, 400);
  const salt = env("SUPABASE_SERVICE_ROLE_KEY").slice(-24), who = (await sha256(salt + email)).slice(0, 32);
  const ip = (await sha256(salt + (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0] || "?").trim())).slice(0, 32);
  const ago = new Date(Date.now() - 3600e3).toISOString(), n = async (c: string, v: string) => { let q = db.from("signin_link_hits").select("id", { count: "exact", head: true }).gte("at", ago); if (c) q = q.eq(c, v); const r = await q; return r.error ? 9999 : r.count || 0; };
  const [a, c, all] = await Promise.all([n("who", who), n("ip", ip), n("", "")]);
  if (a >= 4 || c >= 20 || all >= 150) return out({ ok: false, error: "You have asked for a few links already. Check your inbox and Spam, or try again in an hour." }, 429);
  await db.from("signin_link_hits").insert({ who, ip, kind });
  let { data: p } = await db.from("profiles").select("id,email,first_name,archived_at").ilike("email", email.replace(/[%_\\]/g, "\\$&")).limit(1).maybeSingle();
  let k = kind;
  if (!p && kind === "signup") {
    const pw = String(b.password || ""), d = b.data && typeof b.data === "object" ? b.data : {}, s = (x: unknown, m = 80) => { const v = String(x ?? "").trim().slice(0, m); return v || null; };
    if (pw.length < 10 || pw.length > 72) return out({ ok: false, error: "Choose a password of at least 10 characters." }, 400);
    const { data: nu, error } = await db.auth.admin.createUser({ email, password: pw, email_confirm: false, user_metadata: { first_name: s(d.first_name), last_name: s(d.last_name), phone: s(d.phone, 30), whatsapp: s(d.whatsapp, 30), country: s(d.country), level_of_study: s(d.level_of_study) } });
    if (error || !nu?.user) { console.warn("signup link", error?.message); return out({ ok: false, error: /PAUSED/.test(error?.message || "") ? "New student accounts are paused for now." : /password/i.test(error?.message || "") ? "Choose a stronger password." : "We could not create the account just now. Please try again in a minute." }, 400); }
    p = { id: nu.user.id, email, first_name: s(d.first_name), archived_at: null } as any;
  } else if (kind === "signup") k = "signin";
  if (!p || p.archived_at) return out({ ok: true });     // the same answer as for a known address
  const sent = await sendLink(db, { id: p.id, email, first: String(p.first_name || "").split(" ")[0] }, k, 2, 5, "self");
  return sent ? out({ ok: true }) : out({ ok: false, error: "The email did not leave just now. Please try again in a minute." }, 502);
}

Deno.serve(async (req) => {
  const db = sb();
  const url = new URL(req.url);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

  if (req.method === "GET") {
    const t = url.searchParams.get("t") || "";
    if (!/^[A-Za-z0-9_-]{30,80}$/.test(t)) return page("This link is not complete", "Open the link from your welcome email again, or ask Nurudeen for a new one.");
    const { data: row } = await db.from("team_welcome_links").select("*").eq("token_hash", await sha256(t)).maybeSingle();
    if (!row || row.revoked_at) return page("This link no longer works", "Go to the sign-in screen and ask for a new link. It arrives in a minute.");
    if (new Date(row.expires_at).getTime() < Date.now()) return page("This link has expired", "Ask Nurudeen for a new welcome link.");
    const own = row.kind === "signin" || row.kind === "reset";
    if (own && (row.uses || 0) >= (row.max_uses || 5)) return page("This link has been used", "Sign in with your email, or ask for a new link on the sign-in screen.", "Go to sign in", SITE + "/app/#login/student");
    const r = await freshLink(db, row.user_id, row.kind === "signin");
    if ("error" in r) { console.warn("team-welcome", r.error); return page("Something went wrong", "Please try the link again in a minute."); }
    if (!own && r.user.last_sign_in_at) {
      await db.from("team_welcome_links").update({ revoked_at: new Date().toISOString() }).eq("token_hash", row.token_hash);
      return page("You have already signed in", "Sign in with your email and password. Forgot it? Use “Forgot password” on the sign-in screen.");
    }
    await db.from("team_welcome_links").update({ uses: (row.uses || 0) + 1, last_used_at: new Date().toISOString() }).eq("token_hash", row.token_hash);
    return new Response(null, { status: 302, headers: { location: r.link, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
  }

  if (req.method !== "POST") return new Response("method", { status: 405 });
  if (url.searchParams.get("link") === "1") {
    const raw = await req.text(); if (raw.length > 4000) return out({ ok: false, error: "too long" }, 413);
    let j: any = null; try { j = JSON.parse(raw); } catch (_) { /* not ours */ }
    return j ? await publicLink(req, db, j) : out({ ok: false, error: "bad request" }, 400);
  }
  if (!CRON || req.headers.get("x-orb-secret") !== CRON) return new Response("forbidden", { status: 403 });
  const b = await req.json().catch(() => ({}));
  const db2 = db;

  // the owner asks us to help someone who is stuck: a one-tap link to their own inbox, up to 72 hours
  if (b.action === "help") {
    const { data: p } = await db2.from("profiles").select("id,email,first_name,archived_at").eq("id", String(b.user_id || "")).maybeSingle();
    if (!p?.email || p.archived_at) return Response.json({ ok: false, error: "no such person" }, { status: 400 });
    const id = await sendLink(db2, { id: p.id, email: p.email, first: String(p.first_name || "").split(" ")[0] }, "signin", Math.min(72, Number(b.hours) || 48), 10, "owner", { subject: b.subject ? String(b.subject).slice(0, 120) : undefined, until: b.until_text ? String(b.until_text).slice(0, 60) : undefined, lines: (Array.isArray(b.lines) ? b.lines : []).map((x: unknown) => String(x).slice(0, 400)).slice(0, 8) });
    return Response.json({ ok: !!id, sent: id });
  }

  if (b.action === "check") {
    const r = await freshLink(db2, String(b.user_id || ""));
    if ("error" in r) return Response.json({ ok: false, error: r.error });
    const lu = new URL(r.link);   // report only where it lands, never the token
    return Response.json({ ok: true, verify_host: lu.host, redirect_to: lu.searchParams.get("redirect_to"), type: lu.searchParams.get("type"), signed_in_before: !!r.user.last_sign_in_at });
  }

  // "reset": a fresh password link (valid about an hour), emailed straight to the person. For someone who has
  // already signed in and forgot their password (the welcome link stops working after the first sign-in).
  if (b.action === "reset") {
    const userId = String(b.user_id || "");
    const { data: prof } = await db2.from("profiles").select("first_name, role").eq("id", userId).maybeSingle();
    if (!prof || !["staff", "admin", "partner"].includes(prof.role)) return Response.json({ ok: false, error: "not a team or partner account" }, { status: 400 });
    const r = await freshLink(db2, userId);
    if ("error" in r) return Response.json({ ok: false, error: r.error });
    const isPartner = prof.role === "partner";
    const rs = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: "Bearer " + env("RESEND_API_KEY"), "content-type": "application/json" },
      body: JSON.stringify({ from: (env("RESEND_FROM") || "myORBUNI <hello@myorbuni.com>").replace(/^"?Orbuni"?(?= <)/, "myORBUNI"), reply_to: env("RESEND_REPLY_TO") || undefined, to: [r.user.email],
        subject: "Set a new password for your myORBUNI " + (isPartner ? "partner" : "team") + " account", html: emailHtml(prof.first_name || "there", r.link, "about an hour from now", isPartner, true) }),
    });
    return Response.json({ ok: rs.ok, sent: rs.ok ? (await rs.json()).id || true : "resend " + rs.status });
  }

  // "set_email": the owner changes a team member's or partner's login email (login + profile together). `from` must match the
  // current address, nobody else may hold the new one, and every link sent to the old address stops working.
  if (b.action === "set_email") {
    const userId = String(b.user_id || ""), from = String(b.from || "").trim().toLowerCase(), to = String(b.to || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) return Response.json({ ok: false, error: "that is not an email address" }, { status: 400 });
    const { data: u } = await db2.auth.admin.getUserById(userId);
    const { data: prof } = await db2.from("profiles").select("role").eq("id", userId).maybeSingle();
    if (!u?.user || !prof || !["staff", "admin", "partner"].includes(prof.role)) return Response.json({ ok: false, error: "not a team or partner account" }, { status: 400 });
    if (String(u.user.email || "").toLowerCase() !== from) return Response.json({ ok: false, error: "the current email is different" }, { status: 409 });
    const { data: taken } = await db2.from("profiles").select("id").ilike("email", to.replace(/[%_\\]/g, "\\$&")).neq("id", userId).limit(1);
    if (taken?.length) return Response.json({ ok: false, error: "someone else already uses that email" }, { status: 409 });
    const { data: up, error } = await db2.auth.admin.updateUserById(userId, { email: to });
    if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
    const { error: pe } = await db2.from("profiles").update({ email: to }).eq("id", userId);
    await db2.from("team_welcome_links").update({ revoked_at: new Date().toISOString() }).eq("user_id", userId).is("revoked_at", null);
    return Response.json({ ok: !pe, login_email: up?.user?.email, profile: pe ? pe.message : "updated" });
  }

  if (b.action === "create") {
    const userId = String(b.user_id || "");
    const exp = new Date(String(b.expires_at || ""));
    if (!userId || isNaN(exp.getTime()) || exp.getTime() < Date.now()) return Response.json({ ok: false, error: "user_id and a future expires_at are needed" }, { status: 400 });
    const { data: u } = await db2.auth.admin.getUserById(userId);
    const { data: prof } = await db2.from("profiles").select("first_name, role").eq("id", userId).maybeSingle();
    if (!u?.user?.email || !prof || !["staff", "admin", "partner"].includes(prof.role)) return Response.json({ ok: false, error: "not a team or partner account" }, { status: 400 });
    const isPartner = prof.role === "partner";
    // one live link per person: older unused links stop working
    await db2.from("team_welcome_links").update({ revoked_at: new Date().toISOString() }).eq("user_id", userId).is("revoked_at", null);
    const t = token();
    const { error } = await db2.from("team_welcome_links").insert({ token_hash: await sha256(t), user_id: userId, expires_at: exp.toISOString(), created_by: String(b.by || "owner") });
    if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
    const link = LINK_BASE + t;
    let sent: unknown = false;
    // already has a password (signed in before): the button simply opens the portal
    const known = !!u.user.last_sign_in_at;
    if (b.send) {
      const until = String(b.until_text || exp.toUTCString());
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: "Bearer " + env("RESEND_API_KEY"), "content-type": "application/json" },
        body: JSON.stringify({ from: (env("RESEND_FROM") || "myORBUNI <hello@myorbuni.com>").replace(/^"?Orbuni"?(?= <)/, "myORBUNI"), reply_to: env("RESEND_REPLY_TO") || undefined, to: [u.user.email],
          subject: b.subject ? String(b.subject).slice(0, 120) : isPartner ? "You're approved: welcome to myORBUNI partners" : "Your myORBUNI team account: set your password", html: (known ? (h: string) => h.split(link).join("https://myorbuni.com/app/").split("Set my password &rarr;").join("Open my portal &rarr;").split("Tap the button, choose your password, and you are in your portal.").join("Tap the button and sign in with your email and password.").replace(/This (?:button|link) works until[^<]*\./, "Sign in with the email and password you already use. Forgot it? Tap Forgot password on the sign-in screen.") : (h: string) => h)(emailHtml(prof.first_name || "there", link, until, isPartner, false, (Array.isArray(b.note) ? b.note : []).map((x: unknown) => String(x).slice(0, 240)).slice(0, 8), (Array.isArray(b.intro) ? b.intro : []).map((x: unknown) => String(x).slice(0, 600)).slice(0, 6))) }),
      });
      sent = r.ok ? (await r.json()).id || true : "resend " + r.status;
    }
    return Response.json({ ok: true, link: b.send ? undefined : link, sent, expires_at: exp.toISOString() });
  }
  return Response.json({ ok: false, error: "unknown action" }, { status: 400 });
});
