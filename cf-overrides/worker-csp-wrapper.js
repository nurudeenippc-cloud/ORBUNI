/* Appended to the live orbuni-edge worker on 2026-12-06 (its "export default{" was renamed "const __ORB={").
   Lets Cloudflare Web Analytics (cookieless) load under the site CSP; CI flagged the blocked beacon on every page. */
;function __csp(res){try{const ct=res.headers.get('content-type')||'';const c=res.headers.get('content-security-policy');if(!c||!/text\/html/i.test(ct))return res;let v=c;
 const add=(want,fallback,h)=>{for(const d of [want,fallback]){const re=new RegExp('(^|;)(\\s*)'+d+'(\\s+)([^;]*)','i');const m=v.match(re);if(m){if(!m[4].split(/\s+/).includes(h))v=v.replace(re,(x,a,s1,s2,b)=>a+s1+d+s2+b.trim()+' '+h);return}}};
 add('script-src','default-src','https://static.cloudflareinsights.com');add('connect-src','default-src','https://cloudflareinsights.com');
 if(v===c)return res;const r=new Response(res.body,res);r.headers.set('content-security-policy',v);return r}catch(e){return res}}
export default{async fetch(request,env,ctx){return __csp(await __ORB.fetch(request,env,ctx))}};
