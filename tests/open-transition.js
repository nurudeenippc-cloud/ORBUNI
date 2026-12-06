/* Opening transition on a cold open while signed in: student + team zoom up (Apple-style), partner pops (Threads-style).
   It must clear by itself within 2.5s, run once per visit (a reload in the same tab is instant) and never block the portal. */
const {open,waitOn}=require('./harness/browser.js');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const WANT={student:'st',partner:'pt',admin:'tm'};
async function run(role){const {browser,page,log}=await open(role,{width:390,height:844},{inject:INJ});
 const t0=Date.now();page.goto('https://myorbuni.com/app/').catch(()=>{});const seen=new Set();let gone=0;
 for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,80));try{const st=await page.evaluate(()=>{const w=document.getElementById('ofx');return w?w.className:''});
  st.split(' ').filter(Boolean).forEach(c=>seen.add(c));if(seen.has('go')&&!st){gone=Date.now()-t0;break}}catch(e){}}
 ok(seen.has('draw'),role+': the mark draws');ok(seen.has(WANT[role]),role+': '+(WANT[role]==='pt'?'Threads-style pop':'Apple-style zoom')+' ('+[...seen].join(' ')+')');
 ok(gone&&gone<2500,role+': clears by itself ('+gone+'ms)');await waitOn(page,10000);
 await page.reload();await waitOn(page,20000);const again=await page.evaluate(()=>!!document.getElementById('ofx'));ok(!again,role+': not repeated on reload in the same visit');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,role+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{for(const r of ['student','partner','admin'])await run(r)})().catch(e=>{console.error(e);process.exit(1)});
