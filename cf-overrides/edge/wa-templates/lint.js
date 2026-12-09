// WhatsApp template safety gate. Used by the wa-templates edge function (before anything is sent to Meta) AND by the
// automated checks (tests/wa-template-lint.js), so a risky template is refused in code review and again on the server.
//
// Why: on 7 Nov 2026 Meta rejected 25 of our poster templates as "SCAM" and disabled the WhatsApp account. The patterns
// below are what made them look like scholarship scams (prize language, money promises, VIP upsells, payment chasing,
// emoji walls, images, links in the text) plus Meta's own formatting rules. Plain, expected, useful messages pass.
// lintTemplate(t) returns a list of problems; an empty list means the template may be submitted.

const EMOJI = /\p{Extended_Pictographic}/u;
const URL_IN_TEXT = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|ng|app|me|ly)\b)/i;
// phrase -> why it is refused
export const BANNED = [
  [/\b100\s*%|\b\d{2,3}\s*%\s*(off|scholarship)/i, "percentage promises (\"100%\", \"75% scholarship\") read as scholarship-scam bait"],
  [/\bguarantee(d|s)?\b/i, "guarantees are not allowed (admission, visas and scholarships are never guaranteed)"],
  [/\b(win|winner|won|prize|lucky)\b/i, "prize / lottery language"],
  [/\bvip\b/i, "VIP upsells read as pressure selling"],
  [/\b(limited time|act now|hurry|last chance|urgent|only today|expires? (today|soon)|don'?t miss)\b/i, "urgency pressure"],
  [/\b(pay now|help me pay|checkout|complete (your )?payment|deposit now|send (the )?money|bank details|card details|transfer (the )?money)\b/i, "payment chasing belongs in email or the secure portal, never in a WhatsApp template"],
  [/\b(free money|cash|earn|investment|income|profit)\b/i, "money-making language"],
  [/\bclick here\b/i, "\"click here\" is a spam pattern; use a named button"],
  [/[$€£₦]\s?\d/, "money amounts in the fixed text (put them in a variable, e.g. a receipt amount)"],
  [/!{2,}/, "multiple exclamation marks"],
];

export function lintTemplate(t) {
  const p = [];
  const body = String(t.body || "");
  const key = String(t.key || "");
  if (!/^orbuni_[a-z0-9_]{3,60}$/.test(key)) p.push("name must be lowercase, start with orbuni_ and use only letters, numbers and _");
  if (!["UTILITY", "MARKETING"].includes(t.category)) p.push("category must be UTILITY or MARKETING");
  if (t.media) p.push("no images, videos or posters: plain text templates only");
  if (EMOJI.test(body) || (t.quick || []).some((q) => EMOJI.test(q.title)) || (t.link && EMOJI.test(t.link.title))) p.push("no emoji");
  if (URL_IN_TEXT.test(body)) p.push("no links or web addresses in the text: use one button instead");
  for (const [re, why] of BANNED) if (re.test(body)) p.push(why);
  const shouty = (body.replace(/\{\{\d+\}\}/g, "").match(/\b[A-Z]{5,}\b/g) || []).filter((w) => !["STOP"].includes(w));
  if (shouty.length) p.push("no ALL-CAPS words (" + shouty.slice(0, 3).join(", ") + ")");
  if ((body.match(/!/g) || []).length > 1) p.push("at most one exclamation mark");
  if (body.length < 40) p.push("too short to be clear (min 40 characters)");
  if (body.length > 550) p.push("too long (max 550 characters): keep it to the point");
  // variables: {{1}}..{{n}} in order, never at the very start or end, never side by side, enough fixed words around them
  const vars = [...body.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1]));
  const n = vars.length ? Math.max(...vars) : 0;
  for (let i = 1; i <= n; i++) if (!vars.includes(i)) p.push(`variable {{${i}}} is missing (use {{1}}..{{${n}}} in order)`);
  if (/^\s*\{\{\d+\}\}/.test(body)) p.push("the text may not start with a variable");
  if (/\{\{\d+\}\}[\s*_~.,!?]*$/.test(body)) p.push("the text may not end with a variable: finish with a sentence");
  if (/\}\}\s*\{\{/.test(body)) p.push("two variables may not sit side by side");
  const words = body.replace(/\{\{\d+\}\}/g, " ").split(/\s+/).filter((w) => /[a-z]/i.test(w)).length;
  if (n && words < n * 4) p.push("too many variables for the amount of fixed text (Meta rejects these as vague)");
  if (n > 1 && !t.vars) p.push("templates with more than one variable need realistic sample values (vars)");
  for (const [k, v] of Object.entries(t.vars || {})) {
    if (URL_IN_TEXT.test(String(v))) p.push(`sample value {{${k}}} contains a link`);
    for (const [re, why] of BANNED) if (re !== BANNED[8][0] && re.test(String(v))) p.push(`sample value {{${k}}}: ${why}`);
  }
  // buttons: at most one link button, to our own site, no variable in the address; quick replies max 3, 20 characters
  if (t.link && t.quick) p.push("use either one link button or quick replies, not both");
  if (t.link) {
    if (!/^https:\/\/myorbuni\.com\//.test(String(t.link.url || ""))) p.push("the link button must open a page on https://myorbuni.com/");
    if (/\{\{/.test(String(t.link.url || ""))) p.push("no variables in the button address");
    if (!t.link.title || t.link.title.length > 25) p.push("button text: 1 to 25 characters");
  }
  if (t.quick) {
    if (t.quick.length > 3) p.push("at most 3 quick-reply buttons");
    for (const q of t.quick) if (!q.title || q.title.length > 20) p.push(`quick reply "${q.title}": 1 to 20 characters`);
  }
  // marketing must be easy to refuse: a Stop button or "Reply STOP"
  if (t.category === "MARKETING") {
    const canStop = (t.quick || []).some((q) => /stop/i.test(q.title) || /stop/i.test(q.id || "")) || /reply stop/i.test(body);
    if (!canStop) p.push("marketing templates need a \"Stop messages\" button or \"Reply STOP\"");
  }
  return p;
}
