const {open}=require('./browser.js');const fs=require('fs'),path=require('path');
const role=process.argv[2]||'student',vw=+(process.argv[3]||390),vh=+(process.argv[4]||844),tag=process.argv[5]||(role+'-'+vw),maxClicks=+(process.argv[6]||60);
const OUT=path.join(__dirname,'..','audit',tag);fs.mkdirSync(OUT,{recursive:true});
const SKIP=/sign out|log ?out|delete my account|leave (the )?(group|channel)|end call|end meeting/i;
(async()=>{const {browser,page,log}=await open(role,{width:vw,height:vh},{device:vw<700?{isMobile:true,hasTouch:true}:{}});
 page.on('dialog',d=>d.accept().catch(()=>{}));
 await page.addInitScript(()=>{window.open=function(u){(window.__opened=window.__opened||[]).push(String(u));return null}});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.OX&&OX.el&&OX.role,null,{timeout:30000}).catch(()=>{});await page.waitForTimeout(2500);
 const secs=await page.evaluate(()=>{const R=OX.roles[OX.role];return R?R.sections.map(s=>({id:s.id,label:s.label||s.t||s.id})):[]});
 const report={role,vw,sections:[],errorsAtLoad:log.errors.filter(e=>!/websocket|Failed to load/i.test(e))};
 for(const s of secs){const sec={id:s.id,label:s.label,clickables:0,tested:0,dead:[],errors:[],overflow:false,opened:[],small:[]};
  const go=async()=>{await page.evaluate(id=>{try{OX.closeSheet&&OX.closeSheet()}catch(e){};document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}});OX.go(id)},s.id);await page.waitForTimeout(900);};
  try{await go();}catch(e){sec.errors.push('go: '+e.message.slice(0,120));report.sections.push(sec);continue}
  await page.screenshot({path:path.join(OUT,s.id+'.png'),fullPage:false});
  const info=await page.evaluate(()=>{const root=document.getElementById('ox');const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>2&&r.height>2&&cs.visibility!=='hidden'&&cs.display!=='none'&&r.bottom>0&&r.top<innerHeight*6};
   const els=[...root.querySelectorAll('button,a[href],[onclick],[role=button],[role=tab],summary,label[for],input[type=checkbox]')].filter(vis);
   const lab=e=>((e.getAttribute('aria-label')||e.innerText||e.title||e.value||e.getAttribute('href')||'')+'').replace(/\s+/g,' ').trim().slice(0,50);
   return {n:els.length,labels:els.map(lab),overflow:document.documentElement.scrollWidth>innerWidth+2,
    small:els.filter(e=>{const r=e.getBoundingClientRect();return (e.tagName==='BUTTON'||e.getAttribute('role')==='button')&&(r.height<30||r.width<30)&&lab(e)}).map(e=>lab(e)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)).slice(0,10)}});
  sec.clickables=info.n;sec.overflow=info.overflow;sec.small=info.small;
  const errBefore=log.errors.length;
  for(let i=0;i<Math.min(info.n,maxClicks);i++){const L=info.labels[i]||'';if(SKIP.test(L))continue;
   try{await go();
    const res=await page.evaluate(async i=>{const root=document.getElementById('ox');const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>2&&r.height>2&&cs.visibility!=='hidden'&&cs.display!=='none'&&r.bottom>0&&r.top<innerHeight*6};
     const els=[...root.querySelectorAll('button,a[href],[onclick],[role=button],[role=tab],summary,label[for],input[type=checkbox]')].filter(vis);const e=els[i];if(!e)return {skip:1};
     const href=e.getAttribute('href')||'';if(e.tagName==='A'&&href&&!/^#|^javascript/i.test(href)){return {link:href,target:e.target}}
     const snap=()=>document.body.innerHTML.length+'|'+location.hash+'|'+document.querySelectorAll('dialog[open],.on,.open,.show,[aria-expanded=true],[aria-selected=true],:checked').length+'|'+(document.activeElement&&document.activeElement.id)+'|'+(window.__opened||[]).length+'|'+root.innerText.length;
     const b=snap();e.scrollIntoView({block:'center'});e.click();await new Promise(r=>setTimeout(r,700));const a=snap();return {changed:a!==b,disabled:e.disabled}},i);
    sec.tested++;
    if(res.link){if(!/^(https?:|mailto:|tel:|\/)/.test(res.link))sec.dead.push(L+' -> odd link '+res.link);continue}
    if(res.skip)continue;
    if(!res.changed&&!res.disabled)sec.dead.push(L||('(unlabelled #'+i+')'));
   }catch(e){sec.errors.push((L||i)+': '+e.message.slice(0,100))}}
  sec.errors.push(...log.errors.slice(errBefore).filter(e=>!/websocket|Failed to load/i.test(e)).slice(0,8));
  sec.opened=(await page.evaluate(()=>window.__opened||[])).slice(-5);
  report.sections.push(sec);process.stdout.write(s.id+':'+sec.tested+'/'+sec.clickables+' dead='+sec.dead.length+' err='+sec.errors.length+'\n');}
 report.unknownTables=[...log.unknown];report.rpcs=[...log.rpc];report.fns=[...log.fn];
 fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify(report,null,1));await browser.close();})();
