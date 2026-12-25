// "community" (24 Dec 2026, owner: "we're only bringing their community chat into it ... available for their own customers on the marketplace").
// One community for each seller, on the seller's own payment account: a chat and an announcements room. The rooms, the members and the messages live at the payment company;
// this function only makes the two rooms once, checks who may enter, and hands out a pass for one hour. The key never leaves the server.
//   {action:"list"}            the communities of this person: their own (sellers) and those they bought from
//   {action:"app_add"|"app_off", mine, kind:"course"}, {action:"course_new"|"lesson_new", mine, …}   seller only
//   {action:"courses"|"course"|"lesson", id|mine, …}   reading a course
//   {action:"open", id|mine}   makes the rooms if needed, lets a buyer in, returns {token, chat, news}
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
const env = (k: string) => Deno.env.get(k) ?? "", URL_ = env("SUPABASE_URL"), SERVICE = env("SUPABASE_SERVICE_ROLE_KEY"), ANON = env("SUPABASE_ANON_KEY"), CRON = env("ORB_CRON_SECRET");
const KEY = env("WHOP_API_KEY").replace(/\s+/g, ""), API = "https://api.whop.com/api/v1", OURS = "biz_340OHdZOPCa81N", ORIGINS = ["https://myorbuni.com", "https://www.myorbuni.com"], UUID = /^[0-9a-f-]{36}$/i;
const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Vary": "Origin" });
async function api(method: string, path: string, body?: unknown, idem?: string) {
  const r = await fetch(API + path, { method, headers: { Authorization: "Bearer " + KEY, Accept: "application/json", "Api-Version-Date": "2026-12-18", ...(body ? { "Content-Type": "application/json" } : {}), ...(idem ? { "Idempotency-Key": idem } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const j: any = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, j, why: String(j?.error?.message || j?.message || r.status).replace(/apik_\w+/g, "[key]").slice(0, 240) };
}
class Stop extends Error { constructor(public code: number, m: string, public detail = "") { super(m); } }
type Seller = { partner_id: string | null; seller_id: string | null; account: string; name: string };

/* the account a person sells with */
async function sellerOf(svc: any, uid: string): Promise<Seller | null> {
  const { data: m } = await svc.from("profiles").select("id, role, partner_id, first_name, last_name, is_owner, archived_at").eq("id", uid).maybeSingle(); if (!m || m.archived_at) return null;
  if (m.role === "partner" && m.partner_id) { const { data: p } = await svc.from("partners").select("id, agency_name, status, whop_account_id").eq("id", m.partner_id).maybeSingle(); return p?.status === "approved" && /^biz_/.test(p.whop_account_id || "") ? { partner_id: p.id, seller_id: null, account: p.whop_account_id, name: p.agency_name || "Community" } : null; }
  if (!["staff", "admin"].includes(m.role)) return null; if (m.is_owner) return { partner_id: null, seller_id: m.id, account: OURS, name: "myORBUNI" };
  const { data: w } = await svc.from("team_wallets").select("account_id").eq("profile_id", m.id).maybeSingle(); return /^biz_/.test(w?.account_id || "") && w.account_id !== OURS ? { partner_id: null, seller_id: m.id, account: w.account_id, name: ((m.first_name || "") + " " + (m.last_name || "")).trim() } : null;
}
/* the rooms are made once; a second call finds them by our own name for them */
async function ensure(svc: any, s: Seller) {
  let { data: c } = await svc.from("communities").select("*").eq("account_id", s.account).maybeSingle();
  if (!c) { const r = await svc.from("communities").insert({ partner_id: s.partner_id, seller_id: s.seller_id, account_id: s.account, name: s.name }).select("*").maybeSingle(); c = r.data || (await svc.from("communities").select("*").eq("account_id", s.account).maybeSingle()).data; if (!c) throw new Stop(500, "The community couldn’t be made. Try again.", r.error?.message); }
  const set = async (v: Record<string, unknown>) => { Object.assign(c, v); await svc.from("communities").update(v).eq("id", c.id); };
  if (!c.owner_user) { const a = await api("GET", "/accounts/" + s.account), u = String(a.j?.owner?.id || ""); if (!/^user_/.test(u)) throw new Stop(502, "The community couldn’t open. Try again in a minute.", "owner " + a.why); await set({ owner_user: u }); }
  if (!c.product_id) { const p = await api("POST", "/products", { account_id: s.account, title: "Community", visibility: "hidden", metadata: { kind: "community", orbuni_community: c.id } }, "orbuni-com-" + c.id); if (!/^prod_/.test(String(p.j?.id || ""))) throw new Stop(502, "The community couldn’t open. Try again in a minute.", "product " + p.why); await set({ product_id: p.j.id }); }
  for (const [k, name] of [["chat", "Chat"], ["news", "Announcements"]]) if (!c[k + "_id"]) {
    const r = await api("POST", "/channels", { kind: "community", account_id: s.account, product_id: c.product_id, name, external_id: "orbuni-" + k }); if (!/^chat_feed_/.test(String(r.j?.id || ""))) throw new Stop(502, "The community couldn’t open. Try again in a minute.", k + " " + r.why);
    const x = String(r.j.experience?.id || r.j.experience_id || ""); await set({ [k + "_id"]: r.j.id, [k + "_exp"]: x || null });
    if (k === "news") { const m = await api("PATCH", "/channels/" + r.j.id, { moderation: { who_can_post: "admins" } }); if (!m.ok) { await set({ news_id: null }); throw new Stop(502, "The community couldn’t open. Try again in a minute.", "news rule " + m.why); } }
  }
  /* everybody who has one of the services gets in: both rooms hang on every service */
  let q = svc.from("market_services").select("product_id").not("product_id", "is", null).neq("status", "removed"); q = s.partner_id ? q.eq("partner_id", s.partner_id) : s.account === OURS ? q.eq("company", true) : q.eq("seller_id", s.seller_id);
  const { data: sv } = await q, linked: string[] = c.linked || [], more = (sv || []).map((x: any) => x.product_id).filter((p: string) => !linked.includes(p));
  for (const p of more.slice(0, 20)) { let ok = true; for (const e of [c.chat_exp, c.news_exp, (c.apps || []).find((a: any) => a.kind === "course")?.exp]) if (e) { const r = await api("POST", "/experiences/" + e + "/attach", { product_id: p }); if (!r.ok && !/already/i.test(r.why)) { ok = false; console.warn("attach", p, r.why); } } if (ok) linked.push(p); }
  if (more.length) await set({ linked });
  return c;
}
async function pass(account: string, user: string, seller: boolean) {
  const exp = new Date(Date.now() + 60 * 60 * 1000).toISOString(), base = ["chat:message:create", "chat:read"];
  for (const a of seller ? [[...base, "chat:moderate"], base] : [base]) { const t = await api("POST", "/access_tokens", { account_id: account, user_id: user, scoped_actions: a, expires_at: exp }); if (t.ok && t.j?.token) return { token: String(t.j.token), scopes: a, why: "" }; if (a === base) throw new Stop(502, "The chat couldn’t open. Try again in a minute.", "pass " + t.why); }
  throw new Stop(502, "The chat couldn’t open.");
}
/* what stands on the front page: cover, stars, who made it, who joined, services, reviews, and the last announcements */
const info = async (svc: any, s: Seller, uid: string, news: string) => {
  const [r, m] = await Promise.all([svc.rpc("community_info", { p_partner: s.partner_id, p_seller: s.partner_id ? null : s.seller_id, p_company: s.account === OURS, p_uid: uid }), api("GET", "/messages?channel_id=" + encodeURIComponent(news) + "&first=5&direction=desc").catch(() => ({ ok: false, j: {} as any }))]);
  const posts = (m.ok && Array.isArray(m.j?.data) ? m.j.data : []).map((x: any) => ({ text: String(x.content || "").slice(0, 1200), at: x.created_at || null })).filter((x: any) => x.text);
  return { ...(r.data || {}), posts };
};
/* people see each other's real name here, never the one of the payment company */
async function named(account: string, user: string, name: string) { if (name) { const r = await api("PATCH", "/users/" + user, { account_id: account, name: name.slice(0, 60) }); if (!r.ok) console.warn("name", r.why); return r.ok; } return false; }

/* ---- the course app (25 Dec 2026). Only what the payment company documents for accounts under us. Left out on purpose: forums (a post sent by us would carry the
   owner's own name there) and livestream, events, bookings, tips (those open only on their own website). ---- */
const COURSE_APP = "app_0vPZThfBpAwLo", txt = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, n);
const courseExp = (c: any) => String((c.apps || []).find((a: any) => a.kind === "course" && !a.off)?.exp || "");
async function addCourse(svc: any, c: any): Promise<string> {
  const apps: any[] = [...(c.apps || [])], old = apps.find((a) => a.kind === "course");
  if (old) { if (old.off) { delete old.off; await svc.from("communities").update({ apps }).eq("id", c.id); c.apps = apps; } return old.exp; }
  const r = await api("POST", "/experiences", { account_id: c.account_id, app_id: COURSE_APP, name: "Courses" }, "orbuni-course-" + c.id), exp = String(r.j?.id || ""); if (!/^exp_/.test(exp)) throw new Stop(502, "The app couldn’t be added. Try again in a minute.", "course app " + r.why);
  apps.push({ kind: "course", exp }); await svc.from("communities").update({ apps }).eq("id", c.id); c.apps = apps;
  for (const p of [c.product_id, ...(c.linked || [])]) { const x = await api("POST", "/experiences/" + exp + "/attach", { product_id: p }); if (!x.ok && !/already/i.test(x.why)) console.warn("attach course", x.why); }
  return exp;
}
async function courses(exp: string) { const r = await api("GET", "/courses?experience_id=" + exp + "&first=30"); if (!r.ok) throw new Stop(502, "The courses didn’t load. Try again in a minute.", "courses " + r.why); return (r.j?.data || []).filter((x: any) => x.visibility !== "hidden").map((x: any) => ({ id: x.id, title: x.title || "Course", lessons: x.total_lessons_count ?? null })); }
/* a course is only ever read or changed when it belongs to this very community */
async function course(exp: string, id: string) {
  if (!/^cors_\w{5,40}$/.test(id)) throw new Stop(404, "This course is not here any more."); const r = await api("GET", "/courses/" + id); if (!r.ok || r.j?.experience?.id !== exp) throw new Stop(404, "This course is not here any more.", r.why);
  const ch: any[] = r.j.chapters || []; return { id, title: String(r.j.title || "Course"), chapter: String(ch[0]?.id || ""), lessons: ch.flatMap((x) => (x.lessons || []).map((l: any) => ({ id: l.id, title: l.title }))) };
}
async function lesson(exp: string, cid: string, id: string) {
  const k = await course(exp, cid); if (!k.lessons.some((l) => l.id === id)) throw new Stop(404, "This lesson is not here any more."); const r = await api("GET", "/course_lessons/" + id); if (!r.ok) throw new Stop(502, "The lesson didn’t load. Try again.", "lesson " + r.why);
  return { id, title: String(r.j.title || ""), text: String(r.j.content || "").slice(0, 20000), video: r.j.embed_type === "youtube" && /^[\w-]{6,20}$/.test(r.j.embed_id || "") ? r.j.embed_id : "" };
}
async function newCourse(exp: string, title: string) { const r = await api("POST", "/courses", { experience_id: exp, title, visibility: "visible" }); if (!r.ok) throw new Stop(502, "The course couldn’t be made. Try again.", "new course " + r.why); return { id: String(r.j.id), title, lessons: 1 }; }
async function newLesson(exp: string, cid: string, title: string, content: string, video: string) {
  const k = await course(exp, cid); if (k.lessons.length >= 100) throw new Stop(409, "A course can have 100 lessons."); if (!k.chapter) throw new Stop(502, "The lesson couldn’t be added. Try again.", "no chapter");
  const body: any = { title, content, ...(video ? { lesson_type: "multi", embed_type: "youtube", embed_id: video } : { lesson_type: "text" }) }, empty = k.lessons.length === 1 && /^Lesson 1$/.test(k.lessons[0].title) ? k.lessons[0].id : "";
  const r = empty ? await api("PATCH", "/course_lessons/" + empty, body) : await api("POST", "/course_lessons", { chapter_id: k.chapter, ...body }); if (!r.ok) throw new Stop(502, "The lesson couldn’t be added. Try again.", "new lesson " + r.why); return { id: String(r.j?.id || empty), title };
}
Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin")), json = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "content-type": "application/json", "cache-control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h }); if (req.method !== "POST") return json(405, { error: "POST only" });
  let b: any = {}; try { b = await req.json(); } catch (_) { /* empty */ }
  const svc = createClient(URL_, SERVICE, { auth: { persistSession: false } }), secret = req.headers.get("x-orb-secret");
  try {
    if (secret) { /* our own check, only on the demo agency; says what works, never a pass */
      if (!CRON || secret !== CRON) return json(403, { error: "forbidden" });
      if (b.check === "all") { /* everybody with a wallet has a community (owner, 25 Dec 2026): the same rooms they would get at the first opening; nothing is posted, so nobody is written to */
        const [ps, ws, ow, have] = await Promise.all([svc.from("partners").select("id, agency_name, whop_account_id").eq("status", "approved").like("whop_account_id", "biz_%"), svc.from("team_wallets").select("profile_id, account_id").like("account_id", "biz_%").neq("account_id", OURS), svc.from("profiles").select("id").eq("is_owner", true).limit(1).maybeSingle(), svc.from("communities").select("account_id, chat_id, news_id")]);
        const done = new Set((have.data || []).filter((c: any) => c.chat_id && c.news_id).map((c: any) => c.account_id)), L: Seller[] = (ps.data || []).map((p: any) => ({ partner_id: p.id, seller_id: null, account: p.whop_account_id, name: p.agency_name || "Community" }));
        for (const w of (ws.data || []) as any[]) { const m = await sellerOf(svc, w.profile_id); if (m) L.push(m); } if (ow.data?.id) L.push({ partner_id: null, seller_id: ow.data.id, account: OURS, name: "myORBUNI" });
        const out: any[] = []; for (const s of L.filter((x, i) => !done.has(x.account) && L.findIndex((y) => y.account === x.account) === i).slice(0, 15)) { try { const c = await ensure(svc, s); out.push({ name: s.name, ok: !!(c.chat_id && c.news_id) }); } catch (e) { const z = e as Stop; console.error("community all", s.name, z.message, z.detail || ""); out.push({ name: s.name, ok: false, why: z.detail || z.message }); } }
        return json(200, { ok: true, had: done.size, made: out }); }
      const { data: d } = await svc.from("partners").select("id, agency_name, whop_account_id").ilike("agency_name", "%not real%").limit(1).maybeSingle(); if (!d?.whop_account_id) return json(404, { error: "no demo" });
      const c = await ensure(svc, { partner_id: d.id, seller_id: null, account: d.whop_account_id, name: d.agency_name }), t = await pass(c.account_id, c.owner_user, true), nm = await named(c.account_id, c.owner_user, d.agency_name), n = await api("GET", "/channels/" + c.news_id); const f = await info(svc, { partner_id: d.id, seller_id: null, account: d.whop_account_id, name: d.agency_name }, "00000000-0000-0000-0000-000000000000", c.news_id);
      if (b.check === "course") { /* the course app, from adding it to reading a lesson; demo agency only */
        const k = await addCourse(svc, c), l = await courses(k), one = l[0] || await newCourse(k, "First steps in Istanbul"), full = await course(k, one.id), les = full.lessons.length > 1 ? full.lessons[full.lessons.length - 1] : await newLesson(k, one.id, "Your transport card", "Buy an Istanbulkart at any metro station.", ""), r = await lesson(k, one.id, les.id);
        return json(200, { exp: k, courses: l.length, lessons: full.lessons.length, read: { title: r.title, text: r.text, video: r.video } });
      }
      return json(200, { ok: true, chat: c.chat_id, news: c.news_id, exps: [c.chat_exp, c.news_exp], product: c.product_id, pass: t.scopes, named: nm, news_rule: n.j?.moderation?.who_can_post || n.why, linked: c.linked, front: Object.keys(f), posts: f.posts.length });
    }
    const auth = req.headers.get("authorization") || "", asUser = createClient(URL_, ANON, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } }), { data: u } = await asUser.auth.getUser(); if (!u?.user) return json(401, { error: "Sign in first." });
    const uid = u.user.id, mine = await sellerOf(svc, uid), { data: bought } = await svc.rpc("community_bought", { p_uid: uid });
    /* one entry for each seller this person bought from */
    const from = new Map<string, any>(); for (const x of (bought || []) as any[]) { const k = x.company ? "co" : x.partner_id || x.seller_id; if (k && !from.has(k)) from.set(k, x); }
    if (b.action === "list") {
      const out: any[] = []; for (const [k, x] of from) { const { data: p } = x.company ? { data: null } : x.partner_id ? await svc.from("partners").select("agency_name").eq("id", x.partner_id).maybeSingle() : await svc.from("profiles").select("first_name, last_name").eq("id", x.seller_id).maybeSingle(); out.push({ id: k, name: x.company ? "myORBUNI" : p?.agency_name || ((p?.first_name || "") + " " + (p?.last_name || "")).trim() || "Community", service: x.title }); }
      return json(200, { ok: true, mine: mine ? { name: mine.name } : null, joined: out });
    }
    if (/^(app_add|app_off|courses|course|lesson|course_new|lesson_new)$/.test(b.action || "")) {
      let c: any = null, own = false;
      if (b.mine === true) { if (!mine) return json(409, { error: "Open your wallet first. Your community comes with it." }); c = await ensure(svc, mine); own = true; }
      else { const x = from.get(String(b.id || "")); if (!x) return json(403, { error: "This community is for customers of this seller." }); const q = svc.from("communities").select("*"); c = (await (x.company ? q.eq("account_id", OURS) : x.partner_id ? q.eq("partner_id", x.partner_id) : q.eq("seller_id", x.seller_id).neq("account_id", OURS)).maybeSingle()).data; if (!c) return json(409, { error: "This seller has no community yet." }); }
      if (/^(app_add|app_off|course_new|lesson_new)$/.test(b.action) && !own) return json(403, { error: "Only the seller can do this." });
      if (b.action === "app_add") { if (b.kind !== "course") return json(400, { error: "This app can’t be added." }); await addCourse(svc, c); return json(200, { ok: true, apps: ["course"] }); }
      if (b.action === "app_off") { const apps = (c.apps || []).map((a: any) => a.kind === b.kind ? { ...a, off: true } : a); await svc.from("communities").update({ apps }).eq("id", c.id); return json(200, { ok: true, apps: [] }); }
      const e = courseExp(c); if (!e) return json(409, { error: "This app is not here any more." });
      if (b.action === "courses") return json(200, { ok: true, courses: await courses(e) });
      if (b.action === "course") return json(200, { ok: true, course: await course(e, String(b.course || "")) });
      if (b.action === "lesson") return json(200, { ok: true, lesson: await lesson(e, String(b.course || ""), String(b.lesson || "")) });
      const title = txt(b.title, 110); if (title.length < 2) return json(400, { error: "Write a title first." });
      if (b.action === "course_new") { if ((await courses(e)).length >= 20) return json(409, { error: "You can have 20 courses." }); return json(200, { ok: true, course: await newCourse(e, title) }); }
      const v = txt(b.video, 200), yt = v ? (/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/.exec(v) || [])[1] || "" : ""; if (v && !yt) return json(400, { error: "Paste a YouTube link." }); const body = txt(b.text, 15000); if (!body && !yt) return json(400, { error: "Write something or add a video." });
      return json(200, { ok: true, lesson: await newLesson(e, String(b.course || ""), title, body, yt) });
    }
    if (b.action !== "open") return json(400, { error: "What should happen?" });
    const { data: me } = await svc.from("profiles").select("first_name, last_name").eq("id", uid).maybeSingle(), name = ((me?.first_name || "") + " " + (me?.last_name || "")).trim();
    if (b.mine === true) { if (!mine) return json(409, { error: "Open your wallet first. Your community comes with it." }); const c = await ensure(svc, mine), t = await pass(c.account_id, c.owner_user, true); if (c.name !== mine.name || b.first) await named(c.account_id, c.owner_user, mine.name); return json(200, { ok: true, seller: true, name: mine.name, chat: c.chat_id, news: c.news_id, token: t.token, apps: courseExp(c) ? ["course"] : [], info: b.first ? await info(svc, mine, uid, c.news_id) : undefined }); }
    const x = from.get(String(b.id || "")); if (!x) return json(403, { error: "This community is for customers of this seller." });
    let s: Seller | null = null; if (x.company) s = { partner_id: null, seller_id: (await svc.from("profiles").select("id").eq("is_owner", true).limit(1).maybeSingle()).data?.id || null, account: OURS, name: "myORBUNI" }; else if (x.partner_id) { const { data: p } = await svc.from("partners").select("id, agency_name, whop_account_id").eq("id", x.partner_id).maybeSingle(); if (/^biz_/.test(p?.whop_account_id || "")) s = { partner_id: p.id, seller_id: null, account: p.whop_account_id, name: p.agency_name }; } else s = await sellerOf(svc, x.seller_id);
    if (!s) return json(409, { error: "This seller has no community yet." });
    const c = await ensure(svc, s); let { data: pp } = await svc.from("community_people").select("user_id, name").eq("community_id", c.id).eq("profile_id", uid).maybeSingle();
    if (!pp) { const pay = await api("GET", "/payments/" + x.payment_id), user = String(pay.j?.user?.id || pay.j?.user_id || ""); if (!/^user_/.test(user)) throw new Stop(502, "We couldn’t find your purchase yet. Try again in a few minutes.", "buyer " + pay.why); await svc.from("community_people").upsert({ community_id: c.id, profile_id: uid, user_id: user }); pp = { user_id: user, name: null }; }
    const t = await pass(c.account_id, pp.user_id, false); if (name && pp.name !== name && await named(c.account_id, pp.user_id, name)) await svc.from("community_people").update({ name }).eq("community_id", c.id).eq("profile_id", uid);
    return json(200, { ok: true, seller: false, name: s.name, chat: c.chat_id, news: c.news_id, token: t.token, apps: courseExp(c) ? ["course"] : [], info: b.first ? await info(svc, s, uid, c.news_id) : undefined });
  } catch (e) { const s = e as Stop; console.error("community", s.message, s.detail || ""); return json(s.code || 500, { error: s.code ? s.message : "That didn’t work. Try again.", ...(secret ? { detail: s.detail || String(e).slice(0, 200) } : {}) }); }
});
