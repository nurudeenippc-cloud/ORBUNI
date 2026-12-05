const {open}=require('./browser.js');const path=require('path');
const role=process.argv[2]||'student',sec=process.argv[3]||'home',vw=+(process.argv[4]||390),vh=+(process.argv[5]||844),out=process.argv[6]||'th';
(async()=>{for(const th of ['dark','light']){const {browser,context,page}=await open(role,{width:vw,height:vh},{device:vw<700?{isMobile:true,hasTouch:true}:{}});
 await context.addInitScript(t=>{localStorage.setItem('orb-theme',t)},th);
 await page.emulateMedia({colorScheme:th});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.OX&&OX.el,null,{timeout:30000}).catch(()=>{});
 await page.evaluate(s=>OX.go(s),sec);await page.waitForTimeout(2500);
 await page.screenshot({path:path.join(__dirname,'..','shots',out+'-'+sec+'-'+th+'.png'),fullPage:true});
 await browser.close();}})();
