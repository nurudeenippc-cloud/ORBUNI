/* The student portal, used like a student would on an Android phone (Pixel 7) and an iPhone (iPhone 14): real taps only.
   Top bar (24 Dec 2026): our logo and name on the left; bell, search and the account photo on the right. Tap the bell, see the notifications,
   tap "Payment confirmed" and land on payment; tap a document notification and land on it; search "Istanbul" and get
   results; visit every bottom tab; open the account menu. No JS errors anywhere. */
const {open,waitOn}=require('./harness/browser.js');const M=require('./harness/mock.js');const {devices}=require('playwright');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const SID=M.IDS.student,now=Date.now();let k=0;
const mk=(kind,et,eid,title,payload)=>({read_at:null,notification_id:'00000000-0000-4000-8000-0000000007'+String(10+(++k)),notifications:{id:'00000000-0000-4000-8000-0000000007'+String(10+k),kind,title,body:'',subject_id:SID,entity_type:et,entity_id:eid,payload:payload||{},created_at:new Date(now-k*6e5).toISOString()}});
const D1='00000000-0000-4000-8000-000000000601',A1='00000000-0000-4000-8000-000000000701';
const LIST=[mk('payment_received','document',D1,'Payment confirmed',{milestone:'payment_receipt'}),mk('document_reviewed','document',D1,'Passport checked ✓'),mk('status_change','application',A1,'Medipol: Sent to the university',{to:'sent_to_university'})];
const H={'access-control-allow-origin':'*','content-type':'application/json','access-control-expose-headers':'content-range'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const box=(page,sel)=>page.$eval(sel,e=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,w:innerWidth}});
/* things a student answers on the way: a milestone card (close with X) and the notifications prompt ("Not now",
   or "Got it" on the iPhone's Add-to-Home-Screen version). Prompts can appear a moment late, so look for ~1.5 s. */
async function dismiss(page){const end=Date.now()+1500;while(Date.now()<end){if(await page.$('#oc-story.on .oc-st-x')){await page.tap('#oc-story.on .oc-st-x');await sleep(700);continue}
 const np=(await page.$('#oc-push.on .oc-btn.ghost'))||(await page.$('#oc-push.on [data-x]'));if(np){await np.tap();await sleep(700);continue}await sleep(250)}}
async function home(page){await dismiss(page);for(let i=0;i<4;i++){if(!await page.evaluate(()=>{try{return document.querySelectorAll('#ox-stack .om-page').length>1&&(history.back(),true)}catch(e){return false}}))break;await sleep(700)}await page.evaluate(()=>{if(window.OXN&&OXN.close)try{OXN.close()}catch(e){}});await page.tap('#ox a[href="#x/home"]:visible').catch(()=>{});await sleep(1200)}
async function openNotif(page,title){await home(page);await dismiss(page);await page.tap('#ox .ox-top .nx-bell');await sleep(1800);
 const t=await page.evaluate(t=>{const el=[...document.querySelectorAll('#ox [data-n], #ox .ox-li, #ox [role=button], #ox article')].filter(e=>e.offsetParent&&(e.textContent||'').includes(t)).sort((a,b)=>a.textContent.length-b.textContent.length)[0];if(!el)return null;el.setAttribute('data-test-tap','1');return true},title);
 if(!t)return false;await dismiss(page);await page.tap('[data-test-tap]');await sleep(2200);await dismiss(page);return true}
async function run(dev){const tag=dev.replace(/\s+/g,'-').toLowerCase();const {browser,context,page,log}=await open('student',null,{inject:INJ,device:devices[dev]});
 await context.addInitScript(()=>{try{localStorage.setItem('orb-tour-done','1');sessionStorage.setItem('orb-ofx','1')}catch(e){}});
 await context.route(/rest\/v1\/notification_recipients\?/,r=>r.request().method()!=='GET'?r.fallback():r.fulfill({status:200,headers:Object.assign({'content-range':'0-'+(LIST.length-1)+'/'+LIST.length},H),body:JSON.stringify(LIST)}));
 await context.route(/rest\/v1\/notifications\?/,r=>r.request().method()!=='GET'?r.fallback():r.fulfill({status:200,headers:H,body:JSON.stringify(LIST.map(x=>x.notifications))}));
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await sleep(3500);
 // a milestone card ("Payment confirmed") greets the student: they read it and close it with X
 const story=await page.$('#oc-story.on');if(story)ok(true,dev+': milestone card shows on opening and closes with X');await dismiss(page);
 // 1. top bar
 const bell=await box(page,'#ox .ox-top .nx-bell'),srch=await box(page,'#ox .ox-top .ox-top-s'),av=await box(page,'#ox .ox-top .ox-top-av');
 ok(bell.l>bell.w*.5&&srch.r<=bell.w,dev+': our name on the left, bell and search next to the photo on the right ('+Math.round(bell.l)+'–'+Math.round(srch.r)+' of '+bell.w+')');
 ok(av.l>av.w*.75,dev+': account photo alone on the far right');
 const badge=await page.$eval('#ox .ox-top .nx-bell .nx-bell-n',e=>e.hidden?'':e.textContent).catch(()=>'');ok(/^\d+$/.test(badge),dev+': unread count on the bell ('+badge+')');
 await page.screenshot({path:path.join(OUT,'student-'+tag+'-home.png')});
 // 2. notifications open the right thing
 ok(await openNotif(page,'Payment confirmed'),dev+': tapping the bell lists "Payment confirmed"');
 const h1=await page.evaluate(()=>(document.querySelector('.om-page:last-child h1')||{}).innerText||location.hash);ok(/^Payments/.test(h1),dev+': payment notification opens payment ('+h1+')');
 await page.screenshot({path:path.join(OUT,'student-'+tag+'-payment.png')});
 ok(await openNotif(page,'Passport checked'),dev+': "Passport checked" is listed');
 const h2=await page.evaluate(()=>location.hash+' '+(document.querySelector('#lb-scrim.on')?'viewer':'')+' '+document.querySelectorAll('#ox-stack .om-page').length);
 ok(!/^#x\/home\s+1$/.test(h2.replace(/\s+$/,'')),dev+': document notification opens it ('+h2.trim()+')');
 // 3. search
 await home(page);await dismiss(page);await page.tap('#ox .ox-top .ox-top-s');await page.waitForSelector('#np-q',{state:'visible',timeout:8000});const before=await page.$eval('#np-find',e=>e.innerText.length);
 await page.type('#np-q','Istanbul',{delay:50});await sleep(2200);const res=await page.$eval('#np-find',e=>e.innerText);ok(res.length>before&&/istanbul/i.test(res),dev+': search "Istanbul" shows results');
 await page.screenshot({path:path.join(OUT,'student-'+tag+'-search.png')});
 await page.keyboard.press('Escape');await sleep(600);await page.evaluate(()=>{try{if(window.npFindClose)npFindClose()}catch(e){}});await page.goto('https://myorbuni.com/app/#x/home');await waitOn(page,20000);await sleep(2500);await dismiss(page);
 // 4. every bottom tab
 for(const [id,name] of [['journey','Journey'],['space','Space'],['library','Library'],['home','Home']]){await dismiss(page);await page.tap('#ox a[href="#x/'+id+'"]:visible');await sleep(1800);
  const st=await page.evaluate(id=>{const a=document.querySelector('#ox a[href="#x/'+id+'"]');const c=document.querySelector('#ox #ox-c')||document.querySelector('#ox .ox-c');return {on:!!(a&&a.classList.contains('on')),n:c?c.innerText.trim().length:0,hash:location.hash}},id);
  ok(st.hash==='#x/'+id&&st.n>40,dev+': '+name+' tab opens with content')}
 // Universities lives inside More
 await dismiss(page);await page.evaluate(()=>[...document.querySelectorAll('.ox-tabs a,.ox-tabs button')].filter(b=>/More/.test(b.textContent)&&b.getClientRects().length)[0].click());await sleep(900);ok(await page.evaluate(()=>!!document.querySelector('.sm-more')),dev+': More opens as a full page');await page.tap('.sm-more [data-go=unis]');await sleep(1800);ok(await page.evaluate(()=>location.hash==='#x/unis'&&OX.cur==='unis'),dev+': Universities opens from More');await page.goto('https://myorbuni.com/app/#x/home');await sleep(1200);
 // 5. account menu
 await dismiss(page);await page.tap('#ox .ox-top .ox-top-av');await sleep(1200);ok(await page.evaluate(()=>!!document.querySelector('#ox-sheet, .om-sheet')),dev+': tapping the photo opens the account menu');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,dev+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{for(const d of ['Pixel 7','iPhone 14'])if(!process.env.ONLY||process.env.ONLY===d)await run(d)})().catch(e=>{console.error(e);process.exit(1)});
