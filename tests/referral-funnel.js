/* A partner's link, as a student sees it (18 Dec 2026): the free assessment, ten questions, contact, the result, then
   Start my application opens Create your account. Database mocked. Run with ORB_MIRROR. */
const {open}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const OUT=require('path').join(__dirname,'out','referral-funnel');fs.mkdirSync(OUT,{recursive:true});
const INJ='<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script>';
(async()=>{const r=await open('student',{width:390,height:844},{inject:INJ,device:{hasTouch:true,isMobile:true}});const {browser,context,page,log}=r;
 await context.addInitScript(()=>{try{localStorage.removeItem('sb-ytsebzdykfeiiuxbdtvr-auth-token');localStorage.setItem('orb-cookie-consent','{"ads":false,"v":1}');document.cookie='orb_ref=p-6fbb723d; Path=/'}catch(e){}});
 await context.route(/auth\/v1\/(user|token)/,x=>x.fulfill({status:401,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{}'}));
 await page.goto('https://myorbuni.com/app/#start',{waitUntil:'domcontentloaded'});await page.waitForTimeout(5000);
 let n=0;const S=async t=>page.screenshot({path:path.join(OUT,String(++n).padStart(2,'0')+'-'+t+'.png')});
 await S('landing');
 await page.evaluate(()=>lpStartQuiz('test'));await page.waitForTimeout(900);await S('q1');
 for(let k=0;k<14;k++){const st=await page.evaluate(()=>{const b=document.getElementById('lp-quiz');if(!b)return'nobox';if(b.querySelector('#lpq-n'))return'contact';const o=b.querySelectorAll('.lpq-opt');if(!o.length)return'other';const multi=o[0].classList.contains('multi');o[Math.min(1,o.length-1)].click();if(multi){o[0].click();setTimeout(()=>{const nx=[...b.querySelectorAll('button')].find(x=>/Next/.test(x.textContent));nx&&nx.click()},100)}return 'q:'+(b.querySelector('h3')||{}).textContent});
  if(st==='contact'||st==='other'||st==='nobox'){console.log('stop at',st);break}console.log(st);await page.waitForTimeout(600)}
 await S('contact');
 await page.evaluate(()=>{const f=(i,v)=>{const e=document.getElementById(i);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};f('lpq-n','Test Student');f('lpq-p','+2348012345678');f('lpq-e','test.student@example.com');const c=document.getElementById('lpq-c');if(c){c.selectedIndex=1;c.dispatchEvent(new Event('change',{bubbles:true}))}const ok=document.getElementById('lpq-ok');if(ok)ok.checked=true});
 await S('contact-filled');
 await page.evaluate(()=>{const b=[...document.querySelectorAll('#lp-quiz button')].find(x=>/result|See|Show|Get/i.test(x.textContent));if(b)b.click()});await page.waitForTimeout(4000);
 await S('result');
 const btns=await page.evaluate(()=>[...document.querySelectorAll('#lp-quiz button,#lp-quiz a')].map(b=>b.textContent.trim().slice(0,60)));console.log('result buttons',btns);
 const clicked=await page.evaluate(()=>{const b=[...document.querySelectorAll('#lp-quiz button')].find(x=>/Start my application/i.test(x.textContent));if(b){b.scrollIntoView({block:'center'});b.click();return b.textContent.trim()}return null});console.log('clicked',clicked);
 await page.waitForTimeout(3500);await S('after-apply');
 const where=await page.evaluate(()=>({hash:location.hash,screen:(document.getElementById('acard')||{}).dataset&&document.getElementById('acard').dataset.screen,portal:!!(document.getElementById('portal')||{}).classList&&document.getElementById('portal').classList.contains('on'),title:document.title}));console.log('after apply',JSON.stringify(where));if(where.screen!=='student-up'||!clicked){console.error('✗ Start my application did not open Create your account');process.exitCode=1}else console.log('✓ assessment → result → Start my application → Create your account');
 console.log('errors',log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e)).slice(0,6));await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
