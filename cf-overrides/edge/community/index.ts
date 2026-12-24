// "community" (24 Dec 2026, owner: "we're only bringing their community chat into it ... available for their own customers on the marketplace").
// One community for each seller, on the seller's own payment account: a chat and an announcements room. The rooms, the members and the messages live at the payment company;
// this function only makes the two rooms once, checks who may enter, and hands out a pass for one hour. The key never leaves the server.
//   {action:"list"}            the communities of this person: their own (sellers) and those they bought from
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
  for (const p of more.slice(0, 20)) { let ok = true; for (const e of [c.chat_exp, c.news_exp]) if (e) { const r = await api("POST", "/experiences/" + e + "/attach", { product_id: p }); if (!r.ok && !/already/i.test(r.why)) { ok = false; console.warn("attach", p, r.why); } } if (ok) linked.push(p); }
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

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin")), json = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "content-type": "application/json", "cache-control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h }); if (req.method !== "POST") return json(405, { error: "POST only" });
  let b: any = {}; try { b = await req.json(); } catch (_) { /* empty */ }
  const svc = createClient(URL_, SERVICE, { auth: { persistSession: false } }), secret = req.headers.get("x-orb-secret");
  try {
    if (secret) { /* our own check, only on the demo agency; says what works, never a pass */
      if (!CRON || secret !== CRON) return json(403, { error: "forbidden" });
      const { data: d } = await svc.from("partners").select("id, agency_name, whop_account_id").ilike("agency_name", "%not real%").limit(1).maybeSingle(); if (!d?.whop_account_id) return json(404, { error: "no demo" });
      const c = await ensure(svc, { partner_id: d.id, seller_id: null, account: d.whop_account_id, name: d.agency_name }), t = await pass(c.account_id, c.owner_user, true), nm = await named(c.account_id, c.owner_user, d.agency_name), n = await api("GET", "/channels/" + c.news_id); const f = await info(svc, { partner_id: d.id, seller_id: null, account: d.whop_account_id, name: d.agency_name }, "00000000-0000-0000-0000-000000000000", c.news_id);
      if (b.check === "apps") { /* may our key install, read and write the forum and course apps? demo agency only */
        const out: Record<string, string> = {}, say = (k: string, r: any) => { out[k] = r.ok ? "ok " + String(r.j?.id || (Array.isArray(r.j?.data) ? r.j.data.length + " rows" : "")) : r.status + " " + r.why; return r; };
        const ex = say("list", await api("GET", "/experiences?account_id=" + c.account_id + "&first=20")), find = (n: string) => (ex.j?.data || []).find((x: any) => x.app?.name === n)?.id || "", fo = find("Forums"), co = find("Courses");
        for (const e of [fo, co]) if (e) say("attach " + e, await api("POST", "/experiences/" + e + "/attach", { product_id: c.product_id }));
        say("make", await api("POST", "/experiences", { account_id: c.account_id, app_id: "app_dYfm2IdXhDMquv", name: "Forum check" }));
        say("posts", await api("GET", "/forum_posts?experience_id=" + fo + "&first=5")); say("post by key", await api("POST", "/forum_posts", { experience_id: fo, title: "Welcome", content: "First post, a test." }));
        for (const sc of [["forum:post:create", "forum:read"], ["forum:read"], ["courses:read"]]) { const t = say("pass " + sc.join("+"), await api("POST", "/access_tokens", { account_id: c.account_id, user_id: c.owner_user, scoped_actions: sc, expires_at: new Date(Date.now() + 6e5).toISOString() })); if (t.ok && sc.length === 2) { const r = await fetch(API + "/forum_posts", { method: "POST", headers: { Authorization: "Bearer " + t.j.token, "Content-Type": "application/json", "Api-Version-Date": "2026-12-18" }, body: JSON.stringify({ experience_id: fo, content: "Written by the person, a test." }) }), j: any = await r.json().catch(() => ({})); out["post by person"] = r.status + " " + String(j?.id || j?.error?.message || ""); } }
        const cs = say("courses", await api("GET", "/courses?experience_id=" + co + "&first=5")); if (!(cs.j?.data || []).length) say("course", await api("POST", "/courses", { experience_id: co, title: "First steps in Istanbul", visibility: "visible" })); const c2 = say("courses again", await api("GET", "/courses?experience_id=" + co + "&first=5")), cid = c2.j?.data?.[0]?.id; if (cid) say("lessons", await api("GET", "/course_lessons?course_id=" + cid + "&first=5"));
        return json(200, out);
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
    if (b.action !== "open") return json(400, { error: "What should happen?" });
    const { data: me } = await svc.from("profiles").select("first_name, last_name").eq("id", uid).maybeSingle(), name = ((me?.first_name || "") + " " + (me?.last_name || "")).trim();
    if (b.mine === true) { if (!mine) return json(409, { error: "Open your wallet first. Your community comes with it." }); const c = await ensure(svc, mine), t = await pass(c.account_id, c.owner_user, true); if (c.name !== mine.name || b.first) await named(c.account_id, c.owner_user, mine.name); return json(200, { ok: true, seller: true, name: mine.name, chat: c.chat_id, news: c.news_id, token: t.token, info: b.first ? await info(svc, mine, uid, c.news_id) : undefined }); }
    const x = from.get(String(b.id || "")); if (!x) return json(403, { error: "This community is for customers of this seller." });
    let s: Seller | null = null; if (x.company) s = { partner_id: null, seller_id: (await svc.from("profiles").select("id").eq("is_owner", true).limit(1).maybeSingle()).data?.id || null, account: OURS, name: "myORBUNI" }; else if (x.partner_id) { const { data: p } = await svc.from("partners").select("id, agency_name, whop_account_id").eq("id", x.partner_id).maybeSingle(); if (/^biz_/.test(p?.whop_account_id || "")) s = { partner_id: p.id, seller_id: null, account: p.whop_account_id, name: p.agency_name }; } else s = await sellerOf(svc, x.seller_id);
    if (!s) return json(409, { error: "This seller has no community yet." });
    const c = await ensure(svc, s); let { data: pp } = await svc.from("community_people").select("user_id, name").eq("community_id", c.id).eq("profile_id", uid).maybeSingle();
    if (!pp) { const pay = await api("GET", "/payments/" + x.payment_id), user = String(pay.j?.user?.id || pay.j?.user_id || ""); if (!/^user_/.test(user)) throw new Stop(502, "We couldn’t find your purchase yet. Try again in a few minutes.", "buyer " + pay.why); await svc.from("community_people").upsert({ community_id: c.id, profile_id: uid, user_id: user }); pp = { user_id: user, name: null }; }
    const t = await pass(c.account_id, pp.user_id, false); if (name && pp.name !== name && await named(c.account_id, pp.user_id, name)) await svc.from("community_people").update({ name }).eq("community_id", c.id).eq("profile_id", uid);
    return json(200, { ok: true, seller: false, name: s.name, chat: c.chat_id, news: c.news_id, token: t.token, info: b.first ? await info(svc, s, uid, c.news_id) : undefined });
  } catch (e) { const s = e as Stop; console.error("community", s.message, s.detail || ""); return json(s.code || 500, { error: s.code ? s.message : "That didn’t work. Try again.", ...(secret ? { detail: s.detail || String(e).slice(0, 200) } : {}) }); }
});
