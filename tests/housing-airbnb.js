/* Student housing as a mini Airbnb, used like a student (phone + laptop): browse with chips, save to a wishlist,
   open a residence (gallery, rooms, what it offers, address locked), reserve with a swipe, and the $50 deposit
   goes to Whop as a housing reservation (never as an extra-service booking). Database and Whop are mocked. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
const L=require('./harness/housing.json').map(h=>Object.assign({},h,{source_photos:['a','b','c','d'],address:null}));
const RID='00000000-0000-4000-8000-00000000c0de';
async function run(name,vp){const {browser,context,page,log}=await open('student',vp,{inject:INJ});const calls=[];
 await context.route(/rest\/v1\/housing_listings_public/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(L)}));
 await context.route(/rest\/v1\/housing_listing_prices/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(L.map(h=>({listing_id:h.id,price_from:12000+h.id*1000,currency:'TRY',period:'month'})))}));
 await context.route(/rest\/v1\/(housing_wishlists|housing_wishlist_items|housing_interest)/,async r=>{const m=r.request().method();const t=r.request().url().split('/rest/v1/')[1].split('?')[0];if(m!=='GET')calls.push(m+' '+t+' '+(r.request().postData()||''));
  if(m==='POST'&&t==='housing_wishlists')return r.fulfill({status:201,headers:H,body:JSON.stringify({id:'00000000-0000-4000-8000-0000000000e1',name:'Favourites',created_at:new Date().toISOString()})});
  return r.fulfill({status:m==='POST'?201:200,headers:H,body:'[]'})});
 await context.route(/rest\/v1\/rpc\/housing_/,async r=>{const n=r.request().url().split('/rpc/')[1].split('?')[0];calls.push('rpc '+n+' '+(r.request().postData()||''));return r.fulfill({status:200,headers:H,body:n==='housing_reserve'?JSON.stringify(RID):'[]'})});
 await context.route(/functions\/v1\/whop-checkout/,async r=>{if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});calls.push('whop '+r.request().postData());return r.fulfill({status:200,headers:H,body:JSON.stringify({configured:false,amount:50,error:'test'})})});
 await context.route(/assets\/claude\/hx\//,r=>r.fulfill({status:200,headers:{'content-type':'image/jpeg'},body:fs.readFileSync(path.join(__dirname,'harness','avatar.jpg'))}));
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(1500);
 await page.evaluate(()=>OCS.housing());await page.waitForSelector('.hx-grid .hx-card',{timeout:15000});
 ok((await page.$$('.hx-grid .hx-card')).length===L.length,name+': every residence shows as a card ('+L.length+')');
 ok(/From ₺/.test(await page.$eval('.hx-card',e=>e.textContent)),name+': cards show the "From" price');
 await page.waitForTimeout(1200);await page.screenshot({path:path.join(OUT,'housing-'+name+'-list.png')});
 await page.click('.hx-chips [data-f="female"]');await page.waitForTimeout(400);const nf=(await page.$$('.hx-grid .hx-card')).length;ok(nf===L.filter(h=>h.gender==='female').length,name+': the Women chip filters ('+nf+')');
 await page.click('.hx-chips [data-f="all"]');await page.waitForTimeout(400);
 await page.fill('.hx-search input',L[0].district.slice(0,5));await page.waitForTimeout(300);ok((await page.$$('.hx-grid .hx-card')).length>=1,name+': search by district works');await page.fill('.hx-search input','');await page.waitForTimeout(200);
 await page.click('.hx-grid .hx-card .hx-heart');await page.waitForTimeout(900);
 ok(calls.some(c=>/POST housing_wishlists/.test(c))&&calls.some(c=>/POST housing_wishlist_items/.test(c)),name+': the heart saves to a wishlist');
 ok(calls.some(c=>/POST housing_interest/.test(c)),name+': saving also tells the housing team they are interested');
 ok(await page.$eval('#hx-toast',e=>/Saved to/.test(e.textContent)),name+': "Saved to Favourites" with a Change button');
 await page.click('.hx-grid .hx-card b');await page.waitForSelector('.hx-d .hx-gal img',{timeout:10000});
 ok((await page.$$('.hx-d .hx-track img')).length>=3,name+': the residence opens with a photo gallery');
 ok(await page.$('.hx-d .hx-lock')!==null,name+': the exact address is locked until reserved');
 ok(/Reserve/.test(await page.$eval('.hx-bar',e=>e.textContent)),name+': the sticky bar offers Reserve');
 await page.waitForTimeout(1200);await page.screenshot({path:path.join(OUT,'housing-'+name+'-detail.png')});
 await page.click('.hx-reserve');await page.waitForSelector('.hx-rv .oc-sw',{timeout:8000});await page.waitForTimeout(900);await page.waitForTimeout(900);
 const lab=await page.$eval('.hx-rv .oc-sw-t',e=>e.textContent);ok(/Swipe to reserve · \$50/.test(lab),name+': reserving is a swipe ("'+lab+'")');
 const sw=async()=>{const b=await page.$eval('.hx-rv .oc-sw',e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});await page.mouse.move(b.x+28,b.y+b.h/2);await page.mouse.down();await page.mouse.move(b.x+b.w-8,b.y+b.h/2,{steps:10});await page.mouse.up();await page.waitForTimeout(900)};
 await sw();const e1=await page.$eval(".hx-rv-err",e=>e.textContent);await page.waitForTimeout(300);ok(/move-in/i.test(e1),name+': swiping without a date explains what is missing');
 ok(!calls.some(c=>/rpc housing_reserve/.test(c)),name+': nothing is reserved without a date');
 const d=new Date(Date.now()+40*864e5).toISOString().slice(0,10);await page.fill('.hx-rv-dates input >> nth=0',d);
 await page.waitForTimeout(1200);await page.screenshot({path:path.join(OUT,'housing-'+name+'-reserve.png')});
 await sw();await page.waitForTimeout(2500);
 ok(calls.some(c=>/rpc housing_reserve .*"p_in":"/.test(c)),name+': swipe reserves the room type and dates');
 const w=calls.filter(c=>/^whop /.test(c)).pop()||'';ok(/"housing_reservation_id":"00000000-0000-4000-8000-00000000c0de"/.test(w)&&!/booking_id/.test(w),name+': the $50 deposit goes to Whop as a housing reservation');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_|whop|elements/i.test(e));ok(!errs.length,name+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{await run('phone',{width:390,height:844});await run('laptop',{width:1366,height:850})})().catch(e=>{console.error(e);process.exit(1)});
