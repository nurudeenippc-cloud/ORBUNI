// Bill pay (22 Dec 2026): a partner pays anyone's bank account from their own wallet, on our own screens.
//   pay_methods {country, amount}            the ways to pay a bank there, each with its real fee and arrival
//   pay_fields  {method, country, currency}  what that bank asks for
//   pay_add     {method, country, currency, first, last, email, label, fields, address}   save a recipient
//   pay_book                                 saved recipients + the last payments + what is available
//   pay_forget  {recipient}                  remove one
//   pay_quote   {recipient, amount, note}    exact price; nothing moves
//   pay_send    {id}                         sends exactly what was quoted, once
//   pay_state   {id} / pay_cancel {id}
// Account numbers go straight to the payment company and are never stored or logged here: we keep a label and the last 4 digits.
// The quote token stays on the server. One quote can be sent once: the row is claimed first, and its id is the idempotency key.
const env = (k: string) => Deno.env.get(k) ?? "";
const API = "https://api.whop.com/api/v1", VER = "2026-11-03", SITE = env("SITE_URL") || "https://myorbuni.com";
const KEY = env("WHOP_API_KEY").replace(/\s+/g, "");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const scrub = (x: unknown) => String(x).replace(/apik_[A-Za-z0-9_]+/g, "[key]").replace(/Bearer\s+[^\s"']+/g, "Bearer [key]").replace(/\d{5,}/g, "#####");
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const clean = (x: unknown, n: number) => String(x ?? "").replace(/[\u0000-\u001f<>"]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const num = (v: any): number => { const n = Number(v && typeof v === "object" ? v.amount : v); return Number.isFinite(n) ? n : 0; };
const r2 = (n: number) => Math.round(n * 100) / 100;
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const PAY_ACTIONS = ["pay_methods", "pay_fields", "pay_add", "pay_book", "pay_forget", "pay_quote", "pay_send", "pay_state", "pay_cancel"];
type W = { ok: boolean; status: number; j: any };
async function call(method: string, path: string, body?: unknown, idem?: string): Promise<W> {
  const r = await fetch(API + path, { method, headers: { Authorization: "Bearer " + KEY, Accept: "application/json", "Api-Version-Date": VER, ...(idem ? { "Idempotency-Key": idem } : {}), ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }).catch(() => null);
  if (!r) return { ok: false, status: 0, j: {} };
  return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) };
}
/* our own words for a refusal; the company's name never reaches the screen */
function why(w: W, dflt: string): { error: string; verify?: boolean; add?: boolean } {
  const m = String(w.j?.error?.message || ""), c = String(w.j?.error?.code || w.j?.error?.type || "") + " " + m; console.warn("pay", w.status, scrub(c).slice(0, 240));
  if (/verif|identity|kyc|payout setup|no payout/i.test(c)) return { error: "Verify your identity first. It takes about two minutes.", verify: true };
  if (/over_available|insufficient|balance|enough|funds/i.test(c)) return { error: "There isn't enough in your wallet for that. Add money or send less.", add: true };
  if (/expired/i.test(c)) return { error: "The price ran out of time. Check it once more and send." };
  if (/routing/i.test(c)) return { error: "The bank code doesn't look right. Check it and try again." };
  if (/account.?number|iban/i.test(c)) return { error: "The account number doesn't look right. Check it and try again." };
  if (/restricted|unavailable/i.test(c)) return { error: "Sending is limited on new wallets for now. Message us and we'll sort it out." };
  if (/minimum|at least|min_limit/i.test(c)) return { error: "That is below the smallest amount this bank accepts." };
  return { error: dflt };
}
/* one line per currency a method can deliver in. In some countries (Ghana, Kenya…) every bank is its own method: then the screen asks "Their bank" */
const GENERIC = /bank (deposit|transfer|wire)|^wire|sepa|swift|\bach\b|local transfer/i;
const tidy = (n: string) => { const x = n.replace(/whop/gi, "").replace(/\s+/g, " ").trim(); return x === x.toUpperCase() && x.length > 6 ? x.toLowerCase().replace(/(^|[\s(/&-])([a-z])/g, (_m, a, b) => a + b.toUpperCase()).replace(/\b(Of|And|For|The)\b/g, (w) => w.toLowerCase()).replace(/\b(Plc|Ltd|Dib|Kcb|Ncba|Hsbc|Uba|Gcb|Cbz|Fnb|Absa)\b/g, (w) => w === "Plc" || w === "Ltd" ? w : w.toUpperCase()) : x; };
const pick = (m: any) => (m.quotes || []).map((q: any) => {
  const s = q?.standard || q?.instant; if (!s) return null; const name = tidy(String(m.name || "Bank transfer"));
  return { id: m.id, name, bank: !GENERIC.test(name), currency: String(q.destination_currency || "usd"), fee: r2(num(s.fee)), eta: s.estimated_arrival || null, speed: q.standard ? "standard" : "instant", rate: num(q.exchange_rate) || 1, min: num(q.min_limit) };
}).filter(Boolean);
async function mail(to: string, from: string, subject: string, inner: string, text: string, replyTo: string | null): Promise<boolean> {
  const key = env("RESEND_API_KEY"); if (!key) return false;
  const addr = (/<([^>]+)>/.exec(env("RESEND_FROM")) || [])[1] || "hello@myorbuni.com", F = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif", name = from.replace(/["<>\\,;:@()\[\]\r\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 50) || "A partner";
  const html = `<!doctype html><html><head><meta name="color-scheme" content="light"></head><body style="margin:0;background:#F4F5F7"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F5F7"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="520" cellpadding="0" cellspacing="0" style="width:520px;max-width:100%;background:#fff;border-radius:20px"><tr><td style="padding:30px 30px 28px"><div style="font:800 18px/1 ${F};color:#0F1419"><i style="font-family:Georgia,serif;font-weight:400;color:#B8791A">my</i>ORBUNI</div>${inner.replace(/\$F/g, F)}</td></tr></table></td></tr></table></body></html>`;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" }, body: JSON.stringify({ from: `"${name} via myORBUNI" <${addr}>`, reply_to: replyTo || env("RESEND_REPLY_TO") || undefined, to: [to], subject, html, text }) }).catch(() => null);
  if (r && !r.ok) console.warn("pay mail", r.status); return !!r?.ok;
}
const day = (d: string | null) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }) : "";
const money = (n: number, c: string) => { try { return new Intl.NumberFormat("en-US", { style: "currency", currency: c.toUpperCase() }).format(n); } catch (_) { return n.toFixed(2) + " " + c.toUpperCase(); } };
/* "A payment is on the way" and, at the end, "It has arrived". Sent once each. */
export async function payMail(svc: any, o: any, kind: "way" | "done"): Promise<void> {
  if (!o.tell || (kind === "way" ? o.mailed_at : o.done_mailed_at)) return;
  const [{ data: r }, { data: p }] = await Promise.all([svc.from("pay_recipients").select("first_name, email, method_name, last4").eq("id", o.recipient_id).maybeSingle(), svc.from("partners").select("agency_name, email").eq("id", o.partner_id).maybeSingle()]);
  if (!r?.email || !p) return; const col = kind === "way" ? "mailed_at" : "done_mailed_at";
  const { data: mine } = await svc.from("pay_outs").update({ [col]: new Date().toISOString() }).eq("id", o.id).is(col, null).select("id"); if (!mine?.length) return;
  const url = SITE + "/track/" + o.code, ag = String(p.agency_name || "A myORBUNI partner"), get = o.dest_currency && o.dest_currency !== "usd" && o.dest_amount ? money(num(o.dest_amount), o.dest_currency) : usd(num(o.amount));
  const inner = `<p style="margin:26px 0 6px;font:400 16px/1.5 $F;color:#374151">Hi ${esc(r.first_name)}, ${kind === "way" ? `<b>${esc(ag)}</b> is sending you` : `your money from <b>${esc(ag)}</b> has arrived.`}</p><div style="margin:0 0 4px;font:800 40px/1.15 $F;letter-spacing:-1px;color:#0F1419">${esc(get)}</div><p style="margin:6px 0 0;font:400 15px/1.5 $F;color:#6B7280">${esc(r.method_name)}${r.last4 ? " to the account ending " + esc(r.last4) : ""}${kind === "way" && o.eta ? ". Expected by " + esc(day(o.eta)) : ""}.</p>${o.note ? `<p style="margin:14px 0 0;padding:14px 16px;border-radius:14px;background:#F4F5F7;font:400 15px/1.55 $F;color:#374151">${esc(o.note)}</p>` : ""}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td align="center" bgcolor="#1D4ED8" style="border-radius:14px"><a href="${url}" style="display:block;padding:17px 20px;font:700 17px/1 $F;color:#fff;text-decoration:none">${kind === "way" ? "Track your payment" : "See the receipt"}</a></td></tr></table><p style="margin:18px 0 0;font:400 13px/1.6 $F;color:#6B7280">You don't need an account, and nobody will ask you for a code or a fee to receive this. The page opens on myorbuni.com, and nowhere else.</p>`;
  const ok = await mail(r.email, ag, kind === "way" ? `${ag} is sending you ${get}` : `${get} has arrived`, inner, `${ag} ${kind === "way" ? "is sending you" : "sent you"} ${get}.\nTrack it: ${url}`, p.email || null);
  if (!ok) await svc.from("pay_outs").update({ [col]: null }).eq("id", o.id);
}
const DONE = ["completed", "reversed", "canceled", "failed", "denied"], STATES = ["requested", "in_review", "processing", ...DONE];
const COLS = "id, recipient_id, code, amount, fee, total, dest_amount, dest_currency, rate, speed, eta, note, status, fail_reason, created_at, sent_at, finished_at, updated_at";
/* read where one payment is and tell the right people when it ends */
export async function paySync(svc: any, o: any): Promise<any> {
  if (!o.payout_ref || (DONE.includes(o.status) && o.status !== "completed")) return o;
  const w = await call("GET", "/payouts/" + o.payout_ref); if (!w.ok) return o;
  const st = STATES.includes(w.j.status) ? w.j.status : o.status, ended = DONE.includes(st);
  const up: any = { status: st, updated_at: new Date().toISOString(), eta: w.j.estimated_arrival || o.eta, dest_amount: w.j.destination_amount ?? o.dest_amount, dest_currency: w.j.destination_currency || o.dest_currency, fail_reason: ended && st !== "completed" ? (/bank|account/i.test(String(w.j.failure?.next_step || "")) ? "The bank couldn't take it. Check the details and send again." : "It didn't go through.") + (w.j.failure?.funds_returned_at ? " The money is back in your wallet." : " The money is coming back to your wallet.") : null };
  if (ended && !o.finished_at) up.finished_at = new Date().toISOString();
  const { data: n } = await svc.from("pay_outs").update(up).eq("id", o.id).eq("status", o.status).select("*").maybeSingle(); const x = n || { ...o, ...up };
  if (n && st !== o.status && ended) {
    if (st === "completed") await payMail(svc, x, "done");
    const [{ data: r }, { data: p }] = await Promise.all([svc.from("pay_recipients").select("first_name, last_name, label").eq("id", o.recipient_id).maybeSingle(), svc.from("partners").select("owner_id").eq("id", o.partner_id).maybeSingle()]);
    const who = [...new Set([o.created_by, p?.owner_id].filter(Boolean))], nm = r ? (r.label || r.first_name + " " + r.last_name) : "your recipient";
    if (who.length) await svc.rpc("notify_people", { p_people: who, p_kind: "system_alert", p_title: st === "completed" ? `${usd(num(o.amount))} reached ${nm}` : `Your payment to ${nm} came back`, p_body: st === "completed" ? "The payment is complete." : up.fail_reason, p_entity_type: "pay_out", p_entity_id: o.id, p_payload: { go: "payout", id: o.id } });
  }
  return x;
}
export async function payCron(svc: any): Promise<{ checked: number }> {
  const { data: l } = await svc.from("pay_outs").select("*").in("status", ["sending", "requested", "in_review", "processing"]).gte("created_at", new Date(Date.now() - 40 * 864e5).toISOString()).order("updated_at").limit(40);
  for (const o of l || []) { if (o.payout_ref) await paySync(svc, o); else if (Date.now() - new Date(o.updated_at).getTime() > 120000) await submit(svc, o); }
  /* prices nobody used */ await svc.from("pay_outs").delete().eq("status", "quoted").lt("created_at", new Date(Date.now() - 864e5).toISOString());
  return { checked: (l || []).length };
}
/* the money leaves here. Same row, same key, same token: asking twice can never pay twice */
async function submit(svc: any, o: any): Promise<{ ok: boolean; o?: any; e?: any }> {
  const { data: r } = await svc.from("pay_recipients").select("id, method_ref").eq("id", o.recipient_id).maybeSingle(), { data: p } = await svc.from("partners").select("whop_account_id").eq("id", o.partner_id).maybeSingle();
  if (!r || !p?.whop_account_id) return { ok: false, e: { error: "That recipient is gone." } };
  const w = await call("POST", "/payouts", { account_id: p.whop_account_id, payout_method_id: r.method_ref, amount: num(o.total), currency: "usd", speed: o.speed, quote_token: o.quote_token, notes: o.note || null, metadata: { myorbuni: o.id } }, "mo-pay-" + o.id);
  if (!w.ok) {
    if (w.status === 0 || w.status >= 500 || w.status === 429) { await svc.from("pay_outs").update({ updated_at: new Date().toISOString() }).eq("id", o.id); return { ok: false, e: { error: "We're still waiting for the bank to answer. Don't send it again: it shows in your payments in a minute.", wait: true } }; }
    await svc.from("pay_outs").update({ status: "failed", fail_reason: "It wasn't sent. Nothing left your wallet.", finished_at: new Date().toISOString(), updated_at: new Date().toISOString(), quote_token: null }).eq("id", o.id);
    return { ok: false, e: why(w, "It wasn't sent, and nothing left your wallet. Try again in a minute.") };
  }
  const st = STATES.includes(w.j.status) ? w.j.status : "requested";
  const { data: n } = await svc.from("pay_outs").update({ status: st, payout_ref: String(w.j.id), sent_at: o.sent_at || new Date().toISOString(), eta: w.j.estimated_arrival || o.eta, updated_at: new Date().toISOString(), quote_token: null }).eq("id", o.id).select("*").maybeSingle();
  await svc.from("pay_recipients").update({ last_paid_at: new Date().toISOString() }).eq("id", o.recipient_id);
  await payMail(svc, n || o, "way"); return { ok: true, o: n || o };
}
const out = (o: any) => { const x: any = {}; COLS.split(", ").forEach((k) => x[k] = o[k]); x.url = SITE + "/track/" + o.code; return x; };

export async function payAction(svc: any, me: any, body: any): Promise<{ status: number; body: any }> {
  const J = (status: number, b: any) => ({ status, body: b }), a = String(body.action);
  const { data: p } = await svc.from("partners").select("id, status, whop_account_id").eq("id", me.partner_id).maybeSingle();
  if (!p || p.status !== "approved") return J(409, { error: "Your agency is not approved yet." });
  if (!p.whop_account_id || !KEY) return J(409, { error: "Your wallet is still being set up." });
  const acc = p.whop_account_id, cc = String(body.country || "").toUpperCase(), cur = String(body.currency || "usd").toLowerCase();
  const RC = "id, first_name, last_name, label, email, country, currency, method_name, last4, created_at, last_paid_at";
  if (a === "pay_methods") {
    if (!/^[A-Z]{2}$/.test(cc)) return J(400, { error: "Choose the bank's country." });
    const amount = Math.min(50000, Math.max(20, r2(num(body.amount) || 100)));
    const all: any[] = []; let after = "", seen = 0;
    for (let page = 0; page < 4; page++) {
      const w = await call("GET", "/payouts/supported_methods?account_id=" + acc + "&country=" + cc + "&amount=" + amount + "&currency=usd&first=100" + (after ? "&after=" + encodeURIComponent(after) : ""));
      if (!w.ok) { if (page) break; return J(w.status === 403 ? 409 : 502, why(w, "The ways to pay didn't load. Try again in a minute.")); }
      seen += (w.j.data || []).length; (w.j.data || []).filter((m: any) => m.delivery_type === "bank_deposit").forEach((m: any) => all.push(...pick(m)));
      if (!w.j.page_info?.has_next_page) break; after = String(w.j.page_info.end_cursor || ""); if (!after) break;
    }
    /* standard speed only (that is what we quote); the same bank and currency once, at its best price */
    const best = new Map<string, any>(); for (const m of all) { if (m.speed !== "standard") continue; const k = m.name.toLowerCase() + m.currency, o = best.get(k); if (!o || m.fee < o.fee) best.set(k, m); }
    const l = [...best.values()], named = l.filter((m) => m.bank).length, banks = named > 2 && named >= l.length / 2;
    l.sort((x, y) => banks ? Number(x.bank) - Number(y.bank) || x.name.localeCompare(y.name) : x.fee - y.fee || String(x.eta).localeCompare(String(y.eta)));
    if (l.length) return J(200, { ok: true, methods: l, banks });
    if (seen) return J(200, { ok: true, methods: [], none: true });
    /* nothing at all: this wallet has not been verified yet, or the country is closed */
    const k = await call("GET", "/payouts/supported_methods?account_id=" + acc + "&country=US&first=1"); return J(200, { ok: true, methods: [], none: true, verify: k.ok && !(k.j.data || []).length });
  }
  if (a === "pay_fields") {
    if (!/^podst_[A-Za-z0-9]{4,40}$/.test(String(body.method || "")) || !/^[A-Z]{2}$/.test(cc) || !/^[a-z]{3}$/.test(cur)) return J(400, { error: "Choose how to pay first." });
    const w = await call("GET", "/payouts/supported_methods?account_id=" + acc + "&country=" + cc + "&supported_payout_method_id=" + body.method + "&destination_currency=" + cur + "&party_type=third_party"), m = (w.j?.data || [])[0];
    if (!w.ok || !m) return J(502, why(w, "The form didn't load. Try again in a minute."));
    return J(200, { ok: true, fields: (m.required_fields || []).map((f: any) => ({ id: f.id, label: f.label, type: f.type, options: f.options || null, required: !!f.required, hint: f.placeholder || "", rule: f.validation || null, secret: !!f.sensitive })) });
  }
  if (a === "pay_add") {
    const first = clean(body.first, 60), last = clean(body.last, 60), email = clean(body.email, 50).toLowerCase(), label = clean(body.label, 40), method = String(body.method || "");
    if (!first || !last) return J(400, { error: "Write their first and last name, as the bank knows them.", field: "first" });
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) return J(400, { error: "Their email isn't complete.", field: "email" });
    if (!/^podst_[A-Za-z0-9]{4,40}$/.test(method) || !/^[A-Z]{2}$/.test(cc) || !/^[a-z]{3}$/.test(cur)) return J(400, { error: "Choose the country and how to pay." });
    const { count } = await svc.from("pay_recipients").select("id", { count: "exact", head: true }).eq("partner_id", p.id).gte("created_at", new Date(Date.now() - 864e5).toISOString()); if ((count || 0) >= 20) return J(429, { error: "That's 20 new recipients today. Try again tomorrow, or message us." });
    const fields: Record<string, string> = {}; let last4 = "";
    for (const [k, v] of Object.entries(body.fields || {}).slice(0, 25)) { if (!/^fld_[a-z0-9_]{2,60}$/.test(k)) continue; const s = String(v ?? "").trim().slice(0, 200); if (!s) continue; fields[k] = s; if (/account_number|iban|phone|wallet/.test(k)) last4 = s.replace(/\s/g, "").slice(-4); }
    const ad = body.address && clean(body.address.line1, 120) ? { line1: clean(body.address.line1, 120), city: clean(body.address.city, 120), ...(clean(body.address.postal_code, 20) ? { postal_code: clean(body.address.postal_code, 20) } : {}), ...(clean(body.address.state, 60) ? { state: clean(body.address.state, 60) } : {}) } : undefined;
    const w = await call("POST", "/payouts/methods", { account_id: acc, supported_payout_method_id: method, destination_currency: cur, fields, nickname: ((label || first + " " + last) + " " + last4).trim().slice(0, 60), recipient: { first_name: first, last_name: last, email, country: cc, ...(ad ? { address: ad } : {}) } }, UUID.test(String(body.key || "")) ? "mo-rcp-" + body.key : crypto.randomUUID());
    if (!w.ok || !/^potk_/.test(String(w.j?.id || ""))) { const e: any = why(w, "The bank details weren't accepted. Check them and try again."); if (/address/i.test(String(w.j?.error?.message || ""))) return J(422, { error: "This bank also needs their address.", address: true }); return J(w.status === 0 || w.status >= 500 ? 502 : 422, e); }
    const { data: r, error } = await svc.from("pay_recipients").insert({ partner_id: p.id, method_ref: w.j.id, first_name: first, last_name: last, label: label || null, email, country: cc, currency: cur, method_name: clean(body.method_name || w.j.supported_payout_method?.name || "Bank transfer", 60).replace(/whop/gi, "").trim(), delivery: w.j.supported_payout_method?.delivery_type || null, last4: last4 || null, created_by: me.id }).select(RC).single();
    if (error) return J(502, { error: "It didn't save. Try again." }); return J(200, { ok: true, recipient: r });
  }
  if (a === "pay_book") {
    const [{ data: r }, { data: o }] = await Promise.all([svc.from("pay_recipients").select(RC).eq("partner_id", p.id).is("removed_at", null).order("last_paid_at", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }).limit(100), svc.from("pay_outs").select("*").eq("partner_id", p.id).neq("status", "quoted").order("created_at", { ascending: false }).limit(50)]);
    /* what can leave the wallet right now; asked for apart, so the list never waits for it */
    if (!body.limit) return J(200, { ok: true, recipients: r || [], payments: (o || []).map(out) });
    const l = await call("GET", "/payouts/methods?account_id=" + acc + "&include_limits=true&currency=usd&first=1"), m = l.j?.limits?.standard;
    return J(200, { ok: true, recipients: r || [], payments: (o || []).map(out), available: l.ok && m ? r2(num(m.max_amount)) : null, verify: /verif|identity|kyc/i.test(String(m?.error_code || "") + String(m?.error_message || "")) });
  }
  const own = async (id: unknown) => UUID.test(String(id || "")) ? (await svc.from("pay_recipients").select("*").eq("id", id).eq("partner_id", p.id).is("removed_at", null).maybeSingle()).data : null;
  if (a === "pay_forget") {
    const r = await own(body.recipient); if (!r) return J(404, { error: "That recipient is already gone." });
    const { data: busy } = await svc.from("pay_outs").select("id").eq("recipient_id", r.id).in("status", ["sending", "requested", "in_review", "processing"]).limit(1); if (busy?.length) return J(409, { error: "A payment to them is still on its way. Remove them when it has arrived." });
    await call("DELETE", "/payouts/methods/" + r.method_ref + "?account_id=" + acc); await svc.from("pay_recipients").update({ removed_at: new Date().toISOString() }).eq("id", r.id); return J(200, { ok: true });
  }
  if (a === "pay_quote") {
    const r = await own(body.recipient), amount = r2(num(body.amount)), note = clean(body.note, 140) || null; if (!r) return J(404, { error: "Choose who you're paying." });
    if (!(amount >= 1 && amount <= 50000)) return J(400, { error: "Enter an amount between $1 and $50,000." });
    const [w, m] = await Promise.all([call("POST", "/payouts/quotes", { account_id: acc, payout_method_id: r.method_ref, recipient_amount: amount, currency: "usd", speed: "standard" }, crypto.randomUUID()),
      /* the day it arrives, and what can leave the wallet right now */ call("GET", "/payouts/methods?account_id=" + acc + "&include_recipients=true&include_limits=true&currency=usd&first=100")]);
    if (!w.ok || !w.j?.quote_token) return J(w.status >= 500 || !w.status ? 502 : 409, why(w, "The price didn't come back. Try again in a minute."));
    const total = r2(num(w.j.amount)), fee = r2(num(w.j.fee)), eta = (m.j?.data || []).find((x: any) => x.id === r.method_ref)?.estimated_arrival?.standard || body.eta || null, max = m.ok && m.j?.limits?.standard ? num(m.j.limits.standard.max_amount) : null;
    if (max !== null && total > max + 0.001) return J(409, { error: max > 0 ? `This payment is ${usd(total)} with the fee, and you have ${usd(max)} ready to send. Add money or send less.` : "There is nothing ready to send in your wallet yet. Add money first.", add: true });
    const { data: o, error } = await svc.from("pay_outs").insert({ partner_id: p.id, recipient_id: r.id, amount: r2(total - fee), fee, total, dest_amount: num(w.j.destination_amount) || null, dest_currency: String(w.j.destination_amount?.currency || r.currency), rate: num(w.j.exchange_rate) || 1, eta: eta && !isNaN(+new Date(eta)) ? eta : null, note, quote_token: w.j.quote_token, quote_expires: w.j.expires_at, tell: body.tell !== false, created_by: me.id }).select("*").single();
    if (error) return J(502, { error: "Something went wrong. Try again." });
    return J(200, { ok: true, quote: { ...out(o), good_for: Math.max(0, Math.round((new Date(w.j.expires_at).getTime() - new Date(w.j.server_time || Date.now()).getTime()) / 1000)) } });
  }
  const mine = async (id: unknown) => UUID.test(String(id || "")) ? (await svc.from("pay_outs").select("*").eq("id", id).eq("partner_id", p.id).maybeSingle()).data : null;
  if (a === "pay_send") {
    let o = await mine(body.id); if (!o) return J(404, { error: "Start the payment again." });
    if (o.status !== "quoted") return J(200, { ok: !["failed", "denied"].includes(o.status), payment: out(o), error: o.fail_reason || undefined });
    if (new Date(o.quote_expires).getTime() < Date.now() + 3000) return J(409, { error: "The price ran out of time. Check it once more and send.", expired: true });
    const { data: c } = await svc.from("pay_outs").update({ status: "sending", sent_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...(typeof body.note === "string" ? { note: clean(body.note, 140) || null } : {}), ...(typeof body.tell === "boolean" ? { tell: body.tell } : {}) }).eq("id", o.id).eq("status", "quoted").select("*").maybeSingle();
    if (!c) { o = await mine(body.id); return J(200, { ok: true, payment: out(o) }); }
    const s = await submit(svc, c); return s.ok ? J(200, { ok: true, payment: out(s.o) }) : J(s.e.wait ? 202 : 409, { ...s.e, payment: out(await mine(o.id)) });
  }
  if (a === "pay_state") { const o = await mine(body.id); if (!o || o.status === "quoted") return J(404, { error: "Not found." }); return J(200, { ok: true, payment: out(Date.now() - new Date(o.updated_at).getTime() > 5000 ? await paySync(svc, o) : o) }); }
  if (a === "pay_cancel") {
    const o = await mine(body.id); if (!o?.payout_ref) return J(404, { error: "Not found." });
    const w = await call("POST", "/payouts/" + o.payout_ref + "/cancel", {}, "mo-cancel-" + o.id); if (!w.ok) { const n = await paySync(svc, o); return J(409, { error: "It's too late to stop this one: the bank already has it.", payment: out(n) }); }
    return J(200, { ok: true, payment: out(await paySync(svc, o)) });
  }
  return J(400, { error: "Unknown action." });
}
