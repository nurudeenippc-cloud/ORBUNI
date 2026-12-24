/* Withdrawals: a team member finds "Withdrawals" in More, sees what ORBUNI owes them, asks to be paid by bank transfer
   (no Whop anywhere for them); finance approves someone else's request and marks another paid; a partner asks too.
   Database calls are mocked: the test checks the right functions are called with the right values, and no JS errors. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
const now=new Date().toISOString();
const TODO=[{id:'00000000-0000-4000-8000-0000000000a1',requester_id:'00000000-0000-4000-8000-0000000000f1',amount:120,fee:1.2,currency:'USD',method:'bank',destination:null,note:'GTBank 0123',status:'pending',created_at:now,error:null,who:{first_name:'Lagos',last_name:'Study Hub',photo_path:null,role:'partner'}},
 {id:'00000000-0000-4000-8000-0000000000a2',requester_id:'00000000-0000-4000-8000-0000000000f2',amount:75,currency:'USD',method:'mobile',destination:null,note:null,status:'approved',created_at:now,error:null,who:{first_name:'Amina',last_name:'Bello',photo_path:null,role:'staff'}}];
async function run(role){const {browser,context,page,log}=await open(role,{width:390,height:844},{inject:INJ});const calls=[];
 await context.route(/rest\/v1\/rpc\/(payout_balance|request_payout|decide_payout|mark_payout_paid|cancel_payout)/,async r=>{const n=r.request().url().split('/rpc/')[1].split('?')[0];let b={};try{b=JSON.parse(r.request().postData()||'{}')}catch(e){}calls.push(n+' '+JSON.stringify(b));
  const body=n==='payout_balance'?{available:500,fee:role==='partner'?5:0,net:role==='partner'?495:500,fee_pct:1,currency:'USD',items:3,finance:role==='admin',open:role==='partner'&&process.env.OPENREQ?{id:'o9',amount:120,fee:1.2,currency:'USD',method:'bank',status:'pending'}:null}:n==='request_payout'?'"00000000-0000-4000-8000-0000000000b1"':n==='decide_payout'?'"awaiting_second"':'"paid"';return r.fulfill({status:200,headers:H,body:typeof body==='string'?body:JSON.stringify(body)})});
 await context.route(/rest\/v1\/payout_requests/,r=>{const u=r.request().url();return r.fulfill({status:200,headers:H,body:JSON.stringify(/status=in/.test(u)?TODO:[])})});
 await context.route(/rest\/v1\/(pay_requests|rpc\/commissions_due)/,r=>r.fulfill({status:200,headers:H,body:'[]'}));
 await context.route(/rest\/v1\/payout_approvals/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify([{request_id:'00000000-0000-4000-8000-0000000000a2',approver_id:'00000000-0000-4000-8000-0000000000e1',who:{first_name:'Godfrey'}},{request_id:'00000000-0000-4000-8000-0000000000a2',approver_id:'00000000-0000-4000-8000-0000000000e2',who:{first_name:'Nurudeen'}}])}));
 await context.route(/functions\/v1\/payout-whop/,r=>{if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});calls.push('payout-whop '+r.request().postData());return r.fulfill({status:200,headers:H,body:JSON.stringify({ok:true,transfer:'tr_test'})})});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(2500);
 if(role==='admin'){await page.evaluate(()=>OX.go('m'));await page.waitForSelector('#ox [data-mw=p]',{timeout:15000});ok(true,'team: "Withdrawals" is in More');await page.click('#ox [data-mw=p]')}
 else await page.evaluate(()=>payoutsX());
 if(process.env.OPENREQ){await page.waitForSelector('.pw-open',{timeout:15000});ok(/\$118\.80/.test(await page.$eval('.pw-open',e=>e.textContent)),role+': an open request shows what will arrive, to the cent');await browser.close();return}
 await page.waitForSelector('.pw-card .pw-n',{timeout:15000});const n=await page.$eval('.pw-card .pw-n',e=>e.textContent);ok(/500/.test(n),role+': shows what is owed ('+n+')');
 await page.click('.pw-go');await page.waitForSelector('.pw-form');const txt=await page.$eval('.pw-form',e=>e.textContent);ok(!/whop/i.test(txt),role+': the form never mentions Whop');ok(role==='partner'?/Processing, 1%.*\$5You receive\$495/.test(txt):!/Processing/.test(txt),role+': '+(role==='partner'?'sees the commission, the 1% and what arrives before asking':'pays no 1% on own pay'));await page.waitForTimeout(500);await page.screenshot({path:path.join(OUT,'withdrawals-ask-'+role+'.png')});
 if(role!=='partner')await page.fill('.pw-form textarea','Test Person · GTBank · 0123456789');await page.click('.pw-send');await page.waitForTimeout(1200);
 ok(calls.some(c=>/request_payout .*"p_method":"bank"/.test(c)),role+': asks to be paid by bank transfer');
 if(role==='admin'){ok(await page.$eval('.pw-row[data-id$="a1"]',e=>/118\.80/.test(e.textContent)&&/Commission.*120.*1%/.test(e.textContent))&&await page.$eval('.pw-row[data-id$="a2"]',e=>/75/.test(e.textContent)&&!/1%/.test(e.textContent)),'finance: sees the amount to send, and the 1% kept from a partner only');await page.screenshot({path:path.join(OUT,'withdrawals-team.png')});
  await page.click('.pw-row[data-id$="a1"] [data-a=ok]');await page.waitForTimeout(900);ok(calls.some(c=>/decide_payout .*a1.*"p_approve":true/.test(c)),'finance: approves a request');ok(await page.$eval('.pw-row[data-id$="a2"] .pw-two',e=>/two people/.test(e.textContent)),'finance: shows two approvals before paying');
  await page.click('.pw-row[data-id$="a2"] [data-a=paid]');await page.waitForSelector('#ox-ask');await page.fill('#ox-ask','MPESA-77');await page.click('#ox-ask-go');await page.waitForTimeout(1200);ok(calls.some(c=>/mark_payout_paid .*a2.*MPESA-77/.test(c)),'finance: marks a mobile-money request paid with its reference')}
 else await page.screenshot({path:path.join(OUT,'withdrawals-partner.png')});
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,role+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{await run('admin');await run('partner')})().catch(e=>{console.error(e);process.exit(1)});
