/* Old in-app pages never show (owner, 9 Dec): any route to an old page inside /app/ (go(), a typed URL, the back gesture,
   closing the portal) lands on the same page of the new site; the funnel (#start) stays; old pages never paint. Database mocked. */
const {open}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
async function fresh(vp){const r=await open('student',vp,{inject:INJ,device:{hasTouch:true,isMobile:vp.width<760}});
 await r.context.addInitScript(()=>{try{localStorage.removeItem('sb-ytsebzdykfeiiuxbdtvr-auth-token')}catch(e){}});
 await r.context.route(/auth\/v1\/(user|token)/,x=>x.fulfill({status:401,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{}'}));
 await r.context.route(/^https:\/\/myorbuni\.com\/(?!app\/|assets\/|photos\/|vendor\/)[a-z-]*\/?$/,x=>x.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>new site</title><h1>NEW</h1>'}));
 return r}
const pathOf=p=>p.evaluate(()=>location.pathname);
async function landed(page,want,ms){const t=Date.now();while(Date.now()-t<(ms||6000)){const p=await pathOf(page).catch(()=>'');if(want===null?(p&&!/^\/app\//.test(p)):p===want)return true;await page.waitForTimeout(100)}return false}
(async()=>{const P={width:390,height:844};
 {const {browser,page,log}=await fresh(P);
  await page.goto('https://myorbuni.com/app/#start',{waitUntil:'domcontentloaded'});await page.waitForTimeout(2500);
  ok(await pathOf(page)==='/app/','the funnel (#start) stays on /app/');
  ok(await page.$eval('#pg-start',e=>getComputedStyle(e).visibility!=='hidden'),'the funnel is visible');
  await page.evaluate(()=>go('privacy'));ok(await landed(page,'/privacy/'),'Privacy link in the funnel goes to the new /privacy/ page');
  const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_|401|Transition was aborted/i.test(e));ok(!errs.length,'no JS errors'+(errs.length?': '+errs[0]:''));
  await browser.close()}
 for(const [h,want] of [['about','/about/'],['unis','/universities/'],['progs',null],['schol','/scholarships/'],['home','/']]){const {browser,page}=await fresh(P);
  let painted=false;page.on('framenavigated',()=>{});
  await page.goto('https://myorbuni.com/app/#'+h,{waitUntil:'domcontentloaded'});
  try{painted=await page.$eval('#pg-'+h,e=>e.classList.contains('on')&&getComputedStyle(e).visibility!=='hidden')}catch(e){}
  ok(await landed(page,want),'typed /app/#'+h+' goes to the new '+(want||'site'));ok(!painted,'old #'+h+' page never paints');await browser.close()}
 {const {browser,page}=await fresh(P);
  await page.goto('https://myorbuni.com/app/#start',{waitUntil:'domcontentloaded'});await page.waitForTimeout(2000);
  await page.evaluate(()=>{try{openPortal('student-in')}catch(e){}});await page.waitForTimeout(1200);
  await page.evaluate(()=>{try{closePortal()}catch(e){}});await page.waitForTimeout(1200);
  ok(await pathOf(page)==='/app/'&&await page.evaluate(()=>location.hash==='#start'),'closing sign-in opened from the funnel returns to the funnel');await browser.close()}
 {const {browser,page}=await fresh(P);
  await page.goto('https://myorbuni.com/app/#login/student',{waitUntil:'domcontentloaded'});await page.waitForSelector('#acard[data-screen]',{timeout:20000});await page.waitForTimeout(800);
  await page.evaluate(()=>{try{closePortal()}catch(e){}});ok(await landed(page,'/'),'closing sign-in opened directly lands on the new homepage, not the old one');await browser.close()}
 {const {browser,page}=await fresh(P);
  await page.goto('https://myorbuni.com/app/#start',{waitUntil:'domcontentloaded'});await page.waitForTimeout(2000);
  await page.evaluate(()=>{history.pushState({h:'unis'},'','#unis');history.pushState({h:'start'},'','#start')});await page.goBack();
  ok(await landed(page,'/universities/'),'the back gesture onto an old page goes to the new page');await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
