/* Partner welcome gift (18 Dec 2026): card on Overview during the free 14 days (with the blue tick), the 50%-off offer with
   the one-time code after it ends, the subscribe button opens Growth checkout with the code, and nothing once they pay. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const OUT=require('path').join(__dirname,'out','partner-gift');fs.mkdirSync(OUT,{recursive:true});
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><script src="/assets/claude/brand.js?v=test"></script>';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
function ok(c,m){console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1}
async function run(tag,G,plan){const {browser,context,page,log}=await open('partner',{width:390,height:844},{inject:INJ,device:{hasTouch:true,isMobile:true}});
 await context.addInitScript(()=>{localStorage.setItem('p3-tour-v1','1');localStorage.setItem('oc-app-later',String(Date.now()))});
 await context.route(/supabase\.co\/(rest|functions)\/v1\//,async r=>{const u=r.request().url();const J=o=>r.fulfill({status:200,headers:H,body:JSON.stringify(o)});
  if(/rpc\/my_welcome_gift/.test(u))return J(G);if(/rpc\/my_partner_plan/.test(u))return J(plan);return r.fallback()});
 await page.goto('https://myorbuni.com/app/#x/overview',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(3500);
 await page.evaluate(()=>document.querySelectorAll('.oc-tip,#oc-push,#oc-app').forEach(e=>e.remove()));
 const card=await page.evaluate(()=>{const c=document.querySelector('.p3-gift');if(!c)return null;c.scrollIntoView({block:'center'});return c.innerText.replace(/\n/g,' | ')});console.log(tag,'card:',card);
 await page.screenshot({path:path.join(OUT,tag+'-card.png')});
 const tick=await page.evaluate(()=>!!document.querySelector('.p3-tick'));
 await page.evaluate(()=>OXP3.gift());await page.waitForTimeout(1400);await page.screenshot({path:path.join(OUT,tag+'-sheet.png')});
 const href=await page.evaluate(()=>{const a=[...document.querySelectorAll('#ox-sheet .p3-btn')].pop();return a&&(a.getAttribute('href')||'')+a.getAttribute('onclick')});
 const out={card,tick,href};await browser.close();return out}
(async()=>{
 const a=await run('trial',{trial_until:new Date(Date.now()+12*864e5).toISOString(),code:'welcome-6fbb723d',days_left:12,trial_on:true,paid:false},{tier:'growth',active:true,paid_until:new Date(Date.now()+12*864e5).toISOString()});
 ok(/Growth is free · 12 days left/.test(a.card||''),'free period: card says Growth is free, 12 days left');ok(a.tick,'free period: the blue tick shows');
 ok(/OXP3\.plans\('growth'\)/.test(a.href||'')&&!/whop/.test(a.href),'subscribe button opens our own page, inside the portal');
 const b=await run('ended',{trial_until:new Date(Date.now()-864e5).toISOString(),code:'welcome-6fbb723d',days_left:0,trial_on:false,paid:false},null);
 ok(/Keep Growth at 50% off for 3 months/.test(b.card||'')&&/WELCOME-6FBB723D/.test(b.card||''),'after it ends: card offers 50% off with the code');ok(!b.tick,'after it ends: no blue tick');
 const c=await run('paid',{trial_until:new Date(Date.now()-864e5).toISOString(),code:'welcome-6fbb723d',days_left:0,trial_on:false,paid:true},{tier:'growth',active:true});
 ok(!c.card,'subscribed: the gift card goes away');
})().catch(e=>{console.error(e);process.exit(1)});
