/* Sign-in (phone): the faces show every time, swipe up raises the form, the handle / swipe down goes back to the faces,
   again and again; "Back to ORBUNI" always goes to the new homepage; laptop shows the card over the faces. Database mocked. */
const {open}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});const VID=process.env.VID;
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
async function signedOut(vp,extra){const r=await open('student',vp,{inject:INJ,device:Object.assign({hasTouch:true,isMobile:vp.width<760},extra||{})});
 await r.context.addInitScript(()=>{try{localStorage.removeItem('sb-ytsebzdykfeiiuxbdtvr-auth-token')}catch(e){}});
 const UT=process.env.ORB_MIRROR&&path.join(process.env.ORB_MIRROR,'unsplash-test');if(UT&&fs.existsSync(UT))await r.context.route(/images\.unsplash\.com\//,x=>{const f=path.join(UT,new URL(x.request().url()).pathname.slice(1)+'.jpg');return fs.existsSync(f)?x.fulfill({status:200,contentType:'image/jpeg',body:fs.readFileSync(f)}):x.fulfill({status:404,body:''})});
 await r.context.route(/auth\/v1\/(user|token)/,x=>x.fulfill({status:401,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{}'}));return r}
async function swipe(page,x,y1,y2){const c=await page.context().newCDPSession(page);const steps=8;
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y1}]});
 for(let i=1;i<=steps;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y1+(y2-y1)*i/steps}]});await page.waitForTimeout(16)}
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
const st=p=>p.evaluate(()=>document.documentElement.classList.contains('oc-bi')?'faces':'form');
(async()=>{
 {const {browser,context,page,log}=await signedOut({width:390,height:844},VID?{recordVideo:{dir:OUT,size:{width:390,height:844}}}:{});
  await page.goto('https://myorbuni.com/app/#login/student',{waitUntil:'domcontentloaded'});await page.waitForSelector('#oc-bw .oc-bw-up',{timeout:20000});await page.waitForTimeout(1600);
  ok(await st(page)==='faces','phone: opens on the faces with "Swipe up to sign in"');await page.screenshot({path:path.join(OUT,'signin-b-1faces.png')});
  await swipe(page,195,700,300);await page.waitForTimeout(900);ok(await st(page)==='form','phone: swipe up raises the form');
  ok(await page.$eval('#acard',e=>getComputedStyle(e).opacity==='1'),'phone: the form is visible');await page.screenshot({path:path.join(OUT,'signin-b-2form.png')});
  ok(!!await page.$('#acard .oc-bh'),'phone: the form has a handle to go back');
  await page.click('#acard .oc-bh');await page.waitForTimeout(900);ok(await st(page)==='faces','phone: tapping the handle goes back to the faces');
  await swipe(page,195,720,320);await page.waitForTimeout(900);ok(await st(page)==='form','phone: swipe up again works');
  const top=await page.$eval('#acard',e=>e.getBoundingClientRect().top);await swipe(page,195,top+20,top+260);await page.waitForTimeout(900);
  ok(await st(page)==='faces','phone: swiping down from the top of the form goes back to the faces');
  await page.click('#oc-bw .oc-bw-go');await page.waitForTimeout(900);ok(await st(page)==='form','phone: the Sign in button still works');
  await page.click('#acard input[type=email]');await page.waitForTimeout(300);ok(await st(page)==='form','phone: tapping into a field does not bounce back');
  const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_|401/i.test(e));ok(!errs.length,'phone: no JS errors'+(errs.length?': '+errs[0]:''));
  const v=page.video();await context.close();await browser.close();if(v)fs.renameSync(await v.path(),path.join(OUT,'signin-bubbles-phone.webm'))}
 {const {browser,page}=await signedOut({width:390,height:844});
  await page.goto('https://myorbuni.com/app/#team-in',{waitUntil:'domcontentloaded'});await page.waitForSelector('#oc-bw',{timeout:20000});await page.waitForTimeout(800);
  ok(await st(page)==='faces','phone: a new visit to Team sign-in shows the faces again (not only the first time)');
  ok(/ORBUNI team/.test(await page.$eval('#oc-bw .oc-bw-k',e=>e.textContent)),'phone: the welcome says which door (ORBUNI team)');
  const nav=page.waitForURL(u=>new URL(u).pathname==='/',{timeout:8000}).then(()=>true,()=>false);
  await page.evaluate(()=>{const b=document.querySelector('#portal > button.exit');b.style.visibility='visible';b.click()});ok(await nav,'"Back to ORBUNI" goes to the new homepage');
  await browser.close()}
 {const {browser,page}=await signedOut({width:1366,height:850});
  await page.goto('https://myorbuni.com/app/#login/student',{waitUntil:'domcontentloaded'});await page.waitForSelector('#oc-bub i',{timeout:20000});await page.waitForTimeout(1200);
  ok(!await page.$('#oc-bw'),'laptop: no phone welcome, the card is shown straight away');ok(await page.$eval('#acard',e=>getComputedStyle(e).opacity==='1'),'laptop: card visible over the faces');
  await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
