/* Whatever comes up from below, the page behind stays where it is and keeps its size (owner, 24 Dec 2026). Every frame is measured while things open and close.
   ONLY=student|partner|admin W=390 */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');const OUT=path.join(__dirname,'out','squeeze');fs.mkdirSync(OUT,{recursive:true});
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/agreement.js?v=test"></script><script src="/assets/claude/student.js?v=test"></script>';
const roles=process.env.ONLY?[process.env.ONLY]:['student','partner','admin'],W=+(process.env.W||390),m=W<1000,TH=process.env.THEME||(m?'light':'dark');let bad=0;
if(!m)process.env.BARS='1';
(async()=>{for(const role of roles){const ok=(c,t)=>{console.log((c?'✓ ':'✗ ')+role+' '+W+': '+t);if(!c)bad++};
 const {browser,context,page:p,log}=await open(role,{width:W,height:m?844:800},{inject:INJ,device:{hasTouch:m,isMobile:m}});
 await context.addInitScript(t=>{localStorage.setItem('orb-theme',t);for(const k of ['orb-push-asked','orb-tour-done','p3-tour-v1'])localStorage.setItem(k,'1');localStorage.setItem('oc-push-ask',String(Date.now()));localStorage.setItem('oc-app-later',String(Date.now()))},TH);
 await p.goto('https://myorbuni.com/app/#x/home',{waitUntil:'domcontentloaded'});await waitOn(p,25000);await p.waitForTimeout(3000);
 await p.evaluate(()=>{document.querySelectorAll('.oc-tip,#oc-push,#oc-app,#p3-tour').forEach(e=>e.remove());
  window.__watch=(fn,ms)=>new Promise(done=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>30&&r.height>12&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
   const top=[document.getElementById('ox')].concat([...document.querySelectorAll('#ox h1,#ox h2,#ox .ox-h b,#ox .ox-main,#ox .ox-rail a,#ox .om-tabbar button,#ox .ox-tabbar button,#ox .ox-tabbar a,#ox [class*=card],#ox .ox-ib')].filter(vis).slice(0,40));
   const a=top.map(e=>e.getBoundingClientRect());let worst=0,who='';const t0=performance.now();fn();
   (function f(){top.forEach((e,i)=>{if(!e.isConnected)return;const r=e.getBoundingClientRect();if(!r.width)return;/* X-like: only its size and its sideways place; the page's own content may still be loading below */
     const d=Math.max(Math.abs(r.width-a[i].width),Math.abs(r.left-a[i].left),i?0:Math.abs(r.top-a[i].top));if(d>worst){worst=d;who=(e.id?'#'+e.id:e.className||e.tagName)+' '+Math.round(a[i].left)+','+Math.round(a[i].width)+' > '+Math.round(r.left)+','+Math.round(r.width)}});
    const c=getComputedStyle(document.getElementById('ox'));if(c.borderTopLeftRadius!=='0px'&&worst<9){worst=9;who='round corners '+c.borderTopLeftRadius}if(c.transform!=='none'&&!/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(c.transform)&&worst<9){worst=9;who='transform '+c.transform}
    if(performance.now()-t0<ms)requestAnimationFrame(f);else done({worst:Math.round(worst*10)/10,who})})()})});
 const T=[['a plain sheet',"OX.sheet('<p style=\"height:300px\">x</p>',{title:'Test'})","OX.closeSheet()"],['the account window',"(document.querySelector('#ox .ox-av,#ox [aria-label*=ccount],#ox .sm-top button')||{click(){}}).click()","OX.closeSheet&&OX.closeSheet();history.state&&history.state.ox&&history.back()"]];
 if(role==='student')T.push(['paying',"OXS.pay&&OXS.pay()","OX.closeSheet()"],['adding a document',"OXS.upload&&OXS.upload('passport')","OX.closeSheet()"],['choosing a programme',"OXS.choices()","OX.closeSheet()"]);
 if(role==='partner')T.push(['writing a post',"OX.compose&&OX.compose()","OX.closeSheet()"]);
 T.push(['a big moment',"OXN.demo({id:'11111111-0000-4000-8000-000000000002',kind:'offer',title:'Kwame Mensah: offer',body:'x',entity_type:'application',payload:{milestone:'offer_received'},created_at:new Date().toISOString()})","OXN.close()"]);
 T.push(['checkout behind (depth)',"window.ORBF&&0;document.documentElement.classList.add('of-depth')","document.documentElement.classList.remove('of-depth')"]);
 for(const y of [0,320])for(const [n,o,c] of T){await p.evaluate(()=>{OX.go('home')});await p.waitForTimeout(700);await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(500);
  const isPage=/account/.test(n);const r=await p.evaluate(([o])=>__watch(()=>{(0,eval)('0');},1).then(()=>0).catch(()=>1),[o]).catch(()=>1);
  const a=await p.evaluate(o=>__watch(new Function(o),900),o).catch(e=>({worst:99,who:String(e.message).slice(0,120)}));if(n==='a plain sheet'&&y)await p.screenshot({path:path.join(OUT,role+W+'.png')});
  const sheet=await p.evaluate(()=>!!document.querySelector('.om-sheetwrap.on'));if(isPage&&!sheet&&a.worst>1){ok(true,n+': opens as a side menu or page, not measured');await p.evaluate(()=>{history.back()});await p.waitForTimeout(700);continue}
  const b=await p.evaluate(o=>__watch(new Function(o),900),c).catch(e=>({worst:99,who:String(e.message).slice(0,120)}));
  ok(a.worst<=1&&b.worst<=1,n+(y?' (scrolled)':'')+(a.worst<=1&&b.worst<=1?': the page stays still':': opening moved '+a.worst+' px ['+a.who+'], closing '+b.worst+' px ['+b.who+']'));const at=await p.evaluate(()=>Math.round(scrollY));if(y)ok(Math.abs(at-y)<=2||at<y&&at===await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight),n+': same place after closing ('+at+')')}
 const pe=log.errors.filter(e=>/^PAGEERR/.test(e));ok(!pe.length,'no errors '+(pe[0]||''));await browser.close()}process.exit(bad?1:0)})().catch(e=>{console.log('✗ '+String(e.message).slice(0,300));process.exit(1)});
