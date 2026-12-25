/* "It should fit it all. Laptop, phone, tablet, everything" (owner, 25 Dec 2026). Every section of a portal on every width from the smallest phone to a big screen, with the
   clock and the home bar of the real device. On each: nothing under the clock, no sideways scroll, no word broken in the middle, no words cut off, no button half outside.
   ROLE=student|admin|partner PART=1/2 TH=light WORST=1 ONLY=home,more SIZES=320,820 node tests/fits.js */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');const OUT=path.join(__dirname,'out','fits');fs.mkdirSync(OUT,{recursive:true});
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><script src="/assets/claude/brand.js?v=test"></script>';
const R=process.env.ROLE||'student',TH=process.env.TH||'dark';
/* width, height, clock, home bar */
let SZ=[[320,568,20,0],[360,740,30,20],[393,852,59,34],[440,956,62,34],[600,960,30,20],[744,1133,24,20],[820,1180,24,20],[1024,1366,24,20],[1180,820,24,20],[1366,768,0,0],[1920,1080,0,0]];
if(process.env.SIZES)SZ=SZ.filter(s=>process.env.SIZES.split(',').includes(String(s[0])));
const SEC={student:'home,journey,spaces,library,more,unis,market,housing,feed,refer,account,help,communities,scholarships',admin:'home,leads,apps,students,docs,spaces,alerts,finance,market,settings,more,progs,studio,wallet,teampay',partner:'home,overview,students,updates,wallet,spaces,apps,progs,market,settings,more,ai'}[R].split(',');
let L=process.env.ONLY?process.env.ONLY.split(','):SEC;if(process.env.PART){const [i,n]=process.env.PART.split('/').map(Number);L=L.filter((_,k)=>k%n===i-1)}
(async()=>{const {browser,context,page:p}=await open(R,{width:440,height:956},{inject:INJ,device:{hasTouch:true,isMobile:true}});let bad=0,n=0;const err=[];p.on('pageerror',e=>err.push(e.message.slice(0,140)));
 await context.addInitScript(th=>{for(const k of['oc-app-later','oc-push-ask'])localStorage.setItem(k,String(Date.now()));for(const k of['orb-theme','ox-theme'])localStorage.setItem(k,th);for(const k of['orb-push-asked','orb-tour-done','p3-tour-v1'])localStorage.setItem(k,'1')},TH);
 const c=await context.newCDPSession(p);await p.goto('https://myorbuni.com/app/#x/home',{waitUntil:'domcontentloaded'});await waitOn(p,25000);await p.waitForTimeout(2200);
 for(const s of L){const there=await p.evaluate(s=>!!(OX.R&&OX.R.byId&&OX.R.byId[s]),s);if(!there&&!/^(more|account|help|communities)$/.test(s))continue;
  for(const [w,h,top,bot] of SZ){await p.setViewportSize({width:w,height:h});await c.send('Emulation.setSafeAreaInsetsOverride',{insets:{top,bottom:bot}});await p.evaluate(s=>{document.querySelectorAll('.oc-tip,#oc-push,#oc-app').forEach(e=>e.remove());OX.go(s);scrollTo(0,0)},s);await p.waitForTimeout(w===SZ[0][0]?1300:520);n++;
   const o=await p.evaluate(([top])=>{const out=[],seen=new Set(),nm=e=>{const k=(e.closest('[class]')||e);return '«'+(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,26)+'» .'+String(k.className.baseVal??k.className).split(' ').slice(0,2).join('.')},add=(k,e)=>{const m=k+' '+nm(e);if(!seen.has(m)){seen.add(m);out.push(m)}};
    if(document.documentElement.scrollWidth>innerWidth+1)out.push('moves sideways by '+(document.documentElement.scrollWidth-innerWidth));
    const V=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true}),hit=(e,x,y)=>{const m=x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&document.elementFromPoint(x,y);return m&&(m===e||e.contains(m)||m.contains(e))};
    const rootEl=document.getElementById('ox')||document.body;
    for(const e of rootEl.querySelectorAll('button,a,input,h1,h2,h3,b,span,p,small,label,dt,dd,li,em,strong')){if(!V(e))continue;const r=e.getBoundingClientRect();if(r.width<3||r.height<3||r.right<=0||r.left>=innerWidth||r.bottom<=0||r.top>=innerHeight)continue;const st=getComputedStyle(e);
     const own=[...e.childNodes].filter(t=>t.nodeType===3&&t.data.trim());
     if(top&&r.top<top-1&&r.bottom>top+2&&(own.length||e.tagName==='INPUT'||(e.tagName==='BUTTON'&&e.querySelector('svg')))&&hit(e,r.left+r.width/2,Math.min(r.bottom-1,top+2)))add('cut by the clock',e);
     else if(top&&r.bottom<=top+2&&r.top>=0&&own.length&&e.matches('h1,h2,button,a,p,b'))add('lost under the clock',e);
     if(own.length&&!e.closest('svg,[aria-hidden=true]')){
      if(st.overflowX!=='visible'&&st.textOverflow!=='ellipsis'&&e.scrollWidth>e.clientWidth+2&&st.overflowX==='hidden'&&st.display!=='inline')add('words cut',e);
      for(const t of own){const re=/[^\s\u200b\-\/@._]+/g;let m;while((m=re.exec(t.data))){if(m[0].length<3||m[0].length>18)continue;const g=document.createRange();g.setStart(t,m.index);g.setEnd(t,m.index+m[0].length);const q=[...g.getClientRects()].filter(a=>a.width>1);if(q.length>1&&Math.abs(q[0].top-q[q.length-1].top)>6){add('broken word "'+m[0]+'"',e);break}}}}
     if(e.matches('button,a')&&hit(e,Math.min(innerWidth-2,Math.max(2,r.left+r.width/2)),r.top+r.height/2)){let q=e.parentElement,sc=false;while(q&&q!==document.documentElement){const k=getComputedStyle(q);if(k.transform!=='none'||/auto|scroll|hidden|clip/.test(k.overflowX)&&q.scrollWidth>q.clientWidth+3){sc=true;break}q=q.parentElement}if(!sc&&(r.right>innerWidth+3||r.left<-3))add('half outside',e)}}
    return out.slice(0,6)},[top]);
   if(o.length){bad++;console.log(`✗ ${R} ${s} ${w}: `+o.join(' | '));await p.screenshot({path:path.join(OUT,`${R}-${s}-${w}-${TH}.png`)})}else if(process.env.SHOT)await p.screenshot({path:path.join(OUT,`${R}-${s}-${w}-${TH}.png`)})}}
 if(err.length){bad++;console.log('✗ errors '+[...new Set(err)].slice(0,3).join(' | '))}
 console.log((bad?'✗ ':'✓ ')+R+' '+TH+' '+L.join(',')+': '+(n-bad)+' of '+n+' fit');await browser.close();process.exit(bad?1:0)})().catch(e=>{console.log('✗ '+e.message.slice(0,300));process.exit(1)});
