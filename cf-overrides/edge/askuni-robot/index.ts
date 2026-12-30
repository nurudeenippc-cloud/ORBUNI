// The ASKUNI robot (owner, 24 Dec 2026: "one button … the exact information … securely"). ASKUNI's director said yes to a robot and to a private connection for the owner's own account.
//   start   a staff member's tap (their own sign-in): checks the file again, makes a job, runs it stage by stage
//   cancel  the same person or somebody who may act for the student
//   code / pull / step   called by the robot's browser with the one-time pass of its job; only its hash is kept, and it ends with the job
//   look    our own server only (x-orb-secret): sign in and note how the portal is built. Nothing is saved there.
// The login lives in this function's settings and goes only to the browser that signs in. It is never logged, stored or returned to a person.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { readAll, shape } from "./read.ts";
const env = (k: string) => Deno.env.get(k) ?? "";
const URL_ = env("SUPABASE_URL"), CRON = env("ORB_CRON_SECRET"), SELF = URL_ + "/functions/v1/askuni-robot", WORKER = "https://orbuni-askuni.orbuni.workers.dev";
const svc = createClient(URL_, env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const CORS = { "Access-Control-Allow-Origin": "https://myorbuni.com", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const J = (s: number, o: unknown) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });
const UUID = /^[0-9a-f-]{36}$/i, hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (t: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
/* the robot's own code comes from our repository at one exact commit, never "the latest"; it is only passed on as text, never run here (same line as wrap() in robot.js) */
async function code(commit: string, stage: string, id: string, token: string, state: unknown) {
  const r = await fetch("https://cdn.jsdelivr.net/gh/nurudeenippc-cloud/ORBUNI@" + commit + "/cf-overrides/edge/askuni-worker/robot.js"); if (!r.ok) throw new Error("robot code " + r.status);
  return "async ({page})=>{" + (await r.text()).replace(/^export /gm, "") + "\nreturn main(page," + JSON.stringify(SELF) + "," + JSON.stringify({ id, token }) + "," + JSON.stringify(stage) + "," + JSON.stringify(state || {}) + ")}";
}
async function job(b: any) {
  if (!UUID.test(String(b.id || "")) || !/^[0-9a-f]{64}$/.test(String(b.token || ""))) return null;
  const { data } = await svc.from("askuni_jobs").select("*").eq("id", b.id).maybeSingle();
  return data && data.hash === await sha(b.token) && new Date(data.expires_at).getTime() > Date.now() && !data.done_at ? data : null;
}
async function run(id: string, token: string) {
  const r = await fetch(WORKER, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, token }) }); return await r.json().catch(() => ({ ok: false, status: r.status })) as any;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return J(405, { error: "POST only" });
  let b: any; try { b = await req.json(); } catch { return J(400, { error: "bad request" }); }
  if (CRON && req.headers.get("x-orb-secret") === CRON) {
    if (b.action === "shape") { const work = shape(svc, env("ASKUNI_EMAIL").trim(), env("ASKUNI_PASSWORD")).catch((e) => ({ ok: false, error: String(e).slice(0, 300) })).then((detail) => svc.from("askuni_events").insert({ kind: "shape", detail })); (globalThis as any).EdgeRuntime.waitUntil(work); return J(200, { started: true }); }
    if (b.action === "read") { /* what is new at ASKUNI; the numbers of this run are kept in askuni_events */
      const work = readAll(svc, env("ASKUNI_EMAIL").trim(), env("ASKUNI_PASSWORD")).catch((e) => ({ ok: false, error: String(e).slice(0, 300) })).then((detail) => svc.from("askuni_events").insert({ kind: "read", detail }));
      (globalThis as any).EdgeRuntime.waitUntil(work); return J(200, { started: true });
    }
    const stage = b.action === "peek" ? "peek" : "look"; if (!["look", "peek"].includes(b.action) || !/^[0-9a-f]{40}$/.test(String(b.commit || ""))) return J(400, { error: "look + commit" });
    const id = crypto.randomUUID(), token = hex(crypto.getRandomValues(new Uint8Array(32)));
    const { error } = await svc.from("askuni_jobs").insert({ id, hash: await sha(token), kind: "look", stage, commit_id: b.commit, expires_at: new Date(Date.now() + 5 * 6e4).toISOString() }); if (error) return J(500, { error: error.message });
    const work = (async () => { const r = await run(id, token); const x = r.result || {}; delete x.pic;
      await svc.from("askuni_jobs").update({ session_id: r.session || null, stage: "close", result: { ok: r.ok, status: r.status, error: r.error, result: x } }).eq("id", id); await run(id, token);
      await svc.from("askuni_jobs").update({ done_at: new Date().toISOString() }).eq("id", id); })().catch((e) => svc.from("askuni_jobs").update({ done_at: new Date().toISOString(), result: { ok: false, error: String(e).slice(0, 300) } }).eq("id", id));
    (globalThis as any).EdgeRuntime.waitUntil(work); return J(200, { id });
  }
  const j = await job(b); if (!j) return J(403, { error: "This job is over." });
  if (b.action === "code") { if (j.stage === "close") return J(200, { close: true, session: j.session_id }); return J(200, { code: await code(j.commit_id, j.stage, b.id, b.token, j.state), session: j.session_id, target: j.target_id }); }
  if (b.action === "pull") { if (!env("ASKUNI_EMAIL") || !env("ASKUNI_PASSWORD")) return J(503, { error: "The ASKUNI login is not saved yet." }); return J(200, { base: "https://apply.askuni.com", login: { email: env("ASKUNI_EMAIL").trim(), password: env("ASKUNI_PASSWORD") } }); }
  if (b.action === "step") return J(200, { ok: true });
  return J(400, { error: "unknown" });
});
