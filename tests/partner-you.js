/* Partner You page (18 Dec 2026): the team's More tools layout (groups, search, line icons, no tiles), unread count,
   counsellor row, profile photo upload (avatars bucket + photo_path), Student housing, photo in Settings. Database mocked. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const OUT=require('path').join(__dirname,'out','partner-you');fs.mkdirSync(OUT,{recursive:true});
const INJ='<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script><link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><script src="/assets/claude/brand.js?v=test"></script>';
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
function ok(c,m){console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1}
async function run(vp,tag,theme){const {browser,context,page,log}=await open('partner',vp,{inject:INJ,device:vp.width<700?{hasTouch:true,isMobile:true}:{}});
 await context.addInitScript(t=>{localStorage.setItem('p3-tour-v1','1');localStorage.setItem('oc-app-later',String(Date.now()));if(t)localStorage.setItem('orb-theme',t)},theme||'');
 let uploads=0,patched=null;
 await context.route(/supabase\.co\/(rest|functions|storage)\/v1\//,async r=>{const u=r.request().url();const m=r.request().method();const J=(o,st)=>r.fulfill({status:st||200,headers:H,body:JSON.stringify(o)});
  if(/storage\/v1\/object\/avatars\//.test(u)&&m==='POST'){uploads++;return J({Key:'avatars/x.jpg'})}
  if(/\/profiles\?/.test(u)&&m==='PATCH'){patched=JSON.parse(r.request().postData()||'{}');return J([])}
  if(/rpc\/my_partner_counsellor/.test(u))return J({id:'c939c34e-c784-49c4-869b-14046a7688c8',first_name:'Godfrey',last_name:'Emmanuel',title:'Co-founder & COO',channel_id:'99999999-9999-4999-8999-999999999999'});
  if(/notification_recipients/.test(u)&&/read_at=is.null/.test(u))return r.fulfill({status:200,headers:Object.assign({'content-range':'0-0/3','access-control-expose-headers':'content-range'},H),body:m==='HEAD'?'':'[]'});
  return r.fallback()});
 await page.goto('https://myorbuni.com/app/#x/overview',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(3000);
 if(theme)await page.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
 await page.evaluate(()=>document.querySelectorAll('.oc-tip,#oc-push,#oc-app').forEach(e=>e.remove()));
 /* phone: the menu slides in from the side; the full-screen tools page is gone there */await page.evaluate(()=>OX.go('more'));await page.waitForTimeout(2200);
 const S=n=>page.screenshot({path:path.join(OUT,tag+'-'+n+'.png')});
 await S('1');await page.evaluate(()=>window.scrollBy(0,innerHeight-120));await page.waitForTimeout(400);await S('2');await page.evaluate(()=>window.scrollBy(0,innerHeight-120));await page.waitForTimeout(400);await S('3');
 if(tag==='phone'){
  ok(await page.evaluate(()=>OX.cur==='overview'&&!document.querySelector('.p3-hub2')&&document.documentElement.classList.contains('pth-feeds-on')),'More slides the menu in from the side, no tools page on the main screen');
  const groups=await page.$$eval('.p3-dr h4',x=>x.map(h=>h.textContent));ok(groups.join(',')==='Money,For students,Grow,Agency,Support,Account','groups: '+groups.join(', '));
  const all=await page.$$eval('.p3-dr .p3-dr-r[data-k] span',x=>x.map(e=>e.firstChild.nodeType===3?e.firstChild.textContent:e.textContent));
  const want=['Overview','Students','Space','Feed','myORBUNI AI','Earnings','Wallet','Pay','Request money','Withdraw','Deposit','Statements','Add a student','Applications','Programmes','Student housing','Marketplace','Share your link','Ads','Your plan','Your team','Analytics','Customers','myORBUNI team','Help and support','Replay the welcome tour','Notifications','Settings','Sign out'];const miss=want.filter(w=>!all.includes(w));ok(!miss.length,'every tool from the old page is in the menu ('+all.length+' rows; missing: '+miss.join(', ')+')');
  const cut=await page.evaluate(()=>{const d=document.getElementById('pth-feeds').getBoundingClientRect();return [...document.querySelectorAll('.p3-dr-r[data-k],.p3-dr-ed,.p3-dr-q')].filter(e=>{const r=e.getBoundingClientRect();return r.right>d.right-8||r.height<34||[...e.children].some(x=>x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).display!=='inline')}).map(e=>e.textContent)});ok(!cut.length,'every line fits inside the menu ('+cut.join(', ')+')');
  await page.fill('.p3-dr-q input','hous');await page.waitForTimeout(200);const vis=await page.$$eval('.p3-dr-r[data-k]',x=>x.filter(r=>!r.hidden).map(r=>r.textContent.trim()));ok(vis.length===1&&/housing/i.test(vis[0]),'search "hous" leaves only Student housing ('+vis.join(',')+')');
  ok(await page.evaluate(()=>/Students and programmes: hous/.test(document.querySelector('.p3-dr-all').textContent)&&!document.querySelector('.p3-dr-all').hidden),'and offers to look in students and programmes');await S('4search');await page.fill('.p3-dr-q input','');
  const un=await page.evaluate(()=>(document.getElementById('p3-dr-un')||{}).textContent);ok(un==='3','unread count on Notifications ('+un+')');
  ok(!/counsellor/i.test(await page.$eval('.p3-dr',e=>e.innerText)),'no named counsellor: partners write to the myORBUNI team');
  // every line opens something, and the menu is gone by then
  const press=async t=>{await page.evaluate(()=>{if(!document.documentElement.classList.contains('pth-feeds-on'))document.querySelector('.ox-tabs a[data-id="more"]').click()});await page.waitForTimeout(700);await page.evaluate(t=>[...document.querySelectorAll('.p3-dr-r[data-k]')].find(r=>r.querySelector('span').textContent.indexOf(t)===0).click(),t);await page.waitForTimeout(1500);return page.evaluate(()=>({h:location.hash,open:document.documentElement.classList.contains('pth-feeds-on'),sheet:!!document.getElementById('ox-sheet')}))};
  for(const [t,re] of [['Programmes',/progs/],['Marketplace',/market/],['Applications',/apps/],['myORBUNI team',/spaces/],['Notifications',/alerts/],['Earnings',/wallet/],['Overview',/overview/]]){const r=await press(t);ok(re.test(r.h)&&!r.open,t+' opens from the menu ('+r.h+')')}
  await press('Settings');ok(await page.evaluate(()=>{const g=[...document.querySelectorAll('.om-page')].pop();return g&&/^Settings$/.test(g.querySelector('h1').textContent)}),'Settings opens from the menu');await page.goBack();await page.waitForTimeout(700);
  const an=await press('Analytics');await page.waitForTimeout(1200);const av=await page.evaluate(()=>{const r=[...document.querySelectorAll('.p3-dr-r[data-k]')].find(x=>x.querySelector('span').textContent.indexOf('Analytics')===0),b=document.querySelector('.p3-mtabs [data-t=analytics]');return{soon:r?/soon/i.test(r.textContent):null,on:b&&b.getAttribute('aria-selected'),tiles:document.querySelectorAll('.p3-mp[data-p=analytics]:not([hidden]) .p3-a-g button').length,sheet:!!document.querySelector('.p3-soon-join')}});ok(!an.open&&av.on==='true'&&av.tiles>=8&&!av.sheet&&!av.soon,'Analytics opens the real numbers from the menu, no "Soon" '+JSON.stringify(av));await S('4analytics');
  const cr=await page.evaluate(()=>{const l=[...document.querySelectorAll('.p3-dr-r[data-k]')].map(r=>r.textContent.trim());return[l.findIndex(x=>/^Marketplace/.test(x)),l.findIndex(x=>/^Customers/.test(x)),l.find(x=>/^Customers/.test(x)),l.filter(x=>/soon/i.test(x))]});ok(cr[1]===cr[0]+1&&/beta/i.test(cr[2])&&!cr[3].length,'Customers stands under Marketplace, Beta, and nothing in the menu says Soon '+JSON.stringify(cr));
  const a2=await (async()=>{await page.evaluate(()=>document.querySelector('.p3-mtabs [data-t=balances]').click());await page.waitForTimeout(500);await press('Analytics');return page.evaluate(()=>document.querySelector('.p3-mtabs [data-t=analytics]').getAttribute('aria-selected'))})();ok(a2==='true','and again while Earnings is open already');
  const ad=await press('Your team');const at=await page.evaluate(()=>document.body.innerText);ok(!ad.open&&/team/i.test(at),'Your team opens '+JSON.stringify(ad));await S('4team');await page.evaluate(()=>OX.go('overview'));await page.waitForTimeout(700);await page.evaluate(()=>OX.closeSheet(true));await page.waitForTimeout(600);
  await page.click('.p3-me');await page.waitForTimeout(700);ok(await page.evaluate(()=>document.documentElement.classList.contains('pth-feeds-on')),'the profile photo opens the same menu');
  await page.evaluate(()=>history.back());await page.waitForTimeout(700);ok(await page.evaluate(()=>!document.documentElement.classList.contains('pth-feeds-on')&&OX.cur==='overview'),'going back closes it and stays on the page');
  await page.evaluate(()=>{location.hash='#x/more'});await page.waitForTimeout(1600);ok(await page.evaluate(()=>!document.querySelector('.p3-hub2')&&document.documentElement.classList.contains('pth-feeds-on')),'an old link to the tools page opens the menu too');await page.evaluate(()=>OXTH.closeFeeds());await page.waitForTimeout(600);
  // photo upload with a real image
  const png=path.join(OUT,'face.png');await page.screenshot({path:png,clip:{x:0,y:0,width:300,height:200}});
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.evaluate(()=>OXP3.photo())]);await fc.setFiles(png);await page.waitForTimeout(2500);
  ok(uploads===1,'photo uploaded to the avatars bucket');ok(patched&&/\/profile_photo-\d+\.jpg$/.test(patched.photo_path||''),'profile photo_path saved ('+(patched&&patched.photo_path)+')');
  await page.evaluate(()=>OXP3.housing());await page.waitForTimeout(3000);await S('5housing');
  const ht=await page.evaluate(()=>document.body.innerText.indexOf('Student housing')>-1);ok(ht,'Student housing opens for partners');
  await page.evaluate(()=>OXP3.settings());await page.waitForTimeout(1200);await page.evaluate(()=>{const r=[...document.querySelectorAll('[data-p="x:me"]')].pop();r&&r.click()});await page.waitForTimeout(1500);await page.evaluate(()=>window.scrollTo(0,0));await S('6settings');
  ok(!!(await page.$('.p3-set .p3-hme-ph')),'Settings: the photo can be changed there too');
 }
 console.log(tag,'errors',log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e)).slice(0,5));await browser.close()}
(async()=>{await run({width:390,height:844},'phone');})().catch(e=>{console.error(e);process.exit(1)});
