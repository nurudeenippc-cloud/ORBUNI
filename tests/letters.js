/* Team adds a letter on a student's page: type is detected from the file, the application can move to "Offer received",
   the type can be changed and the letter deleted. Checks the right writes happen, in order, with no JS errors. */
const {open}=require('./harness/browser.js');const M=require('./harness/mock.js');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js"></script>':'';
const SID=M.IDS.student,now=Date.now();
const DOCS=[{id:'d1',profile_id:SID,kind:'passport',status:'verified',original_name:'passport.jpg',storage_path:SID+'/passport-1.jpg',uploaded_at:new Date(now-864e6).toISOString(),uploaded_by:SID}];
const APPS=[{id:'a1',profile_id:SID,status:'sent_to_university',choice_rank:1,programmes:{course:'Civil Engineering',universities:{name:'Test University'}}}];
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
(async()=>{const {browser,context,page,log}=await open('admin',{width:390,height:844},{inject:INJ});
 const H={'access-control-allow-origin':'*','content-type':'application/json'};
 await context.route(new RegExp('rest/v1/profiles\\?.*id=eq\\.'+SID),r=>r.request().method()!=='GET'?r.fallback():r.fulfill({status:200,headers:H,body:JSON.stringify((r.request().headers()['accept']||'').includes('vnd.pgrst.object')?{id:SID,first_name:'Amara',last_name:'Okafor',email:'a@example.com',created_at:new Date().toISOString()}:[{id:SID,first_name:'Amara'}])}));
 await context.route(/rest\/v1\/(documents|applications)\?/,r=>r.request().method()!=='GET'?r.fallback():r.fulfill({status:200,headers:H,body:JSON.stringify(/documents/.test(r.request().url())?DOCS:APPS)}));
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.classList.contains('ox-on'),null,{timeout:25000});await page.waitForTimeout(2500);
 await page.evaluate(id=>OXT.student(id),SID);await page.waitForSelector('.dx-sec .dx-drop',{timeout:15000});ok(true,'Documents section with "Add a letter or document"');
 await page.setInputFiles('.dx-sec .dx-in',{name:'Offer Letter - Test University.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 test')});
 await page.waitForSelector('.dx-k.on');const k=await page.$eval('.dx-k.on',e=>e.dataset.k);ok(k==='offer_letter','type detected as offer letter (got '+k+')');
 ok(await page.$eval('.dx-move',e=>e.checked),'"Move it to Offer received" is on');
 await page.click('.dx-go');await page.waitForTimeout(1500);
 const w=log.writes.join(',');ok(/UPLOAD documents.*POST documents.*PATCH applications/.test(w),'uploads file, saves row, moves application ('+w+')');
 await page.click('.dx-sec .dx-let .dx-more');await page.click('.dx-menu [data-a=type]');await page.click('.dx-k[data-k=acceptance_letter]');await page.click('.dx-go');await page.waitForTimeout(1200);
 ok(/PATCH documents/.test(log.writes.join(',')),'type changed');
 await page.click('.dx-sec .dx-let .dx-more');await page.click('.dx-menu [data-a=del]');await page.click('#orb-ask .ak-go');await page.waitForTimeout(1200);
 ok(/DELETE documents/.test(log.writes.join(','))&&/REMOVE documents/.test(log.writes.join(',')),'letter and file deleted');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile/i.test(e));ok(!errs.length,'no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close();})().catch(e=>{console.error(e);process.exit(1)});
