/* Inline boot watchdog, written into /app/ by the edge worker so no other script can block it.
   If a signed-in user's new portal has not started after 8s (a stalled download), reload once; if it still has not
   started, show "Still connecting" (Try again / Sign in again) and keep the old portal hidden. Sign-in, password and
   onboarding screens are left alone. */
(function(){try{
 if(/[?&]classic=1/.test(location.search))return;
 var T0=Date.now(),K='orb-boot-retry',H=document.documentElement;
 /* The old public pages inside /app/ can never be drawn, not even for a blink (owner, 23 Dec 2026). Their addresses have new pages; a payment
    coming back is left alone. Coming back from Google counts as signing in: the portal is on its way, not a visitor's home page. */
 try{var h=location.hash,q=location.search;if(/[#&]access_token=/.test(h)||(/[?&]code=/.test(q)&&localStorage.getItem('oc-gdoor')))H.classList.add('ox-auth','ox-restoring','orb-back');
  if(!/[?&](payment|payment_id|receipt_id|whop|paystack|reference|trxref|reset|token_hash|error|error_description)=/.test(q)){H.classList.add('orb-new');var O=':is(#pg-home,#pg-progs,#pg-unis,#pg-schol,#pg-about,#pg-team,#pg-careers,#pg-fairs,#pg-privacy,#pg-terms,#pg-legal,#pg-agreement)',c=document.createElement('style');
   c.textContent='html.orb-new '+O+'{display:none!important}html.orb-new:has('+O+'.on):not(.ox-on) :is(body>nav,body>footer,body>.tick,#nscrim){display:none!important}html.orb-new:has('+O+'.on):not(.ox-on),html.orb-new:has('+O+'.on):not(.ox-on) body{background:#000!important}';(document.head||H).appendChild(c)}}catch(e){}
 function signed(){try{for(var i=0;i<localStorage.length;i++){if(/^sb-.*-auth-token$/.test(localStorage.key(i)))return true}}catch(e){}return false}
 function authScreen(){if(H.classList.contains('ox-restoring'))return false;var a=document.getElementById('acard');return !!(a&&a.hasAttribute('data-screen')&&a.childElementCount&&!document.querySelector('#portal .shell.on'))}
 function cleanup(){try{sessionStorage.removeItem(K)}catch(e){}var s=document.getElementById('orb-stall');if(s)s.remove();H.classList.remove('orb-stall')}
 function show(){if(document.getElementById('orb-stall')||!document.body)return;H.classList.add('orb-stall');
  var dark=H.getAttribute('data-theme')!=='light',bg=dark?'#000':'#fff',fg=dark?'#e7e9ea':'#0f1419',mute=dark?'#71767b':'#536471';
  var w=document.createElement('div');w.id='orb-stall';w.setAttribute('role','alert');
  w.style.cssText='position:fixed;inset:0;z-index:2147483645;display:grid;place-items:center;padding:24px;background:'+bg+';color:'+fg+';font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,"Segoe UI",Roboto,sans-serif';
  var b='all:unset;box-sizing:border-box;cursor:pointer;width:100%;height:48px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;margin-top:10px;';
  w.innerHTML='<div style="width:min(340px,100%);display:flex;flex-direction:column;align-items:center;text-align:center"><img src="/assets/brand/orbuni-mark-256.png" alt="" width="64" height="64" style="margin-bottom:20px"><h2 style="margin:0 0 8px;font-size:24px;line-height:28px;font-weight:800">Still connecting…</h2><p style="margin:0 0 24px;font-size:15px;line-height:20px;color:'+mute+'">This is taking longer than usual. Check your internet, then try again. If it keeps happening, sign in again.</p><button type="button" data-a="go" style="'+b+'background:'+(dark?'#eff3f4':'#0f1419')+';color:'+(dark?'#0f1419':'#fff')+'">Try again</button><button type="button" data-a="out" style="'+b+'border:1px solid '+(dark?'#536471':'#cfd9de')+';color:inherit">Sign in again</button></div>';
  w.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-a]');if(!t)return;try{sessionStorage.removeItem(K)}catch(x){}
   if(t.getAttribute('data-a')==='out'){try{for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k))localStorage.removeItem(k)}}catch(x){}location.href='/app/'}else location.reload()});
  document.body.appendChild(w);
  try{var sb=window.orbSB;if(sb)sb.from('client_errors').insert({page:'/app/',message:'portal stall (boot watchdog) '+JSON.stringify({ox:!!window.OX,t:Math.round((Date.now()-T0)/1000),online:navigator.onLine,w:innerWidth,retried:true}),source:'boot-watchdog',line:0,ua:String(navigator.userAgent).slice(0,300)}).then(function(){},function(){})}catch(x){}}
 var iv=setInterval(function(){
  if(H.classList.contains('ox-on')){clearInterval(iv);cleanup();return}
  if(!signed()||authScreen())return;
  var t=Date.now()-T0;if(t<8000)return;
  var n=0;try{n=+(sessionStorage.getItem(K)||0)}catch(e){n=1}
  if(n<1){clearInterval(iv);try{sessionStorage.setItem(K,'1')}catch(e){}location.reload();return}
  if(t>9000)show()},500);
}catch(e){}})();
