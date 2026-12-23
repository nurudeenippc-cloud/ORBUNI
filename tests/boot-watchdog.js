/* If the portal's main script stalls, a signed-in user must never land on the old portal: the page retries once by itself,
   then shows "Still connecting" (Try again / Sign in again). Also: a normal start never triggers a retry. */
const {open,waitOn}=require('./harness/browser.js');const fs=require('fs'),path=require('path');
const MIR=!!process.env.ORB_MIRROR;
const WD=MIR?'<script>'+fs.readFileSync(path.join(__dirname,'..','cf-overrides','boot-watchdog.js'),'utf8')+'</script>':'';
const INJ=MIR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js"></script>':'';
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
(async()=>{
 { const {browser,page}=await open('student',{width:1366,height:768},{inject:INJ,headInject:WD});
   let loads=0;page.on('request',r=>{if(r.resourceType()==='document'&&/\/app\//.test(r.url()))loads++});
   await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(10000);
   ok(loads===1,'normal start: no automatic retry (page loads: '+loads+')');
   ok(!(await page.$('#orb-stall')),'normal start: no "Still connecting" screen');await browser.close(); }
 { const {browser,context,page}=await open('student',{width:1366,height:768},{inject:INJ,headInject:WD});
   await context.route(/\/assets\/orb-x\.js/,()=>{});   // the download never finishes
   let loads=0;page.on('request',r=>{if(r.resourceType()==='document'&&/\/app\//.test(r.url()))loads++});
   await page.goto('https://myorbuni.com/app/',{waitUntil:'commit'});await page.waitForTimeout(24000);
   ok(loads>=2,'stalled start: page retried by itself (loads: '+loads+')');
   const st=await page.evaluate(()=>{const s=document.getElementById('orb-stall');const sh=document.querySelector('#portal .shell.on');return {stall:!!s&&getComputedStyle(s).display!=='none',text:s?s.textContent.slice(0,40):'',old:sh?getComputedStyle(sh).visibility:'none'}});
   ok(st.stall&&/Still connecting/.test(st.text),'stalled start: shows "Still connecting"');
   ok(st.old!=='visible','stalled start: old portal stays hidden ('+st.old+')');
   await page.screenshot({path:path.join(__dirname,'out','boot-stall.png')}).catch(()=>{});await browser.close(); }
 { const {browser,context,page}=await open('student',{width:390,height:844},{inject:INJ,headInject:WD});
   const M=require('./harness/mock.js');
   await context.route(new RegExp('rest/v1/profiles\\?.*id=eq\\.'+M.IDS.student),r=>{if(r.request().method()!=='GET')return r.fallback();const row=Object.assign({},require('./harness/browser.js').ROLES.student,{onboarding_step:9,onboarded_at:new Date().toISOString(),must_change_password:true,ui_seen:{}});const one=(r.request().headers()['accept']||'').includes('vnd.pgrst.object');return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify(one?row:[row])})});
   let loads=0;page.on('request',r=>{if(r.resourceType()==='document'&&/\/app\//.test(r.url()))loads++});
   await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForTimeout(14000);
   const st=await page.evaluate(()=>({stall:!!document.getElementById('orb-stall'),screen:(document.getElementById('acard')||{}).getAttribute&&document.getElementById('acard').getAttribute('data-screen'),ox:document.documentElement.classList.contains('ox-on')}));
   ok(loads===1&&!st.stall,'must set a new password: no retry, no "Still connecting" (loads '+loads+', screen '+st.screen+', portal on '+st.ox+')');
   await browser.close(); }
 { /* a page that was open for a while: changing portal or signing in again takes a moment, and must not flash "Still connecting" */
   const {browser,page}=await open('student',{width:390,height:844},{inject:INJ,headInject:WD});
   await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(10500);
   const st=await page.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),H=document.documentElement;H.classList.remove('ox-on');let early=false;for(let i=0;i<10;i++){await w(300);if(document.getElementById('orb-stall'))early=true}H.classList.add('ox-on');await w(900);return early});
   ok(!st,'three seconds without the portal on an old page: no "Still connecting"');await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
