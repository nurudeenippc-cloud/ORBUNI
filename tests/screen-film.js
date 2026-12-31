/* Makes the film a test laptop "shares" in a meeting (tests/meet-bot.js, P.film): the partner portal on a laptop with made-up data, a mouse that moves, pages that scroll. 31 Dec 2026. Run with ORB_MIRROR, OUT=folder. */
const {open,waitOn}=require('./harness/browser.js');const fs=require('fs'),path=require('path');const OUT=process.env.OUT;
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><script src="/assets/claude/brand.js?v=test"></script>';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};const ONLY=process.env.STILL;
const D=864e5,ago=d=>new Date(Date.now()-d*D).toISOString();
const line=(r,n,by,st)=>({range:r,by,start:210,end:1284.5,pts:[...Array(n)].map((_,i)=>({t:Date.now()-(n-1-i)*st,v:i===n-1?1284.5:Math.round((210+i*(1074/(n-1))+(i%4-1.5)*38)*100)/100}))});
const LN={'1D':line('1D',25,'hour',36e5),'1W':line('1W',8,'day',D),'1M':line('1M',31,'day',D),'1Y':line('1Y',53,'week',7*D),ALL:line('ALL',14,'month',30*D)};
const mv=(id,kind,what,name,amount,d,o)=>Object.assign({id,of:id,kind,what,name,amount,at:ago(d),ready:null,note:'',status:'',local:null},o);
const ACT=[mv('p1','payment','Payment received','Amara Okafor',150,1,{note:'Application fee',local:{amount:235000,currency:'ngn'},ready:ago(-2)}),mv('t1','transfer','Transfer received','myORBUNI',620,3),mv('w1','withdrawal','Withdrawal','GTBank',-300,5,{status:'in_transit'}),mv('t2','transfer','Transfer sent','Fatima Zahra Al-Hassan Abdulkareem Consulting',-45.25,8),mv('d1','deposit','Money added','Money added',100,12),mv('r1','refund','Refund','Yusuf Bello',-80,14),mv('p2','payment','Payment received','Yusuf Bello',80,15),mv('p3','payment','Payment received','Chioma Eze',250,20),mv('p4','payment','Payment received','Ada',90,25),mv('w2','withdrawal','Withdrawal','GTBank',-120,40,{status:'completed'})];

(async()=>{process.env.DSF='1.5';const {browser,context,page}=await open('partner',{width:1280,height:720},{inject:INJ});
 await context.addInitScript(()=>{localStorage.setItem('p3-tour-v1','1');localStorage.setItem('oc-app-later',String(Date.now()));localStorage.setItem('orb-theme','dark')});
 await context.route(/supabase\.co\/(rest|functions)\/v1\//,async r=>{const u=r.request().url();const one=(r.request().headers()['accept']||'').includes('pgrst.object');const J=o=>r.fulfill({status:200,headers:H,body:JSON.stringify(o)});
  if(/\/partners\?/.test(u)){const ag={id:'10784d62-e176-463f-8841-14361c358028',agency_name:'Test Agency',status:'approved',whop_account_id:'biz_X'};return J(one?ag:[ag])}
  if(/rpc\/my_partner_plan/.test(u))return J({active:true,tier:'growth'});if(/functions\/v1\/partner-setup/.test(u)){const b=JSON.parse(r.request().postData()||'{}');
   if(b.action==='wallet')return J({ok:true,total:1284.5,hold:[{symbol:'USD',name:'US Dollar',units:1284.5,usd:1284.5,ready:1134.5,pending:150,held:0,days:[{date:ago(-2).slice(0,10),amount:150}]}],line:LN[b.range]||LN['1M'],act:ACT,fees:[],next:'',act_ok:true});
   if(b.action==='wallet_line')return J({ok:true,line:LN[b.range]});if(b.action==='wallet_moves')return J({ok:true,act:ACT,fees:[],next:''});if(b.action==='links')return J({links:[]});return J({ready:true,account_id:'biz_X',token:'t',caps:{send:true}})}return r.fallback()});
 await page.goto('https://myorbuni.com/app/#x/overview',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(3000);
 const clean=()=>page.evaluate(()=>document.querySelectorAll('.oc-tip,#oc-push,#oc-app').forEach(e=>e.remove()));
 let n=0,mx=900,my=420,T=0;const pad=async t=>{if(t-T>.05)await shot(t-T)};const list=[];
 await page.evaluate(()=>{const c=document.createElement('div');c.id='cur';c.innerHTML='<svg width="24" height="26" viewBox="0 0 22 24"><path d="M2 1v18l5-4.6 3.4 7.6 3.2-1.4-3.4-7.4H17z" fill="#fff" stroke="#000" stroke-width="1.4"/></svg>';c.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none';document.documentElement.appendChild(c)});
 const shot=async d=>{T+=d;const f=path.join(OUT,String(n++).padStart(4,'0')+'.jpg');await page.evaluate(([x,y])=>{document.getElementById('cur').style.transform='translate('+x+'px,'+y+'px)'},[mx,my]);await page.screenshot({path:f,type:'jpeg',quality:88});list.push("file '"+f+"'\nduration "+d)};
 const FR=1/12;const move=async(x,y,k)=>{const a=mx,b=my;for(let i=1;i<=k;i++){const e=1-Math.pow(1-i/k,3);mx=a+(x-a)*e;my=b+(y-b)*e;await shot(FR)}};
 const scroll=async(total,k)=>{for(let i=0;i<k;i++){await page.evaluate(d=>{let el=document.elementFromPoint(800,400);while(el&&!(el.scrollHeight>el.clientHeight+20&&/auto|scroll/.test(getComputedStyle(el).overflowY)))el=el.parentElement;(el||document.scrollingElement).scrollTop+=d},total/k);await shot(FR)}};
 const go=async s=>{await page.evaluate(s=>OX.go(s),s);await page.waitForTimeout(1500);await clean()};await clean();
 if(ONLY){for(const s of ['overview','students','progs','wallet']){await go(s);await shot(1)}await browser.close();return}
 /* in step with tests/voice/laptop.mp3: overview 5.8, students 18, programmes 24.5, earnings 30.4, end 46.2 + 6 quiet seconds */
 await shot(5);await move(760,380,8);await pad(9);await scroll(900,72);await pad(17);await move(140,240,10);
 await go('students');await pad(18.4);await move(720,400,10);await scroll(420,30);await pad(23.8);await move(140,240,8);
 await go('progs');await pad(24.9);await move(720,400,8);await scroll(700,40);await pad(29.6);await move(140,240,8);
 await go('wallet');await pad(30.8);await move(720,400,8);await scroll(500,48);await pad(38);await scroll(-500,30);await pad(52);
 fs.writeFileSync(path.join(OUT,'list.txt'),list.join('\n')+'\n'+list[list.length-1].split('\n')[0]+'\n');console.log('frames',n);await browser.close()})();
