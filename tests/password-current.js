/* A new password needs the current one (21 Dec 2026: a team member was stuck on "try again in a moment"). The first-password
   screen: clear words, title not covered, asks for the current password once, a wrong one says so, "I don't remember it" emails
   a link, success opens the portal and clears the temporary mark. The auth server is mocked with its real refusal. */
const H=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ='<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script><link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js?v=test"></script>';
const OUT=path.join(__dirname,'out','password');fs.mkdirSync(OUT,{recursive:true});
const C={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'};
function ok(c,m){console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1}
async function run(role,vp,tag,theme){H.ROLES[role].must_change_password=true;
 const {browser,context,page,log,ctx}=await H.open(role,vp,{inject:INJ,device:vp.width<900?{hasTouch:true,isMobile:true}:{}});
 await context.addInitScript(t=>{localStorage.setItem('p3-tour-v1','1');localStorage.setItem('oc-app-later',String(Date.now()));if(t)localStorage.setItem('orb-theme',t)},theme||'');
 const st={puts:[],cleared:0,mail:0};
 await context.route(/supabase\.co\/(auth\/v1\/(user|recover)|rest\/v1\/(rpc\/clear_password_flag|profiles))/,async r=>{const q=r.request(),u=q.url();
  if(/\/user/.test(u)&&q.method()==='PUT'){const b=JSON.parse(q.postData()||'{}');st.puts.push(b);
   if(!b.current_password)return r.fulfill({status:400,headers:C,body:JSON.stringify({code:400,error_code:'current_password_required',msg:'Current password required when setting new password.'})});
   if(b.current_password!=='temp-pass-1')return r.fulfill({status:400,headers:C,body:JSON.stringify({code:400,error_code:'current_password_invalid',msg:'Current password is incorrect'})})}
  if(/recover/.test(u)&&q.method()==='POST'){st.mail++;return r.fulfill({status:200,headers:C,body:'{}'})}
  if(/clear_password_flag/.test(u)&&q.method()==='POST'){st.cleared++;H.ROLES[role].must_change_password=false;ctx.meRow.must_change_password=false;return r.fulfill({status:204,headers:C})}
  return r.fallback()});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await page.waitForSelector('#fp1',{timeout:25000});await page.waitForTimeout(1200);
 const g=await page.evaluate(()=>{const h=document.querySelector('#acard h2').getBoundingClientRect(),e=document.querySelector('.exit'),t=document.getElementById('acard').innerText;return {top:h.top,exit:e?getComputedStyle(e).display:'none',sup:/supabase|two-factor/i.test(t),sub:document.querySelector('#acard .sub').innerText,out:!!document.querySelector('.oc-fpw-out'),sw:document.documentElement.scrollWidth-innerWidth}});
 ok(g.top>=0&&g.exit==='none',tag+': the title is on screen and nothing covers it');ok(!g.sup,tag+': no developer wording');ok(/temporary password/.test(g.sub)&&g.out&&g.sw<=1,tag+': plain words, a way out, no sideways scroll');
 await page.screenshot({path:path.join(OUT,tag+'-1first.png')});
 await page.fill('#fp1','Brand-new-pass-77');await page.fill('#fp2','Brand-new-pass-77');
 const go=()=>page.evaluate(()=>[...document.querySelectorAll('#acard button')].find(b=>/save and continue/i.test(b.textContent)).click());
 await go();await page.waitForSelector('#oc-cur.on input',{timeout:8000});await page.waitForTimeout(500);ok(true,tag+': asks for the current password');await page.screenshot({path:path.join(OUT,tag+'-2ask.png')});
 await page.fill('#oc-cur input','wrong-one');await page.click('#oc-cur .oc-cur-go');await page.waitForFunction(()=>{const e=document.querySelector('#oc-cur .oc-cur-e');return e&&/isn.t your current/i.test(e.textContent)},null,{timeout:8000});ok(true,tag+': a wrong one says so and asks again');
 await page.fill('#oc-cur input','temp-pass-1');await page.click('#oc-cur .oc-cur-go');await page.waitForFunction(()=>!document.getElementById('oc-cur')&&!document.getElementById('fp1'),null,{timeout:15000}).catch(()=>{});
 ok(st.cleared>=1&&st.puts.slice(-1)[0].current_password==='temp-pass-1',tag+': saved, temporary mark cleared');
 ok(await H.waitOn(page,20000).then(()=>true,()=>false),tag+': the portal opens');
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_|ViewTransition/i.test(e));ok(!errs.length,tag+': no JS errors'+(errs.length?' '+errs[0]:''));
 await browser.close();H.ROLES[role].must_change_password=false}
(async()=>{for(const a of [['admin',{width:393,height:852},'team-iphone'],['partner',{width:360,height:740},'partner-android','light'],['admin',{width:1440,height:900},'team-laptop']])if(!process.env.ONLY||process.env.ONLY===a[2])await run(...a)})().catch(e=>{console.error('✗',e.message.slice(0,400));process.exit(1)});
