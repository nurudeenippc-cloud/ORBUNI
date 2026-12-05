const {open}=require('./browser.js');
(async()=>{const role=process.argv[2]||'student';const {browser,page}=await open(role,{width:390,height:844},{device:{isMobile:true,hasTouch:true}});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.OX&&OX.el,null,{timeout:30000}).catch(()=>{});
 for(const s of (process.argv[3]||'home').split(',')){await page.evaluate(s=>OX.go(s),s);await page.waitForTimeout(1500);await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,150))}})}
 const ext=await page.evaluate(()=>[...document.querySelectorAll('img')].map(i=>i.getAttribute('src')).concat([...document.querySelectorAll('*')].map(e=>getComputedStyle(e).backgroundImage).filter(b=>b&&b!=='none')).filter(Boolean));
 console.log(JSON.stringify([...(global.__IMGS||[])]));console.log(JSON.stringify([...new Set(ext)].filter(s=>!s.startsWith('data:')).slice(0,60)));await browser.close();})();
