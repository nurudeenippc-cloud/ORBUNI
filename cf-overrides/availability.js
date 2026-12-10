/* myORBUNI programme availability (10 Dec 2026). Served by orbuni-edge at /assets/claude/availability.js and added to
   /universities/<slug>/ and /search/. Reads public.programmes.availability (public, active rows) with the publishable key and
   marks closed programmes "Not available for Spring \u00b7 expected to open for Fall". Open ones get a small "Open for Spring" tag.
   Changes nothing if Supabase cannot be reached or a row cannot be matched with certainty. */
(function(){
var SB='https://ytsebzdykfeiiuxbdtvr.supabase.co/rest/v1/',K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0c2ViemR5a2ZlaWl1eGJkdHZyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3NjA3MzAsImV4cCI6MjEwMzMzNjczMH0.oE8lsH369xlGm9SpeB3eY5zc_hITORg2_XuAx9wmXN4';
var TXT_C='Not available for Spring \u00b7 expected to open for Fall',TXT_O='Open for Spring';
function n(s){return String(s==null?'':s).replace(/\u0130/g,'I').replace(/\u0131/g,'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9.]+/g,' ').trim()}
function num(s){var m=String(s||'').replace(/,/g,'').match(/(\d+(?:\.\d+)?)/);return m?Math.round(+m[1]):null}
var FULL={'':1,'full time':1,'fulltime':1,'day':1,'daytime':1,'normal':1};
/* rows: DB rows {course,degree_level,language,duration,study_mode,net_fee,published_fee,availability}; it: what the page shows */
function decide(rows,it){var c=rows.filter(function(r){return n(r.course)===n(it.course)&&(!it.degree||n(r.degree_level)===n(it.degree))&&(!it.lang||n(r.language)===n(it.lang))&&(!it.dur||n(r.duration)===n(it.dur))});
 if(!c.length)return null;
 if('mode' in it){var m=c.filter(function(r){return it.mode?n(r.study_mode)===n(it.mode):FULL[n(r.study_mode)]});if(m.length)c=m}
 var st=uniq(c);if(st.length===1)return st[0];
 if(it.fee!=null){var f=c.filter(function(r){return num(r.net_fee)===it.fee||num(r.published_fee)===it.fee});st=uniq(f);if(st.length===1)return st[0]}
 return null}
function uniq(c){var o={},a=[];c.forEach(function(r){var s=r.availability;if((s==='open'||s==='closed')&&!o[s]){o[s]=1;a.push(s)}});return a}
function counts(rows){var o=0,c=0;rows.forEach(function(r){if(r.availability==="open")o++;else if(r.availability==="closed")c++});return{open:o,closed:c,total:o+c}}
if(typeof document==='undefined'){if(typeof module!=='undefined')module.exports={decide:decide,counts:counts,n:n,num:num};return}
if(window.__orbAv)return;window.__orbAv=1;
var path=location.pathname,isU=/^\/universities\/[^\/]+\/?$/.test(path),isS=/^\/search\/?$/.test(path);if(!isU&&!isS)return;
function get(q){return fetch(SB+q,{headers:{apikey:K,Authorization:'Bearer '+K,Accept:'application/json'}}).then(function(r){if(!r.ok)throw 0;return r.json()})}
var UNI=null;function unis(){return UNI||(UNI=get('universities?select=id,name&active=eq.true').then(function(a){var m={};a.forEach(function(u){m[n(u.name)]=u.id});return m}))}
var PC={};function progs(id){return PC[id]||(PC[id]=get('programmes?select=course,degree_level,language,duration,study_mode,net_fee,published_fee,availability&active=eq.true&university_id=eq.'+id+'&limit=3000'))}
function css(){if(document.getElementById('orb-av-css'))return;var s=document.createElement('style');s.id='orb-av-css';s.textContent=
'.orb-av{display:flex;align-items:center;gap:6px;width:fit-content;max-width:100%;margin:6px 0 0;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;line-height:1.35;letter-spacing:0;white-space:normal;text-transform:none;box-sizing:border-box}'+
'.orb-av:before{content:"";flex:0 0 6px;width:6px;height:6px;border-radius:50%;background:currentColor}'+
'.orb-av-c{background:rgba(255,149,0,.13);color:#9a5300;border:1px solid rgba(255,149,0,.38)}'+
'.orb-av-o{background:rgba(52,199,89,.11);color:#1b7a36;border:1px solid rgba(52,199,89,.32)}'+
'html[data-theme=dark] .orb-av-c{background:rgba(255,159,10,.15);color:#ffb340;border-color:rgba(255,159,10,.42)}'+
'html[data-theme=dark] .orb-av-o{background:rgba(48,209,88,.12);color:#4cd964;border-color:rgba(48,209,88,.35)}'+
'@media (prefers-color-scheme:dark){html:not([data-theme=light]) .orb-av-c{background:rgba(255,159,10,.15);color:#ffb340;border-color:rgba(255,159,10,.42)}html:not([data-theme=light]) .orb-av-o{background:rgba(48,209,88,.12);color:#4cd964;border-color:rgba(48,209,88,.35)}}'+
'.orb-av-sum{margin:6px 0 12px;font-size:14px;line-height:1.5;opacity:.85}.orb-av-sum b{font-weight:650}';
(document.head||document.documentElement).appendChild(s)}
function pill(s){var e=document.createElement('span');e.className='orb-av '+(s==='closed'?'orb-av-c':'orb-av-o');e.setAttribute('data-orb-av',s);e.textContent=s==='closed'?TXT_C:TXT_O;return e}
function mark(host,s){if(!host||host.querySelector('[data-orb-av]'))return;if(s!=='open'&&s!=='closed')return;host.appendChild(pill(s))}
function txt(e){return e?e.textContent.replace(/\s+/g,' ').trim():''}
function watch(root,fn){var t;fn();try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(fn,60)}).observe(root,{childList:true,subtree:true})}catch(e){}}
function uniPage(){var h=document.querySelector('h1');if(!h)return;var name=txt(h);
 unis().then(function(m){var id=m[n(name)];if(!id)return;return progs(id).then(function(rows){if(!rows||!rows.length)return;css();
  var list=document.querySelector('[data-nbp]')||document.querySelector('.nbplist');
  function run(){document.querySelectorAll('li.nbp').forEach(function(li){if(li.querySelector('[data-orb-av]'))return;var t=li.querySelector('.nbp-t');if(!t)return;
   var parts=txt(t.querySelector('small')).split('\u00b7').map(function(x){return x.trim()});
   var it={course:txt(t.querySelector('b')),degree:li.getAttribute('data-l')||'',lang:parts[0]||'',dur:parts[1]||'',mode:parts[2]||'',fee:num(txt(li.querySelector('.nbp-f b')))};
   mark(t,decide(rows,it))})}
  if(list)watch(list,run);else run();
  var c=counts(rows);if(!c.total)return;var sec=document.getElementById('programmes'),head=sec&&sec.querySelector('.v6t');
  if(head&&!document.getElementById('orb-av-sum')){var p=document.createElement('p');p.id='orb-av-sum';p.className='orb-av-sum';
   var listed=document.querySelectorAll('li.nbp').length;
   var s=c.closed===0?'All <b>'+c.total+'</b> programmes are open for the Spring intake.':c.open===0?'None of the <b>'+c.total+'</b> programmes is open for the Spring intake. They are expected to open for Fall.':'<b>'+c.open+' of '+c.total+'</b> programmes are open for the Spring intake. The rest are expected to open for Fall.';
   if(listed&&listed<c.total)s+=' The list below shows '+listed+' of them.';
   p.innerHTML=s;head.parentNode.insertBefore(p,head.nextSibling)}
  document.querySelectorAll('.nbstats .stat').forEach(function(st){var sp=st.querySelector('span'),b=st.querySelector('b');if(sp&&b&&/^programmes?$/i.test(txt(sp))&&/^\d+$/.test(txt(b))&&+txt(b)!==c.total)b.textContent=String(c.total)})
 })}).catch(function(){})}
function searchPage(){var out=document.getElementById('sres');if(!out)return;var busy=0;
 function run(){var as=out.querySelectorAll('.slist a');if(!as.length)return;var need=[];
  unis().then(function(m){var jobs={};as.forEach(function(a){if(a.querySelector('[data-orb-av]'))return;var parts=txt(a.querySelector('small')).split('\u00b7').map(function(x){return x.trim()});if(parts.length<3)return;
    var it={course:txt(a.querySelector('b')),lang:parts[parts.length-1],degree:parts[parts.length-2],uni:parts.slice(0,parts.length-2).join(' \u00b7 '),fee:num(txt(a.querySelector('span')))};
    var id=m[n(it.uni)];if(!id)return;(jobs[id]=jobs[id]||[]).push([a,it])});
   Object.keys(jobs).forEach(function(id){progs(id).then(function(rows){css();jobs[id].forEach(function(x){if(!x[0].isConnected)return;var sm=x[0].querySelector('small');mark(sm||x[0],decide(rows,x[1]))})}).catch(function(){})})}).catch(function(){})}
 watch(out,run)}
function go(){try{if(isU)uniPage();else searchPage()}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
