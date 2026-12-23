// Partner money and ID messages (22 Dec 2026, owner). The payment back end no longer writes to partners, so we do, in our own name.
//   what   ID check (more needed, approved, not accepted, in review), withdrawals (on the way, arrived, came back),
//          card disputes, payments received, and a reminder while the ID check isn't finished (day 2, 7 and 21, then never again)
//   where  portal + push (not for payments: pay_record already does that), email, and WhatsApp only for what needs the partner
//   how    every 15 minutes each account is read with the platform key and compared with partner_watch. One change = one message:
//          the change is claimed in the database first, and the email key is unique, so a second run can never send it again.
//   WhatsApp is only written down here (partner_notes). wa-followups sends it with all its safeguards: approved text, 07-19 UTC,
//   health guard, STOP, 1 a day and 2 a week per person, daily limit. A note is dropped once it is no longer true.
// Never names the payment back end. Demo agencies and test accounts get nothing.
const env = (k: string) => Deno.env.get(k) ?? "";
const KEY = env("WHOP_API_KEY").replace(/\s+/g, ""), API = "https://api.whop.com/api/v1", PLATFORM = "biz_340OHdZOPCa81N";
const DAY = 864e5, WALLET = "https://myorbuni.com/app/#x/wallet/wallet";
const DEMO = /demo|not real|preview/i;

async function read(path: string) {
  try { const r = await fetch(API + path, { headers: { Authorization: "Bearer " + KEY, Accept: "application/json" }, signal: AbortSignal.timeout(15000) }); return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) as any }; }
  catch { return { ok: false, status: 0, j: {} as any }; }
}
const money = (a: unknown, c: unknown) => { const n = Math.abs(Number(a) || 0), k = String(c || "usd").toUpperCase(); try { return new Intl.NumberFormat("en-US", { style: "currency", currency: k, currencyDisplay: "narrowSymbol" }).format(n); } catch { return n.toFixed(2) + " " + k; } };
const day = (x: unknown) => { const d = new Date(String(x || "")); return isNaN(+d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }); };

export type Msg = { grp: string; key: string; title: string; body: string; mail?: string; btn?: string; portal?: boolean; wa?: string; team?: string };

/* one word for the whole account: something to do first, then approved, then whatever is still running */
const ORDER = ["action_required", "approved", "manual_review", "processing", "rejected", "pending", "not_started"];
export function idState(list: any[]): string { const s = new Set(list.map((v) => String(v.status || "not_started"))); return ORDER.find((x) => s.has(x)) || "not_started"; }

export function idMsg(state: string, stamp: string): Msg | null {
  const k = "id:" + state + ":" + stamp;
  if (state === "approved") return { grp: "id", key: k, portal: true, title: "Your identity is verified", body: "You can now withdraw your money and pay people from your wallet.", btn: "Open my wallet", wa: "Your identity check is complete. Your wallet is fully open in your partner portal." };
  if (state === "action_required") return { grp: "id", key: k, portal: true, title: "One more thing for your ID check", body: "The check needs something else from you before it can finish. Open your wallet, tap Verify and follow the steps. It usually takes a few minutes.", btn: "Finish my ID check", wa: "Your identity check needs one more thing from you. Open your wallet in the partner portal and tap Verify." };
  if (state === "rejected") return { grp: "id", key: k, portal: true, title: "Your ID check wasn't accepted", body: "This often happens when a photo is blurred, a corner is cut off, or the name doesn't match. Open your wallet and try again with your passport or ID card in good light.\n\nStill not working? Reply to this email and we'll help you.", btn: "Try again", wa: "Your identity check was not accepted. Please try again in your wallet with a clear photo of your passport or ID, or reply here and we will help." };
  if (state === "manual_review") return { grp: "id", key: k, portal: true, title: "Your ID check is being reviewed", body: "You don't need to do anything. A review usually takes up to 3 working days, and we'll tell you as soon as it's done.", btn: "Open my wallet" };
  return null;
}
export function remindMsg(step: number, started: boolean): Msg {
  const t = ["Verify your identity once, and your wallet is open", "Your wallet is still waiting for your ID check", "Last reminder: your ID check"][step - 1];
  const a = started ? "You started your identity check but didn't finish it." : "Your wallet is ready, but your identity isn't checked yet.";
  return { grp: "id", key: "id:remind:" + step, portal: true, title: t, body: a + " Until it's done you can't withdraw money or pay people.\n\nIt takes about two minutes, and you only do it once. Have your passport or ID card with you, open your wallet and tap Verify. Everything happens inside your myORBUNI portal." + (step === 3 ? "\n\nWe won't remind you again. You can do it whenever you're ready." : ""), btn: "Verify my identity",
    ...(step === 2 ? { wa: "Your wallet is waiting for your identity check. It takes about two minutes inside your partner portal. Have your passport or ID with you." } : {}) };
}
export function payoutMsg(o: any, ours: boolean): Msg | null {
  const s = String(o.status), m = money(o.amount, o.currency), k = "payout:" + o.id + ":" + s, what = ours ? "payment" : "withdrawal", eta = day(o.estimated_arrival);
  const back = o.failure?.funds_returned_at ? "The money is back in your wallet." : "The money goes back to your wallet.";
  const fix = /payout_method|bank/.test(String(o.failure?.next_step || "")) ? "Check the bank details, then send it again." : /verification/.test(String(o.failure?.next_step || "")) ? "Finish your ID check in your wallet first, then send it again." : "You can send it again from your wallet. If it happens twice, reply to this email and we'll look into it.";
  if (s === "completed") return ours ? null : { grp: "payout:" + o.id, key: k, portal: true, title: m + " has arrived", body: "Your withdrawal is complete. Some banks take a few more hours to show it.", btn: "Open my wallet" };
  if (["failed", "denied", "reversed"].includes(s)) return { grp: "payout:" + o.id, key: k, portal: !ours, title: "Your " + what + " of " + m + " didn't go through", body: back + " " + fix, btn: "Open my wallet", wa: "Your " + what + " did not go through. The money is safe. Open your wallet in the partner portal to see what to do next." };
  if (ours || s === "canceled") return null;
  if (s === "in_review") return { grp: "payout:" + o.id, key: k, portal: true, title: "Your withdrawal of " + m + " is being checked", body: "This is a normal safety check. You don't need to do anything, and we'll tell you when the money moves.", btn: "Open my wallet" };
  /* asked for / on its way: one message, not two */
  return { grp: "payout:" + o.id, key: "payout:" + o.id + ":way", portal: true, title: "Your withdrawal of " + m + " is on its way", body: eta ? "We expect it to arrive by " + eta + "." : "Most banks receive it within 5 working days.", btn: "Open my wallet" };
}
export function disputeMsg(d: any): Msg | null {
  const s = String(d.status), m = money(d.amount, d.currency), k = "dispute:" + d.id + ":", due = day(d.evidence_due_at), who = d.buyer?.name ? String(d.buyer.name) : "A customer";
  if (/needs_response/.test(s)) return { grp: "dispute:" + d.id, key: k + "open", portal: true, title: who + " asked their bank for " + m + " back", body: "Their bank is holding the money while it looks at this. You can answer, and we send your answer to the bank for you.\n\nReply to this email with anything that shows what you did for them: messages, receipts, documents you prepared, dates." + (due ? "\n\nWe need it before " + due + "." : ""), btn: "Open my wallet",
    wa: "A customer asked their bank to return a payment. Please reply here with proof of the service you gave, and we will answer the bank for you." + (due ? " We need it before " + due + "." : ""), team: `${who} disputed ${m}.` + (due ? " Answer the bank before " + due + "." : "") + " The partner was asked for proof. Only we can answer, because partner wallets are view-only." };
  if (/won|warning_closed/.test(s)) return { grp: "dispute:" + d.id, key: k + "won", portal: true, title: "You keep the " + m, body: "The bank closed the case in your favour. Nothing else to do.", btn: "Open my wallet" };
  if (/lost/.test(s)) return { grp: "dispute:" + d.id, key: k + "lost", portal: true, title: "The bank returned " + m + " to " + (d.buyer?.name || "the customer"), body: "The bank decided for the customer, so this payment was taken from your wallet. Reply to this email if you'd like us to explain it.", btn: "Open my wallet" };
  return null;
}
/* the bank warns before it opens a case: small ones were already given back, for the others a quick answer can still save the money */
export function alertMsg(a: any): Msg | null {
  const m = money(a.amount, a.currency), k = "warn:" + a.id, back = a.auto_refunded === true || a.type === "rapid_dispute_resolution", fraud = a.reason === "fraud" || a.type === "early_fraud_warning";
  if (back) return { grp: k, key: k, portal: true, title: m + " went back to a customer", body: "Their bank warned us about this payment, so it was returned before it became a dispute. That keeps your record clean. You don't need to do anything.", btn: "Open my wallet" };
  return { grp: k, key: k, portal: true, title: "A bank is asking about a payment of " + m, body: (fraud ? "The bank thinks the card may have been used without its owner's permission." : "The customer told their bank something is wrong with this payment.") + " It is not a dispute yet, so a quick answer helps.\n\nReply to this email today with anything that shows what you did for them: messages, receipts, documents you prepared. If you don't know this customer, tell us and we return the money for you.", btn: "Open my wallet",
    wa: "A bank is asking about one of your payments. It is not a dispute yet. Please reply here today with proof of the service you gave.", team: "The bank warned about " + m + " (" + (fraud ? "possible card fraud" : "customer complaint") + "). It is not a dispute yet. The partner was asked for proof." };
}
export const saleMsg = (x: { id: string; amount: number; currency: string; title: string; who?: string | null }): Msg => ({ grp: "sale:" + x.id, key: "sale:" + x.id, title: "You were paid " + money(x.amount, x.currency), body: (x.who || "Someone") + " paid: " + x.title + ".\n\nThe money is in your wallet. It can take a few days before you can withdraw it.", btn: "See my wallet" });

async function tell(svc: any, p: any, m: Msg, live: boolean, log: any[]) {
  log.push({ agency: p.agency_name, key: m.key, title: m.title, wa: !!m.wa }); if (!live) return;
  const k = "partner_msg:" + p.id + ":" + m.key, to = p.owner.email;
  /* the unique row is the claim: if this message was already written, stop here */
  const c = await svc.from("partner_notes").insert({ partner_id: p.id, profile_id: p.owner_id, grp: m.grp, key: k, title: m.title, body: m.wa || null }).select("id"); if (c.error) return;
  await svc.from("partner_notes").update({ void: true }).eq("partner_id", p.id).eq("grp", m.grp).neq("id", c.data[0].id);
  const e = await svc.from("email_outbox").insert({ to_email: to, profile_id: p.owner_id, template: "custom_notice", dedupe_key: k, vars: { subject: m.title, first_name: p.owner.first_name || "", body: "Hello " + (p.owner.first_name || "there") + ",\n\n" + (m.mail || m.body), button: m.btn || "", button_url: WALLET, audience: "partner" } });
  if (e.error) console.warn("partner email", e.error.message);
  if (m.portal) await svc.rpc("notify_one", { p_to: p.owner_id, p_kind: "system_alert", p_title: m.title, p_body: m.body.split("\n\n")[0], p_entity_type: "payment", p_entity_id: null, p_payload: { go: "wallet" } });
  if (m.team) await svc.rpc("raise_notification", { p_kind: "system_alert", p_title: (m.key.startsWith("warn:") ? "Early warning: " : "Card dispute: ") + p.agency_name, p_body: m.team, p_subject_id: null, p_entity_type: "partner", p_entity_id: p.id, p_payload: { dispute: true } });
}
/* true when this is a change nobody has handled yet; "first" when we never saw it before */
async function moved(svc: any, pid: string, key: string, state: string, live: boolean): Promise<"" | "first" | "changed"> {
  const { data: w } = await svc.from("partner_watch").select("state").eq("partner_id", pid).eq("key", key).maybeSingle();
  if (!w) { if (live) { const r = await svc.from("partner_watch").insert({ partner_id: pid, key, state }); if (r.error) return ""; } return "first"; }
  if (w.state === state) return "";
  if (live) { const r = await svc.from("partner_watch").update({ state, updated_at: new Date().toISOString() }).eq("partner_id", pid).eq("key", key).eq("state", w.state).select("key"); if (!r.data?.length) return ""; }
  return "changed";
}

export async function partnerAlerts(svc: any, live = true): Promise<any> {
  const out: any = { partners: 0, told: [] as any[], problems: [] as string[] }, now = Date.now(), hour = new Date().getUTCHours();
  if (!KEY) return { error: "no key" };
  const { data: all } = await svc.from("partners").select("id, agency_name, owner_id, whop_account_id, whop_created_at, owner:profiles!partners_owner_id_fkey(first_name, email, archived_at)").eq("status", "approved").not("whop_account_id", "is", null).not("owner_id", "is", null).limit(500);
  const ps: any[] = [];
  for (const p of (all || []) as any[]) { if (DEMO.test(p.agency_name || "") || !p.owner?.email || p.owner.archived_at) continue; const { data: t } = await svc.rpc("is_test_email", { p_email: p.owner.email }); if (t !== true) ps.push(p); }
  const by: Record<string, any> = {}; ps.forEach((p) => by[p.whop_account_id] = p); out.partners = ps.length;

  /* 1. ID check, every partner in one read */
  const ids: Record<string, any[]> = {}; let after = "", okIds = true;
  for (let i = 0; i < 20; i++) {
    const w = await read("/verifications?account_id=" + PLATFORM + "&include_subaccounts=true&first=50" + (after ? "&after=" + encodeURIComponent(after) : ""));
    if (!w.ok) { okIds = false; out.problems.push("ids " + w.status); break; }
    for (const v of w.j.data || []) for (const a of v.account_ids || []) (ids[a] = ids[a] || []).push(v);
    if (!w.j.page_info?.has_next_page) break; after = String(w.j.page_info.end_cursor || ""); if (!after) break;
  }
  if (okIds) for (const p of ps) {
    const l = ids[p.whop_account_id] || [], st = idState(l), stamp = l.map((v) => String(v.updated_at || v.created_at || "")).sort().pop()?.slice(0, 16) || "0";
    const mv = await moved(svc, p.id, "id", st, live);
    if (mv === "changed") { if (live) await svc.from("partner_notes").update({ void: true }).eq("partner_id", p.id).eq("grp", "id"); const m = idMsg(st, stamp); if (m) await tell(svc, p, m, live, out.told); continue; }
    if (!["not_started", "pending"].includes(st) || hour < 8 || hour >= 18) continue;
    /* reminders only for partners who have been in their portal; at least 4 days between two */
    const age = (now - Date.parse(p.whop_created_at || new Date().toISOString())) / DAY, due = age >= 21 ? 3 : age >= 7 ? 2 : age >= 2 ? 1 : 0; if (!due) continue;
    const { data: had } = await svc.from("partner_notes").select("key, created_at").eq("partner_id", p.id).like("key", "%:id:remind:%").order("created_at", { ascending: false });
    const n = (had || []).length; if (n >= due || n >= 3 || (n && now - Date.parse(had[0].created_at) < 4 * DAY)) continue;
    const { data: u } = await svc.auth.admin.getUserById(p.owner_id); if (!u?.user?.last_sign_in_at) continue;
    await tell(svc, p, remindMsg(n + 1, st === "pending"), live, out.told);
  }

  /* 2. withdrawals */
  for (const p of ps) {
    const w = await read("/payouts?account_id=" + p.whop_account_id + "&first=20"); if (!w.ok) { out.problems.push("payouts " + w.status); continue; }
    for (const o of w.j.data || []) {
      const mv = await moved(svc, p.id, String(o.id), String(o.status), live); if (!mv || (mv === "first" && now - Date.parse(o.created_at) > 2 * DAY)) continue;
      const m = payoutMsg(o, !!o.metadata?.myorbuni); if (m) await tell(svc, p, m, live, out.told);
    }
  }

  /* 3. card disputes, all partners in one read */
  const ds = await read("/disputes?account_id=" + PLATFORM + "&include_subaccounts=true&first=50");
  if (!ds.ok) out.problems.push("disputes " + ds.status);
  else for (const d of ds.j.data || []) {
    const p = by[d.account_id]; if (!p) continue;
    const mv = await moved(svc, p.id, String(d.id), String(d.status), live); if (!mv || (mv === "first" && now - Date.parse(d.created_at) > 10 * DAY)) continue;
    const m = disputeMsg(d); if (m) await tell(svc, p, m, live, out.told);
  }

  /* 3b. early warnings: every account we can read, our own included */
  const wn = await read("/dispute_alerts?first=50&created_after=" + encodeURIComponent(new Date(now - 10 * DAY).toISOString()));
  if (!wn.ok) out.problems.push("warnings " + wn.status);
  else for (const a of (wn.j.data || []) as any[]) {
    const m = alertMsg(a); if (!m || !a.id) continue; const p = by[a.account_id];
    if (p) { if (await moved(svc, p.id, m.key, a.auto_refunded ? "back" : "open", live) === "first") await tell(svc, p, m, live, out.told); continue; }
    if (a.account_id !== PLATFORM) continue;
    const { data: had } = await svc.from("notifications").select("id").eq("payload->>warn", String(a.id)).limit(1); if (had?.length) continue;
    out.told.push({ agency: "myORBUNI", key: m.key, title: m.title });
    if (live) await svc.rpc("raise_notification", { p_kind: "system_alert", p_title: "Early warning: myORBUNI", p_body: m.title + ". " + (a.auto_refunded ? "It was returned before it became a dispute." : "It is not a dispute yet. Check the payment and answer today."), p_subject_id: null, p_entity_type: "payment", p_entity_id: null, p_payload: { dispute: true, warn: String(a.id) } });
  }

  /* 4. payments that came in (already in the portal the moment they are recorded; this is the email) */
  const since = new Date(now - 2 * DAY).toISOString(), pid: Record<string, any> = {}; ps.forEach((p) => pid[p.id] = p);
  const { data: s1 } = await svc.from("pay_sales").select("payment_id, partner_id, amount, currency, code").gte("paid_at", since).limit(200);
  for (const x of (s1 || []) as any[]) { const p = pid[x.partner_id]; if (!p || !(await moved(svc, p.id, "sale:" + x.payment_id, "paid", live))) continue; const { data: l } = await svc.from("pay_links").select("title, to_name").eq("code", x.code).maybeSingle(); await tell(svc, p, saleMsg({ id: x.payment_id, amount: x.amount, currency: x.currency, title: l?.title || "a payment link", who: l?.to_name }), live, out.told); }
  const { data: s2 } = await svc.from("market_sales").select("payment_id, partner_id, amount, currency, service_id").gte("paid_at", since).limit(200);
  for (const x of (s2 || []) as any[]) { const p = pid[x.partner_id]; if (!p || !(await moved(svc, p.id, "sale:" + x.payment_id, "paid", live))) continue; const { data: l } = await svc.from("market_services").select("title").eq("id", x.service_id).maybeSingle(); await tell(svc, p, saleMsg({ id: x.payment_id, amount: x.amount, currency: x.currency, title: l?.title || "your service" }), live, out.told); }
  return out;
}

/* demo agencies only: does the ID check still open for a partner while the account is view-only for its owner? */
export async function idCheckTest(acc: string, token: string): Promise<any> {
  const h = { Authorization: "Bearer " + token, Accept: "application/json", "Content-Type": "application/json" }, err = (j: any) => String(j?.error?.message || "").slice(0, 200);
  const a = await fetch(API + "/verifications?account_id=" + acc, { headers: h }), aj: any = await a.json().catch(() => ({}));
  const b = await fetch(API + "/verifications?account_id=" + acc, { method: "POST", headers: h, body: JSON.stringify({ kind: "individual" }) }), bj: any = await b.json().catch(() => ({}));
  return { read: a.status + " " + (a.ok ? (aj.data || []).map((v: any) => v.status).join(",") : err(aj)), start: b.status + " " + (b.ok ? bj.status : err(bj)), form_ready: !!bj.session_url };
}
