// Reads the owner's own applications and commissions from ASKUNI through the portal's own data connection, with the owner's login (director's yes, 24 Dec 2026).
// Only GET after the sign-in. One sign-in per run, one question at a time. It writes to askuni_applications / askuni_commissions and links a row to our student
// only when the email or passport number is the same AND the programme fits. What a change means for the student is decided by the database (askuni_status_in, askuni_letter_in):
// a letter waits for one tap of the team, a "no" is told to the team only.
const BASE = "https://apply.askuni.com/api/v1";
export const plain = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const SKIP = new Set(["and", "of", "the", "in", "university", "universitesi", "degree", "program", "programme", "ve"]);
export const words = (s: unknown) => plain(s).split(" ").filter((w) => w && !SKIP.has(w));
export function level(s: unknown) { const t = plain(s); return /ph ?d|doctora/.test(t) ? "phd" : /non thesis|without thesis|tezsiz/.test(t) ? "mn" : /with thesis|tezli/.test(t) ? "mt" : /master/.test(t) ? "m" : /associate/.test(t) ? "a" : /bachelor|undergraduate/.test(t) ? "b" : ""; }
/* the same programme: course and university words fit both ways, and level and language do not disagree */
export function fits(a: { course: string; uni: string; level: string; language: string }, o: { course: string; uni: string; level: string; language: string }) {
  const same = (x: string, y: string) => { const p = words(x), q = words(y); return p.length > 0 && p.length === q.length && p.every((w) => q.includes(w)); };
  const u = words(a.uni).filter((w) => w !== "istanbul"), v = words(o.uni).filter((w) => w !== "istanbul"), l1 = level(a.level), l2 = level(o.level);
  return same(a.course, o.course) && u.some((w) => v.includes(w)) && (!l1 || !l2 || l1 === l2 || (l1 === "m" && l2[0] === "m")) && (!a.language || !o.language || plain(a.language) === plain(o.language));
}
const KIND: Record<string, string> = { "offer letter": "offer_letter", "acceptance letter": "acceptance_letter" };
/* the newest letter of each kind; only a real PDF or photo from ASKUNI's own file store, at most 10 MB */
export async function fetchLetters(svc: any, get: (p: string) => Promise<{ s: number; j: any }>, id: number, application: string) {
  const f = await get("/application/" + id + "/files/"); if (f.s !== 200 || !Array.isArray(f.j)) throw new Error("files " + f.s);
  const newest = new Map<string, any>(); for (const x of f.j) { const k = KIND[String(x.file_type || "").trim().toLowerCase()]; if (k && Number(x.id) > Number(newest.get(k)?.id || 0)) newest.set(k, x); }
  if (!newest.size) return 0; let n = 0; const { data: ap } = await svc.from("applications").select("profile_id").eq("id", application).maybeSingle(); if (!ap) return 0;
  for (const [kind, x] of newest) {
    const { data: have } = await svc.from("askuni_letters").select("file_id").eq("file_id", x.id).maybeSingle(); if (have) continue;
    const u = new URL(String(x.file)); if (u.protocol !== "https:" || !/(^|\.)(amazonaws\.com|askuni\.com)$/.test(u.hostname)) throw new Error("file from " + u.hostname);
    const r = await fetch(u, { signal: AbortSignal.timeout(25000), redirect: "error" }); if (!r.ok) throw new Error("file " + r.status); const b = new Uint8Array(await r.arrayBuffer());
    const type = b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 ? ["application/pdf", "pdf"] : b[0] === 0xff && b[1] === 0xd8 ? ["image/jpeg", "jpg"] : b[0] === 0x89 && b[1] === 0x50 ? ["image/png", "png"] : null;
    if (!type || b.length < 500 || b.length > 10485760) throw new Error("file is not a letter (" + b.length + ")");
    const path = "askuni/" + id + "/" + Number(x.id) + "." + type[1], up = await svc.storage.from("documents").upload(path, b, { contentType: type[0], upsert: true }); if (up.error) throw new Error("store " + up.error.message);
    const { error } = await svc.from("askuni_letters").insert({ file_id: Number(x.id), askuni_app_id: id, application_id: application, student_id: ap.profile_id, kind, storage_path: path, size_bytes: b.length }); if (error) throw new Error("letter " + error.message); n++;
  }
  return n;
}
export async function readAll(svc: any, email: string, password: string) {
  const one = async (path: string, init: RequestInit = {}) => { const r = await fetch(path.startsWith("http") ? path : BASE + path, { ...init, headers: { accept: "application/json", "content-type": "application/json", ...(init.headers || {}) }, signal: AbortSignal.timeout(25000) }); return { s: r.status, j: await r.json().catch(() => null) as any }; };
  const li = await one("/login/?role=3", { method: "POST", body: JSON.stringify({ email, password }) }); if (li.s !== 200 || !li.j?.token) return { ok: false, step: "sign in", status: li.s };
  const h = { authorization: "Token " + li.j.token }, get = (p: string) => one(p, { headers: h });
  const all = async (p: string) => { const out: any[] = []; for (let off = 0, n = 1; off < n && off < 2000; off += 100) { const r = await get(p + "&limit=100&offset=" + off); if (r.s !== 200) throw new Error(p.split("?")[0] + " " + r.s); n = Number(r.j.count || 0); out.push(...(r.j.results || [])); } return out; };
  const apps = await all("/application/?tab=all&ordering=-id"), com = await all("/application-commission/?srz=detail&only_my_commissions=true&ordering=-id"), now = new Date().toISOString();
  const { data: old } = await svc.from("askuni_applications").select("askuni_app_id,askuni_status,application_id,looked_at,files_at"); const was = new Map((old || []).map((x: any) => [Number(x.askuni_app_id), x]));
  /* our side, to link */
  const { data: ours } = await svc.from("applications").select("id,profile_id,status,programmes(course,degree_level,language,universities(name)),profiles!applications_profile_id_fkey(email,archived_at,student_details(passport_number))");
  const people = new Map<number, any>(); let linked = 0, asked = 0, letters = 0; const changed: any[] = [], bad: string[] = [];
  for (const a of apps) {
    const id = Number(a.id), w: any = was.get(id), sv = a.service_price?.service || {}, label = String(a.application_status?.label || ""), row: any = { askuni_app_id: id, student_name: (a.user?.first_name + " " + a.user?.last_name).trim(), program: [sv.name, sv.provider?.name].filter(Boolean).join(" "), apply_code: a.code || null, program_code: a.provider_code || null, askuni_status: label, season: a.season?.name || null, price: a.price ? a.price.discounted_amount + " " + a.price.currency : null, created_on: a.created_date, modified_on: a.modified_date, authorized_user: a.authorized_user ? (a.authorized_user.first_name + " " + a.authorized_user.last_name).trim() : null, last_seen: now, note: /missing/i.test(label) ? String(a.error_message || "").trim().slice(0, 600) : "" };
    if (!w) row.first_seen = now; if (!w || w.askuni_status !== label) { row.last_changed = now; if (w) changed.push({ id, from: w.askuni_status, to: label }); }
    if (w?.application_id) { linked++; } else if (a.user?.id && !(w?.looked_at && Date.now() - new Date(w.looked_at).getTime() < 20 * 36e5)) { /* somebody we do not know: asked about once a day, not at every run */
      row.looked_at = now;
      if (!people.has(a.user.id)) { asked++; const s = await get("/users/student/" + a.user.id + "/"); people.set(a.user.id, s.s === 200 ? { email: plain(s.j.email), pass: plain(s.j.info?.passport_number).replace(/ /g, "") } : null); }
      const p = people.get(a.user.id), x = { course: sv.name, uni: sv.provider?.name, level: sv.properties?.grade_type?.label + " " + (sv.properties?.scope?.label || ""), language: sv.properties?.education_language?.label };
      const hit = p ? (ours || []).filter((o: any) => !o.profiles?.archived_at && ((p.email && plain(o.profiles?.email) === p.email) || (p.pass.length > 5 && plain([].concat(o.profiles?.student_details || []).map((d: any) => d.passport_number)[0]).replace(/ /g, "") === p.pass)) && fits(x, { course: o.programmes?.course, uni: o.programmes?.universities?.name, level: o.programmes?.degree_level, language: o.programmes?.language })) : [];
      if (hit.length === 1) { row.application_id = hit[0].id; linked++; }
    }
    const { error } = await svc.from("askuni_applications").upsert(row, { onConflict: "askuni_app_id" }); if (error) throw new Error("save " + error.message);
    /* the letters of our own students: fetched once per change, kept where only the team can read them, never given by the robot */
    const app = w?.application_id || row.application_id;
    if (app && w?.files_at !== String(a.modified_date)) {
      try { letters += await fetchLetters(svc, get, id, app); await svc.from("askuni_applications").update({ files_at: String(a.modified_date) }).eq("askuni_app_id", id); } catch (e) { bad.push(id + ": " + String(e).slice(0, 120)); }
    }
  }
  /* the list is replaced as a whole for each application, because ASKUNI may change the amount or the percentage */
  for (const c of com) {
    const id = Number(c.application?.id || 0); if (!id) continue; const { data: l } = await svc.from("askuni_applications").select("application_id").eq("askuni_app_id", id).maybeSingle();
    const { error } = await svc.from("askuni_commissions").upsert({ askuni_app_id: id, amount: Number(c.amount || 0), commission_pct: Number(c.commission || 0), student_name: (c.application.user?.first_name + " " + c.application.user?.last_name).trim(), app_status: c.application.application_status?.label || null, status: c.status?.label || null, remaining: Number(c.remaining || 0), application_id: l?.application_id || null, last_seen: now }, { onConflict: "askuni_app_id,amount,commission_pct" }); if (error) throw new Error("commission " + error.message);
  }
  const by: Record<string, number> = {}; for (const a of apps) { const k = String(a.application_status?.label); by[k] = (by[k] || 0) + 1; }
  return { ok: true, applications: apps.length, commissions: com.length, new_ones: apps.filter((a: any) => !was.has(Number(a.id))).length, changed: changed.length, linked, asked, letters, bad, by, seasons: [...new Set(apps.map((a: any) => a.season?.name))] };
}

/* How files, notes and missing documents are built at ASKUNI, for our own linked applications. Only GET. Values are kept for labels only; names, texts and links become their kind. */
export async function shape(svc: any, email: string, password: string) {
  const one = async (path: string, init: RequestInit = {}) => { const r = await fetch(BASE + path, { ...init, headers: { accept: "application/json", "content-type": "application/json", ...(init.headers || {}) }, signal: AbortSignal.timeout(25000) }); return { s: r.status, j: await r.json().catch(() => null) as any }; };
  const li = await one("/login/?role=3", { method: "POST", body: JSON.stringify({ email, password }) }); if (li.s !== 200 || !li.j?.token) return { ok: false, step: "sign in", status: li.s };
  const h = { authorization: "Token " + li.j.token }, KEEP = /^(label|type|status|file_type|document_type|doc_type|extension|category|is_[a-z_]+|key|field|action|required)$/;
  const mask = (v: any, k = "", d = 0): any => v == null ? null : Array.isArray(v) ? v.slice(0, 12).map((x) => mask(x, k, d + 1)) : typeof v === "object" ? (d > 6 ? "…" : Object.fromEntries(Object.entries(v).map(([a, b]) => [a, mask(b, a, d + 1)]))) : KEEP.test(k) || typeof v === "boolean" ? v : typeof v === "number" ? "number" : /^https?:/.test(v) ? "link ." + String(v).split("?")[0].split(".").pop()!.slice(0, 5) + " @" + new URL(v).host : /^\//.test(v) ? "path ." + String(v).split("?")[0].split(".").pop()!.slice(0, 5) : "text " + String(v).length;
  const { data: L } = await svc.from("askuni_applications").select("askuni_app_id,application_id,askuni_status").order("askuni_app_id", { ascending: false }).limit(60);
  const pick = [...(L || []).filter((x: any) => x.application_id).slice(0, 1), ...(L || []).filter((x: any) => x.askuni_status === "Offer sent").slice(0, 1), ...(L || []).filter((x: any) => x.askuni_status === "Acceptance letter sent").slice(0, 1)], out: any = {};
  for (const a of pick) { const id = a.askuni_app_id, o: any = {}; for (const p of ["", "files/", "logs/", "chats/", "next_status/"]) { const r = await one("/application/" + id + "/" + p, { headers: h }); o[p || "app"] = [r.s, mask(r.j)]; } out[a.askuni_status + (a.application_id ? " (ours)" : "")] = o; }
  return { ok: true, out };
}
