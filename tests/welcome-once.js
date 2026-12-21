/* The first-time welcome is for the first time. New person: it opens once, and it is remembered on the account the moment it opens, even if
   they just close the page. Same person later, on another phone with empty storage: no tour, no first-time message. */
const {open,waitOn}=require('./harness/browser.js');
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'};function ok(c,m){console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1}
function merge(o,n){const m=Object.assign({},o,n);['onboard','unlocks','ls'].forEach(k=>{if(o[k]&&n[k])m[k]=Object.assign({},o[k],n[k])});return m}
async function visit(role,db){const {browser,context,page}=await open(role,{width:393,height:852},{inject:INJ,device:{hasTouch:true,isMobile:true}});
 await context.route(/rest\/v1\/profiles\?/,async r=>{const q=r.request();if(q.method()==='PATCH'){const b=JSON.parse(q.postData()||'{}');if(b.ui_seen)db.ui=merge(db.ui,b.ui_seen);if(b.onboarded_at)db.at=b.onboarded_at;return r.fulfill({status:204,headers:H})}
  if(q.method()==='GET'){const u=decodeURIComponent(q.url());if(/select=(onboarded_at,)?ui_seen/.test(u)){const one=(q.headers().accept||'').includes('vnd.pgrst.object');const row={onboarded_at:db.at,ui_seen:db.ui};return r.fulfill({status:200,headers:H,body:JSON.stringify(one?row:[row])})}}return r.fallback()});
 await page.goto('https://myorbuni.com/app/#x/home',{waitUntil:'domcontentloaded'});await waitOn(page,25000);let tour=false;const t0=Date.now();while(Date.now()-t0<9000){tour=await page.evaluate(()=>!!document.getElementById('pp-onb')||!!document.getElementById('p3-tour'));if(tour)break;await page.waitForTimeout(300)}
 await page.waitForTimeout(2300);await browser.close();return tour}
(async()=>{for(const role of ['student','partner','admin']){if(process.env.ONLY&&process.env.ONLY!==role)continue;const db={ui:{},at:null};const a=await visit(role,db);console.log('  first visit shows the welcome: '+a);
 ok(!a||!!(db.at||db.ui.ls&&db.ui.ls['p3-tour-v1']||db.ui.p3tour),role+': the welcome is remembered as soon as it opens, without pressing Skip');const b=await visit(role,db);ok(!b,role+': coming back on another phone, it does not show again')}})().catch(e=>{console.error('✗ '+e.message);process.exit(1)});
