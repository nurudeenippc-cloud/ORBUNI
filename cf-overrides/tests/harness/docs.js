const {open}=require('./browser.js');const path=require('path'),fs=require('fs');
const INJ='<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js"></script>';
const DEV={iphone:{vp:{width:390,height:844},dev:{isMobile:true,hasTouch:true,deviceScaleFactor:2}},android:{vp:{width:412,height:915},dev:{isMobile:true,hasTouch:true,deviceScaleFactor:2}},tablet:{vp:{width:820,height:1180},dev:{isMobile:true,hasTouch:true}},laptop:{vp:{width:1440,height:900},dev:{}}};
const PDF=path.join(__dirname,'test-passport.pdf');
if(!fs.existsSync(PDF))fs.writeFileSync(PDF,'%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
(async()=>{const d=process.argv[2]||'iphone',th=process.argv[3]||'dark';const D=DEV[d];
 const {browser,context,page,log}=await open('student',D.vp,{device:D.dev,inject:INJ});
 const reqs=[];page.on('request',r=>{const u=r.url();if(/storage\/v1|rest\/v1\/documents/.test(u)&&r.method()!=='GET')reqs.push(r.method()+' '+u.replace(/^https:\/\/[^/]+/,'').slice(0,90))});
 await context.addInitScript(t=>{localStorage.setItem('orb-theme',t)},th);await page.emulateMedia({colorScheme:th});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.OX&&OX.el,null,{timeout:30000});
 await page.evaluate(()=>OX.go('library'));await page.waitForTimeout(2500);
 const S=n=>page.screenshot({path:path.join(__dirname,'..','shots','doc-'+d+'-'+th+'-'+n+'.png')});await S('1-library');
 const inputs=await page.$$('#ox input[type=file]');const btns=await page.evaluate(()=>[...document.querySelectorAll('#ox button,#ox [role=button],#ox label')].filter(b=>b.offsetParent).map(b=>(b.innerText||b.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,40));
 const R={inputs:inputs.length,buttons:btns};
 // press the first upload-type button and catch the file chooser
 const target=await page.evaluateHandle(()=>[...document.querySelectorAll('#ox button,#ox [role=button],#ox label,#ox a')].find(b=>b.offsetParent&&/upload|add|choose/i.test(b.innerText||b.getAttribute('aria-label')||'')));
 let chooser=null;try{[chooser]=await Promise.all([page.waitForEvent('filechooser',{timeout:5000}),target.asElement().click()]);}catch(e){R.chooserErr=e.message.slice(0,80)}
 await page.waitForTimeout(800);await S('2-after-tap');
 if(!chooser){const btn=await page.evaluateHandle(()=>[...document.querySelectorAll('#ox-sheet button,#ox-sheet label')].find(b=>/choose a file/i.test(b.innerText||'')));try{[chooser]=await Promise.all([page.waitForEvent('filechooser',{timeout:6000}),btn.asElement().click()]);}catch(e){R.chooser2=e.message.slice(0,80)}}
 if(chooser){await chooser.setFiles(PDF);R.chose=true;}
 await page.waitForTimeout(3000);await S('3-uploaded');
 R.requests=reqs;R.writes=log.writes;R.toast=await page.evaluate(()=>[...document.querySelectorAll('.ox-toast,.toast,[role=status]')].map(t=>t.innerText).filter(Boolean).join(' | '));
 R.errors=log.errors.filter(e=>!/websocket|Failed to load/i.test(e));
 console.log(JSON.stringify(R,null,1));await browser.close();})();
