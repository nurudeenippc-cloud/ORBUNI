/* Whop's visitor meter (owner, 23 Dec 2026: "use some of the apps on WHOP in terms of monitoring"): a visitor who said yes is counted once per page, quiz started/finished are
   counted by name, and our own team and partners are never counted. */
const {open}=require('./harness/browser.js');
const INJ='<script src="/assets/claude/x/brand.js?v=1"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
function ok(c,m){console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1}
async function run(who){const {browser,context,page:p}=await open(who==='visitor'?'student':who,{width:393,height:852},{inject:INJ,device:{isMobile:true,hasTouch:true}}),w=ms=>p.waitForTimeout(ms);let asked=0;
 await context.route(/t\.whop\.tw/,r=>{asked++;r.fulfill({status:200,contentType:'text/javascript',body:''})});await context.route(/facebook/,r=>r.abort());
 await context.addInitScript(who=>{localStorage.setItem('orb-consent-v1',JSON.stringify({v:2,marketing:true,necessary:true,ver:'2026-12-05',ts:new Date().toISOString()}));if(who==='visitor')localStorage.removeItem('sb-ytsebzdykfeiiuxbdtvr-auth-token');else localStorage.setItem('orb-ofx-role',who==='partner'?'pt':'tm')},who);
 if(who==='visitor')await context.route(/auth\/v1\/(user|token)/,x=>x.fulfill({status:401,body:'{}'}));
 await p.goto('https://myorbuni.com/app/'+(who==='visitor'?'#start':'#x/home'),{waitUntil:'domcontentloaded'});await w(6000);
 const q=()=>p.evaluate(()=>((window.whop&&whop.q)||[]).map(x=>x[1]).filter(x=>x!=='setScope'));
 if(who!=='visitor'){ok(!asked&&!(await q()).length,who+': the meter is never loaded in our own portal');return browser.close()}
 ok(asked===1,'visitor who said yes: the meter loads once');ok((await q()).filter(x=>x==='page').length===1,'one page view: '+await q());
 await p.locator('.lp-hero .lp-cta-under button,.lp-hero .lp-cta-under a').first().tap();await w(700);await p.locator('#lp-quiz .lpq-opt').first().tap();await w(600);if(process.env.DBG)console.log('quiz',await q(),await p.evaluate(()=>location.href+' '+!!window.lpStartQuiz));await p.evaluate(()=>{location.hash='#login/student'});await w(700);const e=await q();if(process.env.DBG)console.log('after',e,await p.evaluate(()=>location.href));
 ok(e.filter(x=>x==='quiz_started').length===1,'quiz started is counted once');ok(e.filter(x=>x==='page').length===1,'moving inside the app is left to Whop\'s own counter (no double)');await browser.close()}
(async()=>{for(const w of (process.env.WHO||'visitor,partner,admin').split(','))await run(w)})().catch(e=>{console.error('✗ '+String(e).slice(0,300));process.exit(1)});
