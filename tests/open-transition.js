/* Opening on every app open while signed in (9 Dec: decided in the head by consent.js, so it covers the first frame):
   student = Apple zoom, partner = Threads press-spin-pop + rise, team = X zoom-through. It must clear by itself within 2.5s,
   skip a reopen within 90 seconds (a quick reload is instant), come back after that, and never block the portal. */
const {open,waitOn}=require('./harness/browser.js');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const WANT={student:'st',partner:'pt',admin:'tm'};
const HEAD=process.env.ORB_MIRROR?'<script src="/assets/claude/consent.js"></script>':'';
async function run(role){const {browser,page,log}=await open(role,{width:390,height:844},{inject:INJ,headInject:HEAD});
 const t0=Date.now();page.goto('https://myorbuni.com/app/').catch(()=>{});const seen=new Set();let gone=0,shot=0;
 for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,80));try{const st=await page.evaluate(()=>{const w=document.getElementById('ofx');if(w){const im=w.querySelector('img.ofx-logo');window.__ofxImg=window.__ofxImg||(im&&!w.querySelector('svg')?im.getAttribute('src'):'')}return w?w.className:''});
  if(!shot&&st.includes('draw')&&!st.includes('go')){shot=1;await page.screenshot({path:(process.env.SHOT_DIR||'/tmp')+'/ofx-'+role+'.png'}).catch(()=>{})}
  st.split(' ').filter(Boolean).forEach(c=>seen.add(c));if(seen.has('go')&&!st){gone=Date.now()-t0;break}}catch(e){}}
 ok(seen.has('draw'),role+': the mark draws');ok(seen.has(WANT[role]),role+': '+(WANT[role]==='pt'?'Threads-style press, spin and pop':WANT[role]==='tm'?'X-style zoom-through':'Apple-style zoom')+' ('+[...seen].join(' ')+')');
 const img=await page.evaluate(()=>window.__ofxImg||'').catch(()=>'');ok(/orbuni-mark-256\.png$/.test(img),role+': uses the real ORBUNI logo, not a drawing ('+img+')');
 ok(gone&&gone<2500,role+': clears by itself ('+gone+'ms)');await waitOn(page,10000);
 await page.reload();await waitOn(page,20000);const again=await page.evaluate(()=>!!document.getElementById('ofx')||document.documentElement.classList.contains('ofx-pre'));ok(!again,role+': a quick reopen (under 90 seconds) is instant');
 await page.evaluate(()=>localStorage.setItem('orb-ofx-t',String(Date.now()-120000)));const seen2=new Set();page.reload().catch(()=>{});
 for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,80));try{(await page.evaluate(()=>{const w=document.getElementById('ofx');return (w?w.className:'')+' '+(document.documentElement.classList.contains('ofx-pre')?'pre':'')})).split(' ').filter(Boolean).forEach(c=>seen2.add(c))}catch(e){}}
 ok(seen2.has(WANT[role])||seen2.has('draw'),role+': plays again when the app is opened later ('+[...seen2].join(' ')+')');await waitOn(page,20000);
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,role+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{for(const r of ['student','partner','admin'])await run(r)})().catch(e=>{console.error(e);process.exit(1)});
