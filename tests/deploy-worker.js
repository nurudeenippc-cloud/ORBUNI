/* Ship a tested commit: point the orbuni-edge worker at it (const XC='<sha>'), then prove it is live.
   Needs repository secrets CF_API_TOKEN (Workers Scripts: Edit) and CF_ACCOUNT_ID. Usage: node tests/deploy-worker.js <sha> */
const fs=require('fs'),path=require('path');
const sha=process.argv[2]||process.env.GITHUB_SHA,T=process.env.CF_API_TOKEN,A=process.env.CF_ACCOUNT_ID;
if(!/^[0-9a-f]{40}$/.test(sha||''))throw new Error('need a full commit sha');
if(!T||!A){console.error('Missing CF_API_TOKEN / CF_ACCOUNT_ID repository secrets. Add them under Settings → Secrets and variables → Actions.');process.exit(1)}
const API=`https://api.cloudflare.com/client/v4/accounts/${A}/workers/scripts/orbuni-edge`,H={Authorization:'Bearer '+T};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 // 1) the files must be on the CDN at this commit before the worker points at them
 const local=fs.readFileSync(path.join(__dirname,'..','cf-overrides','student.js'),'utf8').slice(0,300);
 let cdnOk=false;for(let i=0;i<10&&!cdnOk;i++){const r=await fetch(`https://cdn.jsdelivr.net/gh/nurudeenippc-cloud/ORBUNI@${sha}/cf-overrides/student.js`);cdnOk=r.ok&&(await r.text()).startsWith(local);if(!cdnOk)await sleep(6000)}
 if(!cdnOk)throw new Error('jsDelivr does not serve this commit yet (is it pushed to GitHub?)');console.log('✓ CDN serves the commit');
 // 2) swap the commit in the worker
 const raw=await (await fetch(API+'/content/v2',{headers:H})).text();let code=raw;const a=raw.indexOf('\r\n\r\n'),b=raw.lastIndexOf('\r\n--');if(raw.startsWith('--')&&a>0&&b>a)code=raw.slice(a+4,b);
 const m=code.match(/const XC='([0-9a-f]+)'/);if(!m)throw new Error('XC marker not found in worker');
 if(m[1]===sha){console.log('✓ already live');return}
 code=code.replace(/const XC='[0-9a-f]+'/,`const XC='${sha}'`);
 const fd=new FormData();fd.append('metadata',new Blob([JSON.stringify({main_module:'worker.js',compatibility_date:'2025-11-01',bindings:[],observability:{enabled:true}})],{type:'application/json'}));
 fd.append('worker.js',new Blob([code],{type:'application/javascript+module'}),'worker.js');
 const put=await (await fetch(API,{method:'PUT',headers:H,body:fd})).json();if(!put.success)throw new Error('worker update failed: '+JSON.stringify(put.errors));
 console.log(`✓ worker moved ${m[1].slice(0,7)} → ${sha.slice(0,7)} (rollback: run this workflow with ${m[1]})`);
 // 3) smoke: the portal page answers and references the new commit
 let live=false;for(let i=0;i<10&&!live;i++){const r=await fetch('https://myorbuni.com/app/?cb='+Date.now(),{headers:{'cache-control':'no-cache'}});const t=await r.text();live=r.ok&&t.includes('v='+sha.slice(0,8));if(!live)await sleep(5000)}
 if(!live)throw new Error('myorbuni.com/app/ does not reference the new commit');console.log('✓ myorbuni.com/app/ serves the new commit');
})().catch(e=>{console.error('✗ '+e.message);process.exit(1)});
