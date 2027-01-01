// Supabase edge function "meet-room" (30 Dec 2026, owner: "organise our first team meeting in our own Space ... create the link, share it to WhatsApp, somebody joins immediately, no need of signing in,
// the person that created the link can also end it inside of it"). verify_jwt is off because guests have no account; every action checks for itself:
//   create, mine, call_team      a signed-in member of our team
//   info, join                   anybody who has the link (the code cannot be guessed: 26^10). A guest types a name; somebody signed in keeps their own name and photo
//   everything else              the pass (sid + key) that join gave to this one person. Only its hash is kept
//   end, mute, remove            the person who started the meeting, or an administrator
// Sound and pictures travel through Cloudflare's meeting server; its secret stays in the vault and never leaves this function. The server records nothing: a host may record on their own computer (rec.js), and then everybody is told.
const env = (k: string) => Deno.env.get(k) ?? "";
const URL_ = env("SUPABASE_URL"), SERVICE = env("SUPABASE_SERVICE_ROLE_KEY"), ANON = env("SUPABASE_ANON_KEY");
const CF = "https://rtc.live.cloudflare.com/v1/apps/", SITE = "https://myorbuni.com/meet/";
const ORIGINS = ["https://myorbuni.com", "https://www.myorbuni.com"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, CODE = /^[a-z]{3}-[a-z]{4}-[a-z]{3}$/, CFID = /^[0-9a-f]{16,64}$/i, MID = /^[0-9]{1,4}$/, KEY = /^[0-9a-f]{48}$/;
const NAMES = ["mic", "cam", "screen", "sound"] /* sound: what a video on the shared screen plays */, RIDS = ["f", "h", "q"], GONE = 45000, MAX_PEOPLE = 100, MAX_CAMS = 49;
class Stop extends Error { constructor(public status: number, m: string) { super(m); } }
const no = (s: number, m: string): never => { throw new Stop(s, m); };
const iso = (ms = 0) => new Date(Date.now() + ms).toISOString();
const clean = (x: unknown, n: number) => String(x ?? "").replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n).trim();
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s: string) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
const later = (p: Promise<unknown>) => { const q = p.catch(() => {}); try { (globalThis as any).EdgeRuntime.waitUntil(q); } catch { /* runs on by itself */ } };

async function db(path: string, method = "GET", body?: unknown, back = false) {
  const r = await fetch(URL_ + "/rest/v1/" + path, { method, signal: AbortSignal.timeout(7000), headers: { apikey: SERVICE, authorization: "Bearer " + SERVICE, "content-type": "application/json", prefer: back ? "return=representation" : "return=minimal" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text(); if (!r.ok) throw new Error("db " + r.status + " " + t.slice(0, 160)); return t ? JSON.parse(t) : null;
}
async function who(auth: string) {
  const m = /^Bearer ([A-Za-z0-9._-]{60,})$/.exec(auth); if (!m || m[1] === ANON) return null;
  const r = await fetch(URL_ + "/auth/v1/user", { headers: { apikey: ANON, authorization: auth } }); if (!r.ok) return null;
  const u = await r.json(); if (!u?.id) return null;
  const p = (await db("profiles?select=id,first_name,last_name,role,photo_path&id=eq." + u.id))[0]; return p ? { ...p, name: clean([p.first_name, p.last_name].filter(Boolean).join(" "), 60) || "Member", team: p.role === "admin" || p.role === "staff" } : null;
}
let kept: { at: number; v: any } | null = null, room$: { at: number; v: any } | null = null;
async function cf(method: string, path: string, body?: unknown) {
  if (!kept || Date.now() - kept.at > 300000) kept = { at: Date.now(), v: await db("rpc/sfu_creds", "POST", {}) };
  const c = kept.v; if (!c?.app_id || !c?.secret) no(503, "off");
  const r = await fetch(CF + c.app_id + path, { method, signal: AbortSignal.timeout(9000), headers: { authorization: "Bearer " + c.secret, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const j = await r.json().catch(() => ({})) as any;
  if (!r.ok) { console.log("cf", method, path.replace(/sessions\/[0-9a-f]+/, "sessions/_"), r.status, j.errorCode || "", String(j.errorDescription || "").slice(0, 120)); no(r.status === 410 || r.status === 404 ? 410 : 502, "media"); }
  return j;
}
async function budget() { if (!room$ || Date.now() - room$.at > 30000) room$ = { at: Date.now(), v: (await db("rpc/sfu_budget", "POST", {})) || { mode: "off" } }; return room$.v; }
const sdp = (x: any, type: string) => (x && x.type === type && typeof x.sdp === "string" && x.sdp.length > 20 && x.sdp.length < 200000 ? { type, sdp: x.sdp } : no(400, "sdp"));
/* tells every open page of this meeting to look again. The message itself says nothing private */
const poke = (room: string, event = "look", payload: unknown = {}) => later(fetch(URL_ + "/realtime/v1/api/broadcast", { method: "POST", headers: { apikey: SERVICE, authorization: "Bearer " + SERVICE, "content-type": "application/json" }, body: JSON.stringify({ messages: [{ topic: "meet:" + room, event, payload, private: false }] }) }));

const roomBy = async (code: unknown) => { const c = String(code ?? "").toLowerCase(); if (!CODE.test(c)) no(404, "nolink"); const r = (await db("meet_rooms?select=*&code=eq." + c))[0]; return r || no(404, "nolink"); };
async function pass(b: any) {
  if (!UUID.test(String(b.sid)) || !KEY.test(String(b.key))) no(401, "pass");
  const p = (await db("meet_people?select=*,room:meet_rooms(id,code,title,host_id,live_at,ended_at,meeting_id,rec_by,rec_at)&id=eq." + b.sid))[0];
  if (!p || p.key_hash !== await sha(b.key)) no(401, "pass");
  if (p.room.ended_at) no(410, "ended"); if (p.removed) no(410, "removed");
  return p;
}
const back = async (p: any) => { if (p.left_at) { await db("meet_people?id=eq." + p.id, "PATCH", { left_at: null, last_seen_at: iso() }); p.left_at = null; poke(p.room_id); } };
/* the end is final: everybody is out, the link never opens again, and a planned meeting is over too */
const finish = async (r: any, by: string | null) => { await db("meet_rooms?id=eq." + r.id + "&ended_at=is.null", "PATCH", { ended_at: iso(), ended_by: by }); await Promise.all([db("meet_people?room_id=eq." + r.id + "&left_at=is.null", "PATCH", { left_at: iso(), tracks: {} }), r.meeting_id ? db("meetings?id=eq." + r.meeting_id + "&status=eq.scheduled", "PATCH", { status: "ended", ended_at: iso(), ended_by: by }) : null]); poke(r.id, "end"); };
const live = (room: string) => db("meet_people?select=id,name,photo,is_host,mic,cam,hand,tracks,sfu_session,joined_at&room_id=eq." + room + "&left_at=is.null&last_seen_at=gt." + encodeURIComponent(iso(-GONE)) + "&order=joined_at.asc&limit=" + MAX_PEOPLE);
const seen = (p: any) => ({ id: p.id, name: p.name, photo: p.photo, host: p.is_host, mic: p.mic, cam: p.cam && !!p.tracks?.cam, hand: p.hand, s: p.sfu_session, t: Object.keys(p.tracks || {}), v: Object.fromEntries(Object.entries(p.tracks || {}).map(([k, x]: any) => [k, x.m])) });
/* every publication gets its own name: a camera that is switched off and on again is a new one (the meeting server forgets a track after 30 seconds without pictures) */
const base = (n: unknown) => String(n || "").split("-")[0];
const simul = (rid: unknown) => ({ preferredRid: RIDS.includes(String(rid)) ? rid : "h", priorityOrdering: "asciibetical", ridNotAvailable: "asciibetical" });
const newCode = () => { const a = crypto.getRandomValues(new Uint32Array(10)), s = [...a].map((x) => "abcdefghijkmnopqrstuvwxyz"[x % 25]).join(""); return s.slice(0, 3) + "-" + s.slice(3, 7) + "-" + s.slice(7); };
const face = async (path: string | null) => { if (!path) return null; try { const r = await fetch(URL_ + "/storage/v1/object/sign/avatars/" + path.split("/").map(encodeURIComponent).join("/"), { method: "POST", headers: { apikey: SERVICE, authorization: "Bearer " + SERVICE, "content-type": "application/json" }, body: JSON.stringify({ expiresIn: 28800 }) }); const j = await r.json(); return r.ok && j.signedURL ? URL_ + "/storage/v1" + j.signedURL : null; } catch { return null; } };
/* recorded only while the person who records is really there */
const recOf = (r: any, l: any[]) => { const x = r.rec_by && l.find((y: any) => y.id === r.rec_by); return x ? { at: r.rec_at, by: String(x.name).split(" ")[0] } : null; };
const session = async () => { const s = await cf("POST", "/sessions/new"); return CFID.test(String(s.sessionId)) ? s.sessionId as string : no(502, "media"); };

export async function act(b: any, auth: string, ip: string, ua: string): Promise<any> {
  switch (b.action) {
    case "create": {
      const u = await who(auth); if (!u?.team) no(403, "team");
      const n = await db("meet_rooms?select=id&host_id=eq." + u!.id + "&created_at=gt." + encodeURIComponent(iso(-3600000))); if (n.length >= 20) no(429, "slow");
      const title = clean(b.title, 80) || (u!.first_name ? clean(u!.first_name, 40) + "\u2019s meeting" : "Team meeting");
      for (let i = 0; ; i++) try { const r = (await db("meet_rooms?select=*", "POST", { code: newCode(), title, host_id: u!.id, rec_auto: b.rec === true }, true))[0]; return { code: r.code, title: r.title, link: SITE + r.code }; } catch (e) { if (i > 2) throw e; }
    }
    case "mine": {
      const u = await who(auth); if (!u?.team) no(403, "team");
      const r = await db("meet_rooms?select=id,code,title,host_id,created_at,live_at,host:profiles!meet_rooms_host_id_fkey(first_name)&ended_at=is.null&code=not.like.tst-*&last_seen_at=gt." + encodeURIComponent(iso(-43200000)) + "&order=created_at.desc&limit=20");
      const out = []; for (const x of r) { const l = await live(x.id); if (l.length || x.host_id === u!.id) out.push({ code: x.code, title: x.title, link: SITE + x.code, host: x.host?.first_name || "", me: x.host_id === u!.id, people: l.length, faces: l.slice(0, 4).map((p: any) => ({ name: p.name, photo: p.photo })), at: x.created_at }); }
      return { rooms: out };
    }
    case "links": { /* every link that still opens: the host's own, and all of them for an administrator */
      const u = await who(auth); if (!u?.team) no(403, "team");
      const r = await db("meet_rooms?select=id,code,title,host_id,created_at,host:profiles!meet_rooms_host_id_fkey(first_name)&ended_at=is.null&code=not.like.tst-*" + (u!.role === "admin" ? "" : "&host_id=eq." + u!.id) + "&order=created_at.desc&limit=20");
      return { links: await Promise.all(r.map(async (x: any) => ({ code: x.code, title: x.title, host: x.host?.first_name || "", me: x.host_id === u!.id, at: x.created_at, people: (await live(x.id)).length }))) };
    }
    case "kill": { /* end a meeting without being inside it */
      const u = await who(auth); if (!u?.team) no(403, "team"); const r = await roomBy(b.code); if (r.host_id !== u!.id && u!.role !== "admin") no(403, "host");
      if (!r.ended_at) await finish(r, u!.id); return { ok: true };
    }
    case "planned": { /* the Join button of a planned meeting: the same room for everybody who belongs to it */
      const u = await who(auth); if (!u) no(401, "auth"); if (!UUID.test(String(b.meeting))) no(400, "meeting");
      const m = (await db("meetings?select=id,title,channel_id,host_id,guest_id,invitees,status,starts_at,ends_at&id=eq." + b.meeting))[0] || no(404, "nolink");
      const inside = u!.id === m.host_id || u!.id === m.guest_id || (m.invitees || []).includes(u!.id) || (m.channel_id && (await db("channel_members?select=profile_id&channel_id=eq." + m.channel_id + "&profile_id=eq." + u!.id)).length > 0); if (!inside) no(403, "team");
      if (m.status !== "scheduled") no(410, "ended"); if (Date.parse(m.starts_at) - Date.now() > 900000) no(425, "early");
      let r = (await db("meet_rooms?select=code,ended_at&meeting_id=eq." + m.id))[0];
      if (!r) try { r = (await db("meet_rooms?select=code,ended_at", "POST", { code: newCode(), title: clean(m.title, 80) || "Team meeting", host_id: m.host_id || u!.id, meeting_id: m.id }, true))[0]; } catch { r = (await db("meet_rooms?select=code,ended_at&meeting_id=eq." + m.id))[0]; }
      return r.ended_at ? no(410, "ended") : { code: r.code };
    }
    case "call_team": {
      const u = await who(auth); if (!u?.team) no(403, "team"); const r = await roomBy(b.code); if (r.ended_at) no(410, "ended");
      const t = (await db("profiles?select=id&role=in.(admin,staff)&id=neq." + u!.id)).map((x: any) => x.id); if (!t.length) return { ok: true, sent: 0 };
      const ago = await db("notifications?select=id&entity_type=eq.meet&entity_id=eq." + r.id + "&created_at=gt." + encodeURIComponent(iso(-60000))); if (ago.length) no(429, "wait");
      await db("rpc/notify_people", "POST", { p_people: t, p_kind: "message_received", p_title: (u!.first_name || "Your team") + " started a meeting", p_body: r.title + "\nJoin now: " + SITE + r.code, p_entity_type: "meet", p_entity_id: r.id, p_payload: { url: "/meet/" + r.code, code: r.code, critical: true } });
      /* the phones ring now, not at the next two-minute round */
      later(fetch(URL_ + "/functions/v1/send-alerts", { method: "POST", headers: { apikey: ANON, "content-type": "application/json", "x-orb-secret": env("ORB_CRON_SECRET") }, body: "{}" }));
      return { ok: true, sent: t.length };
    }
    case "info": { const r = await roomBy(b.code); if (r.ended_at) return { ended: true, title: r.title }; const l = await live(r.id); return { title: r.title, rec: !!recOf(r, l), people: l.length, faces: l.slice(0, 5).map((p: any) => ({ name: p.name.split(" ")[0], photo: p.photo })) }; }
    case "join": {
      const [r, u] = await Promise.all([roomBy(b.code), who(auth)]); if (r.ended_at) no(410, "ended");
      const name = u ? u.name : clean(b.name, 40); if (!name) no(400, "name");
      const h = (await sha(SERVICE.slice(-24) + ip)).slice(0, 32), [hour, bd, l] = await Promise.all([db("meet_people?select=id,room_id,removed,ua,profile_id&ip_hash=eq." + h + "&joined_at=gt." + encodeURIComponent(iso(-600000)) + "&limit=80"), budget(), live(r.id)]); if (hour.length >= 60) no(429, "slow");
      if (hour.some((x: any) => x.room_id === r.id && x.removed && x.ua === ua && (x.profile_id || null) === (u?.id || null))) no(403, "removed");
      if (bd.mode === "off") no(503, "off"); if (l.length >= MAX_PEOPLE) no(409, "full");
      const key = hex(crypto.getRandomValues(new Uint8Array(24))), [s, photo] = await Promise.all([session(), face(u?.photo_path || null)]), host = !!u && (u.id === r.host_id || u.role === "admin");
      const p = (await db("meet_people?select=id", "POST", { room_id: r.id, profile_id: u?.id || null, name, photo, key_hash: await sha(key), is_host: host, sfu_session: s, mic: b.mic === true, cam: b.cam === true, ip_hash: h, ua }, true))[0];
      /* the same signed-in person who comes back (a refresh, a second phone) is one person, not two */
      await Promise.all([u ? db("meet_people?room_id=eq." + r.id + "&profile_id=eq." + u.id + "&id=neq." + p.id + "&left_at=is.null", "PATCH", { left_at: iso() }) : null, db("meet_rooms?id=eq." + r.id, "PATCH", { last_seen_at: iso(), ...(r.live_at ? {} : { live_at: iso() }) })]); poke(r.id);
      return { sid: p.id, key, room: r.id, title: r.title, host, team: !!u?.team, name, session: s, mode: bd.mode, rec: recOf(r, l), auto: !!r.rec_auto && !!u && u.id === r.host_id, since: r.live_at || iso(), people: l.filter((x: any) => x.id !== p.id).map(seen) };
    }
  }
  /* ---- from here on: only with the pass ---- */
  const p = await pass(b), me = "meet_people?id=eq." + p.id, S = "/sessions/" + p.sfu_session;
  const others = async (list: any[]) => { const ids = [...new Set(list.map((t) => String(t?.session || "")).filter((x) => CFID.test(x)))].slice(0, 64), by: Record<string, any> = {}; if (ids.length) for (const x of await db("meet_people?select=id,sfu_session,tracks&room_id=eq." + p.room_id + "&left_at=is.null&sfu_session=in.(" + ids.join(",") + ")")) by[x.sfu_session] = x; return by; };
  switch (b.action) {
    case "check": return { ok: true };
    case "sync": {
      const c: any = { last_seen_at: iso() }; for (const k of ["mic", "cam", "hand"]) if (typeof b[k] === "boolean") c[k] = b[k]; for (const [k, f] of [["rx", "rx_bytes"], ["tx", "tx_bytes"]]) { const n = Math.min(Math.floor(Number(b[k]) || 0), 2e11); if (n > Number(p[f])) c[f] = n; }
      const news = p.left_at || ["mic", "cam", "hand"].some((k) => k in c && c[k] !== p[k]); if (p.left_at) c.left_at = null;
      await db(me, "PATCH", c); if (news) poke(p.room_id);
      if (Math.random() < .1) later(db("meet_rooms?id=eq." + p.room_id, "PATCH", { last_seen_at: iso() }));
      const l = await live(p.room_id); return { people: l.map(seen), title: p.room.title, rec: recOf(p.room, l), mode: (await budget()).mode };
    }
    case "session": { const s = await session(); await db(me, "PATCH", { sfu_session: s, tracks: {}, left_at: null, last_seen_at: iso() }); return { session: s }; }
    case "publish": {
      await back(p); const offer = sdp(b.offer, "offer"), t = (Array.isArray(b.tracks) ? b.tracks : []).slice(0, 4); if (!t.length || new Set(t.map((x: any) => x?.name)).size !== t.length || t.some((x: any) => !NAMES.includes(x?.name) || !MID.test(String(x?.mid)))) no(400, "tracks");
      if (t.some((x: any) => x.name === "cam" || x.name === "screen")) { if ((await budget()).mode === "audio") no(409, "video_off"); if (t.some((x: any) => x.name === "cam") && !p.tracks.cam && (await live(p.room_id)).filter((x: any) => x.id !== p.id && x.tracks.cam).length >= MAX_CAMS) no(409, "video_full"); }
      const r = await cf("POST", S + "/tracks/new", { sessionDescription: offer, tracks: t.map((x: any) => ({ location: "local", mid: String(x.mid), trackName: x.name + "-" + hex(crypto.getRandomValues(new Uint8Array(4))) })) });
      /* read again just before writing: a camera and a screen can be published right after each other */
      const now = (await db(me + "&select=tracks"))[0].tracks || {}; for (const x of r.tracks || []) if (!x.errorCode && NAMES.includes(base(x.trackName))) now[base(x.trackName)] = { m: String(x.mid), n: x.trackName };
      await db(me, "PATCH", { tracks: now, last_seen_at: iso() }); poke(p.room_id); return { answer: r.sessionDescription, tracks: (r.tracks || []).map((x: any) => ({ name: base(x.trackName), error: x.errorCode || null })) };
    }
    case "pull": {
      const list = (Array.isArray(b.tracks) ? b.tracks : []).slice(0, 48), by = await others(list), m = (await budget()).mode;
      const ok = list.filter((t: any) => { const o = by[String(t?.session)]; return o && o.id !== p.id && NAMES.includes(t.name) && o.tracks?.[t.name] && !(m === "audio" && t.name !== "mic" && t.name !== "sound"); }).map((t: any) => ({ location: "remote", sessionId: t.session, trackName: by[t.session].tracks[t.name].n, ...(t.name === "cam" ? { simulcast: simul(m === "low" ? "q" : t.rid) } : {}) }));
      if (!ok.length) return { tracks: [] };
      const r = await cf("POST", S + "/tracks/new", { tracks: ok }); later(db(me, "PATCH", { pulls: p.pulls + ok.length }));
      return { offer: r.sessionDescription || null, tracks: (r.tracks || []).map((t: any) => ({ mid: t.mid, session: t.sessionId, name: base(t.trackName), error: t.errorCode || null })) };
    }
    case "answer": await cf("PUT", S + "/renegotiate", { sessionDescription: sdp(b.answer, "answer") }); return { ok: true };
    case "layer": {
      const list = (Array.isArray(b.tracks) ? b.tracks : []).slice(0, 48), by = await others(list), m = (await budget()).mode, ok = list.filter((t: any) => by[String(t?.session)]?.tracks?.cam && MID.test(String(t.mid))).map((t: any) => ({ location: "remote", sessionId: t.session, trackName: by[t.session].tracks.cam.n, mid: String(t.mid), simulcast: simul(m === "low" ? "q" : t.rid) }));
      if (!ok.length) return { ok: true }; const r = await cf("PUT", S + "/tracks/update", { tracks: ok }); return { offer: r.sessionDescription || null };
    }
    case "close": { /* stop receiving */
      const own = Object.values(p.tracks || {}).map((x: any) => x.m), mids = (Array.isArray(b.mids) ? b.mids : []).map(String).filter((x: string) => MID.test(x) && !own.includes(x)).slice(0, 64); if (!mids.length) no(400, "mids");
      await cf("PUT", S + "/tracks/close", { tracks: mids.map((mid: string) => ({ mid })), force: true }); return { ok: true };
    }
    case "unpublish": { /* stop sending the camera or the screen */
      const now = (await db(me + "&select=tracks"))[0].tracks || {}, x = NAMES.includes(b.name) && now[b.name]; if (!x) return { ok: true };
      delete now[b.name]; await db(me, "PATCH", { tracks: now }); poke(p.room_id); await cf("PUT", S + "/tracks/close", { tracks: [{ mid: x.m }], force: true }).catch(() => {}); return { ok: true };
    }
    case "leave": await db(me, "PATCH", { left_at: iso(), tracks: {}, mic: false, cam: false, hand: false }); poke(p.room_id); return { ok: true };
    case "rec": { /* the host's computer records: everybody is told at once */
      if (!p.is_host) no(403, "host"); await db("meet_rooms?id=eq." + p.room_id + (b.on === true ? "" : "&rec_by=eq." + p.id), "PATCH", b.on === true ? { rec_by: p.id, rec_at: iso() } : { rec_by: null }); poke(p.room_id); return { ok: true };
    }
    case "end": if (!p.is_host) no(403, "host"); await finish(p.room, p.profile_id); return { ok: true };
    case "mute": case "remove": {
      if (!p.is_host) no(403, "host"); if (b.action === "mute" && b.who === "all") { poke(p.room_id, "mute", { who: "all", by: p.id }); return { ok: true }; } if (!UUID.test(String(b.who)) || b.who === p.id) no(400, "who"); const o = (await db("meet_people?select=id,profile_id&id=eq." + b.who + "&room_id=eq." + p.room_id))[0] || no(404, "who");
      if (b.action === "mute") { poke(p.room_id, "mute", { who: o.id }); return { ok: true }; }
      if (o.profile_id && o.profile_id === p.room.host_id) no(403, "host"); await db("meet_people?id=eq." + o.id, "PATCH", { removed: true, left_at: iso(), tracks: {} }); poke(p.room_id); return { ok: true };
    }
  }
  return no(400, "action");
}

Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "", h = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Max-Age": "86400", Vary: "Origin" };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  const say = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "content-type": "application/json", "cache-control": "no-store" } });
  if (req.method !== "POST") return say({ error: "method" }, 405);
  try { const t = await req.text(); if (t.length > 260000) no(413, "size"); let b: any; try { b = JSON.parse(t); } catch { no(400, "body"); } if (!b || typeof b !== "object") no(400, "body");
    return say(await act(b, req.headers.get("authorization") || "", (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0] || "").trim(), clean(req.headers.get("user-agent"), 160))); }
  catch (e: any) { if (e instanceof Stop) return say({ error: e.message }, e.status); console.log("meet-room", String(e?.message || e).slice(0, 200)); return say({ error: "server" }, 500); }
});
