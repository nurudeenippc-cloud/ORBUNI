/* SEO health of the live site, page by page from the sitemap: every page must answer 200 (no redirect chains, no 404),
   be indexable (no noindex), have a title, a meta description and a canonical that points to itself.
   Also checks robots.txt, llms.txt and the homepage brand data. Usage: node tests/seo-check.js [site] */
const SITE=(process.argv[2]||'https://myorbuni.com').replace(/\/$/,'');
const UA='Mozilla/5.0 (compatible; OrbuniSiteCheck/1.0)';
const get=async(u,o)=>{const t0=Date.now();const r=await fetch(u,Object.assign({redirect:'manual',headers:{'user-agent':UA}},o||{}));return {r,ms:Date.now()-t0,text:r.status===200?await r.text():''}};
const pick=(h,re)=>{const m=h.match(re);return m?m[1].trim():''};
(async()=>{const problems=[],warn=[];
 const sm=await get(SITE+'/sitemap.xml');if(sm.r.status!==200){console.log('✗ sitemap.xml '+sm.r.status);process.exit(1)}
 const urls=[...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].trim());console.log('Sitemap: '+urls.length+' pages');
 const rb=await get(SITE+'/robots.txt');if(!/Sitemap:\s*https?:\/\/[^\s]+sitemap\.xml/i.test(rb.text))problems.push('robots.txt does not list the sitemap');if(/Disallow:\s*\/\s*$/m.test(rb.text.split(/User-agent:\s*\*/i)[1]||''))problems.push('robots.txt blocks everything');
 const ll=await get(SITE+'/llms.txt');if(ll.r.status!==200)warn.push('llms.txt missing');
 const titles={};let i=0,slow=0;
 const work=urls.slice();async function worker(){while(work.length){const u=work.shift();i++;
  try{const {r,ms,text}=await get(u);if(ms>3000)slow++;
   if(r.status>=300&&r.status<400){problems.push(u+' redirects ('+r.status+' → '+r.headers.get('location')+'); list the final URL in the sitemap');continue}
   if(r.status!==200){problems.push(u+' answers '+r.status);continue}
   const robots=pick(text,/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)/i)+' '+(r.headers.get('x-robots-tag')||'');
   if(/noindex/i.test(robots))problems.push(u+' is noindex but listed in the sitemap');
   const title=pick(text,/<title[^>]*>([^<]*)<\/title>/i);if(!title)problems.push(u+' has no <title>');else (titles[title]=titles[title]||[]).push(u);
   const desc=pick(text,/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)||pick(text,/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
   if(!desc)problems.push(u+' has no meta description');else if(desc.length<50)warn.push(u+' short description ('+desc.length+' chars)');
   const can=pick(text,/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i)||pick(text,/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
   if(!can)warn.push(u+' has no canonical');else if(can.replace(/\/$/,'')!==u.replace(/\/$/,''))problems.push(u+' canonical points elsewhere: '+can);
   if(!/<h1[\s>]/i.test(text))warn.push(u+' has no <h1>');
  }catch(e){problems.push(u+' failed: '+e.message)}}}
 await Promise.all([1,2,3,4,5,6].map(worker));
 Object.entries(titles).filter(([t,us])=>us.length>1).forEach(([t,us])=>warn.push(us.length+' pages share the title "'+t.slice(0,60)+'"'));
 const home=await get(SITE+'/');if(!/"@type"\s*:\s*"Organization"/.test(home.text))problems.push('homepage has no Organization structured data');
 if(slow)warn.push(slow+' pages took more than 3s');
 console.log('Checked '+urls.length+' pages. Problems: '+problems.length+', warnings: '+warn.length);
 problems.forEach(p=>console.log('  ✗ '+p));warn.slice(0,40).forEach(w=>console.log('  ! '+w));
 process.exit(problems.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
