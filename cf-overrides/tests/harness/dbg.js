const {open}=require('./browser.js');
(async()=>{const {browser,page,log}=await open('student',{width:390,height:844});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForTimeout(9000);
 const r=await page.evaluate(()=>({shells:[...document.querySelectorAll('#portal .shell')].map(s=>s.id+':'+s.className),roles:window.OX&&Object.keys(OX.roles),xcfg:window.ORB_X,ox:!!document.getElementById('ox'),hash:location.hash,auth:document.getElementById('auth')&&getComputedStyle(document.getElementById('auth')).display,html:document.documentElement.className}));
 console.log(JSON.stringify(r));console.log(log.errors.filter(e=>!e.includes('Failed to load')).slice(0,10));await browser.close();})();
