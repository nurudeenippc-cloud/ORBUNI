/* Test browser for the Orbuni portal.
   - Pages and static files come from the LIVE site (myorbuni.com), so tests run against what users really get.
   - Our own override files (cf-overrides/*) are served from THIS checkout instead of jsDelivr, so a push is tested before it ships.
   - The database (Supabase) is mocked with synthetic data (mock.js): no real accounts, no writes to production.
   Set ORB_MIRROR=/path to serve pages from a local mirror instead of the live site (offline runs). */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const M=require('./mock.js');
const ROOT=path.resolve(__dirname,'..','..'),OVR=path.join(ROOT,'cf-overrides');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8sOTAfwAHPwMKr+6x5AAAAABJRU5ErkJggg==','base64');
const CT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml'};
/* the live site's script rule: without it a line the real site refuses (code made from text) passed every test and failed on every phone (22 Dec 2026) */
const CSP="script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://js.paystack.co https://js.whop.com https://*.whop.com https://t.whop.tw https://connect.facebook.net https://cdn.jsdelivr.net https://js.stripe.com https://static.cloudflareinsights.com; object-src 'none'; base-uri 'self'";
const BLOCK=/(google-analytics|googletagmanager|facebook\.net|facebook\.com\/tr|clarity\.ms|analytics\.tiktok|doubleclick|hotjar|connect\.facebook)/;
function b64u(o){return Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_')}
const ROLES={student:{id:M.IDS.student,role:'student',first_name:'Amara',last_name:'Okafor',email:'amara.okafor@example.com',counsellor_id:M.IDS.staff,partner_id:M.IDS.partner},
 partner:{id:M.IDS.partnerUser,role:'partner',first_name:'Lagos',last_name:'Study Hub',email:'hub@example.com',partner_id:M.IDS.partner},
 staff:{id:M.IDS.staff,role:'staff',first_name:'Godfrey',last_name:'Emmanuel',email:'godfrey@example.com',job_title:'Counsellor',takes_leads:true,accepts_students:true},
 admin:{id:M.IDS.admin,role:'admin',first_name:'Test',last_name:'Owner',email:'owner@example.com',job_title:'CEO',is_owner:true}};
/* the live site serves the big inline parts of /app/ as files a phone keeps (cf-overrides/app, made by tools-build-app.js); SLIM=0 = the old way */
let PLAN=null;function slim(h){if(PLAN===null)try{PLAN=JSON.parse(fs.readFileSync(path.join(OVR,'app','plan.json'),'utf8'))}catch(e){PLAN=[]}if(!PLAN.length)return h;let si=-1,ti=-1;
 return h.replace(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/g,(m,k,a)=>{const i=k==='script'?++si:++ti,f=PLAN.find(x=>x.k===k&&x.i===i);return !f?m:k==='script'?'<script'+a+' src="/assets/claude/x/app/'+f.f+'?v=test"></script>':'<link rel="stylesheet"'+a+' href="/assets/claude/x/app/'+f.f+'?v=test">'})}
function local(file){const fp=path.join(OVR,file);return fs.existsSync(fp)&&fs.statSync(fp).isFile()?fp:null}
async function open(role,vp,opts){
  /* IPHONE=1: every button carries the invisible tap label a real iPhone gets (brand.js); layouts and taps must survive it */
  if(process.env.IPHONE&&opts&&opts.inject){process.env.TAPFORCE='1';if(!/brand\.js/.test(opts.inject))opts.inject+='<script src="/assets/claude/brand.js?v=test"></script>'}
opts=opts||{};
  const meRow=Object.assign({onboarding_step:9,onboarded_at:new Date().toISOString(),must_change_password:false,ui_seen:{}},ROLES[role]);
  if(process.env.WORST)Object.assign(meRow,{first_name:'Oluwatobiloba Ayomikunoluwa',last_name:'Adeyemi-Ogunleye-Fashola',email:'oluwatobiloba.adeyemi-ogunleye-fashola@northwind-education-holdings.example.com'});
  const ctx={me:meRow.id,role:meRow.role,meRow};const log={errors:[],rpc:new Set(),fn:new Set(),writes:[]};
  const browser=await chromium.launch(process.env.BARS?{ignoreDefaultArgs:['--hide-scrollbars']}:{});const context=await browser.newContext(Object.assign({viewport:vp||{width:390,height:844},deviceScaleFactor:+process.env.DSF||1},opts.device||{}));
  const exp=Math.floor(Date.now()/1000)+86400*3-(opts.once?1000:0); /* once: signed in a quarter of an hour ago, and only one time (a sign-out stays) */
  const user={id:meRow.id,aud:'authenticated',role:'authenticated',email:meRow.email,email_confirmed_at:new Date().toISOString(),app_metadata:{provider:'email'},user_metadata:{first_name:meRow.first_name},created_at:new Date().toISOString()};
  const jwt=b64u({alg:'HS256',typ:'JWT'})+'.'+b64u({sub:meRow.id,aud:'authenticated',role:'authenticated',exp,email:meRow.email,session_id:'s1'})+'.sig';
  const session={access_token:jwt,token_type:'bearer',expires_in:86400*3,expires_at:exp,refresh_token:'rt',user};
  await context.addInitScript(([s,ids,once])=>{try{if(once&&localStorage.getItem('__once'))return;if(once){localStorage.setItem('__once','1');sessionStorage.setItem('orb-live','1')}localStorage.setItem('sb-ytsebzdykfeiiuxbdtvr-auth-token',s);localStorage.setItem('orb-cookie-consent','{"ads":false,"v":1}');localStorage.setItem('orb-consent','declined');localStorage.setItem('oc-app-later',String(Date.now()));localStorage.setItem('orb-consent-v1',JSON.stringify({v:2,marketing:false,necessary:true,ver:'2026-12-05',ts:new Date().toISOString()}));ids.forEach(function(i){sessionStorage.setItem('orb-away-'+i,'1')})}catch(e){}},[JSON.stringify(session),Object.values(M.IDS),!!opts.once]);
  /* TAPFORCE=1: behave like an iPhone that taps (a real switch label sits on every button), so every other test also proves that nothing breaks */
  if(process.env.TAPFORCE){await context.addInitScript(()=>{window.__tapForce=1;window.__taps=[];window.addEventListener('DOMContentLoaded',()=>{if(!window.__orbTap){const s=document.createElement('script');s.src='/assets/claude/x/brand.js?v=test';document.head.appendChild(s)}})})}
  await context.route(opts.only||'**/*',async route=>{const req=route.request();const u=new URL(req.url());
    if(BLOCK.test(req.url()))return route.abort();
    // our overrides: from this checkout, whichever commit the live worker points at
    const jm=/^\/gh\/nurudeenippc-cloud\/ORBUNI@[^/]+\/cf-overrides\/(.+)$/i.exec(u.pathname);
    if(u.hostname==='cdn.jsdelivr.net'&&jm){const fp=local(jm[1]);if(fp)return route.fulfill({status:200,body:fs.readFileSync(fp),contentType:CT[path.extname(fp)]||'text/plain'});}
    if(u.hostname.endsWith('myorbuni.com')){let p=decodeURIComponent(u.pathname);
      if(p==='/sw.js')return route.fulfill({status:200,body:'/* the background worker has its own test: app-kept.js */',contentType:'text/javascript'});if(p.startsWith('/assets/claude/')){const fp=local(p.slice('/assets/claude/'.length).replace(/^x\//,''));if(fp)return route.fulfill({status:200,body:fs.readFileSync(fp),contentType:CT[path.extname(fp)]||'text/plain'});}
      if(process.env.ORB_MIRROR){let q=p;if(q==='/app/'||q==='/app/index.html')q='/app_index.html';if(q.startsWith('/app/'))q=q.slice(4);const fp=path.join(M.MIR,q);
        if(fs.existsSync(fp)&&fs.statSync(fp).isFile()){let body=fs.readFileSync(fp);if(q==='/app_index.html'&&process.env.SLIM!=='0')body=Buffer.from(slim(body.toString()));if(q==='/app_index.html'&&opts.inject)body=Buffer.from(body.toString().replace('</body>',opts.inject+'</body>'));if(q==='/app_index.html'&&process.env.CALM!=='0'){const wd=fs.readFileSync(path.join(OVR,'boot-watchdog.js'),'utf8'),cm=(/\/\*CALM[\s\S]*?\/\*ENDCALM\*\//.exec(wd)||[''])[0];body=Buffer.from(body.toString().replace(/<head[^>]*>/i,m=>m+'<script>'+cm.replace(/\$/g,'$')+'</'+'script>'))}if(q==='/app_index.html'&&opts.headInject)body=Buffer.from(body.toString().replace(/<head[^>]*>/i,m=>m+opts.headInject));return route.fulfill({status:200,body,headers:Object.assign({'content-type':CT[path.extname(fp)]||'application/octet-stream'},q==='/app_index.html'?{'content-security-policy':CSP}:{})});}
        if(/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(q))return route.fulfill({status:200,body:PNG,contentType:'image/png'});return route.fulfill({status:404,body:''});}
      if(opts.inject&&(p==='/app/'||p==='/app/index.html')){const r=await route.fetch();let body=await r.text();body=body.replace('</body>',opts.inject+'</body>');return route.fulfill({response:r,body});}
      return route.continue();}
    // Cloudflare's robot check: passes by itself after a moment, as it does for most people (robot-check.js tests the hard cases)
    if(u.hostname==='challenges.cloudflare.com')return route.fulfill({status:200,contentType:'text/javascript',body:"(function(){var n=0,W={},go=function(id){setTimeout(function(){var o=W[id];o&&o.callback&&o.callback('test-pass-'+id)},150)};if('turnstile' in window&&window.turnstile!==null){console.warn('Turnstile already has been loaded');return}window.turnstile={render:function(e,o){var id='t'+(++n);W[id]=o;if(o.execution!=='execute')go(id);return id},execute:go,reset:function(){},remove:function(id){delete W[id]}}})();"});
    if(u.hostname==='ytsebzdykfeiiuxbdtvr.supabase.co'){const P=u.pathname;const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'content-range'};
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:H});
      const J=(o,st,extra)=>route.fulfill({status:st||200,headers:Object.assign({'content-type':'application/json'},H,extra||{}),body:JSON.stringify(o)});
      if(P.startsWith('/auth/v1/user'))return J(user);if(P.startsWith('/auth/v1/token'))return J(session);if(P.startsWith('/auth/v1/logout'))return route.fulfill({status:204,headers:H});if(P.startsWith('/auth/v1/'))return J({});
      if(P.startsWith('/rest/v1/rpc/')){const n=P.split('/').pop();log.rpc.add(n);const f=M.RPC[n];return J(f?f(ctx):[]);}
      if(P.startsWith('/rest/v1/')){const t=P.split('/')[3];const meth=req.method();
        if(meth!=='GET'&&meth!=='HEAD'){log.writes.push(meth+' '+t);let b=[];try{b=JSON.parse(req.postData()||'[]')}catch(e){}const arr=(Array.isArray(b)?b:[b]).map((x,i)=>Object.assign({id:'00000000-0000-4000-8000-0000000009'+String(10+i),created_at:new Date().toISOString()},x));if((req.headers()['accept']||'').includes('vnd.pgrst.object'))return J(arr[0],meth==='POST'?201:200);return J(arr,meth==='POST'?201:200);}
        let list=t==='housing_listings_public'?JSON.parse(fs.readFileSync(path.join(__dirname,'housing.json'),'utf8')):t==='housing_interest'?[]:M.rows(t,ctx);if(!list)list=[];
        list=M.applyFilters(list,u.searchParams);list=M.withEmbeds(t,list,u.searchParams.get('select'),ctx);
        const acc=req.headers()['accept']||'';const range={'content-range':'0-'+Math.max(0,list.length-1)+'/'+list.length};
        if(meth==='HEAD')return route.fulfill({status:200,headers:Object.assign({},H,range)});
        if(acc.includes('vnd.pgrst.object')){if(!list.length)return J({code:'PGRST116',message:'no rows'},406);return J(list[0],200,range);}
        return J(list,200,range);}
      if(P.startsWith('/storage/v1/object/sign')&&req.method()==='POST')return J({signedURL:'/object/sign/avatars/x.jpg?token=t',signedUrl:'https://ytsebzdykfeiiuxbdtvr.supabase.co/storage/v1/object/sign/avatars/x.jpg?token=t'});
      if(P.startsWith('/storage/v1/object/')&&req.method()!=='GET'){log.writes.push((req.method()==='DELETE'?'REMOVE ':'UPLOAD ')+P.split('/').slice(4,6).join('/'));return J({Key:P.split('/object/')[1],Id:'obj-1'});}
      if(P.startsWith('/storage/v1/object/'))return route.fulfill({status:200,headers:H,body:fs.readFileSync(path.join(__dirname,'avatar.jpg')),contentType:'image/jpeg'});
      if(P.startsWith('/storage/v1/'))return J({});
      if(P.startsWith('/functions/v1/')){const fn=P.split('/')[3];log.fn.add(fn);return J({ok:true,data:[]});}
      if(P.startsWith('/realtime/'))return route.abort();
      return J({});}
    return route.continue();});
  const page=await context.newPage();
  /* a real iPhone has a notch and a home line: without them a bar that slides under the clock passed every test (24 Dec 2026, owner's pictures). NOTCH=62,34 = top,bottom */
  if(process.env.NOTCH){const [t,b]=process.env.NOTCH.split(',').map(Number);const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:t,bottom:b||0}})}
  page.on('pageerror',e=>log.errors.push('PAGEERR '+String(e.message).slice(0,600)+(e.stack?' @ '+String(e.stack).split('\n').slice(1,3).join(' | ').slice(0,300):'')));
  page.on('console',m=>{if(m.type()==='error')log.errors.push('CONSOLE '+m.text().slice(0,600))});
  log.req=new Map();log.slow=[];page.on('request',r=>log.req.set(r,Date.now()));page.on('requestfinished',r=>{const t=Date.now()-(log.req.get(r)||Date.now());if(t>2500)log.slow.push(t+'ms '+r.url().slice(0,140))});page.on('requestfailed',r=>log.slow.push('FAILED '+((r.failure()||{}).errorText||'')+' '+r.url().slice(0,140)));
  page.on('response',r=>{try{if(r.request().resourceType()==='document'&&/myorbuni\.com\/app\//.test(r.url()))log.csp=r.headers()['content-security-policy']||'(none)'}catch(e){}});
  return {browser,context,page,log,ctx};
}
/* Wait for the new portal from OUTSIDE the page. Playwright's waitForFunction polls with eval inside the page, which the
   site's Content-Security-Policy (correctly) blocks, so it never resolved when the portal was not ready on the first check. */
async function waitOn(page,timeout){const end=Date.now()+timeout;while(Date.now()<end){try{if(await page.evaluate(()=>document.documentElement.classList.contains('ox-on')))return true}catch(e){}await new Promise(r=>setTimeout(r,200))}throw new Error('portal did not start within '+timeout+'ms')}
module.exports={open,ROLES,waitOn};
