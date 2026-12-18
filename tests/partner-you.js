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
 await page.evaluate(()=>OX.go('more'));await page.waitForTimeout(2200);
 const S=n=>page.screenshot({path:path.join(OUT,tag+'-'+n+'.png')});
 await S('1');await page.evaluate(()=>window.scrollBy(0,innerHeight-120));await page.waitForTimeout(400);await S('2');await page.evaluate(()=>window.scrollBy(0,innerHeight-120));await page.waitForTimeout(400);await S('3');
 if(tag==='phone'){
  const groups=await page.$$eval('.p3-hub2 .oc-more-g',x=>x.map(h=>h.textContent));console.log(groups.join(' | '));
  ok(!(await page.$('.p3-hub2 .p3-tool, #p3-hub-n')),'no coloured tiles or notifications card');
  ok(groups.join(',')==='Money,Students,Grow,Agency,Support,Account','groups: Money, Students, Grow, Agency, Support, Account');
  const sw=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);ok(sw,'nothing sticks out sideways');
  await page.evaluate(()=>window.scrollTo(0,0));await page.fill('.p3-hub2 .oc-more-search input','hous');await page.waitForTimeout(300);
  const vis=await page.$$eval('.p3-hub2 .oc-more-row',x=>x.filter(r=>r.style.display!=='none').map(r=>r.querySelector('b').textContent));ok(vis.length===1&&/housing/i.test(vis[0]),'search "hous" leaves only Student housing ('+vis.join(',')+')');
  await S('4search');
  const un=await page.evaluate(()=>{const p=document.querySelector('.oc-more-pill.red');return p?p.textContent:null});ok(un==='3','unread count on Notifications ('+un+')');
  const cn=await page.evaluate(()=>(document.getElementById('p3-hub-coun')||{}).textContent);ok(/Godfrey/.test(cn||''),'counsellor named in Support ('+cn+')');
  // photo upload with a real image
  const png=path.join(OUT,'face.png');await page.screenshot({path:png,clip:{x:0,y:0,width:300,height:200}});
  const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.evaluate(()=>OXP3.photo())]);await fc.setFiles(png);await page.waitForTimeout(2500);
  ok(uploads===1,'photo uploaded to the avatars bucket');ok(patched&&/\/profile_photo-\d+\.jpg$/.test(patched.photo_path||''),'profile photo_path saved ('+(patched&&patched.photo_path)+')');
  await page.fill('.p3-hub2 .oc-more-search input','');
  await page.evaluate(()=>OXP3.housing());await page.waitForTimeout(3000);await S('5housing');
  const ht=await page.evaluate(()=>document.body.innerText.indexOf('Student housing')>-1);ok(ht,'Student housing opens for partners');
  await page.evaluate(()=>OXP3.settings());await page.waitForTimeout(1500);await page.evaluate(()=>window.scrollTo(0,0));await S('6settings');
  ok(!!(await page.$('.p3-set .p3-hme-ph')),'Settings: the photo can be changed there too');
 }
 console.log(tag,'errors',log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e)).slice(0,5));await browser.close()}
(async()=>{await run({width:390,height:844},'phone');})().catch(e=>{console.error(e);process.exit(1)});
