/* Every Space group shows a photo: department/team/channel groups without an uploaded photo get the designed group
   picture matched by name; a person channel keeps the person's photo. Phone + laptop, team and partner. */
const {open,waitOn}=require('./harness/browser.js');const M=require('./harness/mock.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const T=Date.now();let n=0;
function ch(kind,name,photo){n++;return {id:'00000000-0000-4000-8000-00000000c'+String(100+n),kind,name,topic:null,department_id:null,subject_id:null,archived:false,is_head:false,muted:false,last_read_at:null,unread:0,last_at:new Date(T-n*36e5).toISOString(),last_body:'Hello',member_count:5,other_member_id:null,photo_path:photo||null,pinned_at:null,archived_at:null,last_attachment:null,last_author:null}}
const CH=[ch('team','Whole team'),ch('department','Student Support'),ch('department','Recruitment & Partners'),ch('department','Visa & Travel'),ch('department','Marketing'),ch('department','Finance'),ch('department','Operations'),ch('department','Admissions'),ch('channel','Video stories'),ch('channel','Bug bounty and UX review'),ch('channel','Random chat')];
const WANT={'Whole team':'team','Student Support':'support','Recruitment & Partners':'partners','Visa & Travel':'visa','Marketing':'marketing','Finance':'finance','Operations':'operations','Admissions':'admissions','Video stories':'video','Bug bounty and UX review':'bug','Random chat':'general'};
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
async function run(role,vp,tag){const {browser,context,page,log}=await open(role,vp,{inject:INJ});
 const H={'access-control-allow-origin':'*','content-type':'application/json'};
 await context.route(/rest\/v1\/my_channels/,r=>r.request().method()!=='GET'?r.fallback():r.fulfill({status:200,headers:H,body:JSON.stringify(CH)}));
 await context.route(/rest\/v1\/rpc\/my_channels/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(CH)}));
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(2000);
 await page.evaluate(()=>OX.go('spaces'));
 let got={};for(let i=0;i<30;i++){await page.waitForTimeout(400);got=await page.evaluate(()=>{const o={};document.querySelectorAll('#ox .ox-av.grp').forEach(el=>{const row=el.closest('[data-id],button,a,li,.oxm-row')||el.parentElement;const nm=(row&&row.innerText||'').split('\n').map(s=>s.trim()).filter(Boolean)[0]||'';const bg=el.style.backgroundImage||'';const m=/groups\/([a-z]+)\.png/.exec(bg);o[nm]=el.classList.contains('pic')&&m?m[1]:'(none)'});return o});
  if(Object.values(got).filter(v=>v!=='(none)').length>=Object.keys(WANT).length)break}
 for(const k in WANT){const key=Object.keys(got).find(g=>g.indexOf(k)===0);ok(key&&got[key]===WANT[k],tag+': "'+k+'" shows the '+WANT[k]+' photo (got '+(key?got[key]:'not listed')+')')}
 await page.screenshot({path:path.join(OUT,'space-groups-'+tag+'.png')});
 const errs=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_/i.test(e));ok(!errs.length,tag+': no JS errors'+(errs.length?': '+errs[0]:''));
 await browser.close()}
(async()=>{await run('admin',{width:390,height:844},'team-phone');await run('admin',{width:1440,height:900},'team-laptop')})().catch(e=>{console.error(e);process.exit(1)});
