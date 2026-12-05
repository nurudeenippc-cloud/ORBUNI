const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const M=require('./mock.js');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8sOTAfwAHPwMKr+6x5AAAAABJRU5ErkJggg==','base64');
function b64u(o){return Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_')}
const ROLES={student:{id:M.IDS.student,role:'student',first_name:'Amara',last_name:'Okafor',email:'amara.okafor@example.com',counsellor_id:M.IDS.staff,partner_id:M.IDS.partner},
 partner:{id:M.IDS.partnerUser,role:'partner',first_name:'Lagos',last_name:'Study Hub',email:'hub@example.com',partner_id:M.IDS.partner},
 staff:{id:M.IDS.staff,role:'staff',first_name:'Godfrey',last_name:'Emmanuel',email:'godfrey@example.com',job_title:'Counsellor',takes_leads:true,accepts_students:true},
 admin:{id:M.IDS.admin,role:'admin',first_name:'Nurudeen',last_name:'Abdulkareem',email:'admin@example.com',job_title:'CEO',is_owner:true}};
async function open(role,vp,opts){opts=opts||{};
  const meRow=Object.assign({onboarding_step:9,onboarded_at:new Date().toISOString(),must_change_password:false,ui_seen:{}},ROLES[role]);
  const ctx={me:meRow.id,role:meRow.role,meRow};const log={errors:[],unknown:new Set(),rpc:new Set(),fn:new Set(),writes:[]};
  const browser=await chromium.launch();const context=await browser.newContext(Object.assign({viewport:vp||{width:390,height:844},deviceScaleFactor:1},opts.device||{}));
  const exp=Math.floor(Date.now()/1000)+86400*3;
  const user={id:meRow.id,aud:'authenticated',role:'authenticated',email:meRow.email,email_confirmed_at:new Date().toISOString(),app_metadata:{provider:'email'},user_metadata:{first_name:meRow.first_name},created_at:new Date().toISOString()};
  const jwt=b64u({alg:'HS256',typ:'JWT'})+'.'+b64u({sub:meRow.id,aud:'authenticated',role:'authenticated',exp,email:meRow.email,session_id:'s1'})+'.sig';
  const session={access_token:jwt,token_type:'bearer',expires_in:86400*3,expires_at:exp,refresh_token:'rt',user};
  if(role!=='none')await context.addInitScript(([s])=>{try{localStorage.setItem('sb-ytsebzdykfeiiuxbdtvr-auth-token',s);localStorage.setItem('orb-cookie-consent','{"ads":false,"v":1}');localStorage.setItem('orb-consent','declined')}catch(e){}},[JSON.stringify(session)]);
  await context.route('**/*',async route=>{const req=route.request();const u=new URL(req.url());
    if(u.hostname.endsWith('myorbuni.com')){let p=decodeURIComponent(u.pathname);if(p==='/app/'||p==='/app/index.html')p='/app_index.html';if(p.startsWith('/app/'))p=p.slice(4);
      const fp=path.join(M.MIR,p);if(fs.existsSync(fp)&&fs.statSync(fp).isFile()){const ext=path.extname(fp);let body=fs.readFileSync(fp);
        if(p==='/app_index.html'&&opts.inject)body=Buffer.from(body.toString().replace('</body>',opts.inject+'</body>'));
        return route.fulfill({status:200,body,contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'}[ext]||'application/octet-stream'});}
      if(/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(p)){(global.__IMGS=global.__IMGS||new Set()).add(p);}if(/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(p))return route.fulfill({status:200,body:PNG,contentType:'image/png'});
      if(/\.(mp4|webm)$/i.test(p))return route.fulfill({status:404,body:''});
      return route.fulfill({status:404,body:'',contentType:'text/plain'});}
    if(u.hostname==='ytsebzdykfeiiuxbdtvr.supabase.co'){const P=u.pathname;const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'content-range'};
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:H});
      const J=(o,st,extra)=>route.fulfill({status:st||200,headers:Object.assign({'content-type':'application/json'},H,extra||{}),body:JSON.stringify(o)});
      if(P.startsWith('/auth/v1/user'))return J(user); if(P.startsWith('/auth/v1/token'))return J(session); if(P.startsWith('/auth/v1/logout'))return route.fulfill({status:204,headers:H}); if(P.startsWith('/auth/v1/'))return J({});
      if(P.startsWith('/rest/v1/rpc/')){const n=P.split('/').pop();log.rpc.add(n);const f=M.RPC[n];return J(f?f(ctx):[]);}
      if(P.startsWith('/rest/v1/')){const t=P.split('/')[3];const meth=req.method();
        if(meth!=='GET'&&meth!=='HEAD'){log.writes.push(meth+' '+t);let b=[];try{b=JSON.parse(req.postData()||'[]')}catch(e){}return J(Array.isArray(b)?b:[b],meth==='POST'?201:200);}
        let list=M.rows(t,ctx);if(!list){log.unknown.add(t);list=[];}
        list=M.applyFilters(list,u.searchParams);list=M.withEmbeds(t,list,u.searchParams.get('select'),ctx);
        const acc=req.headers()['accept']||'';const range={'content-range':'0-'+Math.max(0,list.length-1)+'/'+list.length};
        if(meth==='HEAD')return route.fulfill({status:200,headers:Object.assign({},H,range)});
        if(acc.includes('vnd.pgrst.object')){if(!list.length)return J({code:'PGRST116',message:'no rows'},406);return J(list[0],200,range);}
        return J(list,200,range);}
      if(P.startsWith('/storage/v1/object/sign'))return J({signedURL:'/storage/v1/object/sign/x.png?token=t',signedUrl:'https://ytsebzdykfeiiuxbdtvr.supabase.co/storage/v1/object/x.png'});
      if(P.startsWith('/storage/v1/object/')&&req.method()!=='GET'){log.writes.push('UPLOAD '+P.split('/').slice(4,6).join('/'));return J({Key:P.split('/object/')[1],Id:'obj-1'});}
      if(P.startsWith('/storage/v1/object/'))return route.fulfill({status:200,headers:H,body:PNG,contentType:'image/png'});
      if(P.startsWith('/storage/v1/'))return J({});
      if(P.startsWith('/functions/v1/')){log.fn.add(P.split('/')[3]);return J({ok:true,data:[]});}
      if(P.startsWith('/realtime/'))return route.abort();
      return J({});}
    if(u.hostname==='images.unsplash.com'){const id=u.pathname.slice(1);const fp=path.join(M.MIR,'unsplash',id+'.jpg');if(fs.existsSync(fp))return route.fulfill({status:200,body:fs.readFileSync(fp),contentType:'image/jpeg'});return route.fulfill({status:404,body:''});}
    return route.abort();});
  const page=await context.newPage();
  page.on('pageerror',e=>log.errors.push('PAGEERR '+String(e.message).slice(0,200)));
  page.on('console',m=>{if(m.type()==='error')log.errors.push('CONSOLE '+m.text().slice(0,200))});
  return {browser,context,page,log,ctx};
}
module.exports={open,ROLES};
