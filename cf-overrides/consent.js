/* ORBUNI cookie consent (v2, 5 Dec 2026).
   Served as /assets/orb-consent.js on every page of the site (orbuni-edge) and loaded first in the /app/ head.
   - Every first-time visitor, in every country, is asked. Nothing that is not necessary runs until they choose.
   - "Accept all" and "Reject all" are the same size (no nudging). Accepting covers every cookie, ad measurement included.
   - The choice is kept in localStorage "orb-consent-v1" (same key as before, so earlier choices still count),
     asked again after 12 months, and logged (no IP) through log_cookie_consent() as proof.
   - Global Privacy Control counts as "no" and the banner is not shown.
   - Tracker scripts (Meta Pixel, Whop Pixel) that any other code tries to add before a "yes" are held, not loaded,
     and released only if the visitor accepts.
   Public API kept from the old script: window.orbTrack(event, data), window.orbCookieSettings(). */
/* The new look. The sign-in is for everybody (30 Dec 2026, owner: "it should be like whop sign in on general browser"; class lkd). The rest (class lk) is still a private preview
   ("I will test it before you launch it"): only a phone that opened /app/?look=new sees it. /app/?look=old goes back to the old sign-in too. */
try{(function(){if(!/^\/app\/?/.test(location.pathname))return;var q=/[?&]look=(new|old)\b/.exec(location.search);if(q)localStorage.setItem('orb-look',q[1]);
 /* the owner's own phone and laptop show it without any link (30 Dec: "still the same old ones"): known by the signed-in person, or by the name this phone remembers; ?look=old switches it off */
 if(!localStorage.getItem('orb-look')){var h=function(t){for(var i=0,n=2166136261;i<t.length;i++)n=Math.imul(n^t.charCodeAt(i),16777619)>>>0;return n},me='';for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k))try{me=JSON.parse(localStorage.getItem(k)).user.id}catch(e){}}var si={};try{si=(JSON.parse(localStorage.getItem('orb-si')||'{}')||{})['team-in']||{}}catch(e){}if(h(String(me))===547827913||h(String(si.n||'')+' '+String(si.l||''))===3029739894)localStorage.setItem('orb-look','new')}
 var N=localStorage.getItem('orb-look');if(N==='old')return;var D=document,v=/[?&]v=[^&]*/.exec((D.currentScript||{}).src||'')||['?v=1'],l=D.createElement('link'),s=D.createElement('script');
 D.documentElement.classList.add(N==='new'?'lk':'lkd');l.rel='stylesheet';l.href='/assets/claude/x/look.css'+v[0];s.src='/assets/claude/x/look.js'+v[0];s.defer=true;
 /* the old sign-in card is part of the page and was on the screen until the new one was drawn: on a laptop everybody saw the old design first (owner, 30 Dec). It stays out of sight until the new one is there; if that never comes, it shows after 6 s */
 var w=D.createElement('style'),u='html:is(.lk,.lkd):not(.lk-door):not(.ox-on) ';w.textContent=u+':is(#auth,#portal>.exit){opacity:0!important;animation:lkWait 0s 6s forwards!important}@keyframes lkWait{to{opacity:1}}'+u+'#portal{background:#111112!important}'+u.replace('html','html[data-theme=light]')+'#portal{background:#fbfbfb!important}'+u+'#portal:before,'+u+'#portal:after{display:none!important}';var m=/^#(?:login\/)?(student|partner|team)?/.exec(location.hash),p=null;if(/^#(login|(student|partner|team)-in)/.test(location.hash)){p=D.createElement('link');p.rel='preload';p.as='image';p.href='/assets/claude/x/img/brand/door-'+(m&&m[1]||'student')+'.webp'}
 (D.head||D.documentElement).append(w,l,s);if(p)D.head.append(p)})()}catch(e){}
/* The installed app and the browser (owner, 30 Dec 2026: "log out when they left, only the web app alone"; "sometimes it shows the homepage, that is crazy").
   APP (opened from the home screen): stays signed in for good and always opens in the portal, never on the homepage; signed out it opens on the homepage. It comes back to the page
   it was on if that was less than half an hour ago. Signing out by hand, "Sign out everywhere" and a removed account still work.
   BROWSER (Safari, Chrome, ...): signed in only while the person is there. The tab closed = signed out. Away in another app or tab for more than 5 minutes (15 on a
   computer) = signed out. A payment or a call that is running, a reload, a second tab and coming back from Google, a payment or an email link are not "leaving". */
try{(function(){var L=location,S=localStorage,P=sessionStorage,now=Date.now,TK=/^sb-.*-auth-token$/,W=window,D=document,X=/^\/app\/?(index\.html)?$/.test(L.pathname),Q=L.search+L.hash;
 var app=navigator.standalone===true||['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(function(m){return W.matchMedia&&matchMedia('(display-mode: '+m+')').matches});
 var back=/[?&#](code|access_token|token_hash|payment|payment_id|receipt_id|whop|paystack|paid|pkg|buy|ask|ref|reference|trxref|connected|reset|error|error_description)=/.test(Q),classic=/[?&]classic=1/.test(L.search);
 function toks(){var a=[];for(var i=0;i<S.length;i++)if(TK.test(S.key(i)||''))a.push(S.key(i));return a}
 function door(){return'#login/'+({pt:'partner',tm:'team'}[S.getItem('orb-ofx-role')]||'student')}
 function sw(){try{if(navigator.serviceWorker)navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(function(){return navigator.serviceWorker.ready}).then(function(r){if(!r.active)return;r.active.postMessage({orbuni:'keep'});if(app&&navigator.standalone===true)r.active.postMessage({orbuni:'app'})}).catch(function(){})}catch(e){}}
 if(X)setTimeout(sw,2500);
 /* the new assessment took the place of the old start page (30 Dec 2026): every old address of it leads there, with the advert's marks; __AS comes from the worker. Signed-in people
    and a payment on its way back stay */
 function toAs(){try{if(!W.__AS||!X||!/^#(start|quiz|assessment)\b/.test(L.hash)||toks().length||classic||back||/[?&](buy|webinar|look)=/.test(L.search))return false;try{D.documentElement.style.visibility='hidden'}catch(e){}L.replace('/assessment/'+L.search);return true}catch(e){return false}}
 if(toAs())return;W.addEventListener('hashchange',toAs);
 /* a page put in full screen by a film is not the app */
 if(app&&!D.fullscreenElement){W.__orbApp=1;
  var g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==='orb-last-active'?String(now()):g.apply(this,arguments)};
  if(!toks().length)['orb-me','orb-at'].forEach(function(k){S.removeItem(k)});
  var to=function(){try{var l=JSON.parse(S.getItem('orb-at')||'null');if(l&&now()-l.t<432e5&&/^#x\/[\w\/.%-]{1,120}$/.test(l.h)){if(l.y>0&&X)place(l);return l.h}}catch(e){}return'#x/home'};
  /* opened again: the same page AND the same place on it, before the logo goes away (owner, 30 Dec: "pages don't stay where I left them"). A finger, or another page, and it stops */
  function place(l){var t0=now(),fx=0,stop=0,iv,st=W.scrollTo;W.scrollTo=function(a,b){/* the start-up code goes to the top a few times: not over this */if(fx&&!stop&&(a&&typeof a==='object'?a.top:b)===0)return;return st.apply(W,arguments)};function off(){if(stop)return;stop=1;W.scrollTo=st;clearInterval(iv);D.removeEventListener('touchstart',off,true);D.removeEventListener('wheel',off,true)}D.addEventListener('touchstart',off,true);D.addEventListener('wheel',off,true);
   iv=setInterval(function(){if(stop||now()-t0>12e3||(D.documentElement.classList.contains('ox-on')&&L.hash!==l.h))return off();if(!D.documentElement.classList.contains('ox-on')||D.documentElement.scrollHeight-innerHeight<l.y-2)return;if(Math.abs(scrollY-l.y)>2){fx=1;st.call(W,{top:l.y,behavior:'instant'});fx=now();D.documentElement.classList.remove('fx-bars-off');return}if(now()-fx<900)D.documentElement.classList.remove('fx-bars-off');if(!fx)fx=now();if(now()-fx>4000&&!D.getElementById('ofx'))off()},30)}
  /* the homepage only when the person asks for it: "Back to myORBUNI" (?site=1), or a link on another page of the website */
  var asked=/[?&]site=1\b/.test(L.search)||(D.referrer.indexOf(L.origin+'/')===0&&!/^\/app\b/.test(D.referrer.slice(L.origin.length)));
  if((L.pathname==='/'||L.pathname==='/index.html')&&!back&&!asked&&toks().length){try{D.documentElement.style.visibility='hidden'}catch(e){}L.replace('/app/'+to());return}
  /* nobody signed in: the app opens on the homepage, with Sign in at the top (owner, 30 Dec: "the first thing I'm seeing is the sign in page instead of the home screen") */
  if(X&&!classic&&!back&&(!L.hash||L.hash==='#home')&&!/[?&](ref|look|fresh)=/.test(L.search)){if(!toks().length){try{D.documentElement.style.visibility='hidden'}catch(e){}L.replace('/?site=1');return}history.replaceState(null,'','/app/'+to())}
  else if(X&&L.hash==='#login')history.replaceState(null,'','/app/'+L.search.replace(/[?&]source=pwa\b/,'')+door()); /* the door this phone used last */
  else if(X&&/[?&]source=pwa\b/.test(L.search))history.replaceState(null,'','/app/'+L.hash); /* the old start-up code does not know this mark and waits, then gives up and opens the homepage */
  if(X){var keep=function(){if(toks().length&&/^#x\//.test(L.hash))S.setItem('orb-at',JSON.stringify({h:L.hash,t:now(),y:Math.round(W.scrollY||0)}))};D.addEventListener('visibilitychange',function(){if(D.hidden)keep()});W.addEventListener('pagehide',keep);me()}
  return}
 /* the first thing the portal asks for at every start is the person's own profile. The app already has it: it starts with that copy at once and asks for the new one meanwhile.
    What a person may see or do is decided by the database, never by this copy. */
 function me(){var f=W.fetch,used=0,K='orb-me';if(!f)return;W.fetch=function(i,o){var u=typeof i==='string'?i:i&&i.url||'',m=/\/rest\/v1\/profiles\?/.test(u);if(!m)return f.apply(this,arguments);
   var mt=String(o&&o.method||i&&i.method||'GET').toUpperCase();if(mt!=='GET'&&mt!=='HEAD'){used=1;/* a change of the own profile goes into the copy too; anything unclear empties it */try{var w=JSON.parse(S.getItem(K)||'null'),e=(/[?&]id=eq\.([0-9a-f-]{36})/.exec(u)||[])[1];if(w&&e===w.id){var y=JSON.parse(w.b),z=Array.isArray(y)?y[0]:y;Object.assign(z,JSON.parse(o.body));w.b=JSON.stringify(y);S.setItem(K,JSON.stringify(w))}else if(!e)S.removeItem(K)}catch(x){S.removeItem(K)}return f.apply(this,arguments)}
   var id=(/[?&]select=(?:\*|%2A)&id=eq\.([0-9a-f-]{36})$/.exec(u)||[])[1],t=toks()[0],uid='';if(!id||!t||mt!=='GET')return f.apply(this,arguments);try{uid=JSON.parse(S.getItem(t)).user.id}catch(e){}if(uid!==id)return f.apply(this,arguments);
   var c=null;if(!used)try{c=JSON.parse(S.getItem(K)||'null')}catch(e){}if(c&&(c.id!==id||now()-c.t>6048e5))c=null;used=1;
   var r=f.apply(this,arguments).then(function(x){if(x.ok)x.clone().text().then(function(b){try{var n=JSON.parse(b);n=Array.isArray(n)?n[0]:n;if(!n||n.id!==id){S.removeItem(K);if(c)L.reload();return} /* the account is gone: start again without the copy */S.setItem(K,JSON.stringify({id:id,t:now(),b:b,ct:x.headers.get('content-type')||'application/json'}));
     if(c){var q=JSON.parse(c.b);q=Array.isArray(q)?q[0]:q;if(['role','is_owner','must_change_password','partner_id','archived_at','status'].some(function(k){return JSON.stringify(q[k])!==JSON.stringify(n[k])}))L.reload()}}catch(e){}});else if(x.status===401||x.status===403){S.removeItem(K);if(c)L.reload()}return x});
   if(!c)return r;r.catch(function(){});return Promise.resolve(new Response(c.b,{status:200,headers:{'content-type':c.ct}}))}}
 /* ---- browser ---- */
 var LIM=(W.matchMedia&&matchMedia('(pointer:coarse)').matches?5:15)*6e4,ID=P.getItem('orb-tab')||String(now())+Math.random().toString(36).slice(2,7);
 function tabs(){var o={};try{o=JSON.parse(S.getItem('orb-tabs')||'{}')||{}}catch(e){}for(var k in o)if(!(now()-o[k]<LIM))delete o[k];return o}
 function beat(gone){var o=tabs();if(gone)delete o[ID];else o[ID]=now();S.setItem('orb-tabs',JSON.stringify(o))}
 function others(){var o=tabs();return Object.keys(o).some(function(k){return k!==ID})}
 function busy(){/* in a meeting (own frame), maybe sharing another window: that is not leaving */if(D.getElementById('orbmeet'))return 864e5;/* writing to somebody on WhatsApp is work, not leaving */if(now()-(W.__orbAway||0)<36e5)return 36e5;var w=D.getElementById('wsx');if(W.__orbPayReturn||w&&w.classList.contains('on')||D.getElementById('pay-ov'))return 36e5;return[].some.call(D.querySelectorAll('video,audio'),function(v){return v.srcObject&&v.srcObject.active})?864e5:0}
 function wipe(){toks().forEach(function(k){S.removeItem(k)});['orb-last-active','orb-me','orb-at'].forEach(function(k){S.removeItem(k)});P.setItem('orb-out',String(now()))}
 var held=0;function hold(){if(held||!toks().length||!navigator.locks)return;held=1;try{navigator.locks.request('orb-tab',{mode:'shared'},function(){return new Promise(function(){})}).catch(function(){})}catch(e){}}
 function gone(){var l=+P.getItem('orb-left')||0;return l?now()-l:0}
 var live0=P.getItem('orb-live')==='1'&&gone()<LIM;
 if(toks().length&&!back&&!classic){var live=live0,other=others(),own=/^https?:\/\/[^\/]+\/(welcome|pay|paid|agreement|assessment)\b/.test(D.referrer)&&D.referrer.indexOf(L.origin+'/')===0;
  /* another tab said it was there a moment ago: is it really? A tab that is closed holds no lock any more */
  if(!live&&other&&!own&&navigator.locks&&navigator.locks.query)navigator.locks.query().then(function(q){if(!(q.held||[]).some(function(l){return l.name==='orb-tab'})){S.removeItem('orb-tabs');wipe();if(X)L.replace('/app/?bye='+now().toString(36)+door())}else hold()}).catch(function(){});
  if(!live&&!other&&!own){wipe();if(X&&(!L.hash||/^#(x\/|portal=|home)/.test(L.hash)))history.replaceState(null,'','/app/'+door())}}
 if(X&&/[?&]bye=/.test(L.search))history.replaceState(null,'','/app/'+(L.hash||door()));
 if(toks().length)P.removeItem('orb-out');P.setItem('orb-live','1');P.setItem('orb-tab',ID);P.removeItem('orb-left');if(!D.hidden)beat();else P.setItem('orb-left',String(now()));if(live0)hold();
 var leaving=0;function out(){if(leaving)return;leaving=1;var go=function(){wipe();if(X)L.replace('/app/?bye='+now().toString(36)+door());else leaving=0};
  try{var c=W.orbSB;if(c)return Promise.race([c.auth.signOut({scope:'local'}),new Promise(function(r){setTimeout(r,700)})]).then(go,go)}catch(e){}go()}
 function look(){if(D.hidden)return;var a=gone();/* working in another tab of ours is not leaving */if(a>Math.max(LIM,busy())&&toks().length&&!others())return out();P.removeItem('orb-left');beat();hold()}
 D.addEventListener('visibilitychange',function(){if(D.hidden){P.setItem('orb-left',String(now()));beat()}else look()});
 W.addEventListener('pagehide',function(){P.setItem('orb-left',String(now()));beat(1)});W.addEventListener('pageshow',function(e){if(e.persisted)look()});
 setInterval(function(){if(!D.hidden)look();else if(toks().length&&gone()>Math.max(LIM,busy())&&!others())out()},15e3)
 })()}catch(e){}
/* Portal opening (owner, 9 Dec 2026): decided here because this file is the first thing /app/ runs, so the opening covers
   the very first frame (the portal can be on screen before student.js loads). Every time the app opens while signed in;
   never with reduced motion or ?classic=1. 30 Dec: one still logo until the page is finished, like Whop. student.js takes it away. */
try{(function(){var L=location;if(!/^\/app\/?(index\.html)?$/.test(L.pathname)||/[?&]classic=1/.test(L.search))return;
 var s=false;for(var i=0;i<localStorage.length;i++){if(/^sb-.*-auth-token$/.test(localStorage.key(i)||'')){s=true;break}}if(!s)return;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 var r=localStorage.getItem('orb-ofx-role');if(!/^(st|pt|tm)$/.test(r||''))r='st';
 document.documentElement.classList.add('ofx-pre','ofx-r-'+r)})()}catch(e){}

(function(){
  if(window.__orbCk2)return;window.__orbCk2=1;
  var KEY="orb-consent-v1",VER="2026-12-05",WHOP_SCOPE="biz_340OHdZOPCa81N",META_ID="1662842908878793",YEAR=365*864e5;
  var SB="https://ytsebzdykfeiiuxbdtvr.supabase.co",SBK="sb_publishable_mG66ec2eJvB1MCkfVTI8vA_6b-cZYmG";
  var TRK=/(^|\/\/)(connect\.facebook\.net|t\.whop\.tw)\//i;
  function read(){try{var c=JSON.parse(localStorage.getItem(KEY)||"null");return c&&typeof c==="object"?c:null}catch(e){return null}}
  function gpc(){try{return navigator.globalPrivacyControl===true}catch(e){return false}}
  function fresh(c){if(!c)return false;var t=Date.parse(c.ts||"");return !t||Date.now()-t<YEAR}
  function consent(){var c=read();return fresh(c)?c:null}
  /* our own team and partners are not visitors: signed in to those portals = never measured */
  function work(){try{if(!/^(pt|tm)$/.test(localStorage.getItem("orb-ofx-role")||""))return false;for(var i=0;i<localStorage.length;i++)if(/^sb-.*-auth-token$/.test(localStorage.key(i)||""))return true}catch(e){}return false}
  function ok(){return !gpc()&&!work()&&!!(consent()&&consent().marketing===true)}
  window.orbConsentOk=ok;

  /* ---- hold tracker scripts until "yes" ---- */
  var HELD=[];
  function isTrk(n){try{return n&&n.tagName==="SCRIPT"&&TRK.test(n.src||"")}catch(e){return false}}
  var ap=Node.prototype.appendChild,ib=Node.prototype.insertBefore;
  Node.prototype.appendChild=function(n){if(isTrk(n)&&!ok()){HELD.push(n);return n}return ap.call(this,n)};
  Node.prototype.insertBefore=function(n,r){if(isTrk(n)&&!ok()){HELD.push(n);return n}return ib.call(this,n,r)};
  function release(){var h=HELD;HELD=[];h.forEach(function(n){try{ap.call(document.head||document.documentElement,n)}catch(e){}})}

  /* ---- pixels ---- */
  function loadWhop(){if(window.__orbWhopPix)return;window.__orbWhopPix=1;try{
    !function(w,d,s,u,n,a,b){if(w[n])return;a=w[n]={q:[],t:+new Date,s:[],o:u,track:function(){a.q.push([+new Date].concat([].slice.call(arguments)))},setScope:function(){a.s=[].slice.call(arguments).filter(function(x){return typeof x==="string"});a.q.push([+new Date,"setScope"].concat(a.s))},scope:function(){var c=[].slice.call(arguments);return{track:function(){a.q.push([+new Date].concat([].slice.call(arguments)).concat([{__scope:c}]))}}}};b=d.createElement(s);b.async=1;b.src=u+"/s.js";d.getElementsByTagName(s)[0].parentNode.insertBefore(b,d.getElementsByTagName(s)[0])}(window,document,"script","https://t.whop.tw","whop");
    window.whop.setScope(WHOP_SCOPE)}catch(e){}}
  function loadMeta(){if(window.__orbMetaPix||!ok())return;window.__orbMetaPix=1;try{
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    fbq("init",META_ID)}catch(e){}}
  var META={page:"PageView",lead:"Lead",contact:"Contact",schedule:"Schedule",checkout_start:"InitiateCheckout",purchase:"Purchase",view_content:"ViewContent",submit_application:"SubmitApplication"};
  var STD={page:1,purchase:1,lead:1,contact:1,schedule:1,checkout_start:1,view_content:1};
  function send(ev,data){data=data||{};
    try{window.whop&&window.whop.track(ev==="checkout_start"?"initiate_checkout":ev,data)}catch(e){}
    try{if(window.fbq&&META[ev]){var p={};if(data.value!=null){p.value=Number(data.value);p.currency=data.currency||"USD"}
      if(data.content_name)p.content_name=String(data.content_name).slice(0,60);
      fbq(STD[ev]?"track":"trackCustom",META[ev],p,data.event_id?{eventID:data.event_id}:undefined)}}catch(e){}}
  var Q=[];
  function track(ev,data){if(ok()){loadWhop();loadMeta();send(ev,data);return}if(!consent()&&!gpc()&&Q.length<40)Q.push([ev,data])}
  /* the portal (/app/) has its own tracker; on the public pages this one is used */
  if(!/^\/app\//.test(location.pathname))window.orbTrack=track;

  /* ---- words ---- */
  var T={
    en:{t:"Your privacy, your choice",s:"We use cookies to keep you signed in and to see which adverts bring students to us (Meta and Whop).",p:"We use cookies to keep you signed in, make the site work, and see which of our adverts help students find us (Meta and Whop). Accept all, or reject the ones that are not needed.",sA:"You have accepted all cookies.",sR:"You have rejected the cookies that are not needed. The site still works.",sN:"You have not chosen yet.",
      yes:"Accept all",no:"Reject all",more:"Choose",st:"Cookie settings",nec:"Necessary",necS:"Sign-in, light or dark mode, language, the robot check and payments. The site cannot work without them.",on:"Always on",
      ad:"Ad measurement",adS:"Meta Pixel and Whop Pixel: which adverts brought you here. Never used to see your documents or messages.",save:"Save my choices",gp:"Your browser sends Global Privacy Control, so only the cookies the site needs are used.",
      pol:"Privacy policy",ck:"Cookie policy",foot:"Change your mind any time from Cookie settings at the bottom of every page.",done:"Saved"},
    fr:{t:"Votre vie privée, votre choix",s:"Des cookies pour vous garder connecté et savoir quelles publicités nous amènent des étudiants (Meta et Whop).",p:"Nous utilisons des cookies pour vous garder connecté, faire fonctionner le site et savoir quelles publicités aident les étudiants à nous trouver (Meta et Whop). Acceptez tout, ou refusez ceux qui ne sont pas nécessaires.",sA:"Vous avez accepté tous les cookies.",sR:"Vous avez refusé les cookies non nécessaires. Le site fonctionne quand même.",sN:"Vous n'avez pas encore choisi.",
      yes:"Tout accepter",no:"Tout refuser",more:"Choisir",st:"Paramètres des cookies",nec:"Nécessaires",necS:"Connexion, mode clair ou sombre, langue, vérification anti-robot et paiements. Le site ne fonctionne pas sans eux.",on:"Toujours actifs",
      ad:"Mesure publicitaire",adS:"Pixel Meta et pixel Whop : quelles publicités vous ont amené ici. Jamais utilisés pour voir vos documents ou messages.",save:"Enregistrer mes choix",gp:"Votre navigateur envoie Global Privacy Control : cette option reste désactivée.",
      pol:"Politique de confidentialité",ck:"Politique cookies",foot:"Changez d'avis à tout moment depuis « Paramètres des cookies » en bas de chaque page.",done:"Enregistré"},
    ar:{t:"خصوصيتك، اختيارك",s:"نستخدم ملفات تعريف الارتباط لإبقائك مسجّل الدخول ولمعرفة أي إعلانات تجلب الطلاب إلينا (Meta وWhop).",p:"نستخدم ملفات تعريف الارتباط لإبقائك مسجّل الدخول وليعمل الموقع ولمعرفة أي إعلاناتنا تساعد الطلاب على إيجادنا (Meta وWhop). اقبل الكل، أو ارفض غير الضروري منها.",sA:"لقد قبلت كل ملفات تعريف الارتباط.",sR:"لقد رفضت ملفات تعريف الارتباط غير الضرورية. الموقع يعمل كالمعتاد.",sN:"لم تختر بعد.",
      yes:"قبول الكل",no:"رفض الكل",more:"اختيار",st:"إعدادات ملفات الارتباط",nec:"ضرورية",necS:"تسجيل الدخول، الوضع الفاتح أو الداكن، اللغة، التحقق من الروبوت والمدفوعات. لا يعمل الموقع بدونها.",on:"مفعّلة دائمًا",
      ad:"قياس الإعلانات",adS:"بكسل Meta وبكسل Whop: أي إعلان أوصلك إلينا. لا تُستخدم أبدًا للاطلاع على مستنداتك أو رسائلك.",save:"حفظ اختياراتي",gp:"متصفحك يرسل إشارة Global Privacy Control، لذا يبقى هذا الخيار متوقفًا.",
      pol:"سياسة الخصوصية",ck:"سياسة ملفات الارتباط",foot:"يمكنك تغيير رأيك في أي وقت من «إعدادات ملفات الارتباط» أسفل كل صفحة.",done:"تم الحفظ"}};
  function lang(){var l="";try{l=(document.documentElement.getAttribute("lang")||localStorage.getItem("orb-lang")||navigator.language||"en").slice(0,2).toLowerCase()}catch(e){}return T[l]?l:"en"}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  /* ---- look ---- */
  var CSS=""
  +"#oc-ck,#oc-ck *{box-sizing:border-box}"
  +"#oc-ck{--ck-bg:rgba(255,255,255,.86);--ck-t:#1d1d1f;--ck-t2:#6e6e73;--ck-line:rgba(0,0,0,.08);--ck-b1:#1d1d1f;--ck-b1t:#fff;--ck-b2:rgba(118,118,128,.14);--ck-b2t:#1d1d1f;--ck-on:#34c759;--ck-off:rgba(120,120,128,.24);--ck-ring:rgba(0,0,0,.06);"
  +"position:fixed;z-index:2147483000;left:0;right:0;bottom:0;padding:0 10px calc(10px + env(safe-area-inset-bottom));pointer-events:none;font:15px/1.45 -apple-system,BlinkMacSystemFont,'SF Pro Text',Inter,'Segoe UI',Roboto,system-ui,sans-serif;-webkit-font-smoothing:antialiased;color:var(--ck-t)}"
  +"@media (prefers-color-scheme:dark){html:not([data-theme=light]) #oc-ck{--ck-bg:rgba(28,28,30,.86);--ck-t:#f5f5f7;--ck-t2:#a1a1a6;--ck-line:rgba(255,255,255,.1);--ck-b1:#f5f5f7;--ck-b1t:#000;--ck-b2:rgba(118,118,128,.28);--ck-b2t:#f5f5f7;--ck-ring:rgba(255,255,255,.08)}}"
  +"html[data-theme=dark] #oc-ck{--ck-bg:rgba(28,28,30,.86);--ck-t:#f5f5f7;--ck-t2:#a1a1a6;--ck-line:rgba(255,255,255,.1);--ck-b1:#f5f5f7;--ck-b1t:#000;--ck-b2:rgba(118,118,128,.28);--ck-b2t:#f5f5f7;--ck-ring:rgba(255,255,255,.08)}"
  +"#oc-ck .ck-c{pointer-events:auto;max-width:440px;margin:0 auto;background:var(--ck-bg);-webkit-backdrop-filter:saturate(180%) blur(28px);backdrop-filter:saturate(180%) blur(28px);border-radius:26px;box-shadow:0 0 0 .5px var(--ck-ring),0 24px 60px -12px rgba(0,0,0,.35);padding:22px 20px 16px;"
  +"transform:translateY(calc(100% + 40px));opacity:0;transition:transform .6s cubic-bezier(.32,.72,0,1),opacity .35s ease}"
  +"#oc-ck.in .ck-c{transform:none;opacity:1}"
  +"@media (min-width:760px){#oc-ck{left:24px;right:auto;bottom:24px;padding:0}#oc-ck .ck-c{width:420px;margin:0}}"
  +"#oc-ck .ck-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--ck-b2);margin-bottom:12px}"
  +"#oc-ck .ck-ic svg{width:22px;height:22px;fill:none;stroke:var(--ck-t);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
  +"#oc-ck h2{margin:0 0 6px;font-size:20px;line-height:1.2;font-weight:700;letter-spacing:-.022em;color:var(--ck-t)}"
  +"#oc-ck p{margin:0;color:var(--ck-t2);font-size:14.5px}"
  +"#oc-ck .ck-bt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}"
  +"#oc-ck button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}"
  +"#oc-ck .ck-b{min-height:50px;border:0;border-radius:14px;font-size:16px;font-weight:600;letter-spacing:-.01em;background:var(--ck-b2);color:var(--ck-b2t);transition:transform .15s ease,opacity .15s ease}"
  +"#oc-ck .ck-b:active{transform:scale(.97);opacity:.85}"
  +"#oc-ck .ck-b.y{background:var(--ck-b1);color:var(--ck-b1t)}"
  +"#oc-ck .ck-b:focus-visible,#oc-ck .ck-l:focus-visible,#oc-ck .ck-tg:focus-visible{outline:3px solid #0a84ff;outline-offset:2px}"
  +"#oc-ck .ck-ft{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 14px;margin-top:12px;font-size:13px}"
  +"#oc-ck .ck-l{background:none;border:0;padding:6px 2px;color:var(--ck-t);font-weight:600;text-decoration:none}"
  +"#oc-ck a.ck-l{color:var(--ck-t2);font-weight:500}"
  +"#oc-ck .ck-rw{display:flex;gap:14px;align-items:center;justify-content:space-between;padding:14px 0;border-top:.5px solid var(--ck-line)}"
  +"#oc-ck .ck-rw:first-of-type{border-top:0}"
  +"#oc-ck .ck-rw b{display:block;font-size:15.5px;font-weight:600;color:var(--ck-t)}#oc-ck .ck-rw small{display:block;font-size:13px;color:var(--ck-t2);margin-top:2px}"
  +"#oc-ck .ck-on{font-size:13px;color:var(--ck-t2);white-space:nowrap}"
  +"#oc-ck .ck-tg{flex:none;position:relative;width:51px;height:31px;border-radius:31px;border:0;background:var(--ck-off);transition:background .25s ease}"
  +"#oc-ck .ck-tg::after{content:'';position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.15),0 1px 1px rgba(0,0,0,.16);transition:transform .3s cubic-bezier(.32,.72,0,1)}"
  +"#oc-ck .ck-tg[aria-checked=true]{background:var(--ck-on)}#oc-ck .ck-tg[aria-checked=true]::after{transform:translateX(20px)}"
  +"#oc-ck .ck-tg[disabled]{opacity:.45}"
  +"#oc-ck .ck-gp{font-size:12.5px;color:var(--ck-t2);margin:-6px 0 6px}"
  +"#oc-ck .ck-st{margin-top:12px;font-weight:600;color:var(--ck-t)}#oc-ck .ck-b[disabled]{opacity:.4}"
  +"#oc-ck .ck-note{font-size:12.5px;color:var(--ck-t2);text-align:center;margin-top:10px}"
  +"#oc-ck .ck-x{position:absolute;top:14px;right:14px;width:30px;height:30px;border-radius:50%;border:0;background:var(--ck-b2);display:grid;place-items:center}"
  +"#oc-ck .ck-x svg{width:14px;height:14px;stroke:var(--ck-t2);stroke-width:2.4;stroke-linecap:round}"
  +"#oc-ck .ck-c{position:relative}"
  +"#oc-ck[dir=rtl] .ck-x{right:auto;left:14px}#oc-ck[dir=rtl] .ck-tg::after{left:auto;right:2px}#oc-ck[dir=rtl] .ck-tg[aria-checked=true]::after{transform:translateX(-20px)}"
  +"#oc-ck .ck-toast{text-align:center;font-weight:600;padding:6px 0 2px}"
  /* the first question is small (30 Dec 2026: it covered half of a phone): two lines, two equal buttons */
  +"#oc-ck .ck-mini{padding:14px 14px 10px;border-radius:22px}#oc-ck .ck-mini .ck-ic{display:none}#oc-ck .ck-mini h2{font-size:15.5px;margin:0 2px 3px}#oc-ck .ck-mini p{font-size:13px;line-height:1.4;margin:0 2px}#oc-ck .ck-mini .ck-bt{margin-top:11px;gap:8px}#oc-ck .ck-mini .ck-b{min-height:44px;border-radius:12px;font-size:15px}#oc-ck .ck-mini .ck-ft{margin-top:5px;font-size:12.5px;gap:0 14px}"
  +"@media (prefers-reduced-motion:reduce){#oc-ck .ck-c,#oc-ck .ck-tg,#oc-ck .ck-tg::after{transition:none}}"
  /* the old banners never show again */
  +"#orb-cc,#orb-ck,#orb-cks,#orb-ck-dim{display:none!important}";
  var IC='<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>';
  var X='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function root(){var r=document.getElementById("oc-ck");if(r)return r;
    if(!document.getElementById("oc-ck-css")){var st=document.createElement("style");st.id="oc-ck-css";st.textContent=CSS;(document.head||document.documentElement).appendChild(st)}
    r=document.createElement("div");r.id="oc-ck";document.body.appendChild(r);return r}
  function shut(){var r=document.getElementById("oc-ck");if(!r)return;r.classList.remove("in");setTimeout(function(){if(r.parentNode&&!r.classList.contains("in"))r.remove()},500)}
  function vid(){try{var v=localStorage.getItem("orb-vid");if(!v){v=(crypto.randomUUID?crypto.randomUUID():(Date.now().toString(36)+Math.random().toString(36).slice(2)));localStorage.setItem("orb-vid",v)}return v}catch(e){return ""}}
  function log(m){try{var v=vid();if(!v)return;fetch(SB+"/rest/v1/rpc/log_cookie_consent",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json",apikey:SBK,Authorization:"Bearer "+SBK},
    body:JSON.stringify({p_visitor:v,p_marketing:!!m,p_version:VER,p_page:location.pathname.slice(0,120),p_lang:lang(),p_ua:navigator.userAgent.slice(0,300)})}).catch(function(){})}catch(e){}}
  function save(m){var had=ok();m=!!m&&!gpc();
    try{localStorage.setItem(KEY,JSON.stringify({v:2,marketing:m,necessary:true,ver:VER,ts:new Date().toISOString()}))}catch(e){}
    log(m);
    try{window.dispatchEvent(new CustomEvent("orb:consent",{detail:{marketing:m}}))}catch(e){}
    if(m){release();loadWhop();loadMeta();var q=Q;Q=[];q.forEach(function(x){send(x[0],x[1])});try{if(typeof window.orbPixelsStart==="function")window.orbPixelsStart()}catch(e){}}
    else{Q=[];HELD=[];if(had)setTimeout(function(){location.reload()},350)}}

  function show(detail){var L=T[lang()],r=root(),g=gpc(),c=consent(),on=!g&&!!(c&&c.marketing===true);
    r.setAttribute("dir",lang()==="ar"?"rtl":"ltr");
    r.innerHTML='<div class="ck-c'+(detail?'':' ck-mini')+'" role="dialog" aria-modal="false" aria-labelledby="oc-ck-h" aria-describedby="oc-ck-p">'
      +(detail?'<button type="button" class="ck-x" data-ck="close" aria-label="Close">'+X+'</button>':'')
      +'<div class="ck-ic" aria-hidden="true">'+IC+'</div>'
      +(detail
        ?'<h2 id="oc-ck-h">'+esc(L.st)+'</h2><p id="oc-ck-p">'+esc(L.p)+'</p>'
          +'<p class="ck-st">'+esc(g?L.gp:!c?L.sN:on?L.sA:L.sR)+'</p>'
          +'<div class="ck-bt"><button type="button" class="ck-b" data-ck="no">'+esc(L.no)+'</button><button type="button" class="ck-b y" data-ck="yes"'+(g?' disabled':'')+'>'+esc(L.yes)+'</button></div>'
        :'<h2 id="oc-ck-h">'+esc(L.t)+'</h2><p id="oc-ck-p">'+esc(L.s||L.p)+'</p>'
          +'<div class="ck-bt"><button type="button" class="ck-b" data-ck="no">'+esc(L.no)+'</button><button type="button" class="ck-b y" data-ck="yes">'+esc(L.yes)+'</button></div>')
      +'<div class="ck-ft">'
      +'<a class="ck-l" href="/privacy/">'+esc(L.pol)+'</a><a class="ck-l" href="/privacy/#cookies">'+esc(L.ck)+'</a></div>'
      +(detail?'<p class="ck-note">'+esc(L.foot)+'</p>':'')
      +'</div>';
    r.onclick=function(e){var t=e.target.closest&&e.target.closest("[data-ck],.ck-tg");if(!t)return;
      if(t.classList.contains("ck-tg")){if(!t.disabled)t.setAttribute("aria-checked",t.getAttribute("aria-checked")!=="true");return}
      var k=t.getAttribute("data-ck");
      if(k==="yes")done(true);else if(k==="no")done(false);else if(k==="more")show(true);
      else if(k==="save"){var tg=r.querySelector(".ck-tg");done(!!tg&&tg.getAttribute("aria-checked")==="true")}
      else if(k==="close"){if(consent())shut();else show(false)}};
    requestAnimationFrame(function(){requestAnimationFrame(function(){r.classList.add("in")})})}
  function done(m){save(m);var r=document.getElementById("oc-ck");if(r){var c=r.querySelector(".ck-c");if(c)c.innerHTML='<div class="ck-toast">✓ '+esc(T[lang()].done)+'</div>'}setTimeout(shut,700)}
  function settings(){show(true);return false}
  window.orbCookieSettings=window.__orbCkSettings=settings;
  document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest('[data-cookie-settings],.cks,a[href$="#cookies"]:not([href^="/privacy"])');if(t){e.preventDefault();settings()}},true);
  /* the privacy page still describes the old rule (EU-only asking): say what the site does now */
  function fixPolicy(){try{var re=/If you visit from the European Union[\s\S]*?switch them off at any time below\./;
    [].forEach.call(document.querySelectorAll("p"),function(p){if(re.test(p.innerHTML))p.innerHTML=p.innerHTML.replace(re,"They do not load at all until you press <b>Accept all</b> in the cookie banner, wherever you visit from. Every new visitor is asked once, and again after 12 months; your choice is recorded, without your IP address, so we can show that you gave it.")})}catch(e){}}
  function start(){
    fixPolicy();setTimeout(fixPolicy,1500);
    try{if(!/^\/app\//.test(location.pathname))track("page")}catch(e){}
    /* the installed app measures nothing, so it has nothing to ask; and the question never lies over the sign-in button (owner's recording, 30 Dec): it waits until that page is gone */
    if(consent()||gpc()||window.__orbApp)return;
    setTimeout(function ask(){if(consent())return;if(document.getElementById("acard")&&/\blk-door\b/.test(document.documentElement.className)||/^#(login|(student|partner|team)-in)/.test(location.hash))return setTimeout(ask,1000);show(false)},600)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();

/* Portal helper (not cookies): this file runs first in the /app/ head, before Supabase reads the URL. When someone arrives from an
   email sign-in link or Google, or has just pressed a sign-in button, note it so the portal can play the welcome animation once. */
(function(){try{if(!/^\/app\/?/.test(location.pathname))return;var u=location.href;
 if(/access_token=|[?&]code=|type=(magiclink|signup|invite|email)/.test(u))sessionStorage.setItem('orb-fresh-in',String(Date.now()));
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a');if(!b)return;var t=(b.textContent||'').toLowerCase();if(/google|apple|sign in with|continue with|magic link|email me|send link/.test(t))sessionStorage.setItem('orb-fresh-in',String(Date.now()))},true);}catch(e){}})();
