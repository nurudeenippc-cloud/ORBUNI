/* Partner portal top and tabs (18 Dec 2026, owner: like Whop). On phones there is no top bar: "+" on the left, the myORBUNI pill in
   the middle, the photo and the bell on the right, nothing overlapping on any phone size. The tab bar is Overview, Students, Space,
   Earnings, More. Opening a chat hides the tab bar at once. The switcher and "+" sheets work. Money: an old wallet pass (phone asleep)
   is renewed before Pay opens, a fresh one is reused. Laptop keeps its section bar. Database and Whop mocked. Run with ORB_MIRROR. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const OUT=path.join(__dirname,'out','partner-top');fs.mkdirSync(OUT,{recursive:true});
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><script src="/assets/claude/brand.js?v=test"></script>';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
function ok(c,m){console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1}
const WHOP_MOCK=()=>{window.WhopElements=function(){const mk=n=>({create:(k,o)=>{const c=mk(k);c.mount=sel=>{const el=typeof sel==='string'?document.querySelector(sel):sel;if(el)el.innerHTML='<div style="padding:16px;border:1px dashed #f4b740;border-radius:12px;color:#f4b740">Whop '+k+'</div>';return c};return c},update:()=>{},destroy:()=>{},refresh:()=>{}});return {wallet:mk('wallet'),dashboard:mk('dashboard'),verifications:mk('verifications')}}};
async function run(vp,tag,opts){opts=opts||{};const phone=vp.width<900;
 const {browser,context,page,log}=await open('partner',vp,{inject:INJ,device:phone?{hasTouch:true,isMobile:true}:{}});
 await context.addInitScript(t=>{localStorage.setItem('p3-tour-v1','1');localStorage.setItem('oc-app-later',String(Date.now()));if(t)localStorage.setItem('orb-theme',t)},opts.theme||'');
 await context.addInitScript(WHOP_MOCK);
 const st={tokens:0,trace:[]};
 if(process.env.DBG){page.on('framenavigated',f=>{if(f===page.mainFrame())console.log('NAV',f.url())});page.on('console',m=>{const t=m.text();if(!/Download the React|preload/i.test(t))console.log('CON',t.slice(0,200))});page.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)))}
 if(process.env.DBG)await context.addInitScript(()=>{const t0=performance.now();new MutationObserver(()=>{const c=document.documentElement.className;if(!/ox-on/.test(c))console.log('HTMLCLS '+Math.round(performance.now()-t0)+' '+c.slice(0,200)+' hash='+location.hash)}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})});
 await context.route(/supabase\.co\/(rest|functions)\/v1\//,async r=>{const u=r.request().url();const J=o=>r.fulfill({status:200,headers:H,body:JSON.stringify(o)});
  if(/rpc\/(feed_for_you|my_welcome_gift)/.test(u)&&(st.slow=(st.slow||0)+1)<=2)await new Promise(x=>setTimeout(x,1500));
  if(/rpc\/feed_for_you/.test(u))return J([{id:'p1',title:'Scholarship deadlines for September 2027',body:'x',author_name:'Nurudeen Abdulkareem',images:[],created_at:new Date(Date.now()-3600e3).toISOString()},{id:'p2',title:'Welcome our new partners',body:'y',author_name:'Godfrey Emmanuel',images:[],created_at:new Date(Date.now()-86400e3).toISOString()}]);
  if(/functions\/v1\/partner-setup/.test(u)){const b=JSON.parse(r.request().postData()||'{}');if(b.action==='token'){st.tokens++;st.trace.push(await page.evaluate(()=>location.hash+' '+(new Error().stack||'').length).catch(()=>'?'));return J({ready:true,account_id:'biz_X',token:'tok'+st.tokens,caps:{send:true,search:true,links:true,convert:true,addMethod:true}})}if(b.action==='links')return J({links:[]});return J({ok:true})}
  return r.fallback()});
 await page.goto('https://myorbuni.com/app/#x/overview',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(3200);
 if(opts.theme)await page.evaluate(t=>document.documentElement.setAttribute('data-theme',t),opts.theme);
 await page.evaluate(()=>document.querySelectorAll('.oc-tip,#oc-push,#oc-app').forEach(e=>e.remove()));
 await page.screenshot({path:path.join(OUT,tag+'-1.png')});
 const sw=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);ok(sw,tag+': nothing sticks out sideways');
 if(phone){
  const g=await page.evaluate(()=>{const box=s=>{const e=document.querySelector(s);if(!e||getComputedStyle(e).display==='none')return null;const b=e.getBoundingClientRect();return {l:b.left,r:b.right,w:b.width}};const t=document.querySelector('.p3-top'),cs=getComputedStyle(t);
   return {bg:cs.backgroundColor,blur:cs.backdropFilter,plus:box('.p3-plus'),sw:(()=>{const e=document.querySelector('.p3-swt');if(!e)return null;const b=e.getBoundingClientRect();let l=b.left,r=b.right;e.querySelectorAll('*').forEach(c=>{const q=c.getBoundingClientRect();if(q.width){l=Math.min(l,q.left);r=Math.max(r,q.right)}});return {l,r,w:r-l,over:e.scrollWidth>e.clientWidth+1}})(),me:box('.p3-top .p3-me'),bell:box('.p3-top .p3-tr>.p3-ib[aria-label="Notifications"]'),search:box('.p3-top .p3-tr>.p3-ib[aria-label="Search"]'),logo:box('.p3-top .p3-logo'),iw:innerWidth,
    tabs:[...document.querySelectorAll('.ox-tabs a[data-id]')].map(a=>a.getAttribute('data-id'))}});
  ok(/rgba\(0, 0, 0, 0\)|transparent/.test(g.bg)&&!/blur/.test(g.blur||''),tag+': no bar behind the top pieces');
  ok(g.plus&&g.plus.l<24,tag+': "+" on the left');ok(g.sw&&Math.abs((g.sw.l+g.sw.r)/2-g.iw/2)<3,tag+': myORBUNI pill in the middle');
  ok(g.me&&g.bell&&g.me.l>g.iw/2&&g.bell.r<=g.iw-8,tag+': photo and bell on the right');
  ok(g.sw&&g.plus&&g.me&&g.sw.l>=g.plus.r+6&&g.sw.r<=g.me.l-6,tag+': the pieces do not touch ('+Math.round(g.sw.l-g.plus.r)+'px / '+Math.round(g.me.l-g.sw.r)+'px apart)');
  ok(!g.search&&!g.logo,tag+': no old logo bar or extra search');ok(g.sw&&!g.sw.over,tag+': the myORBUNI pill fits its word mark');
  await page.waitForTimeout(2600);const fc=await page.evaluate(()=>{const c=document.querySelector('.p3-feedc');return c&&+getComputedStyle(c).opacity>0.9?c.querySelectorAll('.p3-fp').length:-1});const gv=await page.evaluate(()=>{const c=document.querySelector('.p3-gift');return !c||+getComputedStyle(c).opacity>0.9});ok(gv,tag+': the welcome-gift card is visible, not a blank space');ok(fc===2,tag+': Overview shows the latest from myORBUNI, visible, no blank gap ('+fc+' posts)');
  ok(g.tabs.join(',')==='overview,students,spaces,wallet,more',tag+': tabs Overview, Students, Space, Earnings, More ('+g.tabs.join(',')+')');
  if(opts.full){
   await page.click('.p3-swt');await page.waitForTimeout(900);await page.screenshot({path:path.join(OUT,tag+'-2switcher.png')});
   const rows=await page.evaluate(()=>[...document.querySelectorAll('.p3-swx .oc-more-row b')].map(b=>b.textContent));ok(rows.length===7&&rows.includes('Feed'),tag+': switcher has 7 sections incl. Feed');
   await page.evaluate(()=>[...document.querySelectorAll('.p3-swx .oc-more-row')].find(x=>/Students/.test(x.textContent)).click());await page.waitForTimeout(1300);
   ok(await page.evaluate(()=>OX.cur==='students'),tag+': switcher opens Students');
   await page.click('.p3-plus');await page.waitForTimeout(900);await page.screenshot({path:path.join(OUT,tag+'-3create.png')});
   ok((await page.$$('.p3-sheetrows .oc-more-row')).length===5,tag+': "+" offers 5 quick actions');
   await page.evaluate(()=>OX.closeSheet(true));await page.waitForTimeout(500);
   await page.evaluate(()=>document.querySelector('.ox-tabs a[data-id="more"]').click());await page.waitForTimeout(1600);
   ok(await page.evaluate(()=>innerWidth>=700?OX.cur==='more'&&!!document.querySelector('.p3-hub2'):!document.querySelector('.p3-hub2')&&document.querySelectorAll('.p3-dr-r').length>25&&document.documentElement.classList.contains('pth-feeds-on')),tag+': More tab opens every tool');
   await page.screenshot({path:path.join(OUT,tag+'-4more.png')});await page.evaluate(()=>{if(innerWidth<700)OXTH.closeFeeds()});await page.waitForTimeout(600);
   // a chat open: the bar goes
   await page.evaluate(()=>document.documentElement.classList.add('oxm-on'));await page.waitForTimeout(100);
   ok(await page.evaluate(()=>getComputedStyle(document.querySelector('.ox-tabs')).display==='none'&&getComputedStyle(document.querySelector('.p3-top')).display==='none'),tag+': an open chat hides the tab bar at once');
   await page.evaluate(()=>document.documentElement.classList.remove('oxm-on'));
   // money: fresh pass reused, old pass renewed before Pay
   await page.evaluate(()=>OX.go('wallet','wallet'));await page.waitForTimeout(2600);const t0=st.tokens;
   const pickPay=async()=>{await page.waitForFunction(()=>{const w=[...document.querySelectorAll('.p3-ways')].pop();return w&&w.isConnected&&w.querySelector('button')},null,{timeout:8000}).catch(()=>{});return page.evaluate(()=>{const w=[...document.querySelectorAll('.p3-ways')].pop();const b=w&&w.querySelector('button[data-w="bank"]')||w&&w.querySelector('button');if(b)b.click();return !!b})};
   await page.evaluate(()=>{const real=Date.now.bind(Date),shift=45*60e3;window.__realNow=real;Date.now=()=>real()+shift;localStorage.setItem('orb-last-active',String(real()+shift))});
   await page.evaluate(()=>OXP3.pay());await page.waitForTimeout(800);const had=await pickPay();await page.waitForTimeout(1800);
   ok(had&&st.tokens===t0+1,tag+': after the phone slept, the pass is renewed before Pay opens ('+(st.tokens-t0)+' new)');
   await page.evaluate(()=>{Date.now=window.__realNow;OX.closeSheet(true)});await page.waitForTimeout(500);const t1=st.tokens;
   await page.evaluate(()=>OXP3.pay());await page.waitForTimeout(800);const had2=await pickPay();await page.waitForTimeout(1500);
   ok(had2&&st.tokens===t1,tag+': Pay straight after reuses the fresh pass ('+(st.tokens-t1)+' new, '+st.trace.slice(-3).join(' | ')+')');
   await page.screenshot({path:path.join(OUT,tag+'-5pay.png')});
  }
 }else{
  ok(await page.evaluate(()=>getComputedStyle(document.querySelector('.p3-nav')).display!=='none'&&getComputedStyle(document.querySelector('.p3-swt')).display==='none'),tag+': laptop keeps the section bar');
 }
 const tg=await page.evaluate(()=>{const l=document.createElement('label');l.className='p3-perm';l.innerHTML='<span><b>x</b></span><input type="checkbox"><i class="p3-sw"></i>';(document.querySelector('.ox-main,main')||document.body).appendChild(l);const c=getComputedStyle(l.querySelector('.p3-sw'));const r={d:c.display,p:c.position,w:c.width};l.remove();return r});
 ok(tg.d!=='none'&&tg.p!=='absolute'&&tg.w==='51px',tag+': team permission switches still show ('+JSON.stringify(tg)+')');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_|ViewTransition/i.test(e));ok(!errs.length,tag+': no JS errors'+(errs.length?' '+errs.slice(0,2).join(' | '):''));
 await browser.close()}
(async()=>{const O=process.env.ONLY;const R=run;run=(v,t,o)=>(!O||O===t)?R(v,t,o):null;
 await run({width:390,height:844},'iphone15',{full:true});
 await run({width:375,height:667},'iphone-se');
 await run({width:320,height:640},'small-android');
 await run({width:412,height:915},'pixel');
 await run({width:430,height:932},'iphone-pro-max',{theme:'light'});
 await run({width:820,height:1180},'ipad');
 await run({width:1440,height:900},'laptop');
})().catch(e=>{console.error(e);process.exit(1)});
