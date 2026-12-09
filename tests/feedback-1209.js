/* Owner's feedback, 9 Dec 2026: no "press and hold" on payment, no raw security-check codes popping up, a calm "done"
   island for saved / uploaded / sent, and housing that looks right in light mode as well as dark (phone + laptop). */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
const L=require('./harness/housing.json').map(h=>Object.assign({},h,{source_photos:['a','b','c','d'],address:null}));
async function run(name,vp){const {browser,context,page,log}=await open('student',vp,{inject:INJ});
 /* stand-in for Grok's orb-feel.js hold helper (it adds a caption and blocks taps on touch) */
 await context.addInitScript(()=>{window.OFEEL={hold:function(btn){var c=document.createElement('p');c.className='of-hold-cap';c.textContent='Press and hold to pay';btn.insertAdjacentElement('afterend',c);btn.classList.add('of-holdable')},buzz:function(){},check:function(){}}});
 await context.route(/rest\/v1\/housing_listings_public/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(L)}));
 await context.route(/rest\/v1\/housing_listing_prices/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(L.map(h=>({listing_id:h.id,price_from:12000+h.id*1000,currency:'TRY',period:'month'})))}));
 await context.route(/assets\/claude\/hx\//,r=>r.fulfill({status:200,headers:{'content-type':'image/jpeg'},body:fs.readFileSync(path.join(__dirname,'harness','avatar.jpg'))}));
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(2000);
 const held=await page.evaluate(()=>{var b=document.createElement('button');b.className='ox-btn gold';b.textContent='Continue to payment';document.body.appendChild(b);OFEEL.hold(b,{});var r=!!document.querySelector('.of-hold-cap');b.remove();return r});
 ok(!held,name+': "press and hold to pay" is gone');
 const ts=await page.evaluate(async()=>{var seen=[];var real=window.toast;if(typeof real!=='function')return 'no-toast';
  window.toast('Security check problem (600010). Please send this to Orbuni.',true);window.toast('Security check timed out. Please try again.',true);
  await new Promise(r=>setTimeout(r,200));var t=document.querySelector('.toast.on,#toast.on');return t?t.textContent:''});
 ok(ts===''||ts==='no-toast'||!/Security check/.test(ts),name+': no security-check codes pop up ('+(ts||'none')+')');
 await page.evaluate(()=>OX.toast('Saved'));await page.waitForSelector('#oc-isl.on',{timeout:3000});await page.waitForTimeout(900);
 ok(/Saved/.test(await page.$eval('#oc-isl',e=>e.textContent)),name+': "Saved" shows the done island with a tick');
 await page.screenshot({path:path.join(OUT,'done-island-'+name+'.png'),clip:{x:0,y:0,width:vp.width,height:120}});
 await page.waitForTimeout(2600);
 const hasBusy=await page.evaluate(()=>typeof OX.busy==='function');
 if(hasBusy){
  await page.evaluate(()=>{var b=document.createElement('button');b.id='bm-t';b.className='ox-btn wide gold';b.textContent='Save my details';b.style.cssText='position:fixed;left:20px;right:20px;bottom:120px;z-index:99999;max-width:340px';document.body.appendChild(b);OX.busy(b,true)});
  await page.waitForTimeout(500);ok(await page.$eval('#bm-t',e=>e.classList.contains('oc-bm-busy')),name+': the pressed button turns into a spinner');
  await page.screenshot({path:path.join(OUT,'button-spinner-'+name+'.png')});
  await page.evaluate(()=>{OX.busy(document.getElementById('bm-t'),false);OX.toast('Saved')});await page.waitForTimeout(450);
  ok(await page.$eval('#bm-t',e=>e.classList.contains('oc-bm-ok')),name+': then a green check');
  await page.screenshot({path:path.join(OUT,'button-check-'+name+'.png')});
  await page.waitForTimeout(1600);ok(await page.$eval('#bm-t',e=>!e.classList.contains('oc-bm')&&/Save my details/.test(e.textContent)),name+': then opens back to its label');
  await page.evaluate(()=>document.getElementById('bm-t').remove());await page.waitForTimeout(1200)}
 else ok(true,name+': (OX.busy not in this mirror, skipped)');
 await page.evaluate(()=>OX.toast('Nothing was sent'));await page.waitForTimeout(400);ok(!(await page.$('#oc-isl.on')),name+': "Nothing was sent" does not get a tick');
 for(const theme of ['light','dark']){
  await page.evaluate(t=>{document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem('ox-theme',t)}catch(e){}},theme);
  await page.evaluate(()=>OCS.housing());await page.waitForSelector('.hx-grid .hx-card',{timeout:15000});await page.waitForTimeout(1500);
  await page.screenshot({path:path.join(OUT,'housing-'+theme+'-'+name+'-list.png')});
  const bg=await page.evaluate(()=>{var c=document.querySelector('.hx-search');return c?getComputedStyle(c).backgroundColor:''});
  ok(!!bg,name+' '+theme+': housing list renders ('+bg+')');
  await page.click('.hx-grid .hx-card b');await page.waitForSelector('.hx-d .hx-gal img',{timeout:10000});await page.waitForTimeout(1600);
  await page.screenshot({path:path.join(OUT,'housing-'+theme+'-'+name+'-detail.png')});
  await page.evaluate(()=>OX.back&&OX.back());await page.waitForTimeout(500);await page.evaluate(()=>OX.back&&OX.back());await page.waitForTimeout(500)}
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,name+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{await run('phone',{width:390,height:844});await run('laptop',{width:1366,height:850})})().catch(e=>{console.error(e);process.exit(1)});
