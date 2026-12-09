/* Sign-in (phone): the faces show every time with only "Swipe up" (no buttons), each door has its own crowd, the swipe follows
   the finger (liquid glass frosts in), a short swipe settles back, swipe up raises the form, the handle / swipe down goes back,
   again and again; "Back to ORBUNI" always goes to the new homepage; laptop shows the card over the faces. Database mocked. */
const {open}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});const VID=process.env.VID;
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
async function signedOut(vp,extra){const r=await open('student',vp,{inject:INJ,device:Object.assign({hasTouch:true,isMobile:vp.width<760},extra||{})});
 await r.context.addInitScript(()=>{try{localStorage.removeItem('sb-ytsebzdykfeiiuxbdtvr-auth-token')}catch(e){}});
 const UT=process.env.ORB_MIRROR&&path.join(process.env.ORB_MIRROR,'unsplash-test');if(UT&&fs.existsSync(UT))await r.context.route(/images\.unsplash\.com\//,x=>{const f=path.join(UT,new URL(x.request().url()).pathname.slice(1)+'.jpg');return fs.existsSync(f)?x.fulfill({status:200,contentType:'image/jpeg',body:fs.readFileSync(f)}):x.fulfill({status:404,body:''})});
 await r.context.route(/auth\/v1\/(user|token)/,x=>x.fulfill({status:401,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{}'}));return r}
async function swipe(page,x,y1,y2,o){o=o||{};const c=await page.context().newCDPSession(page);const steps=o.steps||8;let mid=null;
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y1}]});
 for(let i=1;i<=steps;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y1+(y2-y1)*i/steps}]});await page.waitForTimeout(o.wait||16);
  if(i===Math.round(steps/2)&&o.mid)mid=await o.mid()}
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();return mid}
const st=p=>p.evaluate(()=>document.documentElement.classList.contains('oc-bi')?'faces':'form');
(async()=>{
 {const {browser,context,page,log}=await signedOut({width:390,height:844},VID?{recordVideo:{dir:OUT,size:{width:390,height:844}}}:{});
  await page.goto('https://myorbuni.com/app/#login/student',{waitUntil:'domcontentloaded'});await page.waitForSelector('#oc-bw .oc-bw-up',{timeout:20000});await page.waitForTimeout(1600);
  ok(await st(page)==='faces','phone: opens on the faces with "Swipe up to sign in"');await page.screenshot({path:path.join(OUT,'signin-b-1faces.png')});
  ok(await page.$$eval('#oc-bw button',b=>b.length===1&&b[0].classList.contains('oc-bw-up')),'phone: the bubble screen has only the swipe-up control (no Sign in / Create buttons)');
  const kinds=await page.$$eval('#oc-bub i[class*="k-"]',x=>x.map(i=>(i.className.match(/k-(\w)/)||[])[1]));
  ok(kinds.filter(k=>k==='s').length>=10&&kinds.filter(k=>k==='t').length<=2,'phone: Student door shows mostly students ('+kinds.filter(k=>k==='s').length+' students, '+kinds.filter(k=>k==='t').length+' team)');
  ok(await page.$$eval('#oc-bub .e',x=>x.length)>=4,'phone: empty soap bubbles float between the faces');
  const midOp=await swipe(page,195,700,600,{steps:10,wait:30,mid:()=>page.$eval('#oc-lg',e=>+getComputedStyle(e).opacity)});await page.waitForTimeout(900);
  ok(midOp>0.05&&midOp<0.95,'phone: the glass follows the finger mid-swipe (opacity '+(midOp||0).toFixed(2)+')');
  ok(await st(page)==='faces','phone: a short swipe settles back to the faces');
  await swipe(page,195,700,300);await page.waitForTimeout(900);ok(await st(page)==='form','phone: swipe up raises the form');
  ok(await page.$eval('#acard',e=>getComputedStyle(e).opacity==='1'),'phone: the form is visible');
  ok(await page.$eval('#oc-lg',e=>getComputedStyle(e).opacity==='1'),'phone: the bubbles are frosted behind the form');await page.screenshot({path:path.join(OUT,'signin-b-2form.png')});
  ok(!!await page.$('#acard .oc-bh'),'phone: the form has a handle to go back');
  await page.click('#acard .oc-bh');await page.waitForTimeout(900);ok(await st(page)==='faces','phone: tapping the handle goes back to the faces');
  await swipe(page,195,720,320);await page.waitForTimeout(900);ok(await st(page)==='form','phone: swipe up again works');
  const top=await page.$eval('#acard',e=>e.getBoundingClientRect().top);await swipe(page,195,top+20,top+260);await page.waitForTimeout(900);
  ok(await st(page)==='faces','phone: swiping down from the top of the form goes back to the faces');
  await page.click('#oc-bw .oc-bw-up');await page.waitForTimeout(900);ok(await st(page)==='form','phone: tapping the glass orb also opens the form');
  await page.click('#acard input[type=email]');await page.waitForTimeout(300);ok(await st(page)==='form','phone: tapping into a field does not bounce back');
  await page.evaluate(()=>{try{toast("This computer's clock is about 600 minutes ahead. Orbuni keeps working, but please turn on \u201cSet time automatically\u201d in your date and time settings.",true)}catch(e){}});await page.waitForTimeout(1500);
  ok(await page.evaluate(()=>{const t=document.getElementById('toast');return !t||!/clock is about/i.test(t.textContent||'')||!/\bon\b/.test(t.className)}),'the "computer\'s clock is ahead" warning never shows');
  const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_|401/i.test(e));ok(!errs.length,'phone: no JS errors'+(errs.length?': '+errs[0]:''));
  const v=page.video();await context.close();await browser.close();if(v)fs.renameSync(await v.path(),path.join(OUT,'signin-bubbles-phone.webm'))}
 {const {browser,page}=await signedOut({width:390,height:844});
  await page.goto('https://myorbuni.com/app/#team-in',{waitUntil:'domcontentloaded'});await page.waitForSelector('#oc-bw',{timeout:20000});await page.waitForTimeout(800);
  ok(await st(page)==='faces','phone: a new visit to Team sign-in shows the faces again (not only the first time)');
  ok(/ORBUNI team/.test(await page.$eval('#oc-bw .oc-bw-k',e=>e.textContent)),'phone: the welcome says which door (ORBUNI team)');
  ok(await page.$$eval('#oc-bub .k-t',x=>x.length)>=5,'phone: Team door shows the ORBUNI team');
  await page.evaluate(()=>{try{setAuth('partner-in')}catch(e){location.hash='#partner-in'}});await page.waitForTimeout(900);
  ok(await page.$eval('#oc-bub',e=>e.dataset.set)==='partner'&&await page.$$eval('#oc-bub .k-p',x=>x.length)>=10,'phone: Partner door shows professionals');
  await page.screenshot({path:path.join(OUT,'signin-b-3partner.png')});
  const nav=page.waitForURL(u=>new URL(u).pathname==='/',{timeout:8000}).then(()=>true,()=>false);
  await page.evaluate(()=>{const b=document.querySelector('#portal > button.exit');b.style.visibility='visible';b.click()});ok(await nav,'"Back to ORBUNI" goes to the new homepage');
  await browser.close()}
 {const {browser,page}=await signedOut({width:1366,height:850});
  await page.goto('https://myorbuni.com/app/#login/student',{waitUntil:'domcontentloaded'});await page.waitForSelector('#oc-bub i',{timeout:20000});await page.waitForTimeout(1200);
  ok(!await page.$('#oc-bw'),'laptop: no phone welcome, the card is shown straight away');ok(await page.$eval('#acard',e=>getComputedStyle(e).opacity==='1'),'laptop: card visible over the faces');
  await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
