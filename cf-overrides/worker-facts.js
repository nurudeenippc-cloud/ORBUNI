/* Live in orbuni-edge since 2026-12-06. Routes added (myorbuni.com and www): / , /about/ , /scholarships/ , /llms.txt , /llms-full.txt , /pricing/ , /universities/ , /how-it-works/ , /parents/ , /faq/ (exact and /*).
   Those pages bypass the portal logic (__OWN) and only get this facts fix + the CSP fix. A bare-homepage URL with a query string cannot be routed (Cloudflare has no "/?*" pattern). */
/* Facts kept consistent at the edge (2026-12-06): the partner-university count is 49 (database: universities.active).
   Rewrites stale "48"/unscoped "44" in page text, meta descriptions, aria-labels, the stats counters and .txt files.
   "44 … in Türkiye, Northern Cyprus and Germany" is accurate for that scope and is left alone. */
var __UN='49';
function __fix(s){if(!s||!/4[48]/.test(s))return s;return s
 .replace(/\b(?:48|44)(?=\s+partner\s+universit(?:y|ies)\b(?!\s+in\s+Türkiye,\s+Northern\s+Cyprus\s+and\s+Germany))/g,__UN)
 .replace(/\b48(?=\s+universités\s+partenaires)/g,__UN)
 .replace(/\b48(?=\s+جامعة)/g,__UN)
 .replace(/(See all |Voir les |الـ )48\b/g,'$1'+__UN)}
async function __facts(res,url){try{const ct=res.headers.get('content-type')||'';
 if(/text\/plain/i.test(ct)&&/\.txt$/i.test(url.pathname)){const t=await res.text();const v=__fix(t);const r=new Response(v,res);r.headers.delete('content-length');return r}
 if(!/text\/html/i.test(ct))return res;
 const attr=n=>({element(e){const c=e.getAttribute(n);const v=__fix(c);if(v!==c)e.setAttribute(n,v)}});
 return new HTMLRewriter()
  .on('meta[content]',attr('content')).on('[aria-label]',attr('aria-label')).on('[title]',attr('title'))
  .on('b[data-n="48"], strong[data-n="48"], span[data-n="48"]',{element(e){e.setAttribute('data-n',__UN)}})
  .on('b, strong',{text(t){if(t.text.trim()==='48')t.replace(t.text.replace('48',__UN),{html:true})}})
  .onDocument({text(t){const v=__fix(t.text);if(v!==t.text)t.replace(v,{html:true})}})
  .transform(res)}catch(e){return res}}

/* Pages the portal logic owns; everything else routed here (homepage, about, llms.txt …) only gets the facts + CSP fix. */
var __OWN=/^\/(app(\/|$)|housing(\/|$)|agreement(\/|$)|assets\/|docs\/)/;
