/* Refunds, used like a student, the team and a visitor (phone + laptop).
   Student: pick the payment → swipe to the case → a few words → swipe to send → the request flies off → tracker.
   Team: More → Refund requests → open → write the decision → Approve (asks first) → the student is told.
   Visitor: Contact → "A refund or a payment" → name → WhatsApp → what happened → sent as an enquiry, not a sales lead. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
const now=new Date().toISOString();
const PAYS=[{source:'student_order',payment_id:'o1',label:'Plus package',amount:1650,currency:'USD',paid_at:now,package:'plus'},{source:'whop',payment_id:'w2',label:'Airport pickup',amount:60,currency:'USD',paid_at:now,package:''}];
const REQ={id:'00000000-0000-4000-8000-00000000rf01'.replace('rf','ab'),ref:'RF-1001',student_id:'x',student_name:'Amara Okafor',student_email:'amara@example.com',case_key:'visa_refused',note:'My visa was refused on 2 Dec.',payment_source:'student_order',payment_label:'Plus package',amount:1650,currency:'USD',status:'sent',owner_id:null,owner_name:null,staff_note:null,decision_note:null,history:[],created_at:now,reviewing_at:null,decided_at:null,updated_at:now};
async function swipe(page,sel){const b=await page.$eval(sel,e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});await page.mouse.move(b.x+28,b.y+b.h/2);await page.mouse.down();await page.mouse.move(b.x+b.w-8,b.y+b.h/2,{steps:10});await page.mouse.up()}
async function student(name,vp){const {browser,context,page,log}=await open('student',vp,{inject:INJ});const calls=[];
 await context.route(/rest\/v1\/rpc\/refund_/,async r=>{const n=r.request().url().split('/rpc/')[1].split('?')[0];calls.push(n+' '+(r.request().postData()||''));
  return r.fulfill({status:200,headers:H,body:JSON.stringify(n==='refund_my_payments'?PAYS:n==='refund_request_submit'?{ref:'RF-1001',status:'sent'}:[])})});
 await context.route(/rest\/v1\/refund_requests/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify([Object.assign({},REQ,{status:'reviewing'})])}));
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(1500);
 const shot=async s=>{await page.waitForTimeout(700);await page.screenshot({path:path.join(OUT,'refund-'+name+'-'+s+'.png')})};
 await page.evaluate(()=>orbRefundAsk());await page.waitForSelector('#oc-ct.on .ct-opt',{timeout:6000});await shot('1-payment');
 ok((await page.$$('#oc-ct .ct-step:last-child .ct-opt')).length===3,name+': shows their payments to pick from');
 await page.click('#oc-ct .ct-step:last-child .ct-opt[data-i="0"]');await page.waitForSelector('#oc-ct .rf-cards .rf-cd',{timeout:5000});await page.waitForTimeout(600);await shot('2-cases');
 await page.$eval('#oc-ct .rf-cards',e=>{const cd=e.querySelector('[data-k=visa_refused]');e.scrollTo({left:cd.offsetLeft-(e.clientWidth-cd.offsetWidth)/2})});await page.waitForTimeout(700);
 ok(await page.$eval('#oc-ct .rf-dots i:nth-child(2)',e=>e.classList.contains('on')),name+': swiping through the cases moves the dots');await shot('3-swiped');
 await page.click('#oc-ct .rf-cd[data-k=visa_refused] .rf-pick');await page.waitForSelector('#rf-note',{timeout:5000});await page.waitForTimeout(500);
 await swipe(page,'#oc-ct .oc-sw');await page.waitForTimeout(600);ok(/few words/.test(await page.$eval('#oc-ct .ct-step:last-child .ct-err',e=>e.textContent)),name+': sending with no words explains why');
 await page.fill('#rf-note','My visa was refused on 2 December. I want to carry my service over or get the refund.');await shot('4-note');
 await swipe(page,'#oc-ct .oc-sw');await page.waitForSelector('#oc-ct .rf-done .rf-fly',{timeout:6000});await page.waitForTimeout(1500);await shot('5-sent');
 ok(calls.some(c=>/refund_request_submit .*"p_case":"visa_refused".*"p_payment":"o1"/.test(c)),name+': the request carries the case and the payment');
 await page.click('#oc-ct .rf-see');await page.waitForSelector('.rf .rf-card',{timeout:6000});await shot('6-list');
 ok(/Being reviewed/.test(await page.$eval('.rf .rf-card',e=>e.textContent)),name+': the Refunds page tracks the request');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,name+': no JS errors'+(errs.length?': '+errs[0]:''));await browser.close()}
async function team(name,vp){const {browser,context,page,log}=await open('admin',vp,{inject:INJ});const calls=[];
 await context.route(/rest\/v1\/rpc\/refund_/,async r=>{const n=r.request().url().split('/rpc/')[1].split('?')[0];calls.push(n+' '+(r.request().postData()||''));return r.fulfill({status:200,headers:H,body:JSON.stringify(n==='refund_team_list'?[REQ]:{})})});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(2500);
 await page.evaluate(()=>OX.go('m','refunds'));await page.waitForSelector('.th .th-row',{timeout:10000});await page.waitForTimeout(700);await page.screenshot({path:path.join(OUT,'refund-team-'+name+'-list.png')});
 await page.click('.th .th-row');await page.waitForSelector('.th-res [data-k=dn]',{timeout:6000});await page.waitForTimeout(500);
 await page.fill('.th-res [data-k=dn]','Visa refused: your Plus share, 20% ($330), comes back within 5 working days.');
 await page.screenshot({path:path.join(OUT,'refund-team-'+name+'-open.png')});
 await page.click('.th-res [data-a=approved]');await page.waitForSelector('#orb-ask',{timeout:5000});await page.waitForTimeout(300);
 const btns=await page.$$('#orb-ask button');for(const b of btns){if(/Approve/.test(await b.textContent())){await b.click();break}}await page.waitForTimeout(1200);
 ok(calls.some(c=>/refund_team_update .*"p_status":"approved".*p_decision_note/.test(c)||/refund_team_update .*p_decision_note.*"p_status":"approved"/.test(c)),name+': team approves with a note for the student');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,name+' team: no JS errors'+(errs.length?': '+errs[0]:''));await browser.close()}
async function visitor(name,vp){const {browser,context,page,log}=await open('student',vp,{inject:INJ});const calls=[];
 await context.route(/rest\/v1\/(enquiries|leads)(\?|$)/,async r=>{if(r.request().method()==='POST')calls.push(r.request().url().split('/rest/v1/')[1].split('?')[0]+' '+r.request().postData());return r.fulfill({status:201,headers:H,body:'[]'})});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(1500);
 await page.evaluate(()=>orbContact(null,{force:true}));await page.waitForSelector('#oc-ct.on .ct-opt[data-v=refund]',{timeout:5000});
 ok((await page.$$('#oc-ct .ct-step:last-child .ct-opt')).length===5,name+': Contact offers "A refund or a payment"');
 await page.click('#oc-ct .ct-step:last-child .ct-opt[data-v=refund]');await page.waitForSelector('#ct-name',{timeout:4000});await page.waitForTimeout(400);
 await page.fill('#ct-name','Amina Yusuf');await page.keyboard.press('Enter');await page.waitForSelector('#ct-reach',{timeout:4000});await page.waitForTimeout(400);
 await page.fill('#ct-reach','+234 803 123 4567');await page.keyboard.press('Enter');await page.waitForSelector('#ct-note',{timeout:4000});await page.waitForTimeout(400);
 ok(/What happened with the payment/.test(await page.$eval('#oc-ct .ct-step:last-child h2',e=>e.textContent)),name+': asks what happened with the payment');
 await page.fill('#ct-note','I paid twice for the airport pickup.');await page.screenshot({path:path.join(OUT,'refund-contact-'+name+'.png')});
 await page.click('#oc-ct .ct-send');await page.waitForSelector('#oc-ct .ct-done',{timeout:6000});await page.waitForTimeout(500);
 ok(calls.some(c=>/^enquiries /.test(c)&&/"source":"refund"/.test(c)&&/Topic: A refund or a payment/.test(c)),name+': sent as a refund enquiry');ok(!calls.some(c=>/^leads /.test(c)),name+': not turned into a sales lead');
 await browser.close()}
(async()=>{await student('phone',{width:390,height:844});await student('laptop',{width:1366,height:850});await team('laptop',{width:1366,height:850});await team('phone',{width:390,height:844});await visitor('phone',{width:390,height:844})})().catch(e=>{console.error(e);process.exit(1)});
