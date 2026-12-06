/* Swipe back like iPhone / X: on an opened page, a finger drag to the right from anywhere goes back; a short drag springs
   back; a vertical scroll never goes back; the back arrow still works. Real touch events (CDP), phone size, student + team. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function drag(cdp,x0,y0,x1,y1,steps,shot){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]});
 for(let i=1;i<=steps;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/steps,y:y0+(y1-y0)*i/steps}]});await sleep(16);if(shot&&i===Math.round(steps*.6))await shot()}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
const depth=page=>page.evaluate(()=>{const s=document.querySelector('#ox #ox-stack');return s?s.children.length:0});
async function run(role){const {browser,context,page,log}=await open(role,{width:390,height:844},{inject:INJ,device:{isMobile:true,hasTouch:true}});
 const cdp=await context.newCDPSession(page);
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(2500);
 const pushTest=()=>page.evaluate(()=>{const c=OX.push('Post','<div style="padding:16px">'+'<p style="height:60px">Line</p>'.repeat(30)+'</div>');return !!c});
 ok(await pushTest(),role+': opened a page');await page.waitForTimeout(500);const d0=await depth(page);
 await drag(cdp,200,420,200,150,12);await page.waitForTimeout(700);ok(await depth(page)===d0,role+': vertical scroll keeps the page open');
 await drag(cdp,150,420,200,425,6);await page.waitForTimeout(700);ok(await depth(page)===d0,role+': a short drag springs back');
 const tf=await page.evaluate(()=>{const s=document.querySelector('#ox #ox-stack');return s.lastElementChild.style.transform||'none'});ok(tf==='none'||tf==='',role+': page settles back in place (transform '+tf+')');
 await drag(cdp,120,420,360,430,14,()=>page.screenshot({path:path.join(OUT,'swipe-back-'+role+'-mid.png')}));await page.waitForTimeout(900);ok(await depth(page)===d0-1,role+': drag right from the middle goes back');
 ok(await pushTest(),role+': opened again');await page.waitForTimeout(500);
 await page.click('#ox #ox-stack .om-page:last-child .ox-h-push .ox-ib');await page.waitForTimeout(700);ok(await depth(page)===d0-1,role+': back arrow still goes back');
 const left=await page.evaluate(()=>[...document.querySelectorAll('#ox #ox-stack .om-page')].map(p=>p.style.transform+'|'+p.style.filter).filter(x=>x!=='|'));ok(!left.length,role+': no leftover styles on pages '+JSON.stringify(left));
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,role+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{await run('student');await run('admin')})().catch(e=>{console.error(e);process.exit(1)});
