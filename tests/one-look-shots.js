/* One picture of every page of a portal, for looking at them side by side. Usage: ROLE=admin|student|partner W=390 THEME=dark */
const { open, waitOn } = require('./harness/browser.js');
const INJ = '<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>';
const W=+(process.env.W||390), role=process.env.ROLE||'student', th=process.env.THEME||'dark', tag=role+W+th;
const SEC={student:['home','journey','space','library','unis','market','refer'],admin:['home','students','docs','apps','manage','settings','spaces','market'],partner:['overview','students','updates','wallet','spaces','progs','market','you']}[role];
(async()=>{const{browser,context,page:p}=await open(role,{width:W,height:W<700?844:1112},{inject:INJ,device:{hasTouch:true,isMobile:true}});
await context.addInitScript(t=>{for(const k of['orb-push-asked','orb-tour-done','p3-tour-v1'])localStorage.setItem(k,'1');localStorage.setItem('oc-app-later',String(Date.now()));localStorage.setItem('ox-theme',t);localStorage.setItem('orb-theme',t)},th);
await p.goto('https://myorbuni.com/app/#x/home',{waitUntil:'domcontentloaded'});await waitOn(p,25000);await p.waitForTimeout(1200);
for(const s of SEC){await p.evaluate(async s=>{OX.go(s);await new Promise(r=>setTimeout(r,1100));document.querySelectorAll('#oc-push,.oc-tip').forEach(x=>x.remove())},s);
await p.screenshot({path:'/home/user/ORBUNI/tests/out/ol-'+tag+'-'+s+'.png'});
if(process.env.CLS)console.log(s,await p.evaluate(()=>[...document.querySelectorAll('#ox-col h1,#ox-col h2,#ox-col h3')].filter(e=>e.offsetWidth).map(e=>{const c=getComputedStyle(e);return e.tagName+'.'+e.className+'<'+e.parentElement.className+'> '+c.fontSize+'/'+c.fontWeight+' '+e.textContent.trim().slice(0,18)}).join('\n   ')))}
await browser.close()})().catch(e=>{console.log('✗ '+e.message);process.exit(1)});
