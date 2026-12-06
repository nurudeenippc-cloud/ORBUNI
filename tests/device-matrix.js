/* Every section of every portal (student, team, partner) at phone, tablet, laptop and desktop size, dark and light.
   Fails on: the new portal not starting, JS errors, the page scrolling sideways, content sticking out, broken images,
   empty avatar circles. Screenshots go to tests/out/ (uploaded by CI). Usage: node tests/device-matrix.js [roles] [themes] */
const {open}=require('./harness/browser.js');const fs=require('fs'),path=require('path');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js"></script>':'';
const VPS=[['phone',390,844],['tablet',768,1024],['laptop',1366,768],['desktop',1440,900]];
const roles=(process.argv[2]||'student,admin,partner').split(','),themes=(process.argv[3]||'dark,light').split(',');
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const IGNORE=/Failed to load resource|WebSocket|net::ERR|ERR_BLOCKED|turnstile|challenges\.cloudflare/i;
(async()=>{const report=[];
 for(const theme of themes)for(const role of roles)for(const [vn,w,h] of VPS){
  const {browser,context,page,log}=await open(role,{width:w,height:h},{inject:INJ});
  await context.addInitScript(([t])=>{try{localStorage.setItem('orb-tour-done','1');if(t==='light')localStorage.setItem('th7','light')}catch(e){}},[theme]);
  const t0=Date.now();await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});const tDom=Date.now()-t0;
  let tBoot=-1;try{await page.waitForFunction(()=>document.documentElement.classList.contains('ox-on'),null,{timeout:60000});tBoot=Date.now()-t0}catch(e){}
  console.log('start-up '+[theme,role,vn].join('/')+': page '+tDom+'ms, portal '+(tBoot<0?'never (60s)':tBoot+'ms')+(log.slow.length?'\n  slow/failed: '+log.slow.slice(0,12).join('\n               '):''));
  if(tBoot>12000)report.push({theme,role,vn,sec:'start-up',issues:['portal took '+tBoot+'ms to start (old screen shows at 12s)']});
  try{if(tBoot<0)throw 0}
  catch(e){await page.screenshot({path:`${OUT}/FAIL-${theme}-${role}-${vn}-boot.png`});const st=await page.evaluate(()=>{const o={cls:document.documentElement.className.slice(0,160),ox:!!window.OX,el:!!(window.OX&&OX.el),stall:!!document.getElementById('orb-stall'),shell:[...document.querySelectorAll('[id^=sh-].on')].map(x=>x.id).join(','),hash:location.hash};try{o.me=!!OX.me()}catch(e){}try{o.prof=!!orbX.prof()}catch(e){}try{o.roles=Object.keys(OX.roles||{}).join('|')}catch(e){}try{o.flags=JSON.stringify(window.ORB_X)}catch(e){}return o}).catch(()=>({}));console.log('BOOT FAIL '+[theme,role,vn].join('/')+' state='+JSON.stringify(st)+'\n  csp='+(log.csp||'?')+'\n  errors='+JSON.stringify(log.errors.slice(0,6)));report.push({theme,role,vn,sec:'boot',issues:['new portal did not start: '+(log.errors.filter(x=>!IGNORE.test(x))[0]||'no error logged')]});await browser.close();continue}
  await page.waitForTimeout(2500);
  if(theme==='light')await page.evaluate(()=>{try{th7Set('light')}catch(e){document.documentElement.setAttribute('data-theme','light')}});
  const secs=await page.evaluate(()=>(OX.R&&OX.R.sections||[]).map(s=>s.id).filter(id=>!/^(c|m)$/.test(id)));
  for(const sec of secs){const e0=log.errors.length;
   await page.evaluate(id=>{try{OX.closeSheet&&OX.closeSheet(true)}catch(e){}try{OX.go(id)}catch(e){}},sec);await page.waitForTimeout(1800);
   const iss=await page.evaluate(()=>{const iss=[],W=innerWidth,se=document.scrollingElement;
    if(se.scrollWidth>W+2)iss.push('page scrolls sideways ('+se.scrollWidth+'px > '+W+'px)');
    let wide=0;document.querySelectorAll('#ox *').forEach(el=>{const b=el.getBoundingClientRect();if(!b.width||b.right<=W+4||getComputedStyle(el).position==='fixed')return;let p=el.parentElement,clip=false;while(p&&p!==document.body){const o=getComputedStyle(p).overflowX;if(o!=='visible'){clip=true;break}p=p.parentElement}if(!clip)wide++});
    if(wide)iss.push(wide+' elements stick out on the right');
    const bad=[...document.querySelectorAll('#ox img')].filter(i=>i.complete&&i.naturalWidth===0&&i.offsetWidth>0&&!/^data:/.test(i.src)).map(i=>new URL(i.currentSrc||i.src).pathname);
    if(bad.length)iss.push(bad.length+' broken images: '+bad.slice(0,2).join(', '));
    const empty=[...document.querySelectorAll('#ox .ox-av, #ox .fx-av')].filter(a=>a.offsetWidth>0&&!a.classList.contains('pic')&&!(a.textContent||'').trim()&&!a.querySelector('img,svg:not(.ox-orb)')).length;
    if(empty)iss.push(empty+' empty avatar circles');return iss});
   const errs=log.errors.slice(e0).filter(x=>!IGNORE.test(x));if(errs.length)iss.push('JS error: '+errs[0]);
   const shot=`${OUT}/${iss.length?'FAIL-':''}${theme}-${role}-${vn}-${sec}.png`;await page.screenshot({path:shot});
   report.push({theme,role,vn,sec,issues:iss});}
  await browser.close();}
 fs.writeFileSync(path.join(OUT,'matrix-report.json'),JSON.stringify(report,null,1));
 const bad=report.filter(x=>x.issues.length);
 console.log('Checked '+report.length+' screens ('+roles.join(', ')+' × phone/tablet/laptop/desktop × '+themes.join('/')+'). Problems: '+bad.length);
 bad.forEach(x=>console.log('  ✗ '+[x.theme,x.role,x.vn,x.sec].join(' / ')+': '+x.issues.join('; ')));
 process.exit(bad.length?1:0);})().catch(e=>{console.error(e);process.exit(1)});
