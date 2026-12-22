/* Team adds a letter on a student's page: type is detected from the file, the application can move to "Offer received",
   the type can be changed and the letter deleted. Checks the right writes happen, in order, with no JS errors. */
const {open,waitOn}=require('./harness/browser.js');const M=require('./harness/mock.js');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js"></script>':'';
const SID=M.IDS.student,now=Date.now();
const DOCS=[{id:'d1',profile_id:SID,kind:'passport',status:'verified',original_name:'passport.jpg',storage_path:SID+'/passport-1.jpg',uploaded_at:new Date(now-864e6).toISOString(),uploaded_by:SID}];
const APPS=[{id:'a1',profile_id:SID,status:'sent_to_university',choice_rank:1,programmes:{course:'Civil Engineering',universities:{name:'Test University'}}}];
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
(async()=>{const {browser,context,page,log}=await open('admin',{width:390,height:844},{inject:INJ});
 const H={'access-control-allow-origin':'*','content-type':'application/json'};
 await context.route(new RegExp('rest/v1/profiles\\?.*id=eq\\.'+SID),r=>r.request().method()!=='GET'?r.fallback():r.fulfill({status:200,headers:H,body:JSON.stringify((r.request().headers()['accept']||'').includes('vnd.pgrst.object')?{id:SID,first_name:'Amara',last_name:'Okafor',email:'a@example.com',created_at:new Date().toISOString()}:[{id:SID,first_name:'Amara'}])}));
 /* the list remembers what was added, changed and deleted, like the real one: the page reads itself again after every save */
 await context.route(/rest\/v1\/documents(\?|$)/,r=>{const q=r.request(),m=q.method();if(m==='POST'){const b=[].concat(JSON.parse(q.postData()))[0];DOCS.push(Object.assign({id:'00000000-0000-4000-8000-000000000910',status:'verified',uploaded_at:new Date().toISOString()},b))}else if(m==='PATCH')Object.assign(DOCS[1]||{},JSON.parse(q.postData()));else if(m==='DELETE')DOCS.splice(1);return r.fallback()});
 await context.route(/rest\/v1\/(documents|applications)\?/,r=>r.request().method()!=='GET'?r.fallback():r.fulfill({status:200,headers:H,body:JSON.stringify(/documents/.test(r.request().url())?DOCS:APPS)}));
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(2500);
 await page.evaluate(id=>OXT.student(id),SID);await page.waitForSelector('.su-tabs [data-t=docs]',{timeout:15000});await page.click('.su-tabs [data-t=docs]');await page.waitForSelector('.dx-sec .dx-drop',{timeout:15000});ok(true,'Documents section with "Add a letter or document"');
 await page.setInputFiles('.dx-sec .dx-in',{name:'Offer Letter - Test University.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 test')});
 await page.waitForSelector('.dx-k.on');const k=await page.$eval('.dx-k.on',e=>e.dataset.k);ok(k==='offer_letter','type detected as offer letter (got '+k+')');
 let rec=null;await context.route(/rpc\/record_offer/,r=>{if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});rec=JSON.parse(r.request().postData());r.fulfill({status:200,headers:H,body:'{"ok":true}'})});await context.route(/rest\/v1\/programme_search\?/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify([{id:2067,course:'International Relations',university:'Istanbul Kultur University',degree_level:'Master Non-Thesis',language:'English'}])}));
 await page.selectOption('.dx-appsel','other');await page.click('.dx-go');await page.waitForTimeout(200);ok(!log.writes.some(x=>/UPLOAD/.test(x)),'a different university: it asks for the programme before anything is sent');
 await page.fill('.dx-ofq','Kultur international relations');await page.waitForSelector('.dx-ofl [data-p]');await page.waitForTimeout(300);await page.screenshot({path:__dirname+'/out/offer-team.png'});await page.click('.dx-ofl [data-p]');await page.fill('.dx-ofn','3,000');await page.fill('.dx-ofd','2027-01-01');
 await page.click('.dx-go');await page.waitForTimeout(1500);
 const w=log.writes.join(',');ok(/UPLOAD documents.*POST documents/.test(w)&&rec&&rec.p_programme===2067&&rec.p_net===3000&&rec.p_until==='2027-01-01'&&rec.p_application===null,'uploads the file and records the offer '+JSON.stringify(rec));
 await page.click('.dx-sec .dx-let .dx-more');await page.click('.dx-menu [data-a=type]');await page.click('.dx-k[data-k=acceptance_letter]');await page.click('.dx-go');await page.waitForTimeout(1200);
 ok(/PATCH documents/.test(log.writes.join(',')),'type changed');
 await page.click('.dx-sec .dx-let .dx-more');await page.click('.dx-menu [data-a=del]');await page.click('#orb-ask .ak-go');await page.waitForTimeout(1200);
 ok(/DELETE documents/.test(log.writes.join(','))&&/REMOVE documents/.test(log.writes.join(',')),'letter and file deleted');
 ok(await page.locator('.dx-sec .dx-row').count()===1&&await page.locator('.dx-sec .dx-drop').isVisible(),'the Documents list is still there after the page read itself again');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile/i.test(e));ok(!errs.length,'no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close();})().catch(e=>{console.error(e);process.exit(1)});
