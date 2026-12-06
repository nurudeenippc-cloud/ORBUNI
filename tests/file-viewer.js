/* The team opens a student's files from the portal. Profile photos live in the "avatars" store, documents in "documents":
   both must open in the viewer (a photo used to show "Could not open this file"). */
const {open,waitOn}=require('./harness/browser.js');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js"></script>':'';
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
(async()=>{const {browser,context,page,log}=await open('admin',{width:390,height:844},{inject:INJ});
 const H={'access-control-allow-origin':'*','content-type':'application/json'};
 // like production: a photo is NOT in "documents", a certificate is NOT in "avatars"
 await context.route(/storage\/v1\/object\/sign\/(documents|avatars)\//,r=>{const u=r.request().url();const photo=/profile_photo-/.test(u),docs=/sign\/documents\//.test(u);
  if(photo===docs)return r.fulfill({status:400,headers:H,body:JSON.stringify({statusCode:'404',error:'not_found',message:'Object not found'})});
  return r.fulfill({status:200,headers:H,body:JSON.stringify({signedURL:'/object/sign/x/'+(photo?'p.jpg':'c.pdf')+'?token=t'})})});
 await page.goto('https://myorbuni.com/app/',{waitUntil:'domcontentloaded'});await waitOn(page,25000);await page.waitForTimeout(1500);
 for(const [path,name,label] of [['u1/profile_photo-1.jpg','Screenshot (1).jpg','profile photo'],['u1/certificate-1.pdf','WAEC Cert.pdf','certificate']]){
  await page.evaluate(([p,n])=>OX.file(p,n),[path,name]);await page.waitForTimeout(1500);
  const t=await page.evaluate(()=>{const b=document.getElementById('lb-body');return b?b.textContent.trim()+'|'+(b.querySelector('img,iframe,embed,object,a')?'media':''):'no viewer'});
  ok(!/Could not open/.test(t)&&/media/.test(t),label+' opens in the viewer ('+t.slice(0,40)+')');
  await page.evaluate(()=>{try{lbClose()}catch(e){}});}
 await browser.close();})().catch(e=>{console.error(e);process.exit(1)});
