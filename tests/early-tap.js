/* On a slow phone the old code finished starting after the first tap and stamped its own address (#portal=...) over the page just opened: "it switches by itself"
   (owner, 22 Dec 2026; cause found 23 Dec). Eight times slower than normal, the first tap has to hold. WHO=admin|partner */
const {open,waitOn}=require('./harness/browser.js');const WHO=process.env.WHO||'admin';
const INJ='<script src="/assets/claude/x/brand.js?v=1"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>'+(WHO==='partner'?'<link rel="stylesheet" href="/assets/claude/x/partner.css"><script src="/assets/claude/x/partner.js?v=test"></script>':'');
function ok(c,m){console.log((c?'✓ ':'✗ ')+WHO+' '+m);if(!c)process.exitCode=1}
(async()=>{const {browser,context,page:p}=await open(WHO,{width:393,height:852},{inject:INJ,device:{isMobile:true,hasTouch:true}}),seen=[];
 await context.addInitScript(()=>{for(const k of ['orb-push-asked','orb-tour-done'])localStorage.setItem(k,'1')});const cd=await context.newCDPSession(p);await cd.send('Emulation.setCPUThrottlingRate',{rate:8});
 p.on('framenavigated',f=>f===p.mainFrame()&&seen.push(f.url().replace(/^.*\/app\//,'')));const to=WHO==='partner'?'earnings':'spaces';
 await p.goto('https://myorbuni.com/app/#x/home',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.OX&&OX.el&&OX.cur&&OX.go,null,{timeout:30000});
 await p.evaluate(t=>{OX.go(OX.R.byId[t]?t:t==='earnings'?'money':'space')},to);const want=await p.evaluate(()=>location.hash);await p.waitForTimeout(7000);
 const at=await p.evaluate(()=>location.hash);ok(want!=='#x/home'&&at===want,'the first tap holds: '+want+' -> '+at);ok(!seen.some(x=>/#portal=/.test(x)),'the old address never shows '+seen.join(' '));await browser.close()})().catch(e=>{console.error('✗ '+String(e).slice(0,300));process.exit(1)});
