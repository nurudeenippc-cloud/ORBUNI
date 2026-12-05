const {open}=require('./browser.js');
(async()=>{const role=process.argv[2]||'student';const {browser,page,log}=await open(role,{width:390,height:844});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForTimeout(6000);
 await page.screenshot({path:__dirname+'/../shots/h-'+role+'.png'});
 const info=await page.evaluate(()=>({ox:!!document.getElementById('ox'),portalOn:document.getElementById('portal')?.className,screen:document.getElementById('acard')?.getAttribute('data-screen'),oxSec:window.OX&&OX.cur,role:window.OX&&OX.role,title:document.title}));
 console.log(JSON.stringify(info));console.log('errors',log.errors.slice(0,15));console.log('unknown',[...log.unknown]);console.log('rpc',[...log.rpc]);console.log('fn',[...log.fn]);
 await browser.close();})();
