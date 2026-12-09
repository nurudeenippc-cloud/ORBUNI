/* Contact, one tap at a time (owner, 9 Dec 2026): 4 big choices → when → name → WhatsApp/email → note → done.
   Used like a visitor on phone and laptop, light and dark. Checks: tapping a choice moves on, a bad number shakes with a
   reason, the enquiry and the scored lead are both sent with what was chosen, and the done screen draws its tick. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
async function run(name,vp,theme){const {browser,context,page,log}=await open('student',vp,{inject:INJ});const calls=[];
 await context.route(/rest\/v1\/(enquiries|leads)(\?|$)/,async r=>{const m=r.request().method();if(m==='POST')calls.push(r.request().url().split('/rest/v1/')[1].split('?')[0]+' '+r.request().postData());return r.fulfill({status:201,headers:H,body:'[]'})});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(1500);
 await page.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
 const shot=async s=>{await page.waitForTimeout(700);await page.screenshot({path:path.join(OUT,'contact-'+theme+'-'+name+'-'+s+'.png')})};
 await page.evaluate(()=>orbContact(null,{force:true}));await page.waitForSelector('#oc-ct.on .ct-opt',{timeout:5000});await shot('1-topic');
 ok((await page.$$('#oc-ct .ct-step:last-child .ct-opt')).length===5,name+' '+theme+': five big choices (refund included)');
 await page.click('#oc-ct .ct-step:last-child .ct-opt[data-v=study]');await page.waitForSelector('#oc-ct .ct-step:last-child .ct-opt[data-v=this_intake]',{timeout:4000});await shot('2-when');
 ok(true,name+' '+theme+': tapping a choice moves on by itself');
 await page.click('#oc-ct .ct-step:last-child .ct-opt[data-v=this_intake]');await page.waitForSelector('#ct-name',{timeout:4000});await page.waitForTimeout(400);
 await page.fill('#ct-name','Amina Yusuf');await shot('3-name');await page.keyboard.press('Enter');await page.waitForSelector('#ct-reach',{timeout:4000});await page.waitForTimeout(400);
 await page.fill('#ct-reach','+234 12');await page.click('#oc-ct .ct-step:last-child .ct-go');await page.waitForTimeout(300);
 ok(/WhatsApp number/.test(await page.$eval('#oc-ct .ct-step:last-child .ct-err',e=>e.textContent)),name+' '+theme+': a short number shakes and says why');
 await page.fill('#ct-reach','+234 803 123 4567');await shot('4-reach');await page.click('#oc-ct .ct-step:last-child .ct-go');await page.waitForSelector('#ct-note',{timeout:4000});await page.waitForTimeout(400);
 await page.fill('#ct-note','Nursing, I have WAEC results.');await shot('5-note');await page.click('#oc-ct .ct-send');
 await page.waitForSelector('#oc-ct .ct-done .ct-tick',{timeout:6000});await page.waitForTimeout(1300);await shot('6-done');
 const enq=calls.find(c=>/^enquiries /.test(c))||'',lead=calls.find(c=>/^leads /.test(c))||'';
 ok(/"name":"Amina Yusuf"/.test(enq)&&/Topic: I want to study abroad/.test(enq)&&/Start: This intake/.test(enq)&&/\+234 803 123 4567/.test(enq),name+' '+theme+': the enquiry carries the choice, timing, name and WhatsApp');
 ok(/"urgency":"this_intake"/.test(lead)&&/"name":"Amina Yusuf"/.test(lead),name+' '+theme+': a scored lead is created too');
 ok(/We have it, Amina/.test(await page.$eval('#oc-ct .ct-done',e=>e.textContent)),name+' '+theme+': the done screen greets them by name');
 await page.evaluate(()=>{var o=document.getElementById('oc-ct');if(o)o.remove()});
 const went=await page.evaluate(()=>{var r=null;var g=OX.go;OX.go=function(v){r=v;return g.apply(this,arguments)};orbContact('Nursing');return new Promise(res=>setTimeout(()=>res({view:r,sheet:!!document.getElementById('oc-ct')}),300))});
 ok(went.view==='space'&&!went.sheet,name+' '+theme+': a signed-in student goes to their counsellor in Space instead');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,name+' '+theme+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{for(const th of ['light','dark']){await run('phone',{width:390,height:844},th);await run('laptop',{width:1366,height:850},th)}})().catch(e=>{console.error(e);process.exit(1)});
