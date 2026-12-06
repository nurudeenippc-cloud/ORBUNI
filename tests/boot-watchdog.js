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
})().catch(e=>{console.error(e);process.exit(1)});
