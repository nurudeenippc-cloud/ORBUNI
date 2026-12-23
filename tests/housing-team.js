/* Team Housing, used like the housing team (phone + laptop): reservations that need doing, open one, contact the
   residence on WhatsApp with the message already written, mark it confirmed, save arrival details; every residence
   with HD photos, contacts (add/edit), full address; reserve a room for a student with a swipe. Database is mocked. */
const {open,waitOn}=require('./harness/browser.js');const M=require('./harness/mock.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
const L=require('./harness/housing.json').map((h,i)=>Object.assign({},h,{source_photos:['a','b','c','d','e','f'],active:true,address:'Cihangir Mah. '+(12+i)+', Avcılar, Istanbul',price_note:'Monthly TRY by room type.',source_url:'https://example.com/listing',source_name:'Listing site',
 contact_name:'Ayşe Hanım',contact_phone:'+90 555 111 2233',contact_whatsapp:'905551112233',contact_email:'info@residence.example'}));
const ST=M.IDS.student,R1='00000000-0000-4000-8000-0000000000r1'.replace('r','a'),R2='00000000-0000-4000-8000-0000000000b2';
const now=new Date().toISOString(),d=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
const RES=[{id:R1,student_id:ST,listing_id:L[0].id,room_type:(L[0].room_types||['Double room'])[0],move_in:d(30),move_out:null,status:'reserved',deposit_usd:50,paid_at:now,confirmed_at:null,arrival_info:null,team_note:null,change_count:0,created_at:now},
 {id:R2,student_id:ST,listing_id:L[1].id,room_type:(L[1].room_types||['Single room'])[0],move_in:d(45),move_out:null,status:'pending_payment',deposit_usd:50,created_at:now}];
async function run(name,vp){const {browser,context,page,log}=await open('admin',vp,{inject:INJ});const calls=[];
 await context.route(/rest\/v1\/housing_listings(\?|$)/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(L)}));
 await context.route(/rest\/v1\/housing_reservations/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(RES)}));
 await context.route(/rest\/v1\/housing_listing_prices/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(L.map(h=>({listing_id:h.id,price_from:12000,currency:'TRY',period:'month'})))}));
 await context.route(/rest\/v1\/rpc\/housing_/,async r=>{const n=r.request().url().split('/rpc/')[1].split('?')[0];calls.push('rpc '+n+' '+(r.request().postData()||''));return r.fulfill({status:200,headers:H,body:n==='housing_team_reserve'?JSON.stringify(R2):'null'})});
 await context.route(/rest\/v1\/profiles\?select=id%2Cfirst_name%2Clast_name%2Cemail%2Cphone%2Cwhatsapp/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify([{id:ST,first_name:'Amara',last_name:'Okafor',email:'amara.okafor@example.com',phone:null,whatsapp:'+2348000000000',photo_path:null}])}));
 await context.route(/assets\/claude\/hx\//,r=>r.fulfill({status:200,headers:{'content-type':'image/jpeg'},body:fs.readFileSync(path.join(__dirname,'harness','avatar.jpg'))}));
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(2500);
 await page.evaluate(()=>OX.go('m','housing'));await page.waitForSelector('.th .th-stats',{timeout:15000});await page.waitForTimeout(800);
 ok(await page.$eval('.th-stats',e=>/1\s*To confirm/.test(e.textContent)&&/1\s*Waiting/.test(e.textContent)),name+': the top shows what needs doing');
 ok((await page.$$('.th-list .th-row')).length===1,name+': "To confirm" lists the paid reservation');
 await page.screenshot({path:path.join(OUT,'housing-team-'+name+'-res.png')});
 await page.click('.th-list .th-row');await page.waitForSelector('.th-res .th-cb',{timeout:10000});await page.waitForTimeout(700);
 const wa=await page.$eval('.th-res .th-c.wa',e=>e.href);ok(/wa\.me\/905551112233\?text=/.test(wa)&&/Amara/.test(decodeURIComponent(wa)),name+': WhatsApp the residence with the student, room and dates written');
 await page.click('.th-res [data-a=conf]');await page.waitForTimeout(900);ok(calls.some(c=>/housing_team_update .*"p_confirmed":true/.test(c)),name+': marks the room confirmed by the residence');
 await page.screenshot({path:path.join(OUT,'housing-team-'+name+'-open.png')});
 await page.fill('.th-res [data-k=arr]','Check in from 10:00. Ask for Ayşe.');await page.click('.th-res [data-a=save]');await page.waitForTimeout(900);
 ok(calls.some(c=>/housing_team_update .*"p_arrival":"Check in from 10:00/.test(c)),name+': saves arrival details for the student');
 await page.evaluate(()=>OX.back&&OX.back());await page.waitForTimeout(700);
 await page.click('.th-tabs [data-t=list]');await page.waitForSelector('.th-grid .th-card',{timeout:8000});
 ok((await page.$$('.th-grid .th-card')).length===L.length,name+': every residence shows ('+L.length+')');
 await page.waitForTimeout(600);await page.screenshot({path:path.join(OUT,'housing-team-'+name+'-list.png')});
 await page.click('.th-grid .th-card');await page.waitForSelector('.th-page .hx-track img',{timeout:10000});await page.waitForTimeout(900);
 ok((await page.$$('.th-page .hx-track img')).length===6,name+': the residence shows all its HD photos (6)');
 ok(await page.$eval('.th-page .hx-track img',e=>/\/assets\/claude\/hx\/\d+\/0\.jpg/.test(e.getAttribute('src'))),name+': photos are the originals, not the small copy');
 ok(/Cihangir/.test(await page.$eval('.th-page .hx-addr',e=>e.textContent)),name+': the team sees the full address');
 ok(/Ayşe/.test(await page.$eval('.th-page .th-ci',e=>e.textContent)),name+': the residence contact is shown');
 await page.screenshot({path:path.join(OUT,'housing-team-'+name+'-home.png')});
 {const g=await page.evaluate(()=>{const b=document.querySelector('.th-page .hx-reserve'),r=b.getBoundingClientRect(),h=b.closest('.om-page').querySelector('.ox-h').getBoundingClientRect(),q=document.querySelector('.th-page .hx-gal').getBoundingClientRect();return {free:b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),gap:Math.round(q.top-h.bottom),op:getComputedStyle(document.querySelector('.th-page .hx-gal')).opacity}});ok(g.free,name+': nothing lies over Reserve');ok(g.gap<14&&g.op==='1',name+': the photo is where it belongs '+JSON.stringify(g))}
 await page.click('.th-page .hx-track img');await page.waitForSelector('.hxv.on',{timeout:5000});ok(true,name+': tapping a photo opens it full screen');await page.keyboard.press('Escape');await page.waitForTimeout(600);
 await page.click('.th-page .th-edit');await page.waitForSelector('.th-form');await page.fill('.th-form [data-k=phone]','+90 212 000 0000');await page.click('.th-form [data-a=save]');await page.waitForTimeout(900);
 ok(calls.some(c=>/housing_set_contact .*"p_phone":"\+90 212 000 0000"/.test(c)),name+': edits the residence contact');
 await page.click('.th-page .hx-reserve');await page.waitForSelector('.th-rv .th-sl',{timeout:8000});await page.waitForTimeout(900);
 const sr=await page.$('.th-rv .th-sr');if(sr)await sr.click();await page.fill('.th-rv .hx-rv-dates input >> nth=0',d(40));
 const b=await page.$eval('.th-rv .oc-sw',e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});await page.mouse.move(b.x+28,b.y+b.h/2);await page.mouse.down();await page.mouse.move(b.x+b.w-8,b.y+b.h/2,{steps:10});await page.mouse.up();await page.waitForTimeout(1500);
 ok(calls.some(c=>/housing_team_reserve .*"p_listing":/.test(c)),name+': swipes to reserve a room for a student'+(sr?'':' (no student in the list)'));
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,name+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{if(process.env.ONLY!=='laptop')await run('phone',{width:390,height:844});if(process.env.ONLY!=='phone')await run('laptop',{width:1366,height:850})})().catch(e=>{console.error(e);process.exit(1)});
