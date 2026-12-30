/* Inline boot watchdog, written into /app/ by the edge worker so no other script can block it.
   If a signed-in user's new portal has not started after 8s (a stalled download), reload once; if it still has not
   started, show "Still connecting" (Try again / Sign in again) and keep the old portal hidden. Sign-in, password and
   onboarding screens are left alone. */
/*CALM Nothing freezes (owner, 24 Dec 2026). Some 100 small checks looked through the whole page several times a second, also when nothing had changed: a slower phone was 50 to 70% busy at rest.
   Now a check that has been running for a while and changes nothing itself only looks again when the page has changed, and waits while a finger is moving. Clocks, counters and everything
   that does change something run exactly as before. And the old public pages that still sit inside /app/ (some 4,000 parts nobody sees) step out of the page while the portal is open. */
(function(){try{if(window.__calm||/[?&]classic=1/.test(location.search))return;var D=document,H=D.documentElement,N=window.setInterval,C=window.__calm={ver:0,busy:0,ran:0,skipped:0},A=new MutationObserver(function(){C.ver++}),B=new MutationObserver(function(r){if(real(r))C.ver++;if(P&&!H.classList.contains('ox-on'))back()});
function real(r){for(var i=0;i<r.length&&i<400;i++)if(r[i].oldValue!==r[i].target.getAttribute(r[i].attributeName))return true;return r.length>=400}
A.observe(D,{childList:true,subtree:true});B.observe(D,{attributes:true,attributeOldValue:true,subtree:true,attributeFilter:['class','style','hidden']});
function flush(){var a=A.takeRecords().length>0,b=real(B.takeRecords());if(a||b)C.ver++;return a||b}
['hashchange','popstate','focus','online','storage','message'].forEach(function(e){addEventListener(e,function(){C.ver++})});['pointerdown','pointerup','click','keyup','input','change','visibilitychange','load'].forEach(function(e){D.addEventListener(e,function(){C.ver++},{capture:true,passive:true})});
['touchmove','wheel','scroll'].forEach(function(e){D.addEventListener(e,function(){C.busy=Date.now()+260},{capture:true,passive:true})});
window.setInterval=function(f,ms){if(typeof f!=='function'||!(+ms<=2500))return N.apply(window,arguments);var a=[].slice.call(arguments,2),n=0,last=0,v=-1,live=6;ms=+ms||0;
 return N.call(window,function(){n++;var t=Date.now(),w=t-last;if(n>12&&live<=0){if(D.hidden?w<8000:t<C.busy?w<1500:w<400&&w<ms*4){C.skipped++;return}flush();if(v===C.ver&&w<Math.max(1800,ms*3)){C.skipped++;return}}else flush();
  last=t;live--;C.ran++;try{f.apply(window,a)}finally{if(flush())live=6;v=C.ver}},ms)};
/* writing the same class or mark again is not a change: it woke up every watcher on the page */
var T=window.DOMTokenList&&DOMTokenList.prototype;if(T){var ta=T.add,tr=T.remove,tt=T.toggle;T.add=function(){for(var i=0;i<arguments.length;i++)if(!this.contains(arguments[i]))return ta.apply(this,arguments)};T.remove=function(){for(var i=0;i<arguments.length;i++)if(this.contains(arguments[i]))return tr.apply(this,arguments)};T.toggle=function(c,f){return arguments.length>1&&f!==undefined&&this.contains(c)===!!f?!!f:tt.apply(this,arguments)}}
var sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){if(this.isConnected&&/^(class|hidden|disabled|aria-|data-|title|role)/.test(n)&&this.getAttribute(n)===String(v))return;return sa.apply(this,arguments)};
/* the old pages */
var P=null,IDS=null,G=D.getElementById;function out(){if(P||!H.classList.contains('ox-on')||!D.querySelector('#portal.on'))return;P=[];IDS=new Map();[].forEach.call(D.querySelectorAll('main.page'),function(m){if(!m.firstChild)return;m.querySelectorAll('[id]').forEach(function(e){IDS.set(e.id,e)});var f=D.createDocumentFragment();while(m.firstChild)f.appendChild(m.firstChild);P.push([m,f])})}
function back(){if(!P)return;var p=P;P=null;IDS=null;p.forEach(function(x){x[0].insertBefore(x[1],x[0].firstChild)})}C.back=back;
D.getElementById=function(i){return G.call(D,i)||(IDS&&IDS.get(String(i)))||null};
var k=0;N.call(window,function(){var on=H.classList.contains('ox-on');if(!on){k=0;if(P)back()}else if(!P&&++k===3)(window.requestIdleCallback||setTimeout)(out,{timeout:1500})},900);
}catch(e){}})();
/*ENDCALM*/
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
  if(n<1){clearInterval(iv);try{sessionStorage.setItem(K,'1')}catch(e){}/* never start twice from the same kept copy */try{var go=function(){go=function(){};location.reload()};setTimeout(function(){go()},600);caches.delete('orbuni-shell-1').then(function(){go()},function(){go()})}catch(e){location.reload()}return}
  if(t>9000)show()},500);
}catch(e){}})();
