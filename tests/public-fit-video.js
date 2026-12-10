/* Public pages on 10 devices (laptops, iPads, Android tablet, iPhones, Android phones), against the LIVE site:
   1. nothing sticks out past the screen edges (the "dangling" page that pans sideways on phones);
   2. every YouTube card plays inside its own card (the player fills that card, not the top of the page).
   Usage: node tests/public-fit-video.js [paths] [devices]   Exit code 1 on any failure. */
const {chromium,devices}=require('playwright');
const mob=(w,h,ua,dpr=3)=>({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:dpr,userAgent:ua});
const iUA=devices['iPhone 13'].userAgent,aUA=devices['Pixel 7'].userAgent,tUA=devices['iPad Pro 11'].userAgent;
const DEV={desk1280:{viewport:{width:1280,height:800}},desk1440:{viewport:{width:1440,height:900}},desk1920:{viewport:{width:1920,height:1080}},
 ipadP:mob(820,1180,tUA,2),ipadL:mob(1180,820,tUA,2),androidTab:mob(800,1280,aUA.replace(' Mobile',''),2),
 iphone13:devices['iPhone 13'],iphoneSE:mob(375,667,iUA,2),android360:mob(360,800,aUA),android412:mob(412,915,aUA,3.5)};
const pages=(process.argv[2]||'/universities/istanbul-okan-university/,/universities/yasar-university/,/articles/,/cities/izmir/,/team/').split(',');
const devs=(process.argv[3]||Object.keys(DEV).join(',')).split(',');
(async()=>{const b=await chromium.launch();let fails=0;
 for(const d of devs)for(const theme of ['dark','light']){const ctx=await b.newContext({...DEV[d],colorScheme:theme});
  await ctx.route(/cloudflareinsights|googlevideo|ggpht|gstatic|google\.com|doubleclick/,r=>r.abort());const p=await ctx.newPage();
  for(const u of pages){await p.goto('https://myorbuni.com'+u+'?t='+Date.now(),{waitUntil:'load'});await p.waitForTimeout(800);
   const ov=await p.evaluate(()=>{const W=innerWidth,n=[];for(const el of document.querySelectorAll('body *')){const r=el.getBoundingClientRect();if(!r.width||getComputedStyle(el).position==='fixed')continue;if(r.right>W+1||r.left<-1){let h=false;for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){if(/hidden|clip|auto|scroll/.test(getComputedStyle(a).overflowX)){h=true;break}}if(!h)n.push(el.tagName+'.'+el.className)}}return {n,sw:document.documentElement.scrollWidth,W}});
   const res=[];const cnt=await p.locator('.yt-lite').count();
   for(let k=0;k<cnt;k++){const el=p.locator('.yt-lite').first();await el.scrollIntoViewIfNeeded();await el.evaluate(e=>e.parentElement.setAttribute('data-t','1'));await el.click();await p.waitForTimeout(400);
    const off=await p.evaluate(()=>{const c=document.querySelector('[data-t]');c.removeAttribute('data-t');const f=c.querySelector('iframe');if(!f)return null;const r=f.getBoundingClientRect(),q=c.getBoundingClientRect();return [r.x-q.x,r.y-q.y,r.width-q.width,r.height-q.height].map(Math.round)});
    res.push(off&&off.every(v=>Math.abs(v)<3)?'ok':'OUTSIDE CARD '+JSON.stringify(off))}
   const bad=ov.n.length||ov.sw>ov.W||res.some(r=>r!=='ok');if(bad)fails++;
   console.log((bad?'FAIL ':'ok   ')+d+'/'+theme+' '+u+(ov.n.length?' sticks out: '+ov.n.slice(0,3).join(', '):'')+(cnt?' videos: '+res.join(' '):''))}
  await ctx.close()}
 await b.close();console.log(fails?fails+' failures':'all passed');process.exit(fails?1:0)})();
