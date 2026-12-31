/* The demo agency shows sample numbers ($200 commission, $2,000 in the wallet) and every other agency its own (owner, 31 Dec 2026). W=1440|390 */
const M=require('./harness/mock.js');const OTHER=process.env.OTHER==='1';if(!OTHER)M.IDS.partner='10784d62-e176-463f-8841-14361c358028';
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');const W=+(process.env.W||1440),OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1};
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/x/brand.js?v=1"></script><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
(async()=>{const ph=W<900,{browser,context,page,log}=await open('partner',{width:W,height:ph?844:800},{inject:INJ,device:ph?{hasTouch:true,isMobile:true}:{}});const calls=[];
 await context.addInitScript(()=>{localStorage.setItem('p3-tour-v1','1');localStorage.setItem('oc-app-later',String(Date.now()));localStorage.setItem('orb-theme','dark')});
 await context.route(/functions\/v1\/partner-setup/,async r=>{const b=JSON.parse(r.request().postData()||'{}');calls.push(b.action);r.fulfill({status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'},body:JSON.stringify(b.action==='links'?{links:[]}:b.action==='money_now'?{ok:true,total:+(process.env.REAL||.5)}:b.action==='wallet'?{ok:true,total:OTHER?7:.5,hold:[],act:[],fees:[],next:'',act_ok:true}:{})})});
 await page.goto('https://myorbuni.com/app/#x/overview',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(3000);
 const T=s=>page.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():''},s);
 const com=await T('.p3-total');if(OTHER){ok(!/\$200(\.00)?$/.test(com),'another agency: own commission '+com);await page.evaluate(()=>OX.go('wallet'));await page.waitForTimeout(2500);const n=await T('.p3-b-n');ok(!/2,000/.test(n)&&calls.includes('wallet'),'another agency: own wallet '+n);await browser.close();return}
 ok(/\$200/.test(com)&&!/2,000/.test(com),'dashboard: '+com);await page.screenshot({path:OUT+'/demo-'+W+'-1.png'});
 await page.evaluate(()=>OX.go('wallet'));await page.waitForTimeout(2500);ok(/2,000\.00/.test(await T('.p3-b-n')),'wallet: '+await T('.p3-b-n'));await page.screenshot({path:OUT+'/demo-'+W+'-2.png'});
 for(const r of ['1D','1W','1M','1Y','ALL']){await page.evaluate(r=>document.querySelector('.p3-b [data-rg="'+r+'"]').click(),r);await page.waitForTimeout(350);ok(/2,000\.00/.test(await T('.p3-b-n'))&&!/NaN|undefined/.test(await T('.p3-b')),r+': '+await T('.p3-b-d'))}
 await page.evaluate(()=>OXP3.etab('analytics'));await page.waitForTimeout(1200);const a=await T('.p3-mny');ok(!/NaN|undefined|null/.test(a),'analytics: '+a.slice(0,260));await page.screenshot({path:OUT+'/demo-'+W+'-3.png'});
 await page.evaluate(()=>OXP3.etab('balances'));await page.waitForTimeout(500);
 const e=(log&&log.errors||[]).filter(x=>!/WebSocket|proxy|ERR_/i.test(x));ok(!e.length,'no errors '+JSON.stringify(e).slice(0,200));await browser.close()})().catch(e=>{console.log('✗ '+e.message);process.exit(1)});
