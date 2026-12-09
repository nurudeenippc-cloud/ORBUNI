/* Swipe to pay / sign: the checkout's confirm button only fires after a full swipe. A tap only nudges the knob.
   Uses a stand-in checkout sheet (#wsx with #wsx-go) so the test does not depend on Whop. Phone + laptop. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
async function run(name,vp){const {browser,page,log}=await open('student',vp,{inject:INJ});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(1500);
 await page.evaluate(()=>{var s=document.createElement('div');s.id='wsx';s.className='on';s.style.cssText='position:fixed;inset:auto 0 0 0;background:#fff;color:#111;padding:20px;z-index:99999';
  s.innerHTML='<div id="wsx-body"><p id="wsx-err"></p><button id="wsx-go" type="button">Pay $800 →</button></div>';document.body.appendChild(s);window.__paid=0;document.getElementById('wsx-go').onclick=function(){window.__paid++}});
 await page.waitForSelector('#wsx .oc-sw',{timeout:5000});
 const lab=await page.$eval('#wsx .oc-sw-t',e=>e.textContent);ok(/Swipe to pay · \$800/.test(lab),name+': the button became "'+lab+'"');
 ok(await page.$eval('#wsx-go',e=>e.classList.contains('oc-sw-hid')),name+': the old pay button is hidden');
 const b=await page.$eval('#wsx .oc-sw',e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});
 await page.mouse.click(b.x+b.w/2,b.y+b.h/2);await page.waitForTimeout(500);ok(await page.evaluate(()=>window.__paid)===0,name+': a tap does NOT pay');
 await page.mouse.move(b.x+30,b.y+b.h/2);await page.mouse.down();await page.mouse.move(b.x+b.w*.45,b.y+b.h/2,{steps:8});await page.mouse.up();await page.waitForTimeout(700);
 ok(await page.evaluate(()=>window.__paid)===0,name+': half a swipe springs back and does not pay');
 await page.mouse.move(b.x+30,b.y+b.h/2);await page.mouse.down();await page.mouse.move(b.x+b.w*.6,b.y+b.h/2,{steps:8});await page.screenshot({path:path.join(OUT,'swipe-pay-'+name+'-mid.png')});
 await page.mouse.move(b.x+b.w-10,b.y+b.h/2,{steps:8});await page.mouse.up();await page.waitForTimeout(700);
 ok(await page.evaluate(()=>window.__paid)===1,name+': a full swipe pays once');
 await page.screenshot({path:path.join(OUT,'swipe-pay-'+name+'-done.png')});
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,name+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{await run('phone',{width:390,height:844});await run('laptop',{width:1366,height:850})})().catch(e=>{console.error(e);process.exit(1)});
