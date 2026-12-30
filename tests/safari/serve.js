/* The whole portal in Safari's own engine (WebKitGTK), with the same made-up data as the other tests (30 Dec 2026: a bug that only iPhones had passed every Chrome test).
   This file is a small proxy: the browser asks for https://myorbuni.com, the answers come from this checkout and tests/harness. Nothing real is read or written.
   Use: WHO=admin ORB_MIRROR=... node tests/safari/serve.js   then   python3 tests/safari/run.py */
const http=require('http'),https=require('https'),net=require('net'),fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process');
const PORT=+process.env.PORT||4470,WHO=process.env.WHO||'admin';let init=[],handler=null;
const pw=require('playwright');Object.defineProperty(pw,'chromium',{value:{launch:async()=>({newContext:async()=>({addInitScript:async(f,a)=>{init.push('('+f.toString()+')('+(a===undefined?'':JSON.stringify(a))+')')},route:async(_,h)=>{handler=h},newPage:async()=>({on(){}}),newCDPSession:async()=>({send(){}})})})},configurable:true,writable:true});
const {open}=require('../harness/browser.js');
const d=fs.mkdtempSync(path.join(os.tmpdir(),'wk-'));cp.execSync('openssl req -x509 -newkey rsa:2048 -nodes -keyout '+d+'/k.pem -out '+d+'/c.pem -days 2 -subj /CN=myorbuni.com 2>/dev/null');
const V='?v=test',INJ=(WHO==='partner'?'<link rel="stylesheet" href="/assets/claude/partner.css"><script src="/assets/claude/partner.js'+V+'"></script>':'')+'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js'+V+'"></script><script src="/assets/claude/brand.js'+V+'"></script>';
(async()=>{await open(WHO,{width:440,height:900},{inject:process.env.NOINJ?'':INJ});const {IDS,rows}=require('../harness/mock.js');
 async function serve(req,res){const url='https://'+req.headers.host+req.url;let b=[];for await(const c of req)b.push(c);b=Buffer.concat(b).toString();let done=false;const end=(s,h,x)=>{if(done)return;done=true;res.writeHead(s,h);res.end(x)};
  const R={request:()=>({url:()=>url,method:()=>req.method,headers:()=>req.headers,postData:()=>b||null,resourceType:()=>'fetch'}),
   fulfill:async o=>{const h=Object.assign({},o.headers||{});if(o.contentType)h['content-type']=o.contentType+(/text|json|javascript/.test(o.contentType)?'; charset=utf-8':'');let x=o.body||'';if(process.env.OLD&&/student\.js/.test(url))x=x.toString().replace('(function(){if(window.__ocMark)return;','(function(){return;');
    if(/rpc\/open_dm/.test(url)&&req.method==='POST')x=JSON.stringify(rows('my_channels',{me:IDS.admin})[1].id);
    if(/text\/html/.test(h['content-type']||'')){x=x.toString().replace(/<head[^>]*>/i,m=>m+'<script>'+init.map(i=>'try{'+i+'}catch(e){}').join(';')+';window.__err=[];addEventListener("error",function(e){__err.push(String(e.message)+" "+(e.filename||"")+":"+e.lineno)});addEventListener("unhandledrejection",function(e){__err.push("PROMISE "+(e.reason&&e.reason.message||e.reason))});</script>')}
    end(o.status||200,h,x)},abort:async()=>end(502,{},''),continue:async()=>end(404,{},''),fetch:async()=>({text:async()=>''})};
  try{await handler(R)}catch(e){console.error(url,e.message);end(500,{},'')}}
 const S=https.createServer({key:fs.readFileSync(d+'/k.pem'),cert:fs.readFileSync(d+'/c.pem')},serve);S.listen(0,'127.0.0.1',()=>{const sp=S.address().port,P=http.createServer((q,r)=>{r.writeHead(404);r.end()});P.on('connect',(q,sock,head)=>{const c=net.connect(sp,'127.0.0.1',()=>{sock.write('HTTP/1.1 200 OK\r\n\r\n');c.write(head);sock.pipe(c).pipe(sock)});c.on('error',()=>sock.destroy());sock.on('error',()=>c.destroy())});P.listen(PORT,'127.0.0.1',()=>console.log('ready '+PORT))})})();
process.on('unhandledRejection',e=>console.error(e));
