/* Live in orbuni-edge since 2026-12-06. Routes added (myorbuni.com and www): / , /about/ , /scholarships/ , /llms.txt , /llms-full.txt , /pricing/ , /universities/ , /how-it-works/ , /parents/ , /faq/ (exact and /*).
   Those pages bypass the portal logic (__OWN) and only get this facts fix + the CSP fix. A bare-homepage URL with a query string cannot be routed (Cloudflare has no "/?*" pattern). */
/* Facts kept consistent at the edge (2026-12-06): the partner-university count is 49 (database: universities.active).
   Rewrites stale "48"/unscoped "44" in page text, meta descriptions, aria-labels, the stats counters and .txt files.
   "44 … in Türkiye, Northern Cyprus and Germany" is accurate for that scope and is left alone. */
var __UN='49';
function __fix(s){if(!s||!/4[48]|Northern Cyprus and Germany|Chypre du Nord et en Allemagne|شمال قبرص وألمانيا/.test(s))return s;return s
 .replace(/\b44 universities in Türkiye, Northern Cyprus and Germany/g,__UN+' universities in 6 countries')
 .replace(/\b44 universités en Turquie, à Chypre du Nord et en Allemagne/g,__UN+' universités dans 6 pays')
 .replace(/\b44 جامعة في تركيا وشمال قبرص وألمانيا/g,__UN+' جامعة في 6 دول')
 .replace(/Türkiye, Northern Cyprus and Germany/g,'Türkiye, Northern Cyprus, the UAE, Germany, Egypt and Russia')
 .replace(/Turquie, à Chypre du Nord et en Allemagne/g,'Turquie, à Chypre du Nord, aux Émirats, en Allemagne, en Égypte et en Russie')
 .replace(/تركيا وشمال قبرص وألمانيا/g,'تركيا وشمال قبرص والإمارات وألمانيا ومصر وروسيا')
 .replace(/\b(?:48|44)(?=\s+partner\s+universit(?:y|ies)\b)/g,__UN)
 .replace(/\b(?:48|44)(?=\s+universités\s+partenaires)/g,__UN)
 .replace(/\b(?:48|44)(?=\s+جامعة)/g,__UN)
 .replace(/(See all |Voir les |الـ )48\b/g,'$1'+__UN)}
/* 21 Dec 2026: the same words live as keys and values in the French/Arabic scripts, so those files get the same fix (or translations stop
   matching). orb-v6.js counters start at 0, never below. orb-x-pth.js opens today's partner menu (partner.js drawerHtml), not the old Feeds
   drawer. __JV is added to their addresses so browsers drop the copies they kept. */
const __JV='n1';
function __js(path,t){if(path.indexOf('orb-i18n')>0)return __fix(t);
 if(path.indexOf('orb-v6')>0)return t.replace('Math.min(1,(n-t0)/1100)','Math.max(0,Math.min(1,(n-t0)/1100))');
 return t.replace('feedsHtml(){','feedsHtml(){if(window.OXP3&&OXP3.drawerHtml)return OXP3.drawerHtml();')}
async function __facts(res,url){try{const ct=res.headers.get('content-type')||'';
 if(/text\/plain/i.test(ct)&&/\.txt$/i.test(url.pathname)){const t=await res.text();const v=__fix(t);const r=new Response(v,res);r.headers.delete('content-length');return r}
 if(/javascript/i.test(ct)&&res.status===200&&/^\/assets\/orb-(i18n|i18n-new|v6|x-pth)\.js$/.test(url.pathname)){const r=new Response(__js(url.pathname,await res.text()),res);r.headers.delete('content-length');r.headers.delete('etag');return r}
 if(!/text\/html/i.test(ct))return res;
 const attr=n=>({element(e){const c=e.getAttribute(n);const v=__fix(c);if(v!==c)e.setAttribute(n,v)}});
 return new HTMLRewriter()
  .on('head',{element(e){if(url.pathname==='/')e.append(__LD,{html:true})}})
  .on('head',{element(e){if(/^\/app(\/|$)/.test(url.pathname))e.prepend(__WD,{html:true})}})  /* __WD = '<script id="orb-boot-wd">' + cf-overrides/boot-watchdog.js + '</script>' */
  .on('meta[content]',attr('content')).on('[aria-label]',attr('aria-label')).on('[title]',attr('title'))
  .on('script[src^="/assets/orb-i18n"], script[src^="/assets/orb-v6.js"], script[src^="/assets/orb-x-pth.js"]',{element(e){const s=e.getAttribute('src');e.setAttribute('src',s+(s.indexOf('?')<0?'?':'&')+'n='+__JV)}})
  .on('.nums b',{text(t){if(url.pathname!=='/'&&url.pathname!=='/partners/')return;const v=t.text.trim();if(v==='44')t.replace(__UN);else if(v==='3')t.replace('6')}})
  .on('b[data-n="48"], strong[data-n="48"], span[data-n="48"]',{element(e){e.setAttribute('data-n',__UN)}})
  .on('b, strong',{text(t){if(t.text.trim()==='48')t.replace(t.text.replace('48',__UN),{html:true})}})
  .onDocument({text(t){const v=__fix(t.text);if(v!==t.text)t.replace(v,{html:true})}})
  .transform(res)}catch(e){return res}}

/* Pages the portal logic owns; everything else routed here (homepage, about, llms.txt …) only gets the facts + CSP fix. */
var __OWN=/^\/(app(\/|$)|housing(\/|$)|agreement(\/|$)|assets\/|docs\/)/;

/* Brand search: Organization + WebSite structured data on the homepage (Google uses it for the brand panel and site name). */
var __LD="<script type=\"application/ld+json\" id=\"orb-org-ld\">[{\"@context\":\"https://schema.org\",\"@type\":\"Organization\",\"@id\":\"https://myorbuni.com/#org\",\"name\":\"Orbuni\",\"alternateName\":[\"ORBUNI\",\"ORBUNI Education\",\"myorbuni\"],\"url\":\"https://myorbuni.com/\",\"logo\":{\"@type\":\"ImageObject\",\"url\":\"https://myorbuni.com/assets/brand/orbuni-mark-256.png\",\"width\":256,\"height\":256},\"image\":\"https://myorbuni.com/share.png\",\"description\":\"University search and application platform based in Istanbul, T\u00fcrkiye. International students compare 2,600+ programmes at 49 partner universities in T\u00fcrkiye, Northern Cyprus, the UAE, Germany, Egypt and Russia and apply free with a dedicated counsellor.\",\"email\":\"hello@myorbuni.com\",\"address\":{\"@type\":\"PostalAddress\",\"addressLocality\":\"Istanbul\",\"addressCountry\":\"TR\"},\"areaServed\":[\"Africa\",\"Middle East\",\"Asia\",\"Europe\"],\"contactPoint\":[{\"@type\":\"ContactPoint\",\"contactType\":\"customer support\",\"telephone\":\"+1-443-448-1577\",\"email\":\"hello@myorbuni.com\",\"availableLanguage\":[\"English\",\"French\",\"Arabic\"]}],\"sameAs\":[\"https://www.instagram.com/myorbuni\",\"https://www.youtube.com/@myorbuni\"]},{\"@context\":\"https://schema.org\",\"@type\":\"WebSite\",\"@id\":\"https://myorbuni.com/#website\",\"name\":\"Orbuni\",\"alternateName\":[\"ORBUNI\",\"myorbuni.com\"],\"url\":\"https://myorbuni.com/\",\"inLanguage\":\"en\",\"publisher\":{\"@id\":\"https://myorbuni.com/#org\"}}]</script>";
