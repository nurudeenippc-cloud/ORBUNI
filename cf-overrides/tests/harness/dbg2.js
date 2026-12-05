const {open}=require('./browser.js');
(async()=>{const {browser,context,page,log}=await open('student',{width:390,height:844});
 await page.addInitScript(()=>{window.__H=[];['pushState','replaceState'].forEach(k=>{const o=history[k];history[k]=function(s,t,u){window.__H.push(k+' '+u+' '+(new Error().stack.split('\n').slice(2,5).join(' | ')));return o.apply(this,arguments)}});
   window.addEventListener('hashchange',()=>window.__H.push('hash '+location.hash));
   const oo=window.fetch;});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForTimeout(8000);
 console.log((await page.evaluate(()=>window.__H)).join('\n').slice(0,3000));await browser.close();})();
