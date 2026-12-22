/* The website's language never changes by itself: only a real choice changes it (owner, 22 Dec 2026: "I signed out and the homepage was Arabic, sometimes French").
   Uses the script the worker puts in front of every page's own language script. WORKER = the worker file. */
const {chromium}=require('playwright'),fs=require('fs');
const W=fs.readFileSync(process.env.WORKER||__dirname+'/../cf-overrides/worker-live.js','utf8');
const L=/const __LANG=`([\s\S]*?)`;/.exec(W);if(!L){console.error('✗ the language guard is in the worker');process.exit(1)}
const guard=(0,eval)('`'+L[1]+'`');
const BOOT='<script>(function(){var L="en",d=document.documentElement;try{var q=(location.search.match(/[?&]lang=(en|fr|ar)(&|$)/)||[])[1];if(q){localStorage.setItem("orb-lang",q);L=q}else{var s=localStorage.getItem("orb-lang");if(s)L=s;else{var n=navigator.languages||[navigator.language||""];for(var i=0;i<n.length;i++){var c=String(n[i]).slice(0,2).toLowerCase();if(c==="fr"||c==="ar"){L=c;break}if(c==="en")break}}}}catch(e){}window.ORB_LANG=L;d.lang=L})();window.orbSetLang=function(k){localStorage.setItem("orb-lang",k);var u=new URL(location.href);u.searchParams.delete("lang");location.replace(u.toString())}</script>';
function ok(c,m){if(!c){console.error('✗ '+m);process.exitCode=1}else console.log('✓ '+m)}
(async()=>{const b=await chromium.launch();
 async function ctx(langs,old){const c=await b.newContext({locale:langs[0]});await c.addInitScript(l=>{Object.defineProperty(navigator,'languages',{get:()=>l})},langs);await c.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><head>'+guard+BOOT+'</head><body>x</body></html>'}));const p=await c.newPage();await p.goto('https://myorbuni.com/privacy/');if(old){await p.evaluate(o=>localStorage.setItem('orb-lang',o),old)}return p}
 const lang=p=>p.evaluate(()=>document.documentElement.lang),go=(p,u='/')=>p.goto('https://myorbuni.com'+u);
 let p=await ctx(['tr-TR','ar','fr','en']);await go(p);ok(await lang(p)==='en','Arabic or French further down the phone\'s list: English');
 p=await ctx(['en-GB'],'ar');await go(p);ok(await lang(p)==='en','an old accidental Arabic is cleaned up');
 p=await ctx(['fr-FR','en']);await go(p);ok(await lang(p)==='fr','a phone that is in French still gets French');
 p=await ctx(['en-GB']);await go(p,'/?lang=ar');ok(await lang(p)==='ar','a link in Arabic opens in Arabic');await go(p,'/faq/');ok(await lang(p)==='ar','and stays Arabic during that visit');const p2=await p.context().newPage();await go(p2);ok(await lang(p2)==='en','the next visit is English again');
 await Promise.all([p2.waitForNavigation(),p2.evaluate(()=>orbSetLang('fr'))]);ok(await lang(p2)==='fr','choosing French changes it');await go(p2,'/about/');ok(await lang(p2)==='fr','and it is remembered');
 await p2.evaluate(()=>{document.documentElement.classList.add('ox-on');window.orbLangAsk=(k,g)=>{window.asked=k}; orbSetLang('ar')});ok(await p2.evaluate(()=>window.asked==='ar'&&localStorage.getItem('orb-lang-ok')==='fr'),'in a portal it asks first, and nothing changes without a yes');
 await b.close()})().catch(e=>{console.error(e);process.exit(1)});
