/* myORBUNI backup AI (23 Dec 2026). Cloudflare Worker "orbuni-ai", binding AI (Workers AI: 10,000 free units a day, nothing stored, nothing trained on).
   Used only when Claude cannot answer (credit empty, key refused, busy). Takes a request in Claude's shape and answers in Claude's shape, so the callers
   (WhatsApp assistant, portal assistant) stay as they are. Only our own server may call it: KEY_HASH is the SHA-256 of the shared server secret. */
const MODELS = { small: ["@cf/zai-org/glm-4.7-flash", "@cf/google/gemma-4-26b-a4b-it"], big: ["@cf/openai/gpt-oss-120b", "@cf/zai-org/glm-4.7-flash"] };
const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json" } });
const hex = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const text = (c) => typeof c === "string" ? c : (c || []).map((b) => b.type === "text" ? b.text : "").filter(Boolean).join("\n\n");
function toChat(b) {
  /* small models count days badly: give them a calendar */
  const t0 = Date.now() + 3 * 36e5, day = (i) => new Date(t0 + i * 864e5), D = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const cal = "CALENDAR (Türkiye time). Today is " + D[day(0).getUTCDay()] + " " + day(0).toISOString().slice(0, 10) + ". Never work out a date yourself, read it here: " + Array.from({ length: 15 }, (_, i) => D[day(i).getUTCDay()].slice(0, 3) + " " + day(i).toISOString().slice(0, 10)).join(", ") + ". \"Next Friday\" means the first Friday after today.";
  const m = []; const sys = text(b.system); m.push({ role: "system", content: (sys ? sys + "\n\n" : "") + cal });
  /* and write the date next to the word: "next friday" -> "next friday (2026-12-25)" */
  const N = D.map((x) => x.toLowerCase()), dated = (t) => t.replace(/\b(next\s+|this\s+|on\s+|by\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b(?!\s*\()/gi, (m, _p, w) => { const k = N.indexOf(w.toLowerCase()); let i = 1; while (day(i).getUTCDay() !== k) i++; return m + " (" + day(i).toISOString().slice(0, 10) + ")"; }).replace(/\btomorrow\b(?!\s*\()/gi, (m) => m + " (" + day(1).toISOString().slice(0, 10) + ")");
  const lastUser = (b.messages || []).map((x) => x.role === "user" && typeof x.content === "string").lastIndexOf(true);
  for (let x of b.messages || []) {
    if (x === b.messages[lastUser]) x = { role: "user", content: dated(x.content) };
    if (typeof x.content === "string") { m.push({ role: x.role, content: x.content }); continue; }
    if (x.role === "assistant") { const calls = x.content.filter((c) => c.type === "tool_use").map((c) => ({ id: c.id, type: "function", function: { name: c.name, arguments: JSON.stringify(c.input || {}) } }));
      const o = { role: "assistant", content: text(x.content) }; if (calls.length) o.tool_calls = calls; m.push(o); continue; }
    for (const c of x.content) if (c.type === "tool_result") m.push({ role: "tool", tool_call_id: c.tool_use_id, content: typeof c.content === "string" ? c.content : text(c.content) });
    const t = text(x.content); if (t) m.push({ role: "user", content: t });
  }
  return m;
}
export default { async fetch(req, env) {
  if (req.method !== "POST" || !env.KEY_HASH || await hex(req.headers.get("x-orb-secret") || "") !== env.KEY_HASH) return J({ error: { type: "forbidden", message: "forbidden" } }, 403);
  let b; try { b = await req.json(); } catch { return J({ error: { type: "bad_request", message: "bad request" } }, 400); }
  const tools = (b.tools || []).filter((t) => t.input_schema).map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.input_schema } })), tc = b.tool_choice || {};
  const asked = req.headers.get("x-orb-model"), order = asked && /^@cf\//.test(asked) ? [asked] : MODELS[req.headers.get("x-orb-size")] || MODELS.small, tried = [];
  for (const model of order) {
    const p = { messages: toChat(b), max_tokens: Math.min(b.max_tokens || 1500, 2500), temperature: .3 };
    if (tools.length && tc.type !== "none") { p.tools = tools; p.tool_choice = tc.type === "any" || tc.type === "tool" ? "required" : "auto"; }
    if (/gpt-oss/.test(model)) p.reasoning_effort = "low"; else if (/glm|gemma/.test(model)) p.chat_template_kwargs = { enable_thinking: false };
    try {
      const r = await env.AI.run(model, p), ch = r.choices && r.choices[0], msg = ch ? ch.message : { content: r.response, tool_calls: r.tool_calls }, out = [];
      const t = String(msg.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim(); if (t) out.push({ type: "text", text: t });
      let bad = false;
      for (const c of msg.tool_calls || []) { const f = c.function || c; let i = f.arguments; if (typeof i === "string") { try { i = JSON.parse(i || "{}"); } catch { bad = true; continue; } } out.push({ type: "tool_use", id: c.id || "toolu_" + crypto.randomUUID().slice(0, 12), name: f.name, input: i || {} }); }
      if (bad || !out.length) { tried.push(model + ": empty"); continue; }
      return J({ id: r.id || "backup", type: "message", role: "assistant", model: "backup:" + model, content: out, stop_reason: out.some((x) => x.type === "tool_use") ? "tool_use" : "end_turn", usage: { input_tokens: r.usage?.prompt_tokens || 0, output_tokens: r.usage?.completion_tokens || 0 } });
    } catch (e) { tried.push(model + ": " + String(e && e.message || e).slice(0, 200)); }
  }
  return J({ error: { type: "backup_failed", message: tried.join(" | ") } }, 503);
} };
