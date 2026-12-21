/* Pay the service fee in parts (21 Dec 2026): the pay sheet offers what each package allows, the choice reaches the server, the signing
   step and the price say the same numbers, Premier over the one-payment limit has no "in full", a running plan has no second Pay button. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ='<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/agreement.js?v=test"></script><script src="/assets/claude/student.js?v=test"></script>';
const OUT=path.join(__dirname,'out','split-pay');fs.mkdirSync(OUT,{recursive:true});const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
function ok(c,m){console.log((c?'✓ ':'✗ ')+m);if(!c)process.exitCode=1}
const PK=[['essential','Standard',800],['complete','Plus',1650],['arrival','Premier',2650]].map((p,i)=>({id:p[0],name:p[1],tagline:'',price:p[2],currency:'USD',features:['Your application'],sort:i,active:true,approved:true}));
async function run(vp,tag,theme){const {browser,context,page,log}=await open('student',vp,{inject:INJ,device:vp.width<900?{hasTouch:true,isMobile:true}:{}});
 await context.addInitScript(t=>{if(t)localStorage.setItem('orb-theme',t);localStorage.setItem('oc-app-later',String(Date.now()))},theme||'');
 const st={order:null,bodies:[]};
 await context.route(/rest\/v1\/service_packages/,r=>r.fulfill({status:200,headers:H,body:JSON.stringify(PK)}));
 await context.route(/rest\/v1\/student_orders/,r=>{const one=(r.request().headers().accept||'').includes('vnd.pgrst.object');const a=st.order?[st.order]:[];r.fulfill({status:200,headers:H,body:JSON.stringify(one?a[0]||null:a)})});
 await context.route(/functions\/v1\/whop-checkout/,r=>{if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});st.bodies.push(JSON.parse(r.request().postData()||'{}'));r.fulfill({status:200,headers:H,body:JSON.stringify({configured:false,plan_id:'',error:'test'})})});
 const mk=(id,notes)=>{const p=PK.find(x=>x.id===id);return {id:'11111111-1111-4111-8111-1111111111'+(10+PK.indexOf(p)),profile_id:'x',package_id:id,status:'pending',total:p.price,currency:'USD',addon_ids:[],package_price:p.price,paid_at:null,notes:notes||null,created_at:new Date().toISOString()}};
 await page.goto('https://myorbuni.com/app/#x/home',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(2500);
 await page.evaluate(()=>document.querySelectorAll('.oc-tip,#oc-push,#oc-app').forEach(e=>e.remove()));
 const WANT={essential:[1,2,3],complete:[1,2,3],arrival:[2,3,4]};
 for(const id of Object.keys(WANT)){st.order=mk(id);
  await page.evaluate(()=>{OX.closeSheet&&OX.closeSheet(true)});await page.waitForTimeout(350);
  await page.evaluate(o=>{OXS._od=o;OXS._pkgs=[];OXS.pay()},st.order);await page.waitForSelector('.oc-spl',{timeout:5000});await page.waitForTimeout(500);
  const g=await page.evaluate(()=>[...document.querySelectorAll('.oc-spl-o')].map(b=>+b.dataset.n));ok(JSON.stringify(g)===JSON.stringify(WANT[id]),tag+' '+id+': choices '+g.join(', '));
  if(id==='complete'){await page.click('.oc-spl-o[data-n="3"]');await page.waitForTimeout(250);const t=await page.evaluate(()=>({s:document.querySelector('.oc-spl-o.on small').textContent,a:document.querySelector('.cx-pre-amt').textContent,over:document.documentElement.scrollWidth-innerWidth,vis:(()=>{const b=[...document.querySelectorAll('.cx-pre .ox-btn.gold')].pop().getBoundingClientRect();return b.bottom<=innerHeight+1})()}));
   ok(/\$550 today, then \$550 a month for 2 months/.test(t.s)&&/\$550 today/.test(t.a),tag+': three parts say '+t.s);ok(t.over<=0,tag+': nothing sticks out sideways');ok(t.vis,tag+': the Continue button is on screen');await page.screenshot({path:path.join(OUT,tag+'-1choose.png')});}
 }
 const p4=await page.evaluate(()=>{const s=[...document.querySelectorAll('.oc-spl-o small')].map(x=>x.textContent);return s});ok(/\$883\.34 today, then \$883\.33/.test(p4[1]),tag+': uneven parts keep the exact total ('+p4[1]+')');
 // Premier in 3: sign, then the server gets parts:3
 await page.click('.oc-spl-o[data-n="3"]');await page.evaluate(()=>{OXS._go(0)});await page.waitForSelector('#wsx .oc-sg',{timeout:8000}).catch(()=>{});await page.waitForTimeout(900);
 const sg=await page.evaluate(()=>({top:(document.querySelector('.oc-sg-top p')||{}).textContent,price:(document.querySelector('#wsx .wsx-price')||{}).textContent,sw:(document.querySelector('#wsx .oc-sw-t')||{}).textContent}));
 ok(/\$883\.34 today, then \$883\.33 a month for 2 months/.test(sg.top||''),tag+': the signing step says "'+sg.top+'"');ok(/883\.34 now.*883\.33 a month for 2 months/.test(sg.price||''),tag+': the price says "'+sg.price+'"');ok(/883\.34/.test(sg.sw||''),tag+': the swipe says "'+sg.sw+'"');await page.screenshot({path:path.join(OUT,tag+'-2sign.png')});
 await page.evaluate(()=>window.ocStep2());await page.waitForTimeout(1500);ok(st.bodies.length&&st.bodies[st.bodies.length-1].parts===3,tag+': the server is asked for 3 parts');
 await page.evaluate(()=>window.orbCheckoutClose());await page.waitForTimeout(500);
 st.order=Object.assign(mk('complete','Part payment on Whop — $550.00 of $1650.00'),{split_parts:3,next_due_at:new Date(Date.now()+20*864e5).toISOString()});await page.evaluate(()=>OXS.packages());await page.waitForSelector('.oc-spl-bar',{timeout:8000}).catch(()=>{});await page.waitForTimeout(600);
 const rn=await page.evaluate(()=>({t:(document.querySelector('.oc-svc-now')||{}).innerText||'',pay:document.querySelectorAll('.oc-svcs [data-pay],.oc-svcs [data-pick]').length}));ok(/\$550 of \$1,650 paid/.test(rn.t)&&rn.pay===0,tag+': a running plan shows progress and no second Pay button');ok(/Pay part 2 of 3 · \$550/.test(rn.t)&&/Pay the rest now · \$1,100/.test(rn.t)&&/due on/.test(rn.t),tag+': it shows the next part, the date and "pay the rest"');await page.screenshot({path:path.join(OUT,tag+'-3running.png')});
 st.bodies=[];await page.click('[data-next]');await page.waitForTimeout(1500);const nx=st.bodies[0]||{};ok(nx.order_id&&!nx.parts&&!nx.rest,tag+': "next part" asks the server for the next part only');ok(/\$550/.test(await page.evaluate(()=>document.querySelector('#wsx .wsx-price').textContent)),tag+': the checkout shows $550');
 await page.evaluate(()=>window.orbCheckoutClose());await page.waitForTimeout(500);st.bodies=[];await page.click('[data-rest]');await page.waitForTimeout(1500);ok((st.bodies[0]||{}).rest===true,tag+': "pay the rest" asks for everything left');
 ok(await page.evaluate(()=>![...document.querySelectorAll('#wsx .oc-sw')].length),tag+': a message button is not a "Swipe to pay"');
 const er=log.errors.filter(e=>!/Failed to load|WebSocket|net::|turnstile|ERR_|whop/i.test(e));ok(!er.length,tag+': no JS errors'+(er.length?': '+er[0]:''));await browser.close()}
(async()=>{for(const a of [[{width:393,height:852},'iphone'],[{width:360,height:640},'small-android','light'],[{width:1366,height:850},'laptop']])if(!process.env.ONLY||process.env.ONLY===a[1])await run(...a)})().catch(e=>{console.error('✗ '+e.message);process.exit(1)});
