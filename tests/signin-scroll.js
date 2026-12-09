/* Sign-in and sign-up can always be finished (owner, 9 Dec: a short laptop could not scroll to the Sign in button).
   Every door, every screen size: the main button is reachable by scrolling (wheel on laptop, swipe on touch). Database mocked. */
const {open}=require('./harness/browser.js');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
const DEV=[['iPhone SE',{width:375,height:553},1],['iPhone 15',{width:393,height:659},1],['small Android',{width:360,height:560},1],['large Android',{width:412,height:780},1],
 ['iPad portrait',{width:820,height:1110},1],['iPad landscape',{width:1180,height:750},1],['short laptop',{width:1366,height:600},0],['laptop',{width:1440,height:780},0],['desktop',{width:1920,height:1000},0]];
const SCR=['student-in','student-up','partner-in','partner-up','team-in'];
async function touchScroll(page,x,y1,y2){const c=await page.context().newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y1}]});
 for(let i=1;i<=10;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y1+(y2-y1)*i/10}]});await page.waitForTimeout(16)}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
(async()=>{for(const [name,vp,touch] of DEV){
 const r=await open('student',vp,{inject:INJ,device:{hasTouch:!!touch,isMobile:!!touch&&vp.width<760}});const page=r.page;
 await r.context.addInitScript(()=>{try{localStorage.removeItem('sb-ytsebzdykfeiiuxbdtvr-auth-token')}catch(e){}});
 await r.context.route(/auth\/v1\/(user|token)/,x=>x.fulfill({status:401,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{}'}));
 await page.goto('https://myorbuni.com/app/#login/student',{waitUntil:'domcontentloaded'});await page.waitForSelector('#acard[data-screen]',{timeout:20000});await page.waitForTimeout(1200);
 const bad=[];
 for(const scr of SCR){
  await page.evaluate(s=>{try{setAuth(s)}catch(e){}},scr);await page.waitForTimeout(700);
  if(await page.$('#oc-bw .oc-bw-up')&&await page.evaluate(()=>document.documentElement.classList.contains('oc-bi'))){await page.click('#oc-bw .oc-bw-up');await page.waitForTimeout(800)}
  await page.evaluate(()=>{const a=document.getElementById('auth');if(a)a.scrollTop=0});await page.waitForTimeout(150);
  const find=()=>page.evaluate(()=>{const c=document.getElementById('acard');const bs=[...c.querySelectorAll('button')].filter(b=>b.offsetParent&&/^(sign in|create|create my|continue|send|join|apply|submit|get started|next)/i.test(b.textContent.trim()));const b=bs[bs.length-1];if(!b)return null;const r=b.getBoundingClientRect();return {t:b.textContent.trim().slice(0,24),top:r.top,bottom:r.bottom,vh:innerHeight}});
  let b=await find();if(!b){bad.push(scr+': no main button');continue}
  for(let k=0;k<8&&b.bottom>b.vh-4;k++){
   if(touch)await touchScroll(page,vp.width/2,Math.round(vp.height*.8),Math.round(vp.height*.25));else{await page.mouse.move(vp.width/2,vp.height/2);await page.mouse.wheel(0,500)}
   await page.waitForTimeout(350);b=await find()}
  if(!(b.bottom<=b.vh+1&&b.top>=0))bad.push(scr+': "'+b.t+'" stuck at '+Math.round(b.top)+'-'+Math.round(b.bottom)+' of '+b.vh)}
 ok(!bad.length,name+' '+vp.width+'×'+vp.height+': every sign-in / sign-up button can be reached'+(bad.length?' — '+bad.join('; '):''));
 await r.browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
