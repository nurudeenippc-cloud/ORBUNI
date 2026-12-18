/* Partner portal basics (18 Dec 2026): no sign-in overlay, the counsellor button opens their chat even when it is missing (the
   server creates it), Feed has only For you + Latest, and the partner link is shown. Database mocked. Run with ORB_MIRROR. */
const {open,waitOn}=require('./harness/browser.js');const M=require('./harness/mock.js');const path=require('path'),fs=require('fs');
const OUT=require('path').join(__dirname,'out','partner-core');fs.mkdirSync(OUT,{recursive:true});
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><script src="/assets/claude/brand.js?v=test"></script>';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
const CH='77777777-7777-4777-8777-777777777777';let chatCalls=0;
function ok(c,m){console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1}
(async()=>{const {browser,context,page,log}=await open('partner',{width:390,height:844},{inject:INJ,device:{hasTouch:true,isMobile:true}});
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:'https://myorbuni.com'});
 await context.addInitScript(()=>{localStorage.setItem('p3-tour-v1','1');localStorage.setItem('oc-app-later',String(Date.now()))});
 await context.route(/supabase\.co\/(rest|functions)\/v1\//,async r=>{const u=r.request().url();const one=(r.request().headers()['accept']||'').includes('pgrst.object');const J=(o)=>r.fulfill({status:200,headers:H,body:JSON.stringify(o)});
  if(/rpc\/my_partner_counsellor/.test(u))return J({id:M.IDS.staff,first_name:'Godfrey',last_name:'Emmanuel',title:'Co-founder & COO',channel_id:null});
  if(/rpc\/my_partner_chat/.test(u)){chatCalls++;return J(CH)}
  if(/\/partners\?/.test(u)){const ag={id:'10784d62-e176-463f-8841-14361c358028',agency_name:'DEMO Test Agency',status:'approved',whop_account_id:'biz_X'};return J(one?ag:[ag])}
  if(/rpc\/my_partner_plan/.test(u))return J({active:true,tier:'growth'});
  if(/functions\/v1\/partner-setup/.test(u))return J({ready:true,account_id:'biz_X',token:'t',caps:{}});
  return r.fallback()});
 await page.goto('https://myorbuni.com/app/#x/overview',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(3500);
 await page.evaluate(()=>document.querySelectorAll('.oc-tip,#oc-push,#oc-app').forEach(e=>e.remove()));
 ok(!(await page.$('#oc-in')),'no "You\'re in" overlay');
 await page.screenshot({path:path.join(OUT,'1overview.png')});
 const hasCard=await page.evaluate(()=>!!document.querySelector('.p3-coun button'));ok(hasCard,'counsellor card with a button is on Overview');
 await page.evaluate(()=>{const b=document.querySelector('.p3-coun button');b.scrollIntoView({block:'center'});b.click()});await page.waitForTimeout(2500);
 const h=await page.evaluate(()=>({hash:location.hash,cur:OX.cur}));console.log(JSON.stringify(h));
 ok(chatCalls===1,'missing chat: the button asked the server to create it (my_partner_chat)');
 ok(h.cur==='spaces','the button opened Space');ok(h.hash.indexOf(CH)>=0,'Space opened the counsellor chat ('+h.hash+')');
 await page.screenshot({path:path.join(OUT,'2space.png')});
 await page.evaluate(()=>OX.go('home'));await page.waitForTimeout(2200);
 const tabs=await page.evaluate(()=>[...document.querySelectorAll('.fx-tabs [data-t]')].map(b=>b.textContent.trim()));console.log('feed tabs',tabs);
 ok(JSON.stringify(tabs)==='["For you","Latest"]','Feed shows only For you and Latest');
 await page.screenshot({path:path.join(OUT,'3feed.png')});
 await page.evaluate(()=>OX.go('overview'));await page.waitForTimeout(1500);
 const link=await page.evaluate(()=>{try{return (document.querySelector('.p3-link input, .p3-link code, [data-ref]')||{}).value||document.body.innerText.match(/myorbuni\.com\/r\/p-[0-9a-f]{8}/)[0]}catch(e){return null}});console.log('link shown',link);
 ok(/myorbuni\.com\/r\/p-10784d62/.test(link||''),'the partner link is shown');
 console.log('errors',log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e)).slice(0,6));await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
