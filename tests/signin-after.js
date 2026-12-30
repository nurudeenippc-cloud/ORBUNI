/* After pressing Sign in (owner, 18 Dec 2026: "the check mark… keeps the logo there"): the button's check, then the portal.
   No logo, cover or overlay may stay on screen. Every role, phone, real sign-in form, database mocked. Run with ORB_MIRROR. */
const {open}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script>':'';
const HEAD=process.env.ORB_MIRROR?'<script src="/assets/claude/consent.js"></script>':'';
const OUT=path.join(__dirname,'out','signin-after');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const DOOR={student:'student',partner:'partner',admin:'team'};
async function run(role,vp,tag){const {browser,context,page,log}=await open(role,vp,{inject:INJ,headInject:HEAD,device:{hasTouch:true,isMobile:vp.width<760}});
 await context.addInitScript(()=>{try{if(!sessionStorage.getItem('t-out')){sessionStorage.setItem('t-out','1');localStorage.removeItem('sb-ytsebzdykfeiiuxbdtvr-auth-token')}
  localStorage.setItem('p3-tour-v1','1');localStorage.setItem('oc-app-later',String(Date.now()))}catch(e){}});
 await page.goto('https://myorbuni.com/app/#login/'+DOOR[role],{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#acard input[type=password]',{state:'attached',timeout:25000});await page.waitForTimeout(1500);
 // raise the form if the faces screen is up
 await page.evaluate(()=>{const u=document.querySelector('#oc-bw .oc-bw-up');if(u)u.click()});await page.waitForTimeout(900);
 const em=await page.$('#acard input[type=email]')||await page.$('#acard input[name=email]')||await page.$('#acard input:not([type=password])');
 await em.fill('someone@example.com');const nx=await page.$('.lk-go');if(nx&&await nx.isVisible()){await nx.click();await page.waitForTimeout(500)}await page.fill('#acard input[type=password]','correct-horse-9');
 const t0=Date.now();const btn=await page.evaluateHandle(()=>[...document.querySelectorAll('#acard button')].find(b=>/^\s*sign in\s*$/i.test(b.textContent)));await btn.asElement().click();
 const seen=[];let shots=0;
 for(let i=0;i<50;i++){await page.waitForTimeout(160);
  const s=await page.evaluate(()=>{const H=document.documentElement;const vis=e=>{if(!e)return false;const c=getComputedStyle(e);const r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05&&r.width>40&&r.height>40};
   const cover=[...document.querySelectorAll('body > *')].filter(e=>{const c=getComputedStyle(e);const r=e.getBoundingClientRect();return (c.position==='fixed')&&r.width>=innerWidth*.9&&r.height>=innerHeight*.9&&vis(e)&&+c.zIndex>100&&!/^(ox|oc-bw|oc-bub|acard|portal)$/.test(e.id)}).map(e=>e.id||e.className||e.tagName);
   const pre=H.classList.contains('ofx-pre')&&getComputedStyle(document.body,'::before').opacity>0.05;
   const logos=[...document.querySelectorAll('img[src*="orbuni-mark"],svg.ofx-logo,.oxo-logo')].filter(e=>{const r=e.getBoundingClientRect();return vis(e)&&r.width>=56&&Math.abs(r.left+r.width/2-innerWidth/2)<30&&Math.abs(r.top+r.height/2-innerHeight/2)<innerHeight*.3}).map(e=>e.className||e.tagName);
   return {on:H.classList.contains('ox-on'),cover,pre,logos,tick:!!document.getElementById('oc-in'),ofx:!!document.querySelector('#ofx img.ofx-logo[src*="orbuni-mark"]')}});
  seen.push(s);
  if((i===8||i===20||i===40)&&shots<3){shots++;await page.screenshot({path:path.join(OUT,tag+'-'+role+'-'+i+'.png')})}}
 const last=seen.slice(-6);
 ok(!seen.some(s=>s.tick),tag+' '+role+': no check-mark "You’re in" screen');
 ok(seen.some(s=>s.ofx),tag+' '+role+': the ORBUNI logo opening plays after Sign in');
 ok(last.every(s=>s.on),tag+' '+role+': signed in, the portal is up');
 const stuck=last.find(s=>s.cover.length||s.pre||s.logos.length);
 ok(!stuck,tag+' '+role+': nothing stays over the portal 5s after Sign in'+(stuck?' '+JSON.stringify(stuck):''));
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_|ViewTransition/i.test(e));ok(!errs.length,tag+' '+role+': no JS errors'+(errs.length?' '+errs[0]:''));
 await browser.close()}
(async()=>{for(const r of (process.env.ROLE||'partner,student,admin').split(','))await run(r,{width:390,height:844},'iphone')})().catch(e=>{console.error(e);process.exit(1)});
