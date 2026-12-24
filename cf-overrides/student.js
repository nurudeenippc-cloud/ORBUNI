/* Orbuni student portal, Home: sharp hero photos, "From ORBUNI" news feed, calmer motion. Data: feed_posts / feed_likes, as the classic feed. */
(function(){if(window.__ocs)return;window.__ocs=1;
/* cookies: every visitor is asked (consent.js); the old EU-only rule is switched off here too */
try{window.orbNeedsAsk=function(){return true};if(window.__orbCkSettings)window.orbCookieSettings=window.__orbCkSettings;}catch(e){}
var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var UN=function(id,w){return 'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w='+w+'&q=78'};
var PH={galata:['photo-1726808260756-ec1d4eceaf71','Galata Tower above Istanbul rooftops'],grad:['photo-1624727828618-ee42ef2ec5cf','A graduate throwing a cap in the air'],campus:['photo-1741528803192-5cb5412faa19','Students walking across a university campus'],bosphorus:['photo-1608677662924-8b83590f474e','The Bosphorus Bridge in Istanbul at night']};
function hq(k,eager){var p=PH[k];return '<img class="oc-hq" src="'+UN(p[0],1200)+'" srcset="'+UN(p[0],800)+' 800w, '+UN(p[0],1200)+' 1200w, '+UN(p[0],1800)+' 1800w" sizes="100vw" alt="'+E(p[1])+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';}
var CUR=[{k:'Scholarships',t:'Up to 75% off tuition',meta:['Places at partner universities','Ask your counsellor'],ph:'grad',btn:'See scholarships',go:"OCS.sch()"},
 {k:'Universities',t:'Find your university',meta:['Türkiye','Northern Cyprus','Germany'],ph:'campus',btn:'Explore',go:"OX.go('unis')"},
 {k:'Student housing',t:'A real room, before you fly',meta:['Women','Men','Mixed'],ph:'bosphorus',btn:'See housing',go:"OCS.housing()"}];
var NEWS=null;
function src(s){s=String(s||'');return /^(photos|video)\//.test(s)?'/'+s:s;}
function thumb(x){return x&&(x.type==='video'||/\.(mp4|webm|mov)(\?|$)/i.test(x.src||''))?(x.poster||String(x.src).replace(/\.(mp4|webm|mov)(\?.*)?$/i,'-poster.jpg')):(x&&x.src);}
function isVid(x){return !!x&&(x.type==='video'||/\.(mp4|webm|mov)(\?|$)/i.test(String(x.src||'')));}
function ago(t){try{return OX.ago(t)}catch(e){return ''}}
function sb(){return OX.sb();}
function me(){try{return OX.me()}catch(e){return null}}
async function load(){if(NEWS)return NEWS;var r=await sb().from('feed_posts').select('*').is('deleted_at',null).order('created_at',{ascending:false}).limit(10);var posts=(r.data||[]).filter(function(p){return p.audience!=='team'&&p.audience!=='partners'});
 var liked={};var m=me();if(m&&posts.length){try{var l=await sb().from('feed_likes').select('post_id').eq('profile_id',m.id).in('post_id',posts.map(function(p){return p.id}));(l.data||[]).forEach(function(x){liked[x.post_id]=true})}catch(e){}}
 try{if(window.FEED7){posts.forEach(function(p){if(!FEED7.posts.some(function(q){return q.id===p.id}))FEED7.posts.push(p)});Object.keys(liked).forEach(function(k){FEED7.liked[k]=true});}}catch(e){}
 NEWS={posts:posts,liked:liked};return NEWS;}
var IC={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.4-9.3-9.2C1.4 7.8 3.6 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.3 4.3 6.8-1.8 4.8-9.3 9.2-9.3 9.2z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',chev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
(function(){var sv=function(d,f,c){return '<svg viewBox="0 0 24 24" aria-hidden="true" class="oxi oc-i'+(c?' '+c:'')+'"'+(f?'':' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"')+'>'+d+'</svg>'};
 IC.check=IC.check||sv('<path d="m5 12.5 4.2 4.2L19 7"/>');IC.grid=sv('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>');
 IC.pin=sv('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>');IC.cap=sv('<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3V11"/>');
 IC.x=sv('<path d="M6 6l12 12M18 6 6 18"/>');IC.spark=sv('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>');IC.flag=sv('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>');IC.chat=sv('<path d="M4 5h16v11H9l-5 4z"/>');IC.doc=sv('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>');IC.share=sv('<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 12v8h14v-8"/>');IC.search=sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>');IC.plus=sv('<path d="M12 5v14M5 12h14"/>');IC.down=sv('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>');IC.arrin=sv('<path d="M17 7 7 17"/><path d="M16 17H7V8"/>');IC.arrout=sv('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>');IC.home=sv('<path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>');IC.chev=sv('<path d="m9 6 6 6-6 6"/>',0,'np-chev');})();
function card(p){var im=Array.isArray(p.images)?p.images:[],f=im[0];var t=f?src(thumb(f)):'';
 return '<button type="button" class="oc-news-card" onclick="OCS.post(\''+E(p.id)+'\')" aria-label="'+E(p.title||'Post')+'">'
  +'<span class="oc-news-ph">'+(t?'<img src="'+E(t)+'" alt="" loading="lazy" decoding="async">':'<span class="oc-news-ph-empty">myORBUNI</span>')+(isVid(f)?'<i class="oc-play">'+IC.play+'</i>':'')+(im.length>1?'<em class="oc-count">1/'+im.length+'</em>':'')+'</span>'
  +'<span class="oc-news-cap"><b>'+E(p.title||'')+'</b><small>'+E(p.author_name||'ORBUNI')+' · '+E(ago(p.created_at))+'</small></span></button>';}
async function paintNews(box){var slot=box.querySelector('#oc-news');if(!slot)return;
 try{var N=await load();if(!N.posts.length){slot.remove();return}
  slot.innerHTML='<h2 role="button" tabindex="0" onclick="OCS.all()">From myORBUNI'+IC.chev+'</h2><div class="np-row oc-news-row">'+N.posts.map(card).join('')+'</div>';slot.classList.add('oc-in');
 }catch(e){slot.remove()}}
function media(p){var im=Array.isArray(p.images)?p.images:[];if(!im.length)return '';
 return '<div class="oc-gal'+(im.length>1?' multi':'')+'">'+im.map(function(x,i){var s=src(x.src);
  if(isVid(x))return '<figure><video src="'+E(s)+'" poster="'+E(src(thumb(x)))+'" controls playsinline preload="metadata" aria-label="'+E(x.alt||'Video')+'"></video></figure>';
  return '<figure><button type="button" onclick="OCS.lb(\''+E(p.id)+'\','+i+')" aria-label="Open photo '+(i+1)+'"><img src="'+E(s)+'" alt="'+E(x.alt||'')+'" loading="lazy" decoding="async"></button></figure>';}).join('')+'</div>'+(im.length>1?'<div class="oc-gal-dots">'+im.map(function(_,i){return '<i'+(i?'':' class="on"')+'></i>'}).join('')+'</div>':'');}
function postHtml(p,N){var on=!!N.liked[p.id];var av=p.author_photo?src(p.author_photo):'';
 return '<article class="oc-post">'+media(p)+'<header class="oc-post-h">'+(av?'<img class="oc-av" src="'+E(av)+'" alt="">':'<span class="oc-av"></span>')+'<div><b>'+E(p.author_name||'ORBUNI')+'</b><small>'+E(p.author_title||'')+(p.created_at?' · '+E(ago(p.created_at)):'')+'</small></div></header>'
  +'<h3>'+E(p.title||'')+'</h3><div class="oc-post-b">'+E(p.body||'')+'</div>'
  +'<div class="oc-post-a"><button type="button" class="oc-like'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="OCS.like(\''+E(p.id)+'\',this)">'+IC.heart+'<span>'+(p.like_count||0)+'</span></button>'+'</div></article>';}
window.OCS={
 rail:function(t){var h=[].slice.call(document.querySelectorAll('#ox .np-rail h2')).filter(function(x){return x.textContent.trim().indexOf(t)===0})[0];if(h)h.closest('.np-rail').scrollIntoView({behavior:OX.reduced()?'auto':'smooth',block:'start'});else OX.go('unis');},
 post:async function(id){var N=await load();var p=N.posts.filter(function(x){return x.id===id})[0];if(!p)return;OX.sheet(postHtml(p,N),{title:'From ORBUNI'});
  var g=document.querySelector('#ox-sheet .oc-gal');if(g){var d=document.querySelectorAll('#ox-sheet .oc-gal-dots i');g.addEventListener('scroll',function(){var i=Math.round(g.scrollLeft/Math.max(1,g.clientWidth));d.forEach(function(x,k){x.classList.toggle('on',k===i)});[].forEach.call(g.querySelectorAll('video'),function(v,k){var f=v.closest('figure');if(f&&Math.abs(f.offsetLeft-g.scrollLeft)>20)try{v.pause()}catch(e){}})},{passive:true});}},
 all:async function(){var N=await load();OX.sheet('<div class="oc-all">'+N.posts.map(function(p){return postHtml(p,N)}).join('<hr>')+'</div>',{title:'From ORBUNI'});},
 lb:function(id,i){try{if(window.f7Lb){OX.closeSheet(true);f7Lb(id,i);return}}catch(e){}},
 receipt:receipt,printRc:printRc,housing:housing,home:home,thOpen:function(i){thOpen(i)},thHome:function(i){thHome(i)},thReserve:function(i){thReserve(i)},thContact:function(i){thContact(i)},thRefresh:function(){if(TH.box)teamHousing(TH.box)},hxView:function(g,i){hxView(g,i)},_hxImgErr:function(e){hxImgErr(e)},_hint:function(id,b){hInterest(id,b)},hxHeart:function(i,b){hxHeart(i,b)},hxPick:function(i){hxPick(i)},hxMine:function(){hxMine()},hxWishlists:function(){hxWishlists()},hxReserve:function(i){hxReserve(i)},hxShare:function(i){hxShare(i)},
 like:async function(id,btn){var N=await load();var p=N.posts.filter(function(x){return x.id===id})[0];var m=me();if(!p||!m)return;var on=!N.liked[id];N.liked[id]=on;p.like_count=Math.max(0,(p.like_count||0)+(on?1:-1));
  btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on);btn.querySelector('span').textContent=p.like_count;if(on){btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop')}
  try{if(window.FEED7)FEED7.liked[id]=on;var r=on?await sb().from('feed_likes').insert({post_id:id,profile_id:m.id}):await sb().from('feed_likes').delete().eq('post_id',id).eq('profile_id',m.id);if(r.error)throw r.error;}
  catch(e){N.liked[id]=!on;p.like_count=Math.max(0,p.like_count+(on?-1:1));btn.classList.toggle('on',!on);btn.querySelector('span').textContent=p.like_count;try{OX.toast('Could not save that like. Try again.',true)}catch(_){}}}
};
function patchHero(h){if(h.dataset.oc)return;h.dataset.oc='1';var s=h.querySelectorAll('.np-slide');if(!s.length)return;
 var ph0=s[0].querySelector('.np-ph');if(ph0)ph0.innerHTML=hq('galata',true);
 var plan=CUR.slice();
 for(var i=1;i<s.length;i++){var d=plan[i-1];var el=s[i];
  if(!d){d={k:'Life in Istanbul',t:'Two continents, one city',meta:['Watch, read, ask'],ph:'galata',btn:'From ORBUNI',go:"OCS.all()"};}
  var ph=el.querySelector('.np-ph');if(ph)ph.innerHTML=hq(d.ph,false);
  var k=el.querySelector('.np-k');if(k)k.textContent=d.k;var t=el.querySelector('h2');if(t)t.textContent=d.t;
  var m=el.querySelector('.np-meta');if(m)m.innerHTML=d.meta.map(function(x){return '<span>'+E(x)+'</span>'}).join('');
  var b=el.querySelector('.np-pill');if(b){var svg=b.querySelector('svg');b.setAttribute('onclick',d.go);b.innerHTML=(svg?svg.outerHTML:'')+E(d.btn);}
  var pl=el.querySelector('.np-plus');if(pl)pl.style.display='none';}
}
/* news and housing on Home; also called by the new top (ORBTOP) before it takes the old picture away, or both rows were missing when that one was first (23 Dec 2026) */
window.ORBHOME=function(){patchHome()};
function patchHome(){var box=document.querySelector('#ox .np');if(!box||box.dataset.oc)return;var h=box.querySelector('#np-hero');if(!h&&!box.querySelector('.sm-top,.r3-top'))return;box.dataset.oc='1';if(h)patchHero(h);
 var duo=box.querySelector('.np-duo');var sec=document.createElement('section');sec.className='np-rail oc-news';sec.id='oc-news';sec.innerHTML='<h2>From myORBUNI</h2><div class="np-row oc-news-row"><span class="oc-skel"></span><span class="oc-skel"></span></div>';
 if(duo&&duo.parentNode)duo.parentNode.insertBefore(sec,duo.nextSibling);else box.appendChild(sec);paintNews(box);
 var hs=document.createElement('section');hs.className='np-rail oc-house';hs.id='oc-house';hs.innerHTML='<h2 role="button" tabindex="0" onclick="OCS.housing()">Student housing'+(IC.chev||'')+'</h2><div class="np-row oc-house-row"><span class="oc-skel"></span><span class="oc-skel"></span></div>';sec.parentNode.insertBefore(hs,sec.nextSibling);paintHousing(box);}
var KMAP={certificate:'Certificate',passport_photo:'Passport photo',profile_photo:'Profile photo',english_test:'English test',birth_certificate:'Birth certificate',other:'Other document',offer_letter:'Offer letter',acceptance_letter:'Acceptance letter',visa_document:'Visa document',payment_receipt:'Payment receipt',transcript:'Transcript',passport:'Passport'};
function fixLabels(){var r=document.getElementById('ox');if(!r)return;r.querySelectorAll('b,h3,strong,.np-doc b').forEach(function(el){if(el.children.length)return;var t=(el.textContent||'').trim();if(KMAP[t]&&t!==KMAP[t])el.textContent=KMAP[t];});}
function patchStage(){var st=document.querySelector('#ox .np-stage');if(!st||st.dataset.oc)return;st.dataset.oc='1';var ph=st.querySelector('.np-ph');if(!ph)return;
 var meta=(st.querySelector('.np-meta')||{}).textContent||'';var key=(!meta||/istanbul/i.test(meta))?'galata':'campus';ph.innerHTML=hq(key,true);
 var cr=st.querySelector('.np-credit');if(cr)cr.remove();}
/* Receipts: the "Receipt" button on a paid order opens a real receipt (it used to reopen the package chooser). Save as PDF uses the phone's print sheet. */
function money(n,c){try{return OX.money(n,c)}catch(e){return (c||'USD')+' '+n}}
function fdate(d){try{return new Date(d).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}catch(e){return ''}}
function rcptHtml(o,pk,ads,m){var paid=!!o.paid_at||o.status==='paid';var pf={};try{pf=OX.prof()||{}}catch(e){}var nm=((pf.first_name||m&&m.first_name||'')+' '+(pf.last_name||m&&m.last_name||'')).trim();m=m||{};if(!m.email&&pf.email)m={email:pf.email};
 var lines='<div class="oc-rc-l"><span>'+E(pk?pk.name:'myORBUNI service')+'</span><b>'+E(money(o.package_price!=null?o.package_price:o.total,o.currency))+'</b></div>'+ads.map(function(a){return '<div class="oc-rc-l"><span>'+E(a.name)+'</span><b>'+E(money(a.price,a.currency||o.currency))+'</b></div>'}).join('');
 return '<div class="oc-rc"><div class="oc-rc-top"><span class="oc-rc-logo">myORBUNI</span><span class="oc-rc-st'+(paid?'':' due')+'">'+(paid?'Paid':'Not paid yet')+'</span></div>'
 +'<div class="oc-rc-amt">'+E(money(o.total,o.currency))+'</div><p class="oc-rc-sub">'+(paid?'Paid on '+E(fdate(o.paid_at||o.created_at)):'Requested on '+E(fdate(o.created_at)))+'</p>'
 +'<div class="oc-rc-box">'+lines+'<div class="oc-rc-l tot"><span>Total</span><b>'+E(money(o.total,o.currency))+'</b></div></div>'
 +'<dl class="oc-rc-dl"><div><dt>Reference</dt><dd>'+E(o.reference||String(o.id||'').slice(0,8).toUpperCase())+'</dd></div>'+(nm?'<div><dt>Billed to</dt><dd>'+E(nm)+'</dd></div>':'')+(m&&m.email?'<div><dt>Email</dt><dd>'+E(m.email)+'</dd></div>':'')+'<div><dt>Paid to</dt><dd>myORBUNI · myorbuni.com</dd></div></dl>'
 +'<p class="oc-rc-note">This is the myORBUNI service fee. Tuition is always paid to the university, never to myORBUNI.</p></div>'
 +'<div class="oc-rc-acts"><button type="button" class="ox-btn wide" onclick="OCS.printRc()">Save as PDF</button><button type="button" class="ox-btn wide ghost" onclick="OX.closeSheet();OX.go(\'space\')">Questions? Message your counsellor</button></div>';}
async function receipt(ref,idx){var m=me();if(!m)return;var b=OX.sheet('<div class="oc-rc oc-rc-load"><span class="oc-skel"></span></div>',{title:'Receipt'});
 var q=sb().from('student_orders').select('id,status,reference,total,currency,package_id,addon_ids,package_price,addons_price,paid_at,created_at').eq('profile_id',m.id);
 var r=ref?await q.eq('reference',ref).limit(1):await q.order('created_at',{ascending:false}).limit(20);var rows=(r.data||[]).filter(function(o){return !ref||o.reference===ref});
 var o=ref?rows[0]:rows.filter(function(x){return x.paid_at||x.status==='paid'})[idx||0];var host=document.querySelector('#ox-sheet .oc-rc-load');
 if(!o){if(host)host.outerHTML='<p class="ox-p">We couldn’t find this receipt. Ask your counsellor and they will send it to you.</p>';return;}
 var pk=null,ads=[];try{if(o.package_id){var a=await sb().from('service_packages').select('id,name').eq('id',o.package_id).limit(1);pk=(a.data||[])[0]||null;}
  if(o.addon_ids&&o.addon_ids.length){var c=await sb().from('service_addons').select('id,name,price,currency').in('id',o.addon_ids);ads=c.data||[];}}catch(e){}
 host=document.querySelector('#ox-sheet .oc-rc-load');if(host)host.outerHTML=rcptHtml(o,pk,ads,m);}
/* one receipt for everything that is not a service fee: a partner's bills, money in and out, withdrawals, marketplace orders (owner, 23 Dec 2026: partners get receipts too).
   {status,due,amount,sub,lines:[[label,value]],total:[label,value],facts:[[label,value]],note,ref} */
function slip(o){try{OX.closeSheet(true)}catch(e){}setTimeout(function(){var L=function(x,c){return '<div class="oc-rc-l'+(c||'')+'"><span>'+E(x[0])+'</span><b>'+E(x[1])+'</b></div>'};
 OX.sheet('<div class="oc-rc" data-ref="'+E(o.ref||'')+'"><div class="oc-rc-top"><span class="oc-rc-logo">myORBUNI</span><span class="oc-rc-st'+(o.due?' due':'')+'">'+E(o.status||'Paid')+'</span></div><div class="oc-rc-amt">'+E(o.amount)+'</div>'+(o.sub?'<p class="oc-rc-sub">'+E(o.sub)+'</p>':'')
 +'<div class="oc-rc-box">'+(o.lines||[]).map(function(x){return L(x)}).join('')+(o.total?L(o.total,' tot'):'')+'</div><dl class="oc-rc-dl">'+(o.facts||[]).concat(o.ref?[['Reference',o.ref]]:[]).filter(function(x){return x&&x[1]}).map(function(x){return '<div><dt>'+E(x[0])+'</dt><dd>'+E(x[1])+'</dd></div>'}).join('')+'</dl>'+(o.note?'<p class="oc-rc-note">'+E(o.note)+'</p>':'')+'</div>'
 +'<div class="oc-rc-acts"><button type="button" class="ox-btn wide" onclick="OCS.printRc()">Save as PDF</button></div>',{title:'Receipt'})},60)}
window.orbSlip=slip;
/* a real PDF file: the share sheet on a phone, a download on a computer. Only if that fails, the old way through the print screen */
async function printRc(b){var rc=[].slice.call(document.querySelectorAll('#ox-sheet .oc-rc')).pop();if(!rc)return;b=b&&b.nodeType?b:rc.parentNode.querySelector('.oc-rc-acts .ox-btn');if(rc.__pdf){return orbMoney('save',rc.__pdf.blob,rc.__pdf.name)}
 try{if(b)OX.busy(b,true,'Making your PDF');var f=rc.__pdf=await orbMoney('receipt',rc);if(b&&b.isConnected)OX.busy(b,false);var r=await orbMoney('save',f.blob,f.name);if(r==='saved')OX.toast('Your receipt was saved in your downloads')}catch(e){if(b&&b.isConnected)OX.busy(b,false);printOld(rc)}}
function printOld(rc){var was=document.title,rf=(rc.dataset.ref||(rc.querySelector('.oc-rc-dl dd')||{}).textContent||'').trim();document.title='myORBUNI receipt '+rf;var d=document.createElement('div');d.id='oc-print';d.innerHTML=rc.outerHTML;document.body.appendChild(d);document.documentElement.classList.add('oc-printing');
 var done=function(){document.title=was;document.documentElement.classList.remove('oc-printing');d.remove();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);setTimeout(function(){try{window.print()}catch(e){done()}},60);}
function patchPay(){var r=document.getElementById('ox');if(!r)return;var i=0;[].forEach.call(r.querySelectorAll('.ox-row .ox-btn'),function(b){if(!/^\s*Receipt\s*$/.test(b.textContent||''))return;var k=i++;if(b.dataset.oc)return;b.dataset.oc='1';
  var row=b.closest('.ox-row');var mt=row&&row.querySelector('.ox-row-h span');var ref=mt?mt.textContent.trim():'';b.removeAttribute('onclick');b.onclick=function(e){e.stopPropagation();receipt(ref||null,k)};});}
/* "Apply here" on a university page: open Your choices with that university's programmes already listed, so the student just taps one. */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#ox .np-uhero .np-pill, #ox .tv-uhero .tv-pill');if(!b||!/Apply here/i.test(b.textContent||''))return;var h=b.closest('.np-uhero,.tv-uhero').querySelector('h2');if(h)window.__ocUni={n:h.textContent.trim(),t:Date.now()};},true);
function patchChoices(){var u=window.__ocUni;if(!u)return;if(Date.now()-u.t>8000){window.__ocUni=null;return;}var q=document.querySelector('#ox #tv-cq');if(!q||q.dataset.oc)return;q.dataset.oc='1';window.__ocUni=null;q.value=u.n;q.dispatchEvent(new Event('input',{bubbles:true}));}
/* Account sheet: one Help row and one tour row (the menu listed Help + Help & Support, Guide + Replay the welcome tour). */
function dedupeMenu(){var sh=document.getElementById('ox-sheet');if(!sh)return;var rows=[].slice.call(sh.querySelectorAll('.ox-list a, .ox-list button'));if(rows.length<4)return;var lab=function(r){return (r.textContent||'').replace(/\s+/g,' ').trim()};
 var has=function(t){return rows.some(function(r){return lab(r)===t})};
 rows.forEach(function(r){var t=lab(r);if((t==='Help'&&has('Help & Support'))||(t==='Guide'&&has('Replay the welcome tour'))){r.style.display='none';}});
 var doc=rows.filter(function(r){return lab(r)==='Documents'})[0];if(doc&&!has('Housing')&&doc.tagName==='A'){var hr=doc.cloneNode(true);hr.setAttribute('onclick','OX.closeSheet();OCS.housing()');var sp=hr.querySelector('span');if(sp)sp.textContent='Housing';var ic=hr.querySelector('svg');if(ic)ic.outerHTML=IC.home;doc.parentNode.insertBefore(hr,doc.nextSibling);}}
new MutationObserver(function(){dedupeMenu()}).observe(document.documentElement,{childList:true,subtree:true});
/* Student housing inside the portal (was only a link out to /housing/). Data: housing_listings_public (read), housing_interest (student inserts own row; the housing team sees it in its queue). */
var HS=null,GL={female:'Women',male:'Men',mixed:'Mixed'};
function hName(n){return String(n||'').replace(/\s*\([^)]*\)\s*$/,'').trim();}
function hxMain(h){var s=h.image_path||'',n=(h.source_photos||[]).length;if(n&&(!s||!/^(\/|https:\/\/(www\.)?myorbuni\.com\/)/.test(s)))return '/assets/claude/hx/'+h.id+'/0.jpg';return s||('/photos/housing/'+h.id+'.jpg')}
function hImg(h,cls,eager){var src=hxMain(h);return '<img class="'+(cls||'')+'" src="'+E(src)+'" alt="'+E(hName(h.name))+'" '+(eager?'':'loading="lazy" ')+'decoding="async" onerror="this.onerror=null;this.closest(\'.oc-hph\')&&this.closest(\'.oc-hph\').classList.add(\'noimg\');this.remove()">';}
async function hLoad(){if(HS)return HS;var m=me()||{};var q=await Promise.all([sb().from('housing_listings_public').select('id,name,gender,city,district,room_types,amenities,near_university_ids,image_path,source_photos,video_url,video_title').order('id'),m.id?sb().from('housing_interest').select('listing_id,status,created_at').eq('student_id',m.id):Promise.resolve({data:[]}),m.id?sb().from('applications').select('programme_id').eq('profile_id',m.id):Promise.resolve({data:[]})]);
 var L=q[0].data||[],mine={};(q[1].data||[]).forEach(function(x){mine[x.listing_id]=x});var uni={};
 try{var pids=(q[2].data||[]).map(function(a){return a.programme_id}).filter(Boolean);if(pids.length){var pr=await sb().from('programmes').select('id,university_id').in('id',pids);(pr.data||[]).forEach(function(x){if(x.university_id!=null)uni[x.university_id]=1});}}catch(e){}
 L.forEach(function(h){h.near=(h.near_university_ids||[]).some(function(u){return uni[u]})});L.sort(function(a,b){return (b.near?1:0)-(a.near?1:0)});
 HS={list:L,mine:mine};return HS;}
async function paintHousing(box){var sec=box.querySelector('#oc-house');if(!sec)return;try{var H=await hLoad();try{await hxLoad()}catch(e){}var L=H.list.slice(0,8);if(!L.length){sec.remove();return;}
 sec.querySelector('.np-row').innerHTML=L.map(hCard).join('')+'<button type="button" class="oc-hcard oc-hmore" onclick="OCS.housing()"><span class="oc-hph"><i>'+IC.grid+'</i></span><b>See all '+H.list.length+'</b><small>Women, men and mixed</small></button>';}catch(e){sec.remove();}}
async function hInterest(id,btn){var m=me();if(!m)return;btn.disabled=true;btn.textContent='Sending…';
 var r=await sb().from('housing_interest').insert({student_id:m.id,listing_id:id});
 if(r.error&&!/duplicate|unique/i.test(r.error.message||'')){btn.disabled=false;btn.textContent='I’m interested';try{OX.toast(OX.err(r.error),true)}catch(e){}return;}
 if(HS)HS.mine[id]={listing_id:id,status:'new'};var wrap=btn.parentNode;wrap.innerHTML='<button type="button" class="ox-btn wide oc-hd-done pop" disabled>'+IC.check+'Request sent</button><p class="oc-hd-s">The housing team will message you in Space.</p>';
 var row=document.querySelector('#oc-house .np-row');if(row){row.innerHTML='';paintHousing(document.querySelector('#ox .np'));}}
/* ===== Student housing as a mini Airbnb (9 Dec 2026, owner's two reference videos). No hosts, no messaging.
   Browse: search + chips (All · Women · Men · Mixed · Near my university · Saved), photo cards with a heart.
   A residence: swipeable photo gallery (our own /assets/claude/hx/<id>/<n>.jpg relay), what it offers, where you'll
   sleep, where it is (district only; the exact address unlocks after reserving), things to know, sticky Reserve bar.
   Reserve: room type + dates, then SWIPE to reserve, then the $50 deposit in Whop (whop-checkout housing branch).
   The room is reserved only when Whop confirms the payment (trigger whop_payment_to_housing); the $50 comes off rent.
   My reservation: status, exact address and arrival info once reserved, change dates/room/residence, cancel unpaid.
   Wishlists: hearts save to a list (interest is recorded for the housing team), create and rename lists.
   Data: housing_listings_public, housing_listing_prices, housing_wishlists(+_items), housing_reservations via
   housing_reserve / housing_change_reservation / housing_cancel_pending / housing_my_reservations (migration 046). */
var HX={at:0,prices:{},wl:[],items:[],res:[]};
var HXI={heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.6-9.4-9.4C1.3 7.4 3.6 4.2 7 4.2c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.7 3.2 4.4 6.7-1.8 4.8-9.4 9.4-9.4 9.4z"/></svg>',
 search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.6-3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 share:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 bed:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-7v1M7 11.5a1.8 1.8 0 1 0 0-.01" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
 cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 shield:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 coin:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v9M14.6 9.4c-.4-.9-1.4-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.7.8 2.7 2-1.2 2-2.7 2c-1.3 0-2.4-.6-2.7-1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
 swap:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h12l-3.5-3.5M17 17H5l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 grid:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'};
var GLX={female:'Women’s residence',male:'Men’s residence',mixed:'Mixed residence'};
function hxP(){return !!window.OX&&OX.role==='partner'}
async function hxLoad(force){if(HX.at&&!force&&Date.now()-HX.at<20000)return HX;
 var q=await Promise.all([sb().from('housing_listing_prices').select('listing_id,price_from,currency,period'),sb().from('housing_wishlists').select('id,name,created_at').order('created_at'),sb().from('housing_wishlist_items').select('wishlist_id,listing_id,created_at').order('created_at',{ascending:false}),sb().rpc(hxP()?'housing_partner_list':'housing_my_reservations')].map(function(p){return Promise.resolve(p).catch(function(){return {data:null}})}));
 HX.prices={};(q[0].data||[]).forEach(function(p){HX.prices[p.listing_id]=p});HX.wl=q[1].data||[];HX.items=q[2].data||[];HX.res=Array.isArray(q[3].data)?q[3].data:[];HX.at=Date.now();return HX}
function hxSaved(id){return HX.items.some(function(x){return x.listing_id===id})}
function hxMoney(n,cur){return (cur==='USD'?'$':cur==='EUR'?'€':'₺')+Number(n).toLocaleString('en-US',{maximumFractionDigits:0})}
function hxPrice(id){var p=HX.prices[id];if(!p||!p.price_from)return '';return hxMoney(p.price_from,p.currency)+'<span> / '+(p.period==='year'?'year':p.period==='season'?'season':'month')+'</span>'}
function hxPhotos(h){return thHD(h)}
function hxMyRes(){if(hxP())return null;return HX.res.filter(function(r){return r.status==='reserved'||r.status==='pending_payment'})[0]||null}
function hCard(h,i){var id=Number(h.id),R=hxMyRes(),on=R&&R.listing_id===id&&R.status==='reserved',sv=hxSaved(id),pr=hxPrice(id);
 return '<div class="oc-hcard hx-card" role="link" tabindex="0" style="--i:'+(i||0)+'" onclick="OCS.home('+id+')" onkeydown="if(event.key===\'Enter\')OCS.home('+id+')"><span class="oc-hph">'+hImg(h,'',i<2)
  +(on?'<em class="hx-badge on">'+IC.check+'Reserved</em>':h.near?'<em class="hx-badge">Near your university</em>':'')
  +(hxP()?'':'<button type="button" class="hx-heart'+(sv?' on':'')+'" aria-pressed="'+sv+'" aria-label="'+(sv?'Remove from wishlist':'Save to wishlist')+'" onclick="event.stopPropagation();OCS.hxHeart('+id+',this)">'+HXI.heart+'</button>')+'</span>'
  +'<b>'+E(hName(h.name))+'</b><small>'+E(GL[h.gender]||'Mixed')+' · '+E(h.district||h.city||'Istanbul')+'</small>'+(pr?'<small class="hx-pr">From <strong>'+pr+'</strong></small>':'')+'</div>'}
function hxToast(html){var t=document.getElementById('hx-toast');if(!t){t=document.createElement('div');t.id='hx-toast';t.setAttribute('role','status');document.body.appendChild(t)}t.innerHTML=html;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on')},4200)}
async function hxHeart(id,btn){var m=me();if(!m)return;await hxLoad();var was=hxSaved(id);
 document.querySelectorAll('.hx-heart').forEach(function(b){var c=b.closest('[onclick*="OCS.home('+id+')"],[data-hx="'+id+'"]');if(c){b.classList.toggle('on',!was);b.setAttribute('aria-pressed',String(!was))}});if(btn){btn.classList.toggle('on',!was);btn.classList.add('pop');setTimeout(function(){btn.classList.remove('pop')},450)}swBuzz('tick');
 if(was){HX.items=HX.items.filter(function(x){return x.listing_id!==id});var r=await sb().from('housing_wishlist_items').delete().eq('listing_id',id).eq('student_id',m.id);if(r.error){OX.toast(OX.err(r.error),true);HX.at=0}else hxToast('Removed from your wishlist');return}
 var wl=HX.wl[HX.wl.length-1];if(!wl){var c=await sb().from('housing_wishlists').insert({student_id:m.id,name:'Favourites'}).select('id,name,created_at').single();if(c.error){OX.toast(OX.err(c.error),true);return}wl=c.data;HX.wl.push(wl)}
 var a=await sb().from('housing_wishlist_items').insert({wishlist_id:wl.id,listing_id:id,student_id:m.id});if(a.error&&!/duplicate|unique/i.test(a.error.message||'')){OX.toast(OX.err(a.error),true);return}
 HX.items.unshift({wishlist_id:wl.id,listing_id:id,created_at:new Date().toISOString()});
 try{var hi=await sb().from('housing_interest').insert({student_id:m.id,listing_id:id});if(HS&&!hi.error)HS.mine[id]={listing_id:id,status:'new'}}catch(e){}
 hxToast('Saved to <b>'+E(wl.name)+'</b><button type="button" onclick="OCS.hxPick('+id+')">Change</button>')}
async function hxPick(id){var m=me();await hxLoad();var t=document.getElementById('hx-toast');if(t)t.classList.remove('on');
 var b=OX.sheet('<div class="hx-pick">'+HX.wl.map(function(w){var on=HX.items.some(function(x){return x.wishlist_id===w.id&&x.listing_id===id});return '<button type="button" class="hx-pick-r'+(on?' on':'')+'" data-w="'+E(w.id)+'"><span class="hx-pick-ph">'+hxCover(w.id)+'</span><b>'+E(w.name)+'</b><i>'+(on?IC.check:'')+'</i></button>'}).join('')
  +'<div class="hx-new"><input class="ox-in" maxlength="50" placeholder="New wishlist name"><button type="button" class="ox-btn">Create</button></div></div>',{title:'Save to wishlist'});if(!b)return;
 b.querySelectorAll('[data-w]').forEach(function(r){r.onclick=async function(){var w=r.dataset.w;await sb().from('housing_wishlist_items').delete().eq('listing_id',id).eq('student_id',m.id);var a=await sb().from('housing_wishlist_items').insert({wishlist_id:w,listing_id:id,student_id:m.id});if(a.error){OX.toast(OX.err(a.error),true);return}HX.at=0;await hxLoad(true);try{OX.closeSheet()}catch(e){}hxToast('Moved to <b>'+E((HX.wl.filter(function(x){return x.id===w})[0]||{}).name||'wishlist')+'</b>')}});
 var inp=b.querySelector('.hx-new input');b.querySelector('.hx-new button').onclick=async function(){var n=(inp.value||'').trim();if(!n){inp.focus();return}var c=await sb().from('housing_wishlists').insert({student_id:m.id,name:n.slice(0,50)}).select('id').single();if(c.error){OX.toast(OX.err(c.error),true);return}await sb().from('housing_wishlist_items').delete().eq('listing_id',id).eq('student_id',m.id);await sb().from('housing_wishlist_items').insert({wishlist_id:c.data.id,listing_id:id,student_id:m.id});HX.at=0;await hxLoad(true);try{OX.closeSheet()}catch(e){}hxToast('Saved to <b>'+E(n)+'</b>')}}
function hxCover(wid){var it=HX.items.filter(function(x){return x.wishlist_id===wid});var h=it[0]&&HS&&HS.list.filter(function(x){return x.id===it[0].listing_id})[0];return h?hImg(h,'',false):'<i>'+HXI.heart+'</i>'}
function hxResCard(R){var paid=R.status==='reserved';return '<button type="button" class="hx-mine" onclick="OCS.hxMine()"><span class="hx-mine-ic">'+(paid?IC.check:HXI.cal)+'</span><span class="hx-mine-t"><b>'+(paid?'Your room is reserved':'Finish your reservation')+'</b><small>'+E(hName(R.name))+' · from '+E(hxDate(R.move_in))+'</small></span>'+(IC.chev||'›')+'</button>'}
function hxDate(d){try{return new Date(d+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}catch(e){return d}}
async function housing(g){var c=OX.push('Student housing',OX.skel(4));try{window.scrollTo(0,0)}catch(e){}hxHookInvoke();var H=await hLoad();await hxLoad();var f=g||'all',q='';
 var hasNear=H.list.some(function(h){return h.near});
 function L(){return H.list.filter(function(h){return (f==='all'||(f==='saved'?hxSaved(h.id):f==='near'?h.near:h.gender===f))&&(!q||(hName(h.name)+' '+(h.district||'')+' '+(h.city||'')).toLowerCase().indexOf(q)>-1)})}
 var CH=[['all','All'],['female','Women'],['male','Men'],['mixed','Mixed']].concat(hasNear?[['near','Near my university']]:[]).concat(hxP()?[]:[['saved','Saved']]);
 function grid(){var l=L();var g=c.querySelector('.hx-grid');if(!g)return;g.innerHTML=l.map(hCard).join('');var n=c.querySelector('.hx-n');if(n)n.textContent=l.length+' residence'+(l.length===1?'':'s');var em=c.querySelector('.hx-empty');if(em)em.hidden=!!l.length}
 function draw(){var R=hxMyRes();
  c.innerHTML='<div class="hx"><div class="hx-top"><label class="hx-search">'+HXI.search+'<input type="search" enterkeyhint="search" placeholder="Search residences or districts" value="'+E(q)+'" aria-label="Search residences"></label>'+(hxP()?'':'<button type="button" class="hx-wlb" aria-label="Wishlists" onclick="OCS.hxWishlists()">'+HXI.heart+'</button>')+'</div>'
   +'<div class="hx-chips" role="tablist">'+CH.map(function(x){return '<button type="button" role="tab" aria-selected="'+(f===x[0])+'" data-f="'+x[0]+'">'+(x[0]==='saved'?HXI.heart:'')+E(x[1])+(x[0]==='saved'&&HX.items.length?' <i>'+HX.items.length+'</i>':'')+'</button>'}).join('')+'</div>'
   +(R?hxResCard(R):'')+(hxP()?hxPCard():'')
   +'<p class="hx-lead">'+(hxP()?'Checked residences in Istanbul. Reserve a room for one of your students, or for anyone else, with a <b>$50 deposit</b> that comes off the rent.':'Checked residences in Istanbul. Save the ones you like, then reserve your room with a <b>$50 deposit</b> that comes off your rent.')+'</p>'
   +'<p class="hx-n"></p><div class="oc-hgrid hx-grid"></div><p class="ox-p dim hx-empty" hidden>'+(f==='saved'?'Tap the heart on a residence to save it here.':'Nothing matches. Try another search.')+'</p></div>';
  grid();var inp=c.querySelector('.hx-search input');inp.oninput=function(){q=inp.value.trim().toLowerCase();grid()};
  c.querySelectorAll('.hx-chips [data-f]').forEach(function(b){b.onclick=function(){if(b.dataset.f===f)return;f=b.dataset.f;c.querySelectorAll('.hx-chips [data-f]').forEach(function(x){x.setAttribute('aria-selected',String(x===b))});var gr=c.querySelector('.hx-grid');gr.classList.add('out');setTimeout(function(){grid();gr.classList.remove('out')},OX.reduced&&OX.reduced()?0:140);var em=c.querySelector('.hx-empty');if(em)em.textContent=f==='saved'?'Tap the heart on a residence to save it here.':'Nothing matches. Try another search.'}})}
 window.OCS._hf=function(x){f=x;draw()};draw();setTimeout(function(){tip('housing')},400)}
async function home(id){var H=await hLoad();await hxLoad();hxHookInvoke();var h=H.list.filter(function(x){return x.id===id})[0];if(!h)return;
 var P=hxPhotos(h),am=(h.amenities||[]),rt=(h.room_types||[]).filter(function(r){return r.length<80}),R=hxMyRes(),mine=R&&R.listing_id===id,pr=hxPrice(id),sv=hxSaved(id);
 var c=OX.push(hName(h.name),'');if(!c)return;c.classList.add('hx-page');
 c.innerHTML='<div class="hx-d" data-hx="'+id+'">'+hxGal(h,P,'<div class="hx-gal-a"><button type="button" aria-label="Share" onclick="OCS.hxShare('+id+')">'+HXI.share+'</button>'+(hxP()?'':'<button type="button" class="hx-heart'+(sv?' on':'')+'" aria-pressed="'+sv+'" aria-label="Save to wishlist" onclick="OCS.hxHeart('+id+',this)">'+HXI.heart+'</button>')+'</div>')
  +'<div class="hx-body"><h1>'+E(hName(h.name))+'</h1><p class="hx-sub">'+E(GLX[h.gender]||'Residence')+' in '+E([h.district,h.city||'Istanbul'].filter(Boolean).join(', '))+'</p>'
  +'<p class="hx-facts">'+[rt.length?rt.length+' room type'+(rt.length===1?'':'s'):'',am.length?am.length+' things included':'',P.length>1?P.length+' photos':''].filter(Boolean).join(' · ')+'</p>'
  +'<div class="hx-hl">'+(h.near?'<div>'+IC.cap+'<span><b>Near your university</b><small id="hx-near">Close to where you applied.</small></span></div>':'')
   +'<div>'+HXI.shield+'<span><b>Checked by ORBUNI</b><small>The housing team knows this residence and confirms your room in writing.</small></span></div>'
   +'<div>'+HXI.coin+'<span><b>$50 reserves your room</b><small>It comes off your rent. Change your dates or room later at no cost.</small></span></div></div>'
  +(rt.length?'<section><h3>Where you’ll sleep</h3><div class="hx-rooms">'+rt.map(function(r){return '<div class="hx-room">'+HXI.bed+'<b>'+E(r)+'</b></div>'}).join('')+'</div></section>':'')
  +(am.length?'<section><h3>What this place offers</h3><ul class="hx-am">'+am.slice(0,8).map(function(a){return '<li>'+IC.check+E(a)+'</li>'}).join('')+'</ul>'+(am.length>8?'<button type="button" class="hx-more" onclick="this.previousElementSibling.insertAdjacentHTML(\'beforeend\',this.dataset.more);this.remove()" data-more="'+E(am.slice(8).map(function(a){return '<li>'+IC.check+E(a)+'</li>'}).join(''))+'">Show all '+am.length+'</button>':'')+'</section>':'')
  +(h.video_url?'<a class="hx-vid" href="'+E(h.video_url)+'" target="_blank" rel="noopener">'+IC.play+'<span><b>Video tour</b><small>'+E(h.video_title||'Watch the residence')+'</small></span></a>':'')
  +'<section><h3>Where you’ll be</h3><div class="hx-map"><span class="hx-pin">'+(IC.pin||'')+'</span><b>'+E(h.district||'Istanbul')+'</b><small>'+E(h.city||'Istanbul')+'</small></div>'
   +(mine&&R.status==='reserved'&&R.address?'<p class="hx-addr">'+E(R.address)+'</p>':'<p class="hx-lock">'+HXI.lock+'The exact address unlocks once you reserve.</p>')+'</section>'
  +'<section><h3>Things to know</h3><div class="hx-know"><div>'+HXI.cal+'<span><b>Dates</b><small>Pick your move-in date when you reserve. You can change it later.</small></span></div><div>'+HXI.coin+'<span><b>Rent</b><small>Depends on the room and the dates. You get the exact price in writing before you pay rent, and rent goes to the residence.</small></span></div><div>'+HXI.swap+'<span><b>If your plans change</b><small>Change your residence, room or dates from My reservation. To ask for the deposit back, use Refunds in your portal.</small></span></div></div></section>'
  +'<button type="button" class="ox-btn wide ghost hx-ask" onclick="OX.go(\''+(hxP()&&OX.R&&OX.R.byId&&OX.R.byId.spaces?'spaces':'space')+'\')">Ask the housing team a question</button></div>'
  +'<div class="hx-bar">'+(mine?'<div><b>'+(R.status==='reserved'?'Reserved':'Waiting for your deposit')+'</b><small>'+E(R.room_type)+' · from '+E(hxDate(R.move_in))+'</small></div><button type="button" class="hx-reserve" onclick="OCS.hxMine()">'+(R.status==='reserved'?'View':'Finish')+'</button>'
   :'<div><b>'+(pr?'From '+pr:'Price on request')+'</b><small>$50 to reserve · comes off your rent</small></div><button type="button" class="hx-reserve" onclick="OCS.hxReserve('+id+')">Reserve</button>')+'</div></div>';
 var tr=c.querySelector('.hx-track'),ct=c.querySelector('.hx-count');function cnt(){var n=tr.querySelectorAll('img').length;var i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth))+1;ct.textContent=Math.min(i,n)+' / '+n;ct.hidden=n<2}
 tr.addEventListener('scroll',function(){cnt()},{passive:true});window.OCS._hxCount=cnt;cnt();hxMotion(c);
 var ids=h.near_university_ids||[];if(h.near&&ids.length){try{var u=await sb().from('universities').select('id,name').in('id',ids);var nm=(u.data||[]).map(function(x){return x.name});var el=c.querySelector('#hx-near');if(el&&nm.length)el.textContent='Near '+nm.slice(0,2).join(' and ')+'.'}catch(e){}}}
function hxShare(id){var u=location.origin+'/housing/';var H=HS&&HS.list.filter(function(x){return x.id===id})[0];var t=H?hName(H.name)+' · ORBUNI student housing':'ORBUNI student housing';try{if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});return}}catch(e){}try{navigator.clipboard.writeText(u);OX.toast('Link copied')}catch(e){}}
function hxToday(n){var d=new Date();d.setDate(d.getDate()+(n||0));return d.toISOString().slice(0,10)}
async function hxReserve(id,change){if(hxP())return hxPRes(id,change);var H=await hLoad();await hxLoad(true);var h=H.list.filter(function(x){return x.id===id})[0];if(!h)return;var R=hxMyRes();
 if(!change&&R&&R.status==='reserved'&&R.listing_id!==id){if(!(await dxAsk('Move your reservation here?','You already have a room reserved at '+hName(R.name)+'. Your $50 deposit moves with it. Nothing more to pay.','Move it')))return;return hxReserve(id,R)}
 var rt=(h.room_types||[]).filter(function(r){return r.length<80});var pre=change||(R&&R.listing_id===id?R:null);var room=pre&&rt.indexOf(pre.room_type)>-1?pre.room_type:rt[0]||'';
 var b=OX.sheet('<div class="hx-rv"><div class="hx-rv-l"><span class="oc-hph">'+hImg(h,'',true)+'</span><span><b>'+E(hName(h.name))+'</b><small>'+E(GL[h.gender]||'Mixed')+' · '+E(h.district||'Istanbul')+'</small></span></div>'
  +'<div class="hx-rv-s"><h4>Room</h4><div class="hx-rv-rooms" role="radiogroup">'+rt.map(function(r){return '<button type="button" role="radio" aria-checked="'+(r===room)+'" data-r="'+E(r)+'">'+E(r)+'</button>'}).join('')+'</div></div>'
  +'<div class="hx-rv-s hx-rv-dates"><label><h4>Move in</h4><input type="date" class="ox-in" min="'+hxToday(0)+'" max="'+hxToday(730)+'" value="'+E(pre?pre.move_in:'')+'"></label><label><h4>Move out <small>optional</small></h4><input type="date" class="ox-in" min="'+hxToday(1)+'" value="'+E(pre&&pre.move_out?pre.move_out:'')+'"></label></div>'
  +(change?'<div class="hx-rv-s hx-rv-p"><div><span>Your $50 deposit</span><b>Moves with it</b></div><div class="t"><span>To pay now</span><b>$0</b></div></div>'
   :'<div class="hx-rv-s hx-rv-p"><div><span>Reservation deposit</span><b>$50.00</b></div><div><span>Comes off your rent</span><b>−$50.00</b></div><div class="t"><span>Today</span><b>$50.00</b></div><p>Your room is reserved as soon as the payment goes through. The rest of the rent is confirmed in writing before you pay it, and goes to the residence.</p></div>')
  +'<p class="hx-rv-err" role="alert"></p><button type="button" class="ox-btn wide gold hx-rv-go">'+(change?'Save changes':'Reserve · $50')+'</button></div>',{title:change?'Change your reservation':'Review and reserve'});if(!b)return;
 b.querySelectorAll('[data-r]').forEach(function(x){x.onclick=function(){room=x.dataset.r;b.querySelectorAll('[data-r]').forEach(function(y){y.setAttribute('aria-checked',String(y===x))});swBuzz('tick')}});
 var din=b.querySelectorAll('.hx-rv-dates input')[0],dout=b.querySelectorAll('.hx-rv-dates input')[1],err=b.querySelector('.hx-rv-err'),go=b.querySelector('.hx-rv-go');din.onchange=function(){if(din.value)dout.min=din.value;err.textContent=''};
 function bad(msg,el){err.textContent=msg;if(go.__swReset)go.__swReset();if(el)try{el.focus()}catch(e){}}
 go.onclick=async function(){if(!room)return bad('Pick a room type.');if(!din.value)return bad('Pick your move-in date.',din);if(dout.value&&dout.value<=din.value)return bad('Move-out must be after move-in.',dout);
  go.disabled=true;var r;
  if(change){r=await sb().rpc('housing_change_reservation',{p_id:change.id,p_listing:id,p_room:room,p_in:din.value,p_out:dout.value||null});go.disabled=false;if(r.error)return bad(OX.err(r.error));HX.at=0;try{OX.closeSheet()}catch(e){}swBling();OX.toast('Reservation changed');setTimeout(function(){hxMine()},350);return}
  r=await sb().rpc('housing_reserve',{p_listing:id,p_room:room,p_in:din.value,p_out:dout.value||null});go.disabled=false;if(r.error)return bad(OX.err(r.error));var rid=r.data;HX.at=0;try{OX.closeSheet(true)}catch(e){}
  hxPay(rid,h)};
 if(!change)swMake(go)}
function hxHookInvoke(){var s=window.orbSB;if(!s||!s.functions)return;var P=Object.getPrototypeOf(s.functions);if(!P||P.__hx||typeof P.invoke!=='function')return;var f=P.invoke;
 /* supabase-js makes a new functions client on every read, so the hook goes on the shared prototype */
 P.invoke=function(name,opt){try{if(name==='whop-checkout'&&opt&&opt.body&&/^hx:/.test(String(opt.body.booking_id||''))){var bd=Object.assign({},opt.body);bd.housing_reservation_id=String(bd.booking_id).slice(3);delete bd.booking_id;bd.return_url=location.origin+'/?whop=paid&pkg=housing#x/housing';opt=Object.assign({},opt,{body:bd})}}catch(e){}return f.call(this,name,opt)};P.__hx=1}
function hxPay(rid,h){hxHookInvoke();if(typeof window.orbCheckout!=='function'){OX.toast('Checkout is not available right now. Try again in a minute.',true);return}
 window.orbCheckout({kind:'extra',skipTerms:true,pkgKey:'extra',booking:{id:'hx:'+rid},amount:50,parts:1,title:'Room reservation deposit',detailHtml:'<div><b>'+E(hName(h.name))+'</b><span>$50 that comes off your rent</span></div>',meta:['$50 deposit','Comes off your rent'],onDone:function(){HX.at=0;setTimeout(function(){hxMine()},400)}})}
async function hxMine(){if(hxP())return hxPList();var c=OX.push('My reservation',OX.skel?OX.skel(3):'');if(!c)return;await hLoad();await hxLoad(true);var R=hxMyRes();
 if(!R){c.innerHTML=OX.empty('No reservation yet','Find a residence you like and reserve it with a $50 deposit that comes off your rent.','<button class="ox-btn" onclick="OCS.housing()">Find a room</button>');return}
 var h=HS.list.filter(function(x){return x.id===R.listing_id})[0]||{id:R.listing_id,name:R.name},paid=R.status==='reserved';
 c.innerHTML='<div class="hx-my"><div class="hx-my-hero"><span class="oc-hph">'+hImg(h,'',true)+'</span><em class="hx-st '+(paid?'ok':'wait')+'">'+(paid?IC.check+'Reserved':'Waiting for your deposit')+'</em></div>'
  +'<h2>'+E(hName(R.name))+'</h2><p class="hx-sub">'+E([R.district,R.city].filter(Boolean).join(', '))+'</p>'
  +'<div class="hx-my-rows"><div><span>Room</span><b>'+E(R.room_type)+'</b></div><div><span>Move in</span><b>'+E(hxDate(R.move_in))+'</b></div>'+(R.move_out?'<div><span>Move out</span><b>'+E(hxDate(R.move_out))+'</b></div>':'')
  +'<div><span>Deposit</span><b>'+(paid?'$'+Number(R.deposit_usd||50).toFixed(2)+' paid':'$'+Number(R.deposit_usd||50).toFixed(2)+' to pay')+'</b></div>'+(paid?'<div><span>Off your rent</span><b>−$'+Number(R.rent_credit_usd||R.deposit_usd||50).toFixed(2)+'</b></div>':'')+(R.change_count?'<div><span>Changed</span><b>'+R.change_count+' time'+(R.change_count===1?'':'s')+'</b></div>':'')+'</div>'
  +(paid?('<section><h3>Address</h3>'+(R.address?'<p class="hx-addr">'+E(R.address)+'</p><div class="hx-my-a"><a class="ox-btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(R.address)+'">Open in Maps</a><button type="button" class="ox-btn ghost" onclick="try{navigator.clipboard.writeText(this.dataset.a);OX.toast(\'Address copied\')}catch(e){}" data-a="'+E(R.address)+'">Copy</button></div>':'<p class="ox-p dim">The housing team adds the exact address here.</p>')+'</section>'
    +(R.arrival_info?'<section><h3>Arrival</h3><p class="ox-p">'+E(R.arrival_info)+'</p></section>':'')
    +'<div class="hx-my-b"><button type="button" class="ox-btn wide" onclick="OCS.hxChange()">Change dates, room or residence</button><button type="button" class="ox-btn wide ghost" onclick="OX.go(\'space\')">Message the housing team</button></div>')
   :'<p class="ox-p">Your room is held for you once the $50 deposit goes through.</p><div class="hx-my-b"><button type="button" class="ox-btn wide gold" onclick="OCS.hxResume()">Pay the $50 deposit</button><button type="button" class="ox-btn wide ghost" onclick="OCS.hxCancel()">Cancel this reservation</button></div>')
  +'</div>';
 window.OCS.hxChange=function(){hxPickHome(R)};window.OCS.hxResume=function(){hxReserve(R.listing_id)};window.OCS.hxCancel=async function(){if(!(await dxAsk('Cancel this reservation?','Nothing has been paid, so nothing is charged.','Cancel it')))return;var x=await sb().rpc('housing_cancel_pending',{p_id:R.id});if(x.error){OX.toast(OX.err(x.error),true);return}HX.at=0;OX.toast('Reservation cancelled');OX.back&&OX.back()}}
/* ---- an agency books: for one of its own students, or for anyone else (details optional). 22 Dec 2026, owner. ---- */
function hxPLive(){return HX.res.filter(function(r){return r.status==='reserved'||r.status==='pending_payment'})}
function hxPCard(){var L=hxPLive();if(!L.length)return '';var w=L.filter(function(r){return r.status==='pending_payment'}).length;return '<button type="button" class="hx-mine" onclick="OCS.hxMine()"><span class="hx-mine-ic">'+(w?HXI.cal:IC.check)+'</span><span class="hx-mine-t"><b>'+L.length+' room'+(L.length===1?'':'s')+' booked</b><small>'+(w?w+' waiting for the deposit':'All deposits paid')+'</small></span>'+(IC.chev||'')+'</button>'}
function hxPWho(R){return R.who||(R.student_id?'Your student':'Guest')}
async function hxPStu(){if(HX.stu)return HX.stu;var m=(OX.prof&&OX.prof())||{};var q=await sb().from('profiles').select('id,first_name,last_name,email,photo_path').eq('role','student').eq('partner_id',m.partner_id).order('created_at',{ascending:false}).limit(500);HX.stu=q.data||[];return HX.stu}
async function hxPRes(id,R){var H=await hLoad();await hxLoad(true);var h=H.list.filter(function(x){return x.id===id})[0];if(!h)return;var S=R?[]:await hxPStu(),busy={};hxPLive().forEach(function(x){if(x.student_id&&x.status==='reserved')busy[x.student_id]=1});
 var rt=(h.room_types||[]).filter(function(x){return x.length<80}),room=R&&rt.indexOf(R.room_type)>-1?R.room_type:rt[0]||'',G=(R&&R.guest)||{},mode=R?(R.student_id?'stu':'oth'):S.length?'stu':'oth',stu=null,nm=function(p){return ((p.first_name||'')+' '+(p.last_name||'')).trim()||p.email||'Student'};
 var F=function(k,l,t,x){return '<label class="hx-pf"><span>'+l+'</span><input class="ox-in" data-g="'+k+'" type="'+t+'" autocomplete="off" value="'+E(G[k]||'')+'" placeholder="'+x+'"></label>'};
 var b=OX.sheet('<div class="hx-rv"><div class="hx-rv-l"><span class="oc-hph">'+hImg(h,'',true)+'</span><span><b>'+E(hName(h.name))+'</b><small>'+E(GL[h.gender]||'Mixed')+' · '+E(h.district||'Istanbul')+'</small></span></div>'
  +'<div class="hx-rv-s hx-pw"><h4>Who is moving in?</h4>'+(R?(R.student_id?'<p class="hx-pwho">'+E(hxPWho(R))+'</p>':''):'<div class="hx-seg" role="radiogroup"><button type="button" role="radio" data-m="stu" aria-checked="'+(mode==='stu')+'">My student</button><button type="button" role="radio" data-m="oth" aria-checked="'+(mode==='oth')+'">Someone else</button></div>')
   +'<div class="hx-pstu"><input class="ox-in" type="search" placeholder="Search your students" aria-label="Search your students"><div class="hx-psl"></div></div>'
   +'<div class="hx-poth"><p class="ox-p dim">Fill in what you know. You can add the rest later.</p>'+F('name','Name','text','Full name')+F('phone','WhatsApp','tel','+234…')+F('email','Email','email','name@email.com')+F('note','Note for the housing team','text','Arrival, wishes, anything')+'</div></div>'
  +'<div class="hx-rv-s"><h4>Room</h4><div class="hx-rv-rooms" role="radiogroup">'+rt.map(function(x){return '<button type="button" role="radio" aria-checked="'+(x===room)+'" data-r="'+E(x)+'">'+E(x)+'</button>'}).join('')+'</div></div>'
  +'<div class="hx-rv-s hx-rv-dates"><label><h4>Move in</h4><input type="date" class="ox-in" min="'+hxToday(0)+'" max="'+hxToday(730)+'" value="'+E(R?R.move_in:'')+'"></label><label><h4>Move out <small>optional</small></h4><input type="date" class="ox-in" min="'+hxToday(1)+'" value="'+E(R&&R.move_out?R.move_out:'')+'"></label></div>'
  +(R?'':'<div class="hx-rv-s hx-rv-p"><div><span>Reservation deposit</span><b>$50.00</b></div><div class="t"><span>Today</span><b>$50.00</b></div><p>It comes off the rent. The rest of the rent is confirmed in writing first, and goes to the residence.</p></div>')
  +'<p class="hx-rv-err" role="alert"></p><button type="button" class="ox-btn wide gold hx-rv-go">'+(R?'Save changes':'Reserve · $50')+'</button>'+(R?'':'<button type="button" class="ox-btn wide ghost hx-pask">Ask the student to pay</button>')+'</div>',{title:R?'Change this booking':'Reserve a room'});if(!b)return;
 var $=function(q){return b.querySelector(q)},sl=$('.hx-psl'),si=$('.hx-pstu input'),err=$('.hx-rv-err'),go=$('.hx-rv-go'),ask=$('.hx-pask'),D=b.querySelectorAll('.hx-rv-dates input');
 function paint(){$('.hx-pstu').hidden=!!R||mode!=='stu';$('.hx-poth').hidden=mode!=='oth';if(ask)ask.hidden=mode!=='stu';b.querySelectorAll('[data-m]').forEach(function(x){x.setAttribute('aria-checked',String(x.dataset.m===mode))});
  if(R)return;var q=(si.value||'').trim().toLowerCase(),L=stu?[stu]:S.filter(function(p){return !q||(nm(p)+' '+(p.email||'')).toLowerCase().indexOf(q)>-1}).slice(0,5);si.hidden=!!stu||S.length<6;
  sl.innerHTML=L.map(function(p){return '<button type="button" class="th-sr'+(stu?' on':'')+'" data-s="'+E(p.id)+'"'+(busy[p.id]?' disabled':'')+'>'+OX.face(nm(p),p.photo_path)+'<span><b>'+E(nm(p))+'</b><small>'+(busy[p.id]?'Already has a room':E(p.email||''))+'</small></span>'+(stu?'<i>Change</i>':'')+'</button>'}).join('')||'<p class="ox-p dim">'+(S.length?'No student matches.':'You have no students yet. Choose Someone else.')+'</p>'}
 paint();si.oninput=paint;b.querySelectorAll('[data-m]').forEach(function(x){x.onclick=function(){mode=x.dataset.m;err.textContent='';swBuzz('tick');paint()}});sl.onclick=function(e){var x=e.target.closest('[data-s]');if(!x||x.disabled)return;stu=stu?null:S.filter(function(p){return p.id===x.dataset.s})[0];err.textContent='';swBuzz('tick');paint()};
 b.querySelectorAll('[data-r]').forEach(function(x){x.onclick=function(){room=x.dataset.r;b.querySelectorAll('[data-r]').forEach(function(y){y.setAttribute('aria-checked',String(y===x))});swBuzz('tick')}});D[0].onchange=function(){if(D[0].value)D[1].min=D[0].value;err.textContent=''};
 function bad(m,el){err.textContent=m;if(go.__swReset)go.__swReset();try{(el||err).scrollIntoView({block:'center',behavior:'smooth'});el&&el.focus()}catch(e){}}
 async function send(asked){if(!R&&mode==='stu'&&!stu)return bad('Pick your student first.',$('.hx-pw'));if(!room)return bad('Pick a room type.');if(!D[0].value)return bad('Pick the move-in date.',D[0]);if(D[1].value&&D[1].value<=D[0].value)return bad('Move-out must be after move-in.',D[1]);
  var g=null;if(mode==='oth'){g={};b.querySelectorAll('[data-g]').forEach(function(x){g[x.dataset.g]=x.value.trim()});if(g.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(g.email))return bad('That email does not look right.',$('[data-g=email]'))}
  go.disabled=true;if(ask)ask.disabled=true;var x=await sb().rpc('housing_partner_save',{p_listing:id,p_room:room,p_in:D[0].value,p_out:D[1].value||null,p_student:!R&&mode==='stu'?stu.id:null,p_guest:g,p_id:R?R.id:null,p_ask:!!asked});go.disabled=false;if(ask)ask.disabled=false;if(x.error)return bad(OX.err(x.error));HX.at=0;try{OX.closeSheet(true)}catch(e){}
  if(R){swBling();OX.toast('Booking changed');setTimeout(hxPList,350);return}if(asked){swBling();OX.toast(nm(stu)+' has been asked to pay the $50 deposit.');setTimeout(hxPList,350);return}hxPay(x.data.id,h)}
 go.onclick=function(){send(false)};if(ask)ask.onclick=function(){send(true)};if(!R)swMake(go)}
async function hxPList(){var c=OX.push('Housing bookings',OX.skel?OX.skel(3):'');if(!c)return;await hLoad();await hxLoad(true);var L=HX.res.slice().sort(function(a,b){return (a.status==='pending_payment'?0:a.status==='reserved'?1:2)-(b.status==='pending_payment'?0:b.status==='reserved'?1:2)});
 if(!L.length){c.innerHTML=OX.empty('No bookings yet','Reserve a room for one of your students, or for anyone else.','<button class="ox-btn" onclick="OCS.housing()">Find a room</button>');return}
 c.innerHTML='<div class="hx-pl">'+L.map(function(R){var h=HS.list.filter(function(x){return x.id===R.listing_id})[0]||{id:R.listing_id,name:R.name},st=R.status==='reserved'?['ok',R.confirmed?'Confirmed':'Reserved']:R.status==='pending_payment'?['wait','Waiting for the deposit']:['off','Refunded'],live=R.status!=='refunded',g=R.guest||{};
  return '<article class="hx-pb" data-id="'+E(R.id)+'"><div class="hx-pb-h"><span class="oc-hph">'+hImg(h,'',false)+'</span><div><b>'+E(hxPWho(R))+'</b><small>'+E(R.student_id?'Your student':[g.phone,g.email].filter(Boolean).join(' · ')||'Someone else')+'</small><em class="hx-st '+st[0]+'">'+E(st[1])+'</em></div></div>'
   +'<div class="hx-my-rows"><div><span>Residence</span><b>'+E(hName(R.name))+'</b></div><div><span>Room</span><b>'+E(R.room_type)+'</b></div><div><span>Move in</span><b>'+E(hxDate(R.move_in))+'</b></div>'+(R.move_out?'<div><span>Move out</span><b>'+E(hxDate(R.move_out))+'</b></div>':'')+'<div><span>Deposit</span><b>$'+Number(R.deposit_usd||50).toFixed(2)+(R.status==='reserved'?' paid':R.status==='refunded'?' refunded':' to pay')+'</b></div></div>'
   +(R.address?'<p class="hx-addr">'+E(R.address)+'</p>':'')+(R.arrival_info?'<p class="ox-p">'+E(R.arrival_info)+'</p>':'')
   +(live?'<div class="hx-pb-a">'+(R.status==='pending_payment'?'<button type="button" class="ox-btn gold" data-a="pay">Pay $50</button>':R.address?'<button type="button" class="ox-btn ghost" data-a="map">Open in Maps</button>':'')+'<button type="button" class="ox-btn ghost" data-a="chg">Change</button>'+(R.status==='pending_payment'?'<button type="button" class="ox-btn ghost" data-a="x">Cancel</button>':'')+'</div>':'')+'</article>'}).join('')+'</div>';
 c.querySelector('.hx-pl').onclick=async function(e){var b=e.target.closest('[data-a]');if(!b)return;var R=L.filter(function(x){return x.id===b.closest('.hx-pb').dataset.id})[0],h=HS.list.filter(function(x){return x.id===R.listing_id})[0]||{id:R.listing_id,name:R.name},a=b.dataset.a;
  if(a==='pay')return hxPay(R.id,h);if(a==='map')return window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(R.address),'_blank','noopener');if(a==='chg')return hxPickHome(R);
  if(!(await dxAsk('Cancel this booking?','Nothing has been paid, so nothing is charged.','Cancel it')))return;var x=await sb().rpc('housing_partner_cancel',{p_id:R.id});if(x.error){OX.toast(OX.err(x.error),true);return}HX.at=0;OX.toast('Booking cancelled');b.closest('.hx-pb').remove();if(!c.querySelector('.hx-pb'))hxPList()}}
async function hxPickHome(R){var H=await hLoad();var b=OX.sheet('<div class="hx-pick"><button type="button" class="hx-pick-r on" data-h="'+R.listing_id+'"><span class="hx-pick-ph">'+hImg(H.list.filter(function(x){return x.id===R.listing_id})[0]||{id:R.listing_id,name:R.name},'',true)+'</span><b>Keep '+E(hName(R.name))+'</b><i>'+IC.check+'</i></button><p class="ox-p dim" style="margin:8px 4px">Or move to another residence:</p>'
  +H.list.filter(function(x){return x.id!==R.listing_id}).slice(0,40).map(function(x){return '<button type="button" class="hx-pick-r" data-h="'+x.id+'"><span class="hx-pick-ph">'+hImg(x,'',false)+'</span><b>'+E(hName(x.name))+'</b><i></i></button>'}).join('')+'</div>',{title:'Which residence?'});if(!b)return;
 b.querySelectorAll('[data-h]').forEach(function(x){x.onclick=function(){try{OX.closeSheet(true)}catch(e){}setTimeout(function(){hxReserve(Number(x.dataset.h),R)},260)}})}
async function hxWishlists(){var c=OX.push('Wishlists',OX.skel?OX.skel(3):'');if(!c)return;await hLoad();await hxLoad(true);var m=me()||{};
 function draw(){c.innerHTML='<div class="hx-wls">'+(HX.wl.length?HX.wl.map(function(w){var it=HX.items.filter(function(x){return x.wishlist_id===w.id});var hs=it.slice(0,4).map(function(x){return HS.list.filter(function(h){return h.id===x.listing_id})[0]}).filter(Boolean);
   return '<button type="button" class="hx-wl" data-w="'+E(w.id)+'"><span class="hx-wl-ph n'+Math.max(1,hs.length)+'">'+(hs.length?hs.map(function(h){return hImg(h,'',false)}).join(''):'<i>'+HXI.heart+'</i>')+'</span><b>'+E(w.name)+'</b><small>'+it.length+' saved</small></button>'}).join(''):'')+'</div>'
  +(HX.wl.length?'':OX.empty('No wishlists yet','Tap the heart on a residence to save it.','<button class="ox-btn" onclick="OCS.housing()">Find a room</button>'))
  +'<div class="hx-new hx-new-wl"><input class="ox-in" maxlength="50" placeholder="New wishlist name"><button type="button" class="ox-btn">Create</button></div>';
  c.querySelectorAll('[data-w]').forEach(function(b){b.onclick=function(){hxWishlist(b.dataset.w)}});
  var inp=c.querySelector('.hx-new input');c.querySelector('.hx-new button').onclick=async function(){var n=(inp.value||'').trim();if(!n)return inp.focus();var r=await sb().from('housing_wishlists').insert({student_id:m.id,name:n.slice(0,50)});if(r.error){OX.toast(OX.err(r.error),true);return}await hxLoad(true);draw()}}draw()}
async function hxWishlist(wid){var w=HX.wl.filter(function(x){return x.id===wid})[0];if(!w)return;var c=OX.push(w.name,'');if(!c)return;
 function draw(){var L=HX.items.filter(function(x){return x.wishlist_id===wid}).map(function(x){return HS.list.filter(function(h){return h.id===x.listing_id})[0]}).filter(Boolean);
  c.innerHTML='<div class="hx">'+(L.length?'<div class="oc-hgrid hx-grid">'+L.map(hCard).join('')+'</div>':OX.empty('Nothing saved here yet','Tap the heart on a residence to save it.',''))
   +'<div class="hx-wl-a"><button type="button" class="ox-btn ghost" data-a="ren">Rename</button><button type="button" class="ox-btn ghost bad" data-a="del">Delete wishlist</button></div></div>';
  c.querySelector('[data-a=ren]').onclick=function(){OX.ask('Rename wishlist','Name',async function(v){v=(v||'').trim().slice(0,50);if(!v)return;var r=await sb().from('housing_wishlists').update({name:v,updated_at:new Date().toISOString()}).eq('id',wid);try{OX.closeSheet()}catch(e){}if(r.error){OX.toast(OX.err(r.error),true);return}w.name=v;OX.toast('Renamed')},{value:w.name,btn:'Save'})};
  c.querySelector('[data-a=del]').onclick=async function(){if(!(await dxAsk('Delete “'+w.name+'”?','The residences stay on ORBUNI; only this list goes.','Delete')))return;var r=await sb().from('housing_wishlists').delete().eq('id',wid);if(r.error){OX.toast(OX.err(r.error),true);return}HX.at=0;OX.back&&OX.back()}}draw()}
/* ===== HD photos + motion for housing (9 Dec 2026, owner: "every photo in HD", "the animation should be good").
   Photos: the residence's own originals through our relay (/assets/claude/hx/<id>/<n>.jpg), never the 900px copy;
   if the first original fails, it falls back to the copy. Tap any photo: full-screen viewer, swipe between photos,
   swipe down or Esc to close. Motion: photos fade in as they load, the hero settles, the page rises, sections
   follow one after another, the hero drifts with the scroll on phones. All of it is off with reduced motion. */
function thHD(h){var n=Math.min((h.source_photos||[]).length,14),a=[];for(var i=0;i<n;i++)a.push('/assets/claude/hx/'+h.id+'/'+i+'.jpg');if(!a.length)a.push(hxMain(h));return a}
function hxGal(h,P,actions){return '<div class="hx-gal"><div class="hx-track">'+P.map(function(src,i){return '<img src="'+E(src)+'"'+(i===0&&h.image_path?' data-fb="'+E(h.image_path)+'"':'')+' alt="'+E(hName(h.name))+' photo '+(i+1)+'" '+(i?'loading="lazy" ':'fetchpriority="high" ')+'decoding="async" onload="this.classList.add(\'ld\')" onerror="OCS._hxImgErr(this)">'}).join('')+'</div>'
 +'<span class="hx-count">1 / '+P.length+'</span>'+(actions||'')+(P.length>1?'<button type="button" class="hx-all" onclick="OCS.hxView(this.closest(\'.hx-gal\'),0)">'+HXI.grid+'<span>All '+P.length+' photos</span></button>':'')+'</div>'}
function hxImgErr(el){if(el.dataset.fb&&!el.dataset.fbd){el.dataset.fbd='1';el.src=el.dataset.fb;return}var g=el.closest('.hx-gal');el.remove();if(g&&!g.querySelector('.hx-track img'))g.classList.add('noimg');try{OCS._hxCount&&OCS._hxCount()}catch(e){}}
function hxView(gal,idx){if(!gal)return;var L=[].map.call(gal.querySelectorAll('.hx-track img'),function(i){return {s:i.currentSrc||i.src,a:i.alt}});if(!L.length)return;idx=Math.max(0,Math.min(idx||0,L.length-1));
 var o=document.createElement('div');o.className='hxv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Photos');
 o.innerHTML='<div class="hxv-top"><button type="button" class="hxv-x" aria-label="Close">'+(IC.x||'×')+'</button><span class="hxv-n">'+(idx+1)+' / '+L.length+'</span><span></span></div><div class="hxv-track">'+L.map(function(p){return '<figure><img src="'+E(p.s)+'" alt="'+E(p.a)+'" decoding="async"></figure>'}).join('')+'</div>'
  +(L.length>1?'<button type="button" class="hxv-arr l" aria-label="Previous photo">‹</button><button type="button" class="hxv-arr r" aria-label="Next photo">›</button>':'');
 document.body.appendChild(o);document.documentElement.classList.add('hxv-open');var tr=o.querySelector('.hxv-track'),n=o.querySelector('.hxv-n');
 requestAnimationFrame(function(){tr.scrollLeft=idx*tr.clientWidth;o.classList.add('on')});
 function cur(){return Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth))}
 tr.addEventListener('scroll',function(){n.textContent=(cur()+1)+' / '+L.length},{passive:true});
 function go(d){var i=Math.max(0,Math.min(L.length-1,cur()+d));tr.scrollTo({left:i*tr.clientWidth,behavior:OX.reduced&&OX.reduced()?'auto':'smooth'});swBuzz('tick')}
 function close(){o.classList.remove('on');o.classList.add('off');document.documentElement.classList.remove('hxv-open');window.removeEventListener('keydown',key,true);setTimeout(function(){o.remove()},280)}
 /* the viewer owns these keys while open, so Esc closes only the photos, not the page behind them */
 function key(e){var k=e.key;if(k!=='Escape'&&k!=='ArrowRight'&&k!=='ArrowLeft')return;e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();if(k==='Escape')close();else go(k==='ArrowRight'?1:-1)}window.addEventListener('keydown',key,true);
 o.querySelector('.hxv-x').onclick=close;var l=o.querySelector('.hxv-arr.l'),r=o.querySelector('.hxv-arr.r');if(l)l.onclick=function(){go(-1)};if(r)r.onclick=function(){go(1)};
 var y0=null,x0=null;tr.addEventListener('touchstart',function(e){y0=e.touches[0].clientY;x0=e.touches[0].clientX},{passive:true});
 tr.addEventListener('touchmove',function(e){if(y0==null)return;var dy=e.touches[0].clientY-y0,dx=Math.abs(e.touches[0].clientX-x0);if(dy>0&&dy>dx){tr.style.transform='translateY('+dy*.6+'px) scale('+Math.max(.86,1-dy/1600)+')';o.style.setProperty('--hxv-a',String(Math.max(.25,1-dy/500)))}},{passive:true});
 tr.addEventListener('touchend',function(e){if(y0==null)return;var dy=e.changedTouches[0].clientY-y0;y0=null;if(dy>110){close();return}tr.style.transform='';o.style.removeProperty('--hxv-a')},{passive:true})}
document.addEventListener('click',function(e){var im=e.target.closest&&e.target.closest('.hx-track img');if(!im)return;var g=im.closest('.hx-gal');if(!g)return;e.preventDefault();e.stopPropagation();hxView(g,[].indexOf.call(g.querySelectorAll('.hx-track img'),im))},true);
function hxMotion(c){if(!c)return;var red=OX.reduced&&OX.reduced();c.classList.add('hx-in');if(red)return;
 var gal=c.querySelector('.hx-gal');if(!gal||window.matchMedia('(min-width:900px)').matches)return;var raf=0;
 /* how far THIS page has moved, whoever scrolls it: the page underneath may still be scrolled (23 Dec 2026) */
 function y(){var r=0,e=c,pg=c.closest('.om-page');for(;e&&e!==pg;e=e.offsetParent)r+=e.offsetTop;return Math.max(0,r-c.getBoundingClientRect().top)}
 function f(){raf=0;if(!c.isConnected){window.removeEventListener('scroll',on,true);return}var v=y();gal.style.transform=v>0&&v<700?'translate3d(0,'+(v*.32).toFixed(1)+'px,0)':'';gal.style.opacity=v>0?String(Math.max(.35,1-v/900)):''}
 function on(){if(!raf)raf=requestAnimationFrame(f)}window.addEventListener('scroll',on,{passive:true,capture:true})}

/* ===== Team Housing (9 Dec 2026, owner: "in the team portal we should have the details, the contact of the dorms, and reserve it").
   Replaces the classic team Housing page. Three tabs:
   Reservations: every student's reservation, what needs doing (confirm with the residence, waiting for the deposit),
     open one to contact the residence on WhatsApp / phone / email with the message already written, mark it confirmed,
     add arrival details (the student sees them once reserved), a private team note, cancel an unpaid one.
   Residences: every residence with HD photos, video tour, full address, rooms, everything included, prices, the
     source page, the residence's contacts (team only; edit them here) and Reserve for a student.
   Who asked: the classic interest queue (OXTM.hq renders into this pane).
   Limited staff (Ibrahim) only see students in their own queue; the database enforces it (orb_051b).
   Data: housing_listings (team-only columns: address, contact_*), housing_reservations,
   RPCs housing_set_contact / housing_team_reserve / housing_team_update (orb_051). */
var TH={at:0,L:[],R:[],S:{},P:{},tab:'res',f:'act',q:'',g:'all',box:null};
var THI={wa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.2L3.3 20.8l4.5-1.2A8.7 8.7 0 1 0 12 3.2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.9 7.9c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.8 1.6 2 2.5 2.4.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.6-.1l1.6.8c.3.1.4.2.4.4 0 .8-.6 1.7-1.4 1.8-.7.1-1.6.1-4.2-1.4-2.3-1.4-3.5-3.7-3.6-4.2-.2-.6 0-1.6.5-2.3z" fill="currentColor"/></svg>',
 call:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3.5l1.8 4.6-2.2 1.4a11 11 0 0 0 5.9 5.9l1.4-2.2L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
 mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7.5 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 edit:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
 link:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
 play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>'};
async function thLoad(force){if(TH.at&&!force&&Date.now()-TH.at<15000)return TH;
 var q=await Promise.all([sb().from('housing_listings').select('*').order('id'),sb().from('housing_reservations').select('*').order('created_at',{ascending:false}).limit(500),sb().from('housing_listing_prices').select('listing_id,price_from,currency,period')]);
 if(q[0].error)throw q[0].error;TH.L=(q[0].data||[]).filter(function(h){return h.active!==false});TH.R=q[1].data||[];TH.P={};(q[2].data||[]).forEach(function(p){TH.P[p.listing_id]=p});
 var ids=[];TH.R.forEach(function(r){[r.student_id,r.confirmed_by,r.created_by].forEach(function(x){if(x&&ids.indexOf(x)<0)ids.push(x)})});
 if(ids.length){var s=await sb().from('profiles').select('id,first_name,last_name,email,phone,whatsapp,photo_path').in('id',ids);(s.data||[]).forEach(function(p){TH.S[p.id]=p})}
 TH.at=Date.now();return TH}
function thH(id){return TH.L.filter(function(h){return h.id===id})[0]||null}
function thNm(p){return p?((p.first_name||'')+' '+(p.last_name||'')).trim()||p.email||'Student':'Student'}
function thSt(r){if(r.status==='pending_payment')return ['Waiting for deposit','wait'];if(r.status==='reserved')return r.confirmed_at?['Confirmed','ok']:['Paid · confirm with residence','act'];if(r.status==='refunded')return ['Refunded','mute'];return ['Cancelled','mute']}
function thPrice(id){var p=TH.P[id];if(!p||!p.price_from)return '';return hxMoney(p.price_from,p.currency)+' / '+(p.period==='year'?'year':p.period==='season'?'season':'month')}
function thHasC(h){return !!(h&&(h.contact_phone||h.contact_whatsapp||h.contact_email))}
function thDigits(s){return String(s||'').replace(/[^0-9]/g,'')}
/* a room an agency booked for someone who has no account */
function thWho(r){return r.student_id?thNm(TH.S[r.student_id]):((r.guest&&r.guest.name)||'Guest')+' (booked by a partner)'}
function thMsg(h,r){var t='Hello'+(h.contact_name?' '+h.contact_name:'')+', this is the ORBUNI housing team.';
 if(r)t+=' We would like to '+(r.status==='reserved'?'confirm':'hold')+' a '+(r.room_type||'room')+' at '+hName(h.name)+' for our student '+(r.student_id?thNm(TH.S[r.student_id]):(r.guest&&r.guest.name)||'(name to follow)')+', moving in on '+hxDate(r.move_in)+(r.move_out?' until '+hxDate(r.move_out):'')+'. Please confirm the room is available and the price.';
 else t+=' We place international students in Istanbul and would like to check availability and prices at '+hName(h.name)+'.';return t+' Thank you.'}
function thCBtns(h,r){if(!thHasC(h))return '<div class="th-noc">'+HXI.lock+'<span><b>No contact saved yet</b><small>Add the residence’s phone, WhatsApp or email once you have it.</small></span><button type="button" class="ox-btn" onclick="OCS.thContact('+h.id+')">Add contact</button></div>';
 var m=thMsg(h,r),wa=thDigits(h.contact_whatsapp||h.contact_phone);
 return '<div class="th-cb">'+(wa?'<a class="th-c wa" target="_blank" rel="noopener" href="https://wa.me/'+wa+'?text='+encodeURIComponent(m)+'">'+THI.wa+'<span>WhatsApp</span></a>':'')
  +(h.contact_phone?'<a class="th-c" href="tel:'+E(h.contact_phone.replace(/[^0-9+]/g,''))+'">'+THI.call+'<span>Call</span></a>':'')
  +(h.contact_email?'<a class="th-c" href="mailto:'+E(h.contact_email)+'?subject='+encodeURIComponent((r?'Room for '+(r.student_id?thNm(TH.S[r.student_id]):(r.guest&&r.guest.name)||'a student'):'Rooms for ORBUNI students')+' · '+hName(h.name))+'&body='+encodeURIComponent(m)+'">'+THI.mail+'<span>Email</span></a>':'')+'</div>'}
function thCInfo(h){return '<div class="th-ci">'+(h.contact_name?'<div><span>Contact</span><b>'+E(h.contact_name)+'</b></div>':'')+(h.contact_phone?'<div><span>Phone</span><b>'+E(h.contact_phone)+'</b></div>':'')+(h.contact_whatsapp?'<div><span>WhatsApp</span><b>+'+E(thDigits(h.contact_whatsapp))+'</b></div>':'')+(h.contact_email?'<div><span>Email</span><b>'+E(h.contact_email)+'</b></div>':'')+(h.contact_notes?'<p>'+E(h.contact_notes)+'</p>':'')
 +'<button type="button" class="th-edit" onclick="OCS.thContact('+h.id+')">'+THI.edit+(thHasC(h)?'Edit contact':'Add contact')+'</button></div>'}
function thImg(h,eager){var s=(h.source_photos||[]).length?'/assets/claude/hx/'+h.id+'/0.jpg':hxMain(h);return '<img src="'+E(s)+'"'+(h.image_path?' data-fb="'+E(h.image_path)+'"':'')+' alt="'+E(hName(h.name))+'" '+(eager?'':'loading="lazy" ')+'decoding="async" onload="this.classList.add(\'ld\')" onerror="if(this.dataset.fb&&!this.dataset.fbd){this.dataset.fbd=1;this.src=this.dataset.fb}else{this.parentNode.classList.add(\'noimg\');this.remove()}">'}
async function teamHousing(box){TH.box=box;box.classList.add('th-host');box.innerHTML='<div class="th">'+(OX.skel?OX.skel(4):'')+'</div>';
 try{await thLoad(true)}catch(e){box.innerHTML=OX.empty('Housing did not load',OX.err(e),'<button class="ox-btn" onclick="OCS.thRefresh()">Try again</button>');return}thPaint()}
function thPaint(){var box=TH.box;if(!box||!box.isConnected)return;var R=TH.R;
 var act=R.filter(function(r){return r.status==='reserved'&&!r.confirmed_at}).length,wait=R.filter(function(r){return r.status==='pending_payment'}).length,ok=R.filter(function(r){return r.status==='reserved'&&r.confirmed_at}).length,noc=TH.L.filter(function(h){return !thHasC(h)}).length;
 box.innerHTML='<div class="th"><div class="th-stats">'+[[act,'To confirm with a residence','act'],[wait,'Waiting for the deposit','wait'],[ok,'Confirmed','ok'],[TH.L.length,'Residences'+(noc?' · '+noc+' need a contact':''),'']].map(function(s,i){return '<div class="th-stat '+s[2]+'" style="--i:'+i+'"><b>'+s[0]+'</b><span>'+E(s[1])+'</span></div>'}).join('')+'</div>'
  +'<div class="th-tabs" role="tablist">'+[['res','Reservations'],['list','Residences'],['interest','Who asked']].map(function(t){return '<button type="button" role="tab" aria-selected="'+(TH.tab===t[0])+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('')+'<i class="th-ink"></i></div><div class="th-pane"></div></div>';
 box.querySelectorAll('.th-tabs [data-t]').forEach(function(b){b.onclick=function(){if(TH.tab===b.dataset.t)return;TH.tab=b.dataset.t;box.querySelectorAll('.th-tabs [data-t]').forEach(function(x){x.setAttribute('aria-selected',String(x===b))});thInk();thPane();swBuzz('tick')}});
 thInk();thPane()}
function thInk(){var box=TH.box;if(!box)return;var b=box.querySelector('.th-tabs [aria-selected="true"]'),k=box.querySelector('.th-ink');if(b&&k){k.style.width=b.offsetWidth+'px';k.style.transform='translateX('+b.offsetLeft+'px)'}}
function thPane(){var p=TH.box&&TH.box.querySelector('.th-pane');if(!p)return;p.classList.remove('in');void p.offsetWidth;p.classList.add('in');
 if(TH.tab==='list')return thList(p);if(TH.tab==='interest'){p.innerHTML='<div class="ox-pane" data-k="interest">'+(OX.skel?OX.skel(3):'')+'</div>';try{if(window.OXTM&&OXTM.hq)OXTM.hq('open');else p.innerHTML=OX.empty('Not available','The interest list did not load.','')}catch(e){}return}thRes(p)}
function thRes(p){var F=[['act','To confirm'],['wait','Waiting for deposit'],['ok','Confirmed'],['all','All']];
 var L=TH.R.filter(function(r){var s=thSt(r)[1];return TH.f==='all'||s===TH.f});
 p.innerHTML='<div class="th-bar"><div class="hx-chips">'+F.map(function(f){var n=f[0]==='all'?TH.R.length:TH.R.filter(function(r){return thSt(r)[1]===f[0]}).length;return '<button type="button" aria-selected="'+(TH.f===f[0])+'" data-f="'+f[0]+'">'+f[1]+(n?' <i>'+n+'</i>':'')+'</button>'}).join('')+'</div><button type="button" class="ox-btn gold th-new" onclick="OCS.thReserve()">Reserve a room for a student</button></div>'
  +(L.length?'<div class="th-list">'+L.map(function(r,i){var h=thH(r.listing_id)||{id:r.listing_id,name:'Residence'},s=TH.S[r.student_id],st=thSt(r);
   return '<button type="button" class="th-row" style="--i:'+i+'" onclick="OCS.thOpen(\''+r.id+'\')"><span class="th-ph">'+thImg(h,i<4)+'</span><span class="th-t"><b>'+E(thWho(r))+'</b><small>'+E(hName(h.name))+' · '+E(r.room_type||'')+'</small><small>Moves in '+E(hxDate(r.move_in))+(r.move_out?' · out '+E(hxDate(r.move_out)):'')+'</small></span><em class="th-st '+st[1]+'">'+E(st[0])+'</em></button>'}).join('')+'</div>'
   :OX.empty(TH.f==='act'?'Nothing to confirm':'No reservations here',TH.f==='act'?'When a student pays the $50 deposit, the reservation lands here so you can confirm it with the residence.':'Students reserve from Housing in their portal, or you reserve for them here.',''));
 p.querySelectorAll('.hx-chips [data-f]').forEach(function(b){b.onclick=function(){TH.f=b.dataset.f;var l=p.querySelector('.th-list');if(l)l.classList.add('out');setTimeout(function(){thRes(p)},OX.reduced&&OX.reduced()?0:130)}})}
function thList(p){var G=[['all','All'],['female','Women'],['male','Men'],['mixed','Mixed'],['noc','Needs a contact']];
 function L(){var q=TH.q.toLowerCase();return TH.L.filter(function(h){return (TH.g==='all'||(TH.g==='noc'?!thHasC(h):h.gender===TH.g))&&(!q||(h.name+' '+(h.district||'')+' '+(h.address||'')+' '+(h.contact_name||'')).toLowerCase().indexOf(q)>-1)})}
 function grid(){var g=p.querySelector('.th-grid');if(!g)return;var l=L();g.innerHTML=l.length?l.map(function(h,i){var n=TH.R.filter(function(r){return r.listing_id===h.id&&(r.status==='reserved'||r.status==='pending_payment')}).length,pr=thPrice(h.id);
   return '<button type="button" class="th-card" style="--i:'+i+'" onclick="OCS.thHome('+h.id+')"><span class="th-cph">'+thImg(h,i<6)+(n?'<em class="hx-badge on">'+n+' reserved</em>':'')+'</span><b>'+E(hName(h.name))+'</b><small>'+E(GL[h.gender]||'Mixed')+' · '+E(h.district||'Istanbul')+'</small>'+(pr?'<small class="hx-pr">From <strong>'+E(pr)+'</strong></small>':'')+'<small class="th-cs '+(thHasC(h)?'ok':'no')+'">'+(thHasC(h)?THI.call+E(h.contact_name||h.contact_phone||h.contact_email||'Contact saved'):'No contact yet')+'</small></button>'}).join(''):'<p class="ox-p dim">Nothing matches.</p>'}
 p.innerHTML='<div class="th-bar"><label class="hx-search">'+HXI.search+'<input type="search" placeholder="Search a residence, district, address or contact" value="'+E(TH.q)+'"></label></div><div class="hx-chips">'+G.map(function(g){return '<button type="button" aria-selected="'+(TH.g===g[0])+'" data-g="'+g[0]+'">'+g[1]+'</button>'}).join('')+'</div><div class="th-grid"></div>';
 grid();var inp=p.querySelector('.hx-search input');inp.oninput=function(){TH.q=inp.value.trim();grid()};
 p.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){TH.g=b.dataset.g;p.querySelectorAll('[data-g]').forEach(function(x){x.setAttribute('aria-selected',String(x===b))});var g=p.querySelector('.th-grid');g.classList.add('out');setTimeout(function(){grid();g.classList.remove('out')},OX.reduced&&OX.reduced()?0:130)}})}
async function thHome(id){await thLoad();var h=thH(id);if(!h)return;var c=OX.push(hName(h.name),'');if(!c)return;c.classList.add('hx-page','th-page');
 function draw(){h=thH(id)||h;var P=thHD(h),am=h.amenities||[],rt=(h.room_types||[]).filter(function(r){return r.length<80}),RS=TH.R.filter(function(r){return r.listing_id===id&&r.status!=='cancelled'}),pr=thPrice(id);
  c.innerHTML='<div class="hx-d" data-hx="'+id+'">'+hxGal(h,P,'')
  +'<div class="hx-body"><h1>'+E(hName(h.name))+'</h1><p class="hx-sub">'+E(GLX[h.gender]||'Residence')+' in '+E([h.district,h.city||'Istanbul'].filter(Boolean).join(', '))+'</p>'
  +'<p class="hx-facts">'+[rt.length?rt.length+' room types':'',am.length?am.length+' things included':'',P.length+' photo'+(P.length===1?'':'s'),pr?'from '+pr:''].filter(Boolean).join(' · ')+'</p>'
  +'<section><h3>Contact the residence</h3>'+thCBtns(h,null)+thCInfo(h)+'</section>'
  +'<section><h3>Address</h3>'+(h.address?'<p class="hx-addr">'+E(h.address)+'</p><div class="hx-my-a"><a class="ox-btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(h.address)+'">Open in Maps</a><button type="button" class="ox-btn ghost" onclick="try{navigator.clipboard.writeText(this.dataset.a);OX.toast(\'Address copied\')}catch(e){}" data-a="'+E(h.address)+'">Copy</button></div>':'<p class="ox-p dim">No exact address yet. Students only see the district until they reserve.</p>')+'</section>'
  +(h.video_url?'<a class="hx-vid" href="'+E(h.video_url)+'" target="_blank" rel="noopener">'+THI.play+'<span><b>Video tour</b><small>'+E(h.video_title||'Watch the residence')+'</small></span></a>':'')
  +(RS.length?'<section><h3>Reservations here</h3><div class="th-list">'+RS.map(function(r,i){var st=thSt(r);return '<button type="button" class="th-row" style="--i:'+i+'" onclick="OCS.thOpen(\''+r.id+'\')"><span class="th-t"><b>'+E(thWho(r))+'</b><small>'+E(r.room_type)+' · moves in '+E(hxDate(r.move_in))+'</small></span><em class="th-st '+st[1]+'">'+E(st[0])+'</em></button>'}).join('')+'</div></section>':'')
  +(rt.length?'<section><h3>Rooms</h3><div class="hx-rooms">'+rt.map(function(r){return '<div class="hx-room">'+HXI.bed+'<b>'+E(r)+'</b></div>'}).join('')+'</div></section>':'')
  +(h.price_note?'<section><h3>Prices</h3><p class="ox-p">'+E(h.price_note)+'</p></section>':'')
  +(am.length?'<section><h3>What’s included</h3><ul class="hx-am">'+am.map(function(a){return '<li>'+IC.check+E(a)+'</li>'}).join('')+'</ul></section>':'')
  +(h.source_url?'<section><h3>Source</h3><a class="th-src" href="'+E(h.source_url)+'" target="_blank" rel="noopener">'+THI.link+'<span><b>'+E(h.source_name||'Listing page')+'</b><small>Where these details and photos came from. Check prices here before you confirm with a student.</small></span></a></section>':'')
  +'</div><div class="hx-bar"><div><b>'+(RS.length?RS.length+' booked here':'No bookings yet')+'</b><small>'+(thHasC(h)?'Contact saved':'No contact yet')+'</small></div><button type="button" class="hx-reserve" onclick="OCS.thReserve('+id+')">Reserve for a student</button></div></div>';
  var tr=c.querySelector('.hx-track'),ct=c.querySelector('.hx-count');function cnt(){var n=tr.querySelectorAll('img').length;var i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth))+1;ct.textContent=Math.min(i,n)+' / '+n;ct.hidden=n<2}
  tr.addEventListener('scroll',cnt,{passive:true});window.OCS._hxCount=cnt;cnt();hxMotion(c)}
 c.__thDraw=draw;draw()}
async function thOpen(rid){await thLoad();var r=TH.R.filter(function(x){return x.id===rid})[0];if(!r)return;var c=OX.push('Reservation','');if(!c)return;c.classList.add('th-page');
 function draw(){r=TH.R.filter(function(x){return x.id===rid})[0]||r;var h=thH(r.listing_id)||{id:r.listing_id,name:'Residence'},s=TH.S[r.student_id]||(r.guest?{email:r.guest.email,whatsapp:r.guest.phone}:{}),st=thSt(r),cb=r.confirmed_by&&TH.S[r.confirmed_by];
  c.innerHTML='<div class="hx-my th-res hx-in"><div class="hx-my-hero"><span class="oc-hph">'+thImg(h,true)+'</span><em class="hx-st '+(st[1]==='ok'?'ok':st[1]==='mute'?'':'wait')+'">'+E(st[0])+'</em></div>'
  +'<h2>'+E(thWho(r))+'</h2><p class="hx-sub">'+E([s.email,s.whatsapp||s.phone].filter(Boolean).join(' · '))+(!r.student_id&&r.guest&&r.guest.note?'<br>'+E(r.guest.note):'')+'</p>'
  +'<ol class="th-steps">'+[['Room picked',true],['$50 deposit paid',r.status==='reserved'||r.status==='refunded'],['Residence confirmed',!!r.confirmed_at]].map(function(x,i){return '<li class="'+(x[1]?'on':'')+'" style="--i:'+i+'"><i>'+(x[1]?IC.check:'')+'</i><span>'+x[0]+'</span></li>'}).join('')+'</ol>'
  +'<div class="hx-my-rows"><div><span>Residence</span><b><button type="button" class="th-lnk" onclick="OCS.thHome('+h.id+')">'+E(hName(h.name))+'</button></b></div><div><span>Room</span><b>'+E(r.room_type)+'</b></div><div><span>Move in</span><b>'+E(hxDate(r.move_in))+'</b></div>'+(r.move_out?'<div><span>Move out</span><b>'+E(hxDate(r.move_out))+'</b></div>':'')
  +'<div><span>Deposit</span><b>'+(r.status==='reserved'?'$'+Number(r.deposit_usd||50).toFixed(2)+' paid'+(r.paid_at?' · '+E(hxDate(String(r.paid_at).slice(0,10))):''):r.status==='pending_payment'?'Not paid yet':E(st[0]))+'</b></div>'
  +(r.change_count?'<div><span>Changed</span><b>'+r.change_count+' time'+(r.change_count===1?'':'s')+'</b></div>':'')+(r.confirmed_at?'<div><span>Confirmed</span><b>'+E(hxDate(String(r.confirmed_at).slice(0,10)))+(cb?' · '+E(cb.first_name||''):'')+'</b></div>':'')+'</div>'
  +'<section><h3>Contact '+E(hName(h.name))+'</h3>'+thCBtns(h,r)+'<p class="ox-p dim th-hint">The message is written for you: student, room and dates.</p></section>'
  +(r.status==='reserved'?'<section><h3>Residence confirmation</h3>'+(r.confirmed_at?'<button type="button" class="ox-btn wide ghost" data-a="unconf">Undo confirmation</button>':'<button type="button" class="ox-btn wide gold" data-a="conf">The residence confirmed this room</button><p class="ox-p dim th-hint">The student gets a notification.</p>')+'</section>':'')
  +'<section><h3>Arrival details</h3><textarea class="ox-in th-ta" data-k="arr" rows="3" maxlength="2000" placeholder="Check-in time, who meets them, what to bring. The student sees this once the room is reserved.">'+E(r.arrival_info||'')+'</textarea>'
  +'<h3 class="th-h3b">Team note</h3><textarea class="ox-in th-ta" data-k="note" rows="2" maxlength="1000" placeholder="Only the team sees this.">'+E(r.team_note||'')+'</textarea><button type="button" class="ox-btn wide" data-a="save">Save</button></section>'
  +(r.status==='pending_payment'?'<div class="hx-my-b"><button type="button" class="ox-btn wide ghost bad" data-a="cancel">Cancel this reservation</button></div>':'')+'</div>';
  var go=function(a,btn){return async function(){var arg={p_id:rid};if(a==='conf')arg.p_confirmed=true;if(a==='unconf')arg.p_confirmed=false;if(a==='save'){arg.p_arrival=c.querySelector('[data-k=arr]').value;arg.p_note=c.querySelector('[data-k=note]').value}
   if(a==='cancel'){if(!(await dxAsk('Cancel this reservation?','Nothing has been paid, so nothing is charged. The student is told in their portal.','Cancel it')))return;arg.p_status='cancelled'}
   btn.disabled=true;var x=await sb().rpc('housing_team_update',arg);btn.disabled=false;if(x.error){OX.toast(OX.err(x.error),true);return}
   if(a==='conf'){swBuzz('lock');swBling()}else swBuzz('tick');OX.toast(a==='conf'?'Confirmed. The student has been told.':a==='cancel'?'Cancelled':a==='save'?'Saved':'Updated');await thLoad(true);draw();thPaint()}};
  c.querySelectorAll('[data-a]').forEach(function(b){b.onclick=go(b.dataset.a,b)})}
 draw()}
function thContact(id){var h=thH(id);if(!h)return;var b=OX.sheet('<div class="th-form"><p class="ox-p dim">Only the myORBUNI team sees these. Save the residence’s own line, not an agent’s.</p>'
  +[['name','Contact person','text',h.contact_name,'e.g. the residence manager'],['phone','Phone','tel',h.contact_phone,'+90 …'],['whatsapp','WhatsApp','tel',h.contact_whatsapp,'+90 … (if different)'],['email','Email','email',h.contact_email,'name@residence.com']].map(function(f){return '<label><span>'+f[1]+'</span><input class="ox-in" data-k="'+f[0]+'" type="'+f[2]+'" value="'+E(f[3]||'')+'" placeholder="'+E(f[4])+'" autocomplete="off"></label>'}).join('')
  +'<label><span>Notes</span><textarea class="ox-in" data-k="notes" rows="3" maxlength="1000" placeholder="Best time to call, language, who to ask for">'+E(h.contact_notes||'')+'</textarea></label><p class="hx-rv-err" role="alert"></p><button type="button" class="ox-btn wide gold" data-a="save">Save contact</button></div>',{title:'Residence contact'});if(!b)return;
 b.querySelector('[data-a=save]').onclick=async function(){var v=function(k){return b.querySelector('[data-k='+k+']').value};var btn=this;btn.disabled=true;
  var r=await sb().rpc('housing_set_contact',{p_listing:id,p_name:v('name'),p_phone:v('phone'),p_whatsapp:v('whatsapp'),p_email:v('email'),p_notes:v('notes')});btn.disabled=false;
  if(r.error){b.querySelector('.hx-rv-err').textContent=OX.err(r.error);return}try{OX.closeSheet()}catch(e){}swBuzz('tick');OX.toast('Contact saved');await thLoad(true);thPaint();document.querySelectorAll('.th-page').forEach(function(p){if(p.__thDraw)p.__thDraw()})}}
var THS=null;async function thStudents(){if(THS)return THS;var r=await sb().from('profiles').select('id,first_name,last_name,email,photo_path').eq('role','student').is('archived_at',null).order('created_at',{ascending:false}).limit(2000);THS=r.data||[];return THS}
async function thReserve(lid){await thLoad();var S=await thStudents();var h=lid?thH(lid):null,stu=null,room='',pf={};try{pf=OX.prof()||{}}catch(e){}var mgr=pf.role==='admin'||pf.is_owner;
 var b=OX.sheet('<div class="hx-rv th-rv">'
  +'<div class="hx-rv-s"><h4>Residence</h4><select class="ox-in" data-k="h"><option value="">Pick a residence</option>'+TH.L.map(function(x){return '<option value="'+x.id+'"'+(h&&h.id===x.id?' selected':'')+'>'+E(hName(x.name))+' · '+E(x.district||'')+'</option>'}).join('')+'</select></div>'
  +'<div class="hx-rv-s"><h4>Student</h4><label class="hx-search th-ss">'+HXI.search+'<input type="search" placeholder="Search by name or email" autocomplete="off"></label><div class="th-sl" role="listbox"></div></div>'
  +'<div class="hx-rv-s"><h4>Room</h4><div class="hx-rv-rooms" role="radiogroup"></div></div>'
  +'<div class="hx-rv-s hx-rv-dates"><label><h4>Move in</h4><input type="date" class="ox-in" min="'+hxToday(0)+'" max="'+hxToday(730)+'"></label><label><h4>Move out <small>optional</small></h4><input type="date" class="ox-in" min="'+hxToday(1)+'"></label></div>'
  +'<div class="hx-rv-s"><h4>Note for the team <small>optional</small></h4><textarea class="ox-in" rows="2" maxlength="1000" data-k="note"></textarea></div>'
  +(mgr?'<label class="th-chk"><input type="checkbox" data-k="paid"><span><b>Mark reserved now</b><small>Only if the deposit was handled another way. Otherwise the student pays the $50 deposit in their portal.</small></span></label>':'<p class="ox-p dim th-hint">The student gets a notification and pays the $50 deposit in their portal. Then it shows here as paid.</p>')
  +'<p class="hx-rv-err" role="alert"></p><button type="button" class="ox-btn wide gold hx-rv-go th-go">Reserve for the student</button></div>',{title:'Reserve a room for a student'});if(!b)return;
 var sel=b.querySelector('[data-k=h]'),rooms=b.querySelector('.hx-rv-rooms'),sl=b.querySelector('.th-sl'),si=b.querySelector('.th-ss input'),err=b.querySelector('.hx-rv-err'),go=b.querySelector('.th-go'),din=b.querySelectorAll('.hx-rv-dates input')[0],dout=b.querySelectorAll('.hx-rv-dates input')[1];
 function pRooms(){h=thH(Number(sel.value));var rt=h?(h.room_types||[]).filter(function(r){return r.length<80}):[];room=rt.indexOf(room)>-1?room:(rt[0]||'');rooms.innerHTML=rt.length?rt.map(function(r){return '<button type="button" role="radio" aria-checked="'+(r===room)+'" data-r="'+E(r)+'">'+E(r)+'</button>'}).join(''):'<p class="ox-p dim">Pick a residence first.</p>';
  rooms.querySelectorAll('[data-r]').forEach(function(x){x.onclick=function(){room=x.dataset.r;rooms.querySelectorAll('[data-r]').forEach(function(y){y.setAttribute('aria-checked',String(y===x))});swBuzz('tick')}})}
 function pStu(){var q=(si.value||'').trim().toLowerCase();var L=S.filter(function(p){return !q||(thNm(p)+' '+(p.email||'')).toLowerCase().indexOf(q)>-1}).slice(0,stu?0:6);
  sl.innerHTML=(stu?'<button type="button" class="th-sr on" data-s="'+stu.id+'">'+OX.face(thNm(stu),stu.photo_path)+'<span><b>'+E(thNm(stu))+'</b><small>'+E(stu.email||'')+'</small></span><i>Change</i></button>':L.map(function(p){return '<button type="button" class="th-sr" data-s="'+p.id+'">'+OX.face(thNm(p),p.photo_path)+'<span><b>'+E(thNm(p))+'</b><small>'+E(p.email||'')+'</small></span></button>'}).join('')||'<p class="ox-p dim">No student matches.</p>');
  sl.querySelectorAll('[data-s]').forEach(function(x){x.onclick=function(){if(stu){stu=null;si.hidden=false;si.focus();pStu();return}stu=S.filter(function(p){return p.id===x.dataset.s})[0];si.hidden=true;err.textContent='';swBuzz('tick');pStu()}})}
 sel.onchange=function(){pRooms();err.textContent=''};si.oninput=pStu;din.onchange=function(){if(din.value)dout.min=din.value;err.textContent=''};pRooms();pStu();
 function bad(m,el){err.textContent=m;if(go.__swReset)go.__swReset();if(el)try{el.focus()}catch(e){}}
 go.onclick=async function(){if(!h)return bad('Pick a residence.',sel);if(!stu)return bad('Pick a student.',si);if(!room)return bad('Pick a room type.');if(!din.value)return bad('Pick the move-in date.',din);if(dout.value&&dout.value<=din.value)return bad('Move-out must be after move-in.',dout);
  var pd=b.querySelector('[data-k=paid]');go.disabled=true;var r=await sb().rpc('housing_team_reserve',{p_student:stu.id,p_listing:h.id,p_room:room,p_in:din.value,p_out:dout.value||null,p_reserved:!!(pd&&pd.checked),p_note:b.querySelector('[data-k=note]').value||null});go.disabled=false;
  if(r.error)return bad(OX.err(r.error));try{OX.closeSheet()}catch(e){}swBling();OX.toast(pd&&pd.checked?'Reserved. '+thNm(stu)+' has been told.':thNm(stu)+' has been asked to pay the $50 deposit.');await thLoad(true);TH.tab='res';TH.f=pd&&pd.checked?'act':'wait';thPaint();setTimeout(function(){thOpen(r.data)},300)};
 swMake(go)}
function hookTeamHousing(){try{if(!window.OX||OX.role!=='team'||!window.OXTM||!OXTM.add||OXTM.__thx)return;OXTM.add('housing',teamHousing,'Housing');OXTM.__thx=1;
 window.addEventListener('resize',function(){thInk()},{passive:true})}catch(e){}}
function patchJourneyLinks(){var l=document.querySelector('#ox .np-links');if(!l||l.dataset.och)return;l.dataset.och='1';var b=document.createElement('button');b.setAttribute('onclick','OCS.housing()');b.innerHTML=IC.home+'<span>Find student housing</span>'+(IC.chev||'');l.appendChild(b);}

/* ===== Journey moments: milestone stories, celebrations, first-time tips, notifications prompt (students) =====
   Milestone pop-ups (OXN, orb-x-notify.js) become short Instagram-style stories for students: 2-4 cards, progress bars, Next, one action at the end.
   Payment, deposit, acceptance, enrolment end in a celebration. Each story shows once (localStorage) and can be replayed from Journey. */
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function first(){var p={};try{p=OX.prof()||{}}catch(e){}return p.first_name||''}
var CN=null;function cname(){return CN||'your counsellor'}window.__ocCname=cname;
async function loadCN(){if(CN!==null)return;CN='';try{var p=OX.prof()||{};if(!p.counsellor_id)return;var r=await sb().rpc('profile_card',{p_id:p.counsellor_id});var nm=r.data&&r.data.name;if(nm&&nm!=='ORBUNI member')CN=nm.split(' ')[0];}catch(e){}}
var STORY={
 offer_received:{ph:'grad',cel:1,s:[['Congratulations{n}!','You have an offer. {body}'],['Read your offer letter','It is in Documents. Check the fee, the start date and any conditions.'],['Hold your place','Accept the offer and pay the deposit to the university. {c} will guide you, step by step.']],cta:'Open my offer letter'},
 offer_accepted:{ph:'campus',cel:1,s:[['Offer accepted','Great choice{n}. Your place is almost yours.'],['Next: the deposit','Pay the deposit to the university so it can issue your acceptance letter. Tuition always goes to the university, never to Orbuni.']],cta:'See my offer'},
 deposit_paid:{ph:'campus',cel:1,s:[['Deposit paid','Your place is held{n}. That was a big step.'],['Acceptance letter next','The university now issues your acceptance letter. We tell you the moment it arrives.'],['Then your visa','With the acceptance letter you start your visa documents. We give you the checklist.']],cta:'See the receipt'},
 acceptance_letter:{ph:'galata',cel:1,s:[['Your acceptance letter is here','Officially accepted{n}. Welcome.'],['Start your visa','Book your visa appointment and upload each document as you get it.'],['Plan your arrival','Tell {c} your arrival date. We can arrange housing and airport pickup.']],cta:'Open the acceptance letter'},
 visa_stage:{ph:'bosphorus',s:[['Visa stage','You are on the last stretch{n}.'],['Book your appointment','Book your visa appointment early. Slots fill up before each intake.'],['Upload as you go','Add each visa document in Documents. {c} checks every one.']],cta:'See what’s needed'},
 visa_document:{ph:'bosphorus',s:[['A visa document was added','Check it in Documents.'],['Book your flight','When your visa is ready, book your flight and tell {c} your arrival date.']],cta:'Open the document'},
 payment:{ph:'galata',cel:1,s:[['Payment confirmed','Thank you{n}. Your receipt is in Payments.'],['What happens next','{c} takes the next step on your file and keeps you posted in Space.']],cta:'See the receipt'},
 enrolled:{ph:'grad',cel:2,s:[['You’re enrolled!','Welcome to university{n}. We are so proud of you.'],['Keep in touch','Your documents stay safe in Documents, and tell us how you settle in.']],cta:'See my journey'}
};
STORY.offer_letter=STORY.offer_received;
var STORY_LOCKED={ph:'grad',cel:1,s:[['Congratulations{n}!','You have an offer. {body}'],['Your offer letter is ready','It is waiting for you in Orbuni. One step unlocks it.'],['Unlock your offer','Pay Orbuni\u2019s service fee. You pay it only because you have an offer, and 10% comes back if it cannot be completed. Tuition always goes to the university.']],cta:'Unlock my offer'};
var STORY_PAID={ph:'galata',cel:1,s:[['Payment received','Thank you{n}. You are all set.'],['Your offer is unlocked','Open it in Documents. Your receipt is in Payments.'],['What happens next','{c} takes the next step and keeps you posted in Space.']],cta:'Open my Library'};STORY.payment_receipt=STORY.payment;
function fill(t,n){return E(t).replace('{n}',first()?', '+E(first()):'').replace('{c}',E(cname())).replace('{body}',n&&n.body?E(n.body):'')}
var ST=null;
function storyRaw(spec,n,onAct){return story(n,{spec:spec,onAct:onAct})}
function story(n,opts){opts=opts||{};var k=opts.spec?'custom':(window.OXN&&OXN.stage?OXN.stage(n):null);var S=opts.spec||STORY[k];if(!S)return false;if((n.payload||{}).locked&&(k==='offer_received'||k==='offer_letter'))S=STORY_LOCKED;if(ST)closeStory(true);
 var slides=S.s.slice();var cel=S.cel;var el=document.createElement('div');el.id='oc-story';el.className='oc-story';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',fill(slides[0][0],n).replace(/&[^;]+;/g,''));
 el.innerHTML='<div class="oc-st-card"><div class="oc-st-bg">'+hq(S.ph,true)+'</div><div class="oc-st-scrim"></div>'
  +'<div class="oc-st-bars">'+slides.map(function(){return '<i><b></b></i>'}).join('')+'</div>'
  +'<div class="oc-st-top"><span class="oc-st-logo">myORBUNI</span><small>Milestone</small><button type="button" class="oc-st-x" aria-label="Close">'+IC.x+'</button></div>'
  +'<div class="oc-st-tap l" aria-hidden="true"></div><div class="oc-st-tap r" aria-hidden="true"></div>'
  +'<div class="oc-st-body">'+slides.map(function(x,i){return '<section class="oc-st-s" data-i="'+i+'">'+(i===0?'<span class="oc-st-ic">'+(cel?IC.spark:IC.flag)+'</span>':'<span class="oc-st-num">'+(i+1)+' of '+slides.length+'</span>')+'<h2>'+fill(x[0],n)+'</h2><p>'+fill(x[1],n)+'</p></section>'}).join('')+'</div>'
  +'<div class="oc-st-foot"><button type="button" class="oc-st-next">Next</button><button type="button" class="oc-st-later">Later</button></div><canvas class="oc-st-fx" aria-hidden="true"></canvas></div>';
 document.body.appendChild(el);document.documentElement.classList.add('oc-story-on');
 var i=0,T=null,paused=false,DUR=6500,t0=0,left=DUR;var bars=el.querySelectorAll('.oc-st-bars b'),secs=el.querySelectorAll('.oc-st-s'),nx=el.querySelector('.oc-st-next'),lt=el.querySelector('.oc-st-later');
 function go(j){if(j<0)j=0;if(j>=slides.length)j=slides.length-1;i=j;secs.forEach(function(s,k){s.classList.toggle('on',k===i);s.classList.toggle('past',k<i)});bars.forEach(function(b,k){b.style.transition='none';b.style.transform='scaleX('+(k<i?1:0)+')'});
  var last=i===slides.length-1;nx.textContent=last?S.cta:'Next';nx.classList.toggle('cta',last);lt.textContent=last?'Not now':'Later';
  clearTimeout(T);left=DUR;run();if(i===0&&cel&&!opts.quiet)confetti(el.querySelector('.oc-st-fx'),cel===2?220:140);}
 function run(){if(paused||i>=slides.length-1&&bars[i].style.transform==='scaleX(1)')return;var b=bars[i];t0=Date.now();requestAnimationFrame(function(){b.style.transition='transform '+left+'ms linear';b.style.transform='scaleX(1)'});
  if(i<slides.length-1)T=setTimeout(function(){go(i+1)},left);}
 function pause(on){if(on===paused)return;paused=on;var b=bars[i];if(on){clearTimeout(T);left=Math.max(300,left-(Date.now()-t0));var w=b.getBoundingClientRect().width/b.parentNode.getBoundingClientRect().width;b.style.transition='none';b.style.transform='scaleX('+w+')';}else run();}
 function act(){markRead(n);closeStory();setTimeout(function(){try{if(opts.onAct)opts.onAct();else OXN.open(n)}catch(e){}},280);}
 nx.onclick=function(){if(i<slides.length-1)go(i+1);else act();};lt.onclick=function(){markRead(n);closeStory()};el.querySelector('.oc-st-x').onclick=function(){markRead(n);closeStory()};
 el.querySelector('.oc-st-tap.l').onclick=function(){go(i-1)};el.querySelector('.oc-st-tap.r').onclick=function(){if(i<slides.length-1)go(i+1)};
 var card=el.querySelector('.oc-st-card');card.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;pause(true)});['pointerup','pointercancel','pointerleave'].forEach(function(ev){card.addEventListener(ev,function(){pause(false)})});
 var y0=null;card.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});card.addEventListener('touchend',function(e){if(y0!=null&&e.changedTouches[0].clientY-y0>110){markRead(n);closeStory()}y0=null},{passive:true});
 el.addEventListener('keydown',function(e){if(e.key==='Escape'){closeStory()}else if(e.key==='ArrowRight'){nx.click()}else if(e.key==='ArrowLeft'){go(i-1)}});
 ST={el:el,n:n};var done=LS.get('oc-stories',{});done[n.id||k]=Date.now();LS.set('oc-stories',done);if(!opts.spec){var hist=LS.get('oc-story-hist',[]);hist=hist.filter(function(x){return x.id!==n.id});hist.unshift({id:n.id,k:k,body:n.body||'',t:Date.now()});LS.set('oc-story-hist',hist.slice(0,12));}
 requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on');go(0);nx.focus({preventScroll:true})})});return true;}
function closeStory(now){if(!ST)return;var el=ST.el;ST=null;document.documentElement.classList.remove('oc-story-on');el.classList.remove('on');el.classList.add('off');setTimeout(function(){el.remove()},now?0:420);setTimeout(askPush,2600);}
async function markRead(n){try{var m=me();if(n&&n.id&&m)await sb().from('notification_recipients').update({read_at:new Date().toISOString()}).eq('notification_id',n.id).eq('profile_id',m.id).is('read_at',null)}catch(e){}}
/* confetti: a light, short burst; nothing under reduced motion */
function confetti(cv,count){try{if(!cv||(OX.reduced&&OX.reduced())||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;var g=cv.getContext('2d');g.scale(d,d);
 var C=['#F2B544','#ffffff','#34c759','#0a84ff','#ff375f','#bf5af2'],P=[];for(var k=0;k<count;k++)P.push({x:r.width/2+(Math.random()-.5)*60,y:r.height*.42,vx:(Math.random()-.5)*11,vy:-Math.random()*13-5,w:5+Math.random()*6,h:8+Math.random()*8,a:Math.random()*6.28,va:(Math.random()-.5)*.4,c:C[k%C.length]});
 var t=0;(function f(){t++;g.clearRect(0,0,r.width,r.height);P.forEach(function(p){p.vy+=.32;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=Math.max(0,1-t/150);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.a*1.3)));g.restore()});if(t<150&&cv.isConnected)requestAnimationFrame(f);else g.clearRect(0,0,r.width,r.height)})();}catch(e){}}
/* route student milestones into stories; everything else keeps the normal pop-up */
function hookOXN(){if(!window.OXN||OXN.__oc)return;OXN.__oc=1;loadCN();if(OX.role==='student'){try{localStorage.setItem('orb-push-asked','1')}catch(e){}document.querySelectorAll('.pushbar').forEach(function(b){b.remove()});}var orig=OXN.show;OXN.show=function(n){try{if(OX.role==='student'&&n&&OXN.stage(n)&&STORY[OXN.stage(n)]){var done=LS.get('oc-stories',{});if(done[n.id])return orig.call(OXN,n);if(ST||document.querySelector('.ox-sheetwrap.on')){setTimeout(function(){OXN.show(n)},2500);return;}if(story(n))return;}}catch(e){}return orig.call(OXN,n);};}
/* first-time tips: one small card per section, once */
var TIPS={journey:['flag','Your journey, step by step','Each step shows what is next. Tap a step to see what you need.'],space:['chat','Your counsellor is here','Message {c} any time. Replies usually come within a few hours.'],library:['doc','Your documents in one place','Upload a photo or PDF. {c} checks each one within a working day.'],unis:['cap','Find your university','Tap a university for programmes, fees and scholarships. Apply here adds it to your choices.']};
function tip(k){var T=TIPS[k];if(!T||OX.role!=='student')return;var seen=LS.get('oc-tips',{});if(seen[k])return;setTimeout(function(){if(ST||document.querySelector('.ox-sheetwrap.on,.oxn-pop,.pp-wrap,#oc-tip,#oc-push,.ob-ov,[class*=onboard][class*=on]'))return;var cur=(location.hash.match(/#x\/([a-z]+)/)||[])[1];if(k!=='housing'&&cur!==k)return;if(k!=='housing'&&(OX.depth||document.querySelectorAll('#ox-stack>.om-page').length>1))return;if(k==='housing'&&!document.querySelector('#ox .oc-hgrid'))return;
 seen[k]=Date.now();LS.set('oc-tips',seen);var el=document.createElement('div');el.id='oc-tip';el.className='oc-tip';el.setAttribute('role','status');
 el.innerHTML='<span class="oc-tip-ic">'+(IC[T[0]]||IC.flag)+'</span><div><b>'+fill(T[1])+'</b><p>'+fill(T[2])+'</p></div><button type="button">Got it</button>';document.body.appendChild(el);
  /* the tip belongs to this page: it leaves when the student moves on, opens something, or has not needed it for a while */
  var at=location.hash,dep=OX.depth||0,t0=Date.now(),wt=setInterval(function(){if(!el.isConnected){clearInterval(wt);return}if(location.hash!==at||(OX.depth||0)!==dep||document.querySelector('.ox-sheetwrap.on,#oxpk')||document.querySelectorAll('#ox-stack>.om-page').length>1&&!dep||Date.now()-t0>14000){clearInterval(wt);el.classList.remove('on');setTimeout(function(){el.remove()},260)}},200);
 var close=function(){el.classList.remove('on');setTimeout(function(){el.remove()},380);setTimeout(askPush,600)};el.querySelector('button').onclick=close;setTimeout(close,9000);requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on')})});},1400);}
function tipRoute(){var k=(location.hash.match(/#x\/([a-z]+)/)||[])[1];if(k)tip(k);}
/* notifications prompt: after the first story or tip, once a week at most, only while permission is still "default" */
function askPush(){try{if(OX.role!=='student'||ST||document.getElementById('oc-push')||document.querySelector('.ox-sheetwrap.on,#oc-tip,#wsx,.oxn-pop'))return;var pg=(document.querySelector('#ox .ox-h1, #ox header h1, #ox .ox-top h1')||{}).textContent||'';if(/Services|Pay/.test(pg)||/Choose a package|Waiting on payment/.test((document.querySelector('#ox .ox-c')||{}).textContent||''))return;var st=typeof window.pushState==='function'?window.pushState():'unsupported';if(st!=='default'&&st!=='needs-install')return;
 var last=LS.get('oc-push-ask',0);if(Date.now()-last<7*864e5)return;if(!LS.get('oc-tips',null)&&!LS.get('oc-stories',null))return;LS.set('oc-push-ask',Date.now());
 var ios=st==='needs-install';var el=document.createElement('div');el.id='oc-push';el.className='oc-push';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Turn on notifications');
 el.innerHTML='<div class="oc-push-card"><span class="oc-pn-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 1.9H4.4z"/><path d="M10 21h4"/></svg></span>'
  +'<h2>Know the moment it happens</h2><p>Offer letters, payments and messages from '+E(cname())+', on your phone, even when myORBUNI is closed.</p>'
  +(ios?'<ol class="oc-push-ios"><li>Tap <b>Share</b> '+IC.share+' in Safari</li><li>Choose <b>Add to Home Screen</b></li><li>Open myORBUNI from your Home Screen and turn on notifications</li></ol><button type="button" class="oc-btn gold" data-x>Got it</button>':'<button type="button" class="oc-btn gold" data-on>Turn on notifications</button><button type="button" class="oc-btn ghost" data-x>Not now</button>')+'</div>';
 document.body.appendChild(el);var close=function(){el.classList.remove('on');setTimeout(function(){el.remove()},380)};el.querySelectorAll('[data-x]').forEach(function(b){b.onclick=close});el.addEventListener('click',function(e){if(e.target===el)close()});
 var on=el.querySelector('[data-on]');if(on)on.onclick=function(){var w;try{w=window.enablePush()}catch(e){}close();if(w&&w.catch)w.catch(function(){})};
 requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on')})});}catch(e){}}
function patchStories(){var l=document.querySelector('#ox .np-links');if(!l||l.dataset.ocs)return;var h=LS.get('oc-story-hist',[]);if(!h.length)return;l.dataset.ocs='1';var b=document.createElement('button');b.onclick=function(){var x=LS.get('oc-story-hist',[])[0];if(x)story({id:x.id,body:x.body,payload:{milestone:x.k}},{replay:1})};b.innerHTML=IC.spark+'<span>Replay my latest milestone</span>'+(IC.chev||'');l.appendChild(b);}
function paidReturn(){try{var q=new URLSearchParams(location.search);if(q.get('whop')!=='paid'||OX.role!=='student')return;var key='paid-'+(q.get('pkg')||'')+'-'+new Date().toDateString();var done=LS.get('oc-stories',{});if(done[key])return;var url=location.pathname+location.hash;history.replaceState(history.state,'',url);if(q.get('pkg')==='housing'){setTimeout(function(){HX.at=0;hxMine()},1500);return}setTimeout(function(){storyRaw(STORY_PAID,{id:key},function(){OX.go('library')})},1200);}catch(e){}}
window.OCJ={story:story,paid:function(){storyRaw(STORY_PAID,{id:'demo-paid-'+Date.now()},function(){OX.go('library')})},confetti:confetti,askPush:function(){LS.set('oc-push-ask',0);askPush()},tip:function(k){var s=LS.get('oc-tips',{});delete s[k];LS.set('oc-tips',s);tip(k)},close:closeStory};

/* ===== All portals: photos always win. Some avatar rules (e.g. .oxm-g group faces) set background with !important, which wiped the
   photo that the app writes inline. Re-assert the inline photo with priority so team, partner and student faces always show. */
function pinPhoto(a){var bi=a.style.backgroundImage;if(!bi||bi==='none'||!/url\(/.test(bi))return;if(a.style.getPropertyPriority('background-image')==='important'&&a.dataset.ocbi===bi)return;a.dataset.ocbi=bi;a.style.setProperty('background-image',bi,'important');a.style.setProperty('background-size','cover','important');a.style.setProperty('background-position','center','important');a.style.setProperty('background-repeat','no-repeat','important');}
window.ORBX={img:function(f){return orbImg(f)},hq:hq,refund:function(){orbRefundAsk()},esc:function(s){return E(s)},pin:function(r){return pinAll(r)},profile:function(id){return fxProfile(id)},student:function(id,c){return suPage(id,c)},file:function(it){return lbResolve(it)}};
function pinAll(root){(root||document).querySelectorAll('.ox-av.pic,.oxm-g.pic,[class*="-av"].pic').forEach(pinPhoto);}
var _pinT=null;new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='attributes'){var t=m.target;if(t.classList&&t.classList.contains('pic'))pinPhoto(t);}}clearTimeout(_pinT);_pinT=setTimeout(function(){pinAll();teamTidy();xMore();hookFinance();hookServices();hookTeamHousing();hookSign();agrTick();swipePay();hookFeedX();hookStudentFeed();hookProfileX();hookExplore();hookNotifX();hookDrawer();hookTeamSearch();hookBye();opsEmpty();hookStudentSearch();fxBarsTidy();hookAIX();aixTidy();freshWelcome();hookDocsX();hookFaces();hookMoreGo();hookLB();lfLoad();lfPaint();tabsKeepVisible();appsBarLegend();hookNxRoute();hookStudentBell();swipeBack();payEntry()},60);}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});

/* ===== Team portal (X style): Leads pipeline without boxes-in-boxes.
   Phones/tablets: one row of stage chips (with counts) and a single list that scrolls with the page. Laptop: columns grow with the page (no inner scroll).
   Stat tiles become one clean X-style line; the long intro becomes a one-time tip with a close button. */
function teamTidy(){if(!window.OX||OX.role!=='team')return;var root=document.getElementById('ox');if(!root)return;
 root.querySelectorAll('.ta-board:not([data-oc])').forEach(function(b){b.dataset.oc='1';var cols=[].slice.call(b.querySelectorAll('.ta-col'));if(!cols.length)return;
  var data=cols.map(function(c,i){var h=c.querySelector('h3');var n=h&&h.querySelector('span')?+h.querySelector('span').textContent.trim()||0:0;var t=h?h.childNodes[0].textContent.trim():('Stage '+(i+1));return {c:c,n:n,t:t}});
  var max=Math.max(1,Math.max.apply(null,data.map(function(d){return d.n}))),tot=data.reduce(function(a,d){return a+d.n},0);
  var box=document.createElement('section');box.className='oc-pipe';box.innerHTML='<div class="oc-pipe-h"><b>Pipeline</b><span>'+tot+' lead'+(tot===1?'':'s')+'</span></div><div class="oc-pipe-bars" role="tablist"></div>';
  var bars=box.querySelector('.oc-pipe-bars');
  data.forEach(function(d,i){var bt=document.createElement('button');bt.type='button';bt.setAttribute('role','tab');bt.innerHTML='<span class="oc-pb-t">'+E(d.t)+'</span><span class="oc-pb-n">'+d.n+'</span><i style="--w:'+(d.n?Math.max(4,Math.round(d.n/max*100)):0)+'%"></i>';if(!d.n)bt.classList.add('zero');bt.onclick=function(){sel(i,true)};bars.appendChild(bt)});
  var pick=0;for(var k=0;k<data.length;k++){if(data[k].n>0){pick=k;break;}}
  var listH=document.createElement('div');listH.className='oc-pipe-lh';
  function sel(i,user){data.forEach(function(d,k){d.c.classList.toggle('oc-on',k===i)});[].forEach.call(bars.children,function(x,k){x.setAttribute('aria-selected',k===i);x.classList.toggle('on',k===i)});listH.innerHTML='<b>'+E(data[i].t)+'</b><span>'+data[i].n+'</span>';try{sessionStorage.setItem('oc-stage',i)}catch(e){}if(user&&listH.getBoundingClientRect().top>innerHeight*.7)listH.scrollIntoView({block:'start',behavior:OX.reduced&&OX.reduced()?'auto':'smooth'});}
  b.parentNode.insertBefore(box,b);b.parentNode.insertBefore(listH,b);b.classList.add('oc-board');var last=null;try{last=sessionStorage.getItem('oc-stage')}catch(e){}sel(last!=null&&data[+last]?+last:pick);});
 root.querySelectorAll('.ta-hint:not([data-oc]),.tm-hint:not([data-oc])').forEach(function(h){h.dataset.oc='1';var key='oc-hint-'+((h.textContent||'').trim().slice(0,40));if(LS.get(key,0)){h.remove();return;}var x=document.createElement('button');x.type='button';x.className='oc-hint-x';x.setAttribute('aria-label','Dismiss');x.innerHTML=IC.x;x.onclick=function(){LS.set(key,1);h.classList.add('oc-gone');setTimeout(function(){h.remove()},320)};h.appendChild(x);});}

/* Team "More" as X's side menu: grouped, searchable, plain descriptions (no "classic tool" jargon). Rows keep their own tap action. */
var MORE_G=[['Students','create,projects,housing,schol'],['Messages','wa,enq'],['Team','partners,jobs,team,ops']];var MORE_STUDIO={reach:1,marketing:1,content:1,chall:1,arts:1};
var MORE_D={create:'Add a student on their behalf',projects:'Placements from lead to arrival',askuni:'Applications the AskUni bot checks',housing:'Residences and who asked for a room',schol:'The 100% scholarship places on the website',wa:'Every WhatsApp conversation',enq:'Messages from the contact form',reach:'Email and WhatsApp to many people',marketing:'Your funnel, videos and groups',content:'Content pieces and ads',chall:'The student cashback programme',arts:'Guides and films on the website',partners:'Agencies asking to work with Orbuni',jobs:'Open roles and applicants',team:'People, access and alerts',ops:'Tools the company pays for'};
var MORE_K={'Create a student':'create','Projects':'projects','WhatsApp inbox':'wa','Challenges':'chall','AskUni pipeline':'askuni','Partner requests':'partners','Enquiries':'enq','Careers':'jobs','Marketing engine':'marketing','Reach':'reach','Content & ads':'content','Housing':'housing','100% scholarship places':'schol','Guides':'arts','The stack':'ops','Team & alerts':'team'};
function xMore(){if(!window.OX||OX.role!=='team')return;var c=document.querySelector('#ox .ox-c');if(!c||c.dataset.ocm)return;var rows=[].slice.call(c.querySelectorAll(':scope > .ox-li'));if(rows.length<8)return;
 var by={};rows.forEach(function(r){var b=r.querySelector('b');var t=b?b.textContent.trim():'';var k=MORE_K[t];if(!k)return;by[k]=r;r.classList.add('oc-more-row');r.removeAttribute('style');var sm=r.querySelector('small');var locked=/Locked/.test(sm?sm.textContent:'');if(locked){r.classList.add('lock');var pl=document.createElement('span');pl.className='oc-more-pill';pl.textContent='Owner only';var ch=r.querySelector('.ox-chev');r.insertBefore(pl,ch||null);}if(sm)sm.textContent=locked?'Ask an owner to open this for you':(MORE_D[k]||'');});
 if(Object.keys(by).length<8)return;c.dataset.ocm='1';var intro=c.querySelector('.ox-sec');if(intro)intro.remove();
 var sr=document.createElement('label');sr.className='oc-more-search';sr.innerHTML=IC.search+'<input type="search" placeholder="Search tools" aria-label="Search tools">';c.insertBefore(sr,c.firstChild);
 var after=sr;MORE_G.forEach(function(g){var h=document.createElement('h2');h.className='oc-more-g';h.textContent=g[0];after.parentNode.insertBefore(h,after.nextSibling);after=h;g[1].split(',').forEach(function(k){var r=by[k];if(!r)return;after.parentNode.insertBefore(r,after.nextSibling);after=r;delete by[k];});});
 Object.keys(by).forEach(function(k){if(MORE_STUDIO[k]||k==='askuni'){by[k].remove();return}c.appendChild(by[k])});
 var ah=document.createElement('h2');ah.className='oc-more-g';ah.textContent='Studio';sr.parentNode.insertBefore(ah,sr.nextSibling);var ar=document.createElement('div');ar.className='ox-li oc-more-row oc-ax-row';ar.setAttribute('role','button');ar.setAttribute('tabindex','0');ar.onclick=function(){try{studioX()}catch(e){}};ar.innerHTML='<span class="ox-ib"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span><div><b>myORBUNI Studio</b><small>Analytics, marketing, reach, content, challenges and guides</small></div>'+(IC.chev||'');ah.parentNode.insertBefore(ar,ah.nextSibling);
 var sh=document.createElement('h2');sh.className='oc-more-g';sh.textContent='Support';c.appendChild(sh);[['Help & Support','Answers, contact and report a problem','orbHelp()',IC.chat],['Replay the welcome tour','A quick look around the portal','orbOnboarding()',IC.flag]].forEach(function(x){var d=document.createElement('div');d.className='ox-li oc-more-row';d.setAttribute('onclick','try{'+x[2]+'}catch(e){}');d.innerHTML='<span class="ox-ib">'+x[3]+'</span><div><b>'+x[0]+'</b><small>'+x[1]+'</small></div>'+(IC.chev||'');c.appendChild(d)});
 var inp=sr.querySelector('input');inp.addEventListener('input',function(){var q=inp.value.trim().toLowerCase();c.querySelectorAll('.oc-more-row').forEach(function(r){r.style.display=!q||r.textContent.toLowerCase().indexOf(q)>-1?'':'none'});c.querySelectorAll('.oc-more-g').forEach(function(h){var n=h.nextElementSibling,any=false;while(n&&!n.classList.contains('oc-more-g')){if(n.style.display!=='none')any=true;n=n.nextElementSibling}h.style.display=any?'':'none'});});}

/* Old tools call a global toast(); in the new app window.toast can be the #toast element. Give them a working one. */
function fixToast(){try{if(typeof window.toast!=='function'&&window.OX&&OX.toast){window.toast=function(m,bad){try{OX.toast(String(m||''),!!bad)}catch(e){}}}}catch(e){}}
fixToast();setTimeout(fixToast,1500);setTimeout(fixToast,5000);

/* ===== Team Finance, X Money + X Analytics: range chips, big net figure with change, blue area chart, quick actions, metric grid, activity list. Same queries and access rule as before. */
function fmoney(n,c){try{return new Intl.NumberFormat(undefined,{style:'currency',currency:c||'USD',maximumFractionDigits:Math.abs(n)<100&&n%1?2:0}).format(n)}catch(e){return '$'+Math.round(n)}}
function xChart(pts,w,h){if(!pts.length)return '';var max=Math.max.apply(null,pts.map(function(p){return p.v})),min=Math.min(0,Math.min.apply(null,pts.map(function(p){return p.v})));var rng=(max-min)||1;var X=function(i){return pts.length<2?w/2:i/(pts.length-1)*w},Y=function(v){return h-8-(v-min)/rng*(h-24)};
 var d=pts.map(function(p,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(p.v).toFixed(1)}).join(' ');var area=d+' L'+w+' '+h+' L0 '+h+' Z';
 var lab=[0,Math.floor((pts.length-1)/2),pts.length-1].filter(function(v,i,a){return a.indexOf(v)===i}).map(function(i){return '<text x="'+X(i).toFixed(0)+'" y="'+(h+16)+'" text-anchor="'+(i===0?'start':i===pts.length-1?'end':'middle')+'">'+E(pts[i].l)+'</text>'}).join('');
 return '<svg class="oc-chart" viewBox="0 -4 '+w+' '+(h+24)+'" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ocg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1d9bf0" stop-opacity=".35"/><stop offset="1" stop-color="#1d9bf0" stop-opacity="0"/></linearGradient></defs><line x1="0" x2="'+w+'" y1="'+(h-8)+'" y2="'+(h-8)+'" class="oc-axis"/><path d="'+area+'" fill="url(#ocg)"/><path d="'+d+'" class="oc-line"/>'+lab+'</svg>';}

/* Record an entry: X-style sheet over the same finance-write function the old tool used (same fields, same once-only request id). */
async function finRecord(onDone){var K=[['income','Income'],['expense','Expense'],['salary','Salary'],['commission_payout','Commission'],['adjustment','Adjustment']];var today=new Date().toISOString().slice(0,10);
 var b=OX.sheet('<div class="oc-rec"><div class="oc-rec-k" role="radiogroup">'+K.map(function(k,i){return '<button type="button" data-k="'+k[0]+'" class="'+(i?'':'on')+'">'+k[1]+'</button>'}).join('')+'</div>'
  +'<label class="oc-rec-amt"><span>$</span><input id="ocr-amt" inputmode="decimal" placeholder="0" aria-label="Amount"></label>'
  +'<div class="oc-rec-f"><label>Currency<input id="ocr-cur" value="USD" maxlength="3"></label><label>Date<input id="ocr-date" type="date" value="'+today+'"></label></div>'
  +'<label class="oc-rec-l">What is it for?<textarea id="ocr-desc" rows="2" placeholder="e.g. Domain renewal, Whop payout, commission for Amina"></textarea></label>'
  +'<label class="oc-rec-l" id="ocr-dir-f" hidden>Direction<select id="ocr-dir"><option value="out">Money out (we owe / we paid)</option><option value="in">Money in</option></select></label>'
  +'<label class="oc-rec-l" id="ocr-ben-f" hidden>Who is it for?<select id="ocr-ben"><option value="">Nobody in particular</option></select></label>'
  +'<label class="oc-rec-l" id="ocr-par-f" hidden>Partner (optional)<select id="ocr-par"><option value="">No partner</option></select></label>'
  +'<button type="button" class="oc-btn gold oc-rec-go">Record</button><p class="oc-rec-n">Only the record is saved. Send real money from Whop or your bank first.</p></div>',{title:'Record an entry'});
 var root=document.querySelector('#ox-sheet .oc-rec')||b;var kind='income';
 try{var pe=await sb().from('profiles').select('id,first_name,last_name,role').in('role',['staff','admin']).order('first_name');(pe.data||[]).forEach(function(p){var o=document.createElement('option');o.value=p.id;o.textContent=((p.first_name||'')+' '+(p.last_name||'')).trim();root.querySelector('#ocr-ben').appendChild(o)});
  var pa=await sb().from('partners').select('id,agency_name').order('agency_name').limit(200);(pa.data||[]).forEach(function(p){var o=document.createElement('option');o.value=p.id;o.textContent=p.agency_name||'Partner';root.querySelector('#ocr-par').appendChild(o)});}catch(e){}
 function vis(){root.querySelector('#ocr-dir-f').hidden=kind!=='adjustment';root.querySelector('#ocr-ben-f').hidden=!(kind==='salary'||kind==='commission_payout'||kind==='adjustment');root.querySelector('#ocr-par-f').hidden=!(kind==='income'||kind==='commission_payout');}
 root.querySelectorAll('.oc-rec-k button').forEach(function(x){x.onclick=function(){kind=x.dataset.k;root.querySelectorAll('.oc-rec-k button').forEach(function(y){y.classList.toggle('on',y===x)});vis()}});vis();
 var go=root.querySelector('.oc-rec-go');go.onclick=async function(){var amt=parseFloat(String(root.querySelector('#ocr-amt').value).replace(/[^\d.]/g,''));if(!(amt>0)){try{OX.toast('Enter an amount above zero.',true)}catch(e){}return;}
  var rid=go.dataset.rid||(window.crypto&&crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random());go.dataset.rid=rid;go.disabled=true;go.textContent='Saving…';
  var r=await sb().functions.invoke('finance-write',{body:{action:'record',request_id:rid,kind:kind,amount:amt,direction:kind==='adjustment'?root.querySelector('#ocr-dir').value:undefined,partner_id:root.querySelector('#ocr-par').value||null,beneficiary_id:root.querySelector('#ocr-ben').value||null,currency:(root.querySelector('#ocr-cur').value||'USD').trim().toUpperCase(),occurred_on:root.querySelector('#ocr-date').value||null,description:root.querySelector('#ocr-desc').value.trim()||null}});
  go.disabled=false;go.textContent='Record';var err=r.error?(r.error.message||'Could not save.'):(r.data&&r.data.error)||'';if(err){try{OX.toast(String(err),true)}catch(e){}return;}
  delete go.dataset.rid;try{OX.toast((r.data&&r.data.warning)||'Recorded.')}catch(e){}OX.closeSheet();if(onDone)setTimeout(onDone,300);};}
async function finEntry(t,onDone){if(!t)return;var inc=t.direction==='in'||t.kind==='income';var pend=t.status==='pending'||t.status==='recorded';
 OX.sheet('<div class="oc-ent"><span class="oc-tx-i '+(inc?'in':'out')+'">'+(inc?IC.arrin:IC.arrout)+'</span><div class="oc-ent-a">'+(inc?'+':'−')+E(fmoney(Number(t.amount||0),t.currency))+'</div><p>'+E(t.description||'')+'</p><dl><div><dt>Status</dt><dd>'+E(t.status||'')+'</dd></div><div><dt>Kind</dt><dd>'+E(String(t.kind||'').replace('_',' '))+'</dd></div><div><dt>Date</dt><dd>'+E(t.occurred_on?OX.date(t.occurred_on):'')+'</dd></div></dl>'
  +(pend&&!inc?'<button type="button" class="oc-btn gold" data-paid>Mark as paid</button>':'')+'</div>',{title:'Entry'});
 var b=document.querySelector('#ox-sheet [data-paid]');if(b)b.onclick=async function(){if(!confirm('Mark this as paid? This only records it. Send the real money from Whop or your bank first.'))return;b.disabled=true;b.textContent='Saving…';var r=await sb().functions.invoke('finance-write',{body:{action:'mark_paid',id:t.id}});var err=r.error?(r.error.message||'Could not save.'):(r.data&&r.data.error)||'';if(err){b.disabled=false;b.textContent='Mark as paid';try{OX.toast(String(err),true)}catch(e){}return;}try{OX.toast('Marked paid.')}catch(e){}OX.closeSheet();if(onDone)setTimeout(onDone,300);};}
async function financeX(box){var m=me()||{};var pf={};try{pf=OX.prof()||{}}catch(e){}var full=!!pf.is_owner||(typeof window.canOpenSec==='function'&&canOpenSec('finance'));
 if(window.__finView!=='pay'||!box.querySelector('[data-pays]'))box.innerHTML=OX.skel?OX.skel(4):'';
 var q=await Promise.all([sb().from('finance_transactions').select('id,kind,direction,amount,currency,status,description,occurred_on').eq('beneficiary_id',m.id).order('occurred_on',{ascending:false}).limit(100),full?sb().from('finance_transactions').select('id,kind,direction,amount,currency,status,description,occurred_on,partner_id').order('occurred_on',{ascending:false}).limit(400):Promise.resolve({data:[]})]);
 var mine=q[0].data||[],all=q[1].data||[];var R={'7D':7,'28D':28,'3M':91,'1Y':365,'All':100000};var cur=LS.get('oc-fin-r','28D');if(!R[cur])cur='28D';var view=full?(window.__finView||'company'):'mine';
 var live=function(t){return t.status!=='void'};var isIn=function(t){return t.direction==='in'||t.kind==='income'};
 function within(list,days,offset){var end=new Date();end.setDate(end.getDate()-(offset||0));var st=new Date(end);st.setDate(st.getDate()-days);var a=st.toISOString().slice(0,10),z=end.toISOString().slice(0,10);return list.filter(function(t){var d=t.occurred_on||'';return d>a&&d<=z})}
 function sums(list){var i=0,o=0,p=0;list.filter(live).forEach(function(t){var v=Number(t.amount||0);if(isIn(t))i+=v;else o+=v;if(t.status==='pending'||t.status==='recorded'&&!isIn(t))p+=isIn(t)?0:v});return {i:i,o:o,n:i-o,p:p}}
 function chg(a,b){if(!b)return a?'<em class="up">New</em>':'';var pc=Math.round((a-b)/Math.abs(b)*100);if(!isFinite(pc)||pc===0)return '<em>0%</em>';return '<em class="'+(pc>0?'up':'down')+'">'+(pc>0?'↑':'↓')+' '+Math.abs(pc)+'%</em>'}
 function series(list,days){var n=Math.min(days,days>120?12:days>40?13:days),step=Math.max(1,Math.round(days/n));var out=[];for(var k=n-1;k>=0;k--){var end=new Date();end.setDate(end.getDate()-k*step);var st=new Date(end);st.setDate(st.getDate()-step);var a=st.toISOString().slice(0,10),z=end.toISOString().slice(0,10);var v=list.filter(live).filter(function(t){var d=t.occurred_on||'';return d>a&&d<=z}).reduce(function(s,t){return s+(isIn(t)?1:-1)*Number(t.amount||0)},0);out.push({v:v,l:end.toLocaleDateString(undefined,{day:'numeric',month:'short'})})}return out}
 function row(t){var inc=isIn(t);return '<div class="oc-tx" role="button" tabindex="0" data-id="'+E(t.id)+'"><span class="oc-tx-i '+(inc?'in':'out')+'">'+(inc?IC.arrin:IC.arrout)+'</span><div class="oc-tx-b"><b>'+E(t.description||(inc?'Income':t.kind==='expense'?'Expense':t.kind==='salary'?'Salary':'Adjustment'))+'</b><small>'+E((t.status||'')+(t.occurred_on?' · '+OX.date(t.occurred_on):''))+'</small></div><span class="oc-tx-a'+(inc?' in':'')+'">'+(inc?'+':'−')+E(fmoney(Number(t.amount||0),t.currency))+'</span></div>'}
 function draw(){var src=view==='company'?all:mine;var days=R[cur];var list=cur==='All'?src:within(src,days),prev=cur==='All'?[]:within(src,days,days);var S=sums(list),P=sums(prev);
  var owed=mine.filter(function(t){return t.status==='pending'&&!isIn(t)}).reduce(function(a,t){return a+Number(t.amount||0)},0),paid=mine.filter(function(t){return t.status==='paid'}).reduce(function(a,t){return a+Number(t.amount||0)},0);
  var big=view==='company'?S.n:owed;var bigL=view==='company'?'Net':'Owed to you';
  box.innerHTML='<div class="oc-fin">'+(full?'<div class="oc-xtabs oc-fin-tabs" role="tablist"><button role="tab" data-v="company" class="'+(view==='company'?'on':'')+'" aria-selected="'+(view==='company')+'"><span>Company</span></button><button role="tab" data-v="pay" class="'+(view==='pay'?'on':'')+'" aria-selected="'+(view==='pay')+'"><span>Payouts</span></button><button role="tab" data-v="mine" class="'+(view==='mine'?'on':'')+'" aria-selected="'+(view==='mine')+'"><span>My earnings</span></button></div>':'')
   +(view==='pay'?'<div data-pays></div></div>':'<div class="oc-stages oc-fin-r">'+Object.keys(R).map(function(k){return '<button type="button" data-r="'+k+'" class="'+(k===cur?'on':'')+'">'+k+'</button>'}).join('')+'</div>'
   +'<div class="oc-fin-hero"><small>'+bigL+'</small><div class="oc-fin-big">'+E(fmoney(big))+'</div>'+(view==='company'?'<div class="oc-fin-chg">'+chg(S.n,P.n)+'<span>vs previous '+(cur==='All'?'period':cur)+'</span></div>':'<div class="oc-fin-chg"><span>'+E(fmoney(paid))+' paid to you so far</span></div>')+'</div>'
   +(view==='company'?'<div class="oc-fin-chart">'+xChart(series(src,cur==='All'?365:days),360,120)+'</div>':'')
   +'<div class="oc-fin-qa">'+(full?'<button type="button" data-a="rec"><i>'+IC.plus+'</i><span>Record</span></button>':'')+'<button type="button" data-a="csv"><i>'+IC.down+'</i><span>Export</span></button><button type="button" data-a="help"><i>'+IC.chat+'</i><span>Ask</span></button></div>'
   +(view==='company'?'<div class="oc-fin-grid"><div><small>Money in</small><b>'+E(fmoney(S.i))+'</b>'+chg(S.i,P.i)+'</div><div><small>Money out</small><b>'+E(fmoney(S.o))+'</b>'+chg(S.o,P.o)+'</div><div><small>Waiting to be paid</small><b>'+E(fmoney(sums(src).p))+'</b></div><div><small>Entries</small><b>'+list.length+'</b>'+chg(list.length,prev.length)+'</div></div>':'<div class="oc-fin-grid"><div><small>Owed to you</small><b>'+E(fmoney(owed))+'</b></div><div><small>Paid to you</small><b>'+E(fmoney(paid))+'</b></div></div>')
   +'<h3 class="oc-fin-h">Activity</h3>'+(list.length?list.map(row).join(''):'<p class="oc-fin-empty">Nothing in this period.</p>')+'</div>');
  if(view==='pay')orbTeamPay('payouts',box.querySelector('[data-pays]'));
  box.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){cur=b.dataset.r;LS.set('oc-fin-r',cur);draw()}});
  box.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){view=window.__finView=b.dataset.v;draw()}});
  box.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){var a=b.dataset.a;if(a==='rec')return finRecord(function(){financeX(box)});if(a==='help'){try{return orbHelp()}catch(e){return OX.go('ai')}}
   var rows=[['Date','Description','Kind','Direction','Status','Amount','Currency']].concat(list.map(function(t){return [t.occurred_on||'',(t.description||'').replace(/"/g,'""'),t.kind,t.direction||'',t.status,t.amount,t.currency||'USD']}));var csv=rows.map(function(r){return r.map(function(x){return '"'+String(x==null?'':x)+'"'}).join(',')}).join('\n');var u=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));var l=document.createElement('a');l.href=u;l.download='orbuni-finance-'+cur+'.csv';document.body.appendChild(l);l.click();setTimeout(function(){URL.revokeObjectURL(u);l.remove()},500);}});
  box.querySelectorAll('.oc-tx[data-id]').forEach(function(r){r.onclick=function(){var id=r.dataset.id;var t=all.concat(mine).filter(function(x){return String(x.id)===id})[0];finEntry(t,function(){financeX(box)})}});
  }
 draw();}
function hookFinance(){try{if(!window.OX||OX.role!=='team'||!OX.R||!OX.R.byId||!OX.R.byId.finance||OX.R.byId.finance.__oc)return;OX.R.byId.finance.__oc=1;OX.R.byId.finance.render=financeX;if(/#x\/finance/.test(location.hash))OX.go('finance');}catch(e){}}

/* ===== Student Services (replaces OXS.packages): choose, switch or upgrade a package; book extra services.
   Prices always come from the server (student_order_prices / order_due: upgrades pay the difference). */
var SVC={},SPL={n:{},by:{essential:[2,3],complete:[2,3],arrival:[2,3,4]},max:2500};var AIRPORTS=['Istanbul (IST)','Istanbul Sabiha Gökçen (SAW)','Ankara (ESB)','İzmir (ADB)','Antalya (AYT)','Other — tell us in the note'];
async function svcLoad(){var m=me()||{};var q=await Promise.all([sb().from('service_packages').select('id,name,tagline,price,currency,features,sort').eq('active',true).eq('approved',true).order('sort'),
 sb().from('student_orders').select('id,status,total,currency,paid_at,created_at,package_id,addon_ids,package_price,profile_id,reference,notes,split_parts,next_due_at').eq('profile_id',m.id).order('created_at',{ascending:false}).limit(20),
 sb().from('service_addons').select('*').eq('active',true).eq('approved',true).eq('bookable',true).order('sort'),
 sb().from('service_bookings').select('*').eq('profile_id',m.id).order('scheduled_at',{ascending:true})]);
 SVC.pk=q[0].data||[];SVC.orders=q[1].data||[];SVC.ex=q[2].data||[];SVC.bk=(q[3].data||[]).filter(function(b){return b.status!=='cancelled'});
 var paid=SVC.orders.filter(function(o){return o.paid_at||o.status==='paid'});SVC.paid=null;paid.forEach(function(o){var p=SVC.pk.filter(function(x){return x.id===o.package_id})[0];var pr=Number(o.package_price||(p&&p.price)||0);if(!SVC.paid||pr>SVC.paid.price)SVC.paid={id:o.package_id,price:pr,name:p?p.name:'Your package',o:o}});
 SVC.pend=SVC.orders.filter(function(o){return !o.paid_at&&o.status==='pending'})[0]||null;SVC.run=SVC.pend&&splRun(SVC.pend);
 try{var g=await sb().from('agreement_acceptances').select('id,doc,version,full_name,email,created_at,context').eq('profile_id',m.id).eq('doc','service').order('created_at',{ascending:false}).limit(10);SVC.sg=g.data||[];}catch(e){SVC.sg=[];}}
/* a monthly plan that has started: "Part payment on Whop — $400 of $800" (whop_payment_to_order) */
function splRun(o){var m=/^Part payment on Whop\D*([\d.,]+)\s+of\s+\$([\d.,]+)/.exec(String(o.notes||''));if(!m)return null;var g=Number(m[1].replace(/,/g,'')),t=Number(m[2].replace(/,/g,''));return g>0&&t>g?{got:g,total:t}:null}
function splDueSay(o,r){var x=splNext(o,r);if(!x.due)return 'Pay the next part whenever you are ready, with any method.';var d=x.due.toLocaleDateString(undefined,{day:'numeric',month:'long'}),n=Math.ceil((x.due-Date.now())/864e5);return n<0?'The next part was due on '+d+'. Pay it now, or message your counsellor if you need more time.':n===0?'The next part is due today.':'The next part is due on '+d+'. You can pay it earlier, with any method.'}
function splNext(o,r){var n=Number(o.split_parts)||2,each=Math.floor(Math.round(r.total*100)/n)/100,left=Math.round((r.total-r.got)*100)/100,now=Math.min(each,left);if(left-now>0&&left-now<1)now=left;
 return {of:n,part:Math.min(n,Math.floor((r.got+.02)/each)+1),now:now,left:left,due:o.next_due_at?new Date(o.next_due_at):null}}
function splPayNext(o,rest){var r=splRun(o),x=r&&splNext(o,r);if(!x||typeof window.orbCheckout!=='function')return svcLoad().then(svcPaint);splHookInvoke();SPL.rest=!!rest;var amt=rest?Math.min(x.left,SPL.max):x.now;
 window.orbCheckout({kind:'service',skipTerms:true,order:o,tier:{essential:'standard',complete:'plus',arrival:'premier'}[o.package_id],amount:amt,parts:1,next:1,title:rest?'The rest of your service fee':'Part '+x.part+' of '+x.of,onDone:function(){setTimeout(function(){svcLoad().then(svcPaint)},400)}})}
function svcPay(o){if(o&&splRun(o))return splPayNext(o);try{OXS._od=o;OXS._pkgs=SVC.pk;OXS.pay()}catch(e){try{window.orbPayOrder(o)}catch(_){}}}
/* the student's own road (road.js) uses the same orders, parts and checkout as the Services page */
window.ORBSVC={d:SVC,load:svcLoad,by:SPL.by,max:SPL.max,parts:function(a,n){return splParts(a,n)},next1:function(){return splNext(SVC.pend,SVC.run)},payNext:function(r){splPayNext(SVC.pend,r)},
 order:async function(id){var m=me(),cur=SVC.pend;if(cur&&cur.package_id!==id){var c=await sb().rpc('cancel_my_order',{p_id:cur.id});if(c.error)throw c.error;cur=null}if(!cur){var r=await sb().from('student_orders').insert({profile_id:m.id,package_id:id,addon_ids:[],package_price:0,addons_price:0,total:0,currency:'USD',status:'pending'}).select('id').single();if(r.error)throw r.error}await svcLoad();if(!SVC.pend)throw new Error('Your order did not save. Please try again.');return SVC.pend},
 go:function(o,n){SPL.n[o.id]=n;OXS._od=o;OXS._pkgs=SVC.pk;OXS._go(0)}};
async function svcChoose(id,btn){var m=me();if(!m)return;var cur=SVC.pend;btn.disabled=true;var lbl=btn.textContent;btn.textContent='One moment…';
 try{if(cur&&cur.package_id!==id){var c=await sb().rpc('cancel_my_order',{p_id:cur.id});if(c.error)throw c.error;}
  if(!(cur&&cur.package_id===id)){var r=await sb().from('student_orders').insert({profile_id:m.id,package_id:id,addon_ids:[],package_price:0,addons_price:0,total:0,currency:'USD',status:'pending'}).select('id,status,total,currency,package_id,addon_ids,paid_at,created_at,profile_id').single();if(r.error)throw r.error;cur=r.data;}
  await svcLoad();svcPaint();var o=SVC.pend||cur;if(o)setTimeout(function(){svcPay(o)},250);}
 catch(e){btn.disabled=false;btn.textContent=lbl;try{OX.toast(OX.err?OX.err(e):String(e.message||e),true)}catch(_){}}}
function svcCard(p){var paid=SVC.paid,pend=SVC.pend;var f=Array.isArray(p.features)?p.features:[];var price=Number(p.price);var tag='',act='';
 if(paid&&paid.id===p.id){tag='<span class="oc-svc-tag ok">'+IC.check+'Your package</span>';act='';}
 else if(paid&&price<=paid.price){tag='<span class="oc-svc-tag">Included in '+E(paid.name)+'</span>';}
 else if(paid){act='<button type="button" class="oc-btn gold" data-pick="'+E(p.id)+'">Upgrade · pay '+E(fmoney(price-paid.price,p.currency))+'</button><small class="oc-svc-n">You only pay the difference from '+E(paid.name)+'.</small>';}
 else if(SVC.run&&pend.package_id===p.id){tag='<span class="oc-svc-tag ok">Paying in parts</span>';}
 else if(SVC.run){act='';}
 else if(pend&&pend.package_id===p.id){tag='<span class="oc-svc-tag blue">Your choice</span>';act='<button type="button" class="oc-btn gold" data-pay>Pay securely · '+E(fmoney(Number(pend.total),pend.currency))+'</button>';}
 else if(pend){act='<button type="button" class="oc-btn ghost" data-pick="'+E(p.id)+'">Switch to '+E(p.name)+'</button>';}
 else{act='<button type="button" class="oc-btn gold" data-pick="'+E(p.id)+'">Choose '+E(p.name)+'</button>';}
 return '<article class="oc-svc'+(pend&&pend.package_id===p.id||paid&&paid.id===p.id?' on':'')+'"><div class="oc-svc-h"><div><b>'+E(p.name)+'</b>'+tag+'</div><span class="oc-svc-p">'+E(fmoney(price,p.currency))+'</span></div>'
  +(p.tagline?'<p>'+E(p.tagline)+'</p>':'')+(f.length?'<ul>'+f.slice(0,7).map(function(x){return '<li>'+IC.check+E(typeof x==='string'?x:(x.label||x.name||''))+'</li>'}).join('')+'</ul>':'')+act+'</article>';}
function exWhen(t){try{return new Date(t).toLocaleString(undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'})+' (Türkiye)'}catch(e){return ''}}
function svcPaint(){var c=SVC.box;if(!c)return;var paid=SVC.paid,pend=SVC.pend;
 var head=paid?'<div class="oc-svc-now"><span class="ok">'+IC.check+'</span><div><small>Your package</small><b>'+E(paid.name)+'</b><p>Paid. Want more help? Upgrade below and pay only the difference.</p></div></div>'
  :SVC.run?'<div class="oc-svc-now"><span class="ok">'+IC.check+'</span><div><small>Paying in parts</small><b>'+E(splMoney(SVC.run.got))+' of '+E(splMoney(SVC.run.total))+' paid</b><i class="oc-spl-bar"><u style="width:'+Math.round(SVC.run.got/SVC.run.total*100)+'%"></u></i><p>'+E(splDueSay(SVC.pend,SVC.run))+'</p><button type="button" class="oc-btn gold" data-next>Pay part '+splNext(SVC.pend,SVC.run).part+' of '+splNext(SVC.pend,SVC.run).of+' · '+E(splMoney(splNext(SVC.pend,SVC.run).now))+'</button>'+(splNext(SVC.pend,SVC.run).left>splNext(SVC.pend,SVC.run).now?'<button type="button" class="oc-btn ghost" data-rest>Pay the rest now · '+E(splMoney(Math.min(SPL.max,splNext(SVC.pend,SVC.run).left)))+'</button>':'')+'</div></div>'
  :pend?'<div class="oc-svc-now"><span>'+IC.flag+'</span><div><small>Waiting for payment</small><b>'+E((SVC.pk.filter(function(x){return x.id===pend.package_id})[0]||{}).name||'Your package')+' · '+E(fmoney(Number(pend.total),pend.currency))+'</b><p>Nothing is charged until you pay. You can still switch package below.</p></div></div>'
  :'<div class="oc-svc-intro"><h2>Choose your package</h2><p>Applying is free. You pay Orbuni’s service fee only for the help you choose. Tuition always goes to the university.</p></div>';
 var inc=function(a){return !!(paid&&(a.included_in||[]).indexOf(paid.id)>=0)};
 var ex=SVC.ex.length?'<h3 class="oc-svc-sec">Extra services</h3>'+SVC.ex.map(function(a){return '<article class="oc-ex"><div class="oc-ex-h"><b>'+E(a.name)+'</b>'+(inc(a)?'<span class="oc-svc-tag ok">Included</span>':'<span class="oc-svc-p">'+E(fmoney(Number(a.price)))+'</span>')+'</div>'+(a.blurb?'<p>'+E(a.blurb)+'</p>':'')+'<button type="button" class="oc-btn ghost" data-book="'+E(a.id)+'">'+(inc(a)?'Book my date':'Book')+'</button></article>'}).join(''):'';
 var bk=SVC.bk.length?'<h3 class="oc-svc-sec">My bookings</h3>'+SVC.bk.map(function(b){var a=SVC.ex.filter(function(x){return x.id===b.addon_id})[0]||{name:b.addon_id};var d=b.details||{};var st={pending_payment:'Waiting for payment',requested:'Booked',confirmed:'Confirmed',done:'Done'}[b.status]||b.status;
  return '<article class="oc-ex"><div class="oc-ex-h"><b>'+E(a.name)+'</b><span class="oc-svc-tag'+(b.status==='pending_payment'?' blue':' ok')+'">'+E(st)+'</span></div><p>'+E(exWhen(b.scheduled_at))+(d.flight?' · '+E(d.flight):'')+(d.airport?' · '+E(d.airport):'')+'</p>'+(b.status==='pending_payment'?'<button type="button" class="oc-btn gold" data-bpay="'+E(b.id)+'">Pay '+E(fmoney(Number(b.price)))+'</button>':'')+(b.status==='pending_payment'||(new Date(b.scheduled_at).getTime()-Date.now()>48*36e5)?'<button type="button" class="oc-btn ghost" data-bcancel="'+E(b.id)+'">Cancel booking</button>':'')+'</article>'}).join(''):'';
 var sgs=(SVC.sg||[]);var paidIds=SVC.orders.filter(function(o){return o.paid_at||o.status==='paid'}).map(function(o){return o.id});var sgl=sgs.filter(function(a){return paidIds.indexOf((a.context||{}).order_id)>=0});if(!sgl.length)sgl=sgs.slice(0,1);
 var sgH=sgl.length?'<h3 class="oc-svc-sec">Your signed agreement</h3>'+sgl.map(function(a){var cx=a.context||{};return '<button type="button" class="oc-sgr" data-sg="'+E(a.id)+'"><span class="oc-sgr-i">'+IC.check+'</span><span class="oc-sgr-t"><b>Student Service Agreement</b><small>Signed as “'+E(a.full_name)+'” · '+E(OX.date?OX.date(a.created_at):String(a.created_at).slice(0,10))+' · '+E(TIERN[cx.tier]||'')+' · v'+E(a.version)+'</small></span><i aria-hidden="true">›</i></button>'}).join(''):'';
 c.innerHTML='<div class="oc-svcs">'+head+'<h3 class="oc-svc-sec">Packages</h3>'+SVC.pk.map(svcCard).join('')+ex+bk+sgH+'<p class="oc-svc-fine">Prices in US dollars; the payment page may show your own currency. If your file cannot be completed, part of the fee comes back: 10% on Standard, 20% on Plus, 30–40% on Premier. <a href="/agreement/" target="_blank" rel="noopener">Student Service Agreement</a></p></div>';
 c.querySelectorAll('[data-sg]').forEach(function(b){b.onclick=function(){var a=(SVC.sg||[]).filter(function(x){return x.id===b.dataset.sg})[0];if(a)sgCopy(a)}});
 c.querySelectorAll('[data-pick]').forEach(function(b){b.onclick=function(){var id=b.dataset.pick;if(SVC.pend&&SVC.pend.package_id!==id&&!SVC.paid&&!confirm('Switch your choice to '+((SVC.pk.filter(function(x){return x.id===id})[0]||{}).name||'this package')+'?'))return;svcChoose(id,b)}});
 c.querySelectorAll('[data-next]').forEach(function(b){b.onclick=function(){splPayNext(SVC.pend)}});c.querySelectorAll('[data-rest]').forEach(function(b){b.onclick=function(){splPayNext(SVC.pend,true)}});
 c.querySelectorAll('[data-pay]').forEach(function(b){b.onclick=function(){svcPay(SVC.pend)}});
 c.querySelectorAll('[data-book]').forEach(function(b){b.onclick=function(){svcBook(b.dataset.book)}});
 c.querySelectorAll('[data-bpay]').forEach(function(b){b.onclick=function(){exPayX(b.dataset.bpay)}});
 c.querySelectorAll('[data-bcancel]').forEach(function(b){b.onclick=async function(){if(!confirm('Cancel this booking?'))return;var r=await sb().rpc('cancel_booking',{p_id:b.dataset.bcancel});if(r.error){try{OX.toast(OX.err(r.error),true)}catch(e){}return;}try{OX.toast('Cancelled.')}catch(e){}await svcLoad();svcPaint();}});}
function exPayX(id){var b=SVC.bk.filter(function(x){return x.id===id})[0];if(!b)return;var a=SVC.ex.filter(function(x){return x.id===b.addon_id})[0]||{name:'Extra service'};var d=b.details||{};
 if(typeof window.orbCheckout!=='function'){try{OX.toast('Payment is loading, try again in a moment.')}catch(e){}return;}
 window.orbCheckout({kind:'extra',booking:b,title:a.name,amount:Number(b.price),meta:[exWhen(b.scheduled_at).replace(' (Türkiye)',''),d.airport||'Türkiye'].filter(Boolean),detailHtml:'<div><b>'+E(exWhen(b.scheduled_at))+'</b><span>'+E([d.flight,d.airport,d.to].filter(Boolean).join(' · '))+'</span></div>',onDone:function(){setTimeout(async function(){await svcLoad();svcPaint()},500)}});}
function svcBook(id){var a=SVC.ex.filter(function(x){return x.id===id})[0];if(!a)return;var inc=!!(SVC.paid&&(a.included_in||[]).indexOf(SVC.paid.id)>=0);var pf={};try{pf=OX.prof()||{}}catch(e){}
 var min=new Date(Date.now()+2*864e5+36e5).toISOString().slice(0,10);
 OX.sheet('<div class="oc-rec oc-bk"><div class="oc-rec-f"><label>Arrival date<input id="bk-date" type="date" min="'+min+'"></label><label>Landing time (Türkiye)<input id="bk-time" type="time"></label></div>'
  +'<div class="oc-rec-f"><label>Flight number<input id="bk-flight" maxlength="20" placeholder="e.g. TK 624"></label><label>Airport<select id="bk-air">'+AIRPORTS.map(function(x){return '<option>'+E(x)+'</option>'}).join('')+'</select></label></div>'
  +'<label class="oc-rec-l">'+(a.id==='escort'?'Your university':'Where are you staying?')+'<input id="bk-to" maxlength="160" placeholder="'+(a.id==='escort'?'e.g. Istanbul Kent University':'Residence or address')+'"></label>'
  +'<label class="oc-rec-l">Your WhatsApp number<input id="bk-phone" type="tel" maxlength="30" value="'+E(pf.phone||'')+'"></label>'
  +'<label class="oc-rec-l">Anything we should know? (optional)<input id="bk-note" maxlength="240" placeholder="Luggage, someone travelling with you…"></label>'
  +'<p class="oc-bk-err" role="alert"></p><button type="button" class="oc-btn gold oc-bk-go">'+(inc?'Book — included':'Continue to pay '+E(fmoney(Number(a.price))))+'</button><p class="oc-rec-n">Book at least 48 hours ahead. Cancel 48 hours before and you get the full price back.</p></div>',{title:a.name});
 var root=document.querySelector('#ox-sheet .oc-bk');var err=root.querySelector('.oc-bk-err'),go=root.querySelector('.oc-bk-go');var v=function(i){return (root.querySelector(i).value||'').trim()};
 go.onclick=async function(){var date=v('#bk-date'),time=v('#bk-time'),to=v('#bk-to'),ph=v('#bk-phone');
  if(!date||!time){err.textContent='Add the date and time your flight lands.';return;}if(to.length<3){err.textContent=a.id==='escort'?'Which university are you registering at?':'Where should we take you?';return;}if(ph.replace(/[^\d]/g,'').length<7){err.textContent='Add a WhatsApp number we can reach you on when you land.';return;}
  var when=new Date(date+'T'+time+':00+03:00');if(isNaN(when.getTime())||when.getTime()<Date.now()+48*36e5){err.textContent='Please book at least 48 hours ahead. For anything sooner, message your counsellor.';return;}
  err.textContent='';go.disabled=true;go.textContent='Booking…';
  var r=await sb().rpc('book_extra',{p_addon:a.id,p_when:when.toISOString(),p_details:{flight:v('#bk-flight').slice(0,20),airport:root.querySelector('#bk-air').value,to:to.slice(0,160),phone:ph.slice(0,30),note:v('#bk-note').slice(0,240)}});
  if(r.error){go.disabled=false;go.textContent='Try again';err.textContent=(OX.err?OX.err(r.error):r.error.message);return;}
  OX.closeSheet();await svcLoad();svcPaint();var nb=SVC.bk.filter(function(x){return x.id===r.data})[0];if(nb&&nb.status==='pending_payment')setTimeout(function(){exPayX(nb.id)},300);else try{OX.toast('Booked. You will get the name and number of the person coming for you before you land.')}catch(e){}};}
/* ===== X-style Feed for the team and partners: Home gets "For you · Latest · Today" (partners: "For you · Latest · Home").
   For you = feed_for_you() ranks posts for each person (engagement, freshness, authors you like, not seen yet first);
   it loads 8 at a time as you scroll, marks what you have seen, and shows "N new posts" when something arrives. */
var FX={tab:null,posts:[],off:0,busy:false,done:false,newest:null,seenQ:{},seenT:null,io:null,poll:null,box:null,badgeOff:{}};
var FXI={reply:'<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 0 1 7.5-7.5h.5a7 7 0 0 1 7 7c0 3.9-3.1 7-7 7H9.8L5.5 21v-4.4A7.4 7.4 0 0 1 4.5 12z"/></svg>',
 repost:'<svg viewBox="0 0 24 24"><path d="M4.5 9.5 7.5 6.5l3 3M7.5 6.5V15a2.5 2.5 0 0 0 2.5 2.5h3.5M19.5 14.5l-3 3-3-3M16.5 17.5V9A2.5 2.5 0 0 0 14 6.5h-3.5"/></svg>',
 like:'<svg viewBox="0 0 24 24"><path d="M12 20.3s-7.6-4.5-9.3-9.3C1.5 7.6 3.7 4.3 7.1 4.3c2 0 3.4 1.1 4.9 3 1.5-1.9 2.9-3 4.9-3 3.4 0 5.6 3.3 4.4 6.7-1.7 4.8-9.3 9.3-9.3 9.3z"/></svg>',
 views:'<svg viewBox="0 0 24 24"><path d="M5 20V11M10 20V5M15 20v-7M20 20V9"/></svg>',
 share:'<svg viewBox="0 0 24 24"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13"/></svg>',
 tick:'<svg class="fx-tick" viewBox="0 0 24 24" aria-label="Verified"><path fill="#1d9bf0" d="M22.5 12.5c0-1.6-.9-3-2.2-3.6.5-1.4.2-3-.9-4.1s-2.7-1.4-4.1-.9C14.6 2.6 13.3 1.7 11.7 1.7s-2.9.9-3.6 2.2c-1.4-.5-3-.2-4.1.9s-1.4 2.7-.9 4.1C1.8 9.5.9 10.9.9 12.5s.9 2.9 2.2 3.6c-.5 1.4-.2 3 .9 4.1s2.7 1.4 4.1.9c.7 1.3 2 2.2 3.6 2.2s2.9-.9 3.6-2.2c1.4.5 3 .2 4.1-.9s1.4-2.7.9-4.1c1.3-.7 2.2-2 2.2-3.6z"/><path d="m8 12.6 2.8 2.7L16.2 9.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 up:'<svg viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>',
 plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',users:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M15.5 14.3c2.6-.4 4.6 1.2 5 4.7"/></svg>',search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/></svg>',gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',doc:'<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',chev:'<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',mute:'<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg>',sound:'<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',img:'<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 16-5-5-8 8.5"/></svg>',globe:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.5 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.5-3.5-8.5s1-5.9 3.5-8.5z"/></svg>',done:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="m7.8 12.3 2.8 2.8 5.6-5.8"/></svg>'};
function fxSrc(src){src=String(src||'');if(/^(https?:|data:|blob:|\/)/.test(src))return src;if(/^(photos|video)\//.test(src))return '/'+src;try{return sb().storage.from('article-images').getPublicUrl(src).data.publicUrl}catch(e){return src}}
function fxAgo(t){var s=(Date.now()-new Date(t).getTime())/1000;if(!isFinite(s))return '';if(s<60)return 'now';if(s<3600)return Math.floor(s/60)+'m';if(s<86400)return Math.floor(s/3600)+'h';if(s<604800)return Math.floor(s/86400)+'d';return new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'})}
function fxNum(n){n=Number(n||0);return n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1000?(n/1000).toFixed(n>=1e4?0:1).replace(/\.0$/,'')+'K':n?String(n):''}
function fxHandle(n){return '@'+String(n||'orbuni').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'').slice(0,15)}
function fxBody(t){var h=E(t||'').replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');return h.split(/\n{2,}/).map(function(x){return '<p>'+x.replace(/\n/g,'<br>')+'</p>'}).join('')}
function fxMedia(imgs){imgs=(Array.isArray(imgs)?imgs:[]).filter(function(m){return m&&m.src}).slice(0,4);if(!imgs.length)return '';
 return '<div class="fx-media n'+imgs.length+'">'+imgs.map(function(m,i){if(m.type==='video')return '<div class="fx-m fx-v" data-vid="'+i+'"><video src="'+E(fxSrc(m.src))+'"'+(m.poster?' poster="'+E(fxSrc(m.poster))+'"':'')+' muted playsinline loop preload="metadata"></video><button type="button" class="fx-mute" aria-label="Sound">'+FXI.mute+'</button><span class="fx-vt"></span></div>';
  return '<button type="button" class="fx-m" data-zoom="'+i+'"><img src="'+E(fxSrc(m.src))+'" alt="'+E(m.alt||'')+'" loading="lazy" decoding="async"></button>'}).join('')+'</div>';}
var FXH=[12,28,200,265,150,330,45,180];
function fxAv(p,cls){var nm=String(p.author_name||'O');var ini=nm.split(/\s+/).filter(Boolean).map(function(w){return w.charAt(0)}).join('').slice(0,2).toUpperCase();var hue=FXH[(nm.charCodeAt(0)+nm.length)%FXH.length];
 var id='fxa'+Math.random().toString(36).slice(2,9),path=p.author_photo_path;
 if(path&&window.OX&&OX.photo)OX.photo(path).then(function(u){var el=document.getElementById(id);if(el&&u&&!el.querySelector('img'))el.insertAdjacentHTML('afterbegin','<img src="'+u+'" alt="">')});
 return '<span class="fx-av'+(cls?' '+cls:'')+'" id="'+id+'" style="--h:'+hue+'"'+(p.author_id?' data-pid="'+E(p.author_id)+'" role="button" tabindex="0" aria-label="'+E(nm)+', profile"':'')+'>'+(!path&&p.author_photo?'<img src="'+E(fxSrc(p.author_photo))+'" alt="" loading="lazy" onerror="this.remove()">':'')+'<i>'+E(ini)+'</i></span>'}
function fxCard(p,i){var long=(p.body||'').length>420;
 return '<article class="fx-post" data-id="'+E(p.id)+'" style="--i:'+(i%8)+'">'+(p.group_name&&!/^group:/.test(FX.tab)?'<div class="fx-grp" data-gid="'+E(p.group_id)+'">'+FXI.users+E(p.group_name)+'</div>':'')+fxAv(p)+'<div class="fx-main">'
  +(p.pinned?'<div class="fx-pin">Pinned</div>':'')
  +'<div class="fx-who"><b data-pid="'+E(p.author_id||'')+'" role="button">'+E(p.author_name||'Orbuni')+'</b>'+(FX.badgeOff[p.author_id]||p.author_role==='student'?'':FXI.tick)+'<span>'+E(p.author_title||fxHandle(p.author_name))+' · '+E(fxAgo(p.created_at))+'</span>'+(p.audience==='team'?'<em class="fx-aud">Team only</em>':p.audience==='partners'?'<em class="fx-aud">Partners only</em>':'')+'</div>'
  +(p.title?'<h3 class="fx-t">'+E(p.title)+'</h3>':'')
  +'<div class="fx-body'+(long?' clamp':'')+'">'+fxBody(p.body)+'</div>'+(long?'<button type="button" class="fx-more">Show more</button>':'')
  +fxMedia(p.images)
  +'<div class="fx-acts"><button type="button" class="fx-a" data-a="reply" aria-label="Reply">'+FXI.reply+'<span>'+fxNum(p.comment_count)+'</span></button>'
  +'<button type="button" class="fx-a rp'+(p.reposted?' on':'')+'" data-a="repost" aria-label="Repost">'+FXI.repost+'<span>'+fxNum(p.repost_count)+'</span></button>'
  +'<button type="button" class="fx-a lk'+(p.liked?' on':'')+'" data-a="like" aria-label="Like">'+FXI.like+'<span>'+fxNum(p.like_count)+'</span></button>'
  +'<span class="fx-a vw" aria-label="Views">'+FXI.views+'<span>'+fxNum(p.view_count)+'</span></span>'
  +'<button type="button" class="fx-a" data-a="share" aria-label="Share">'+FXI.share+'</button></div></div></article>';}
function fxCaught(){return '<div class="fx-caught">'+FXI.done+'<b>You’re all caught up</b><span>Earlier posts you’ve already seen</span></div>'}
async function fxPage(){if(FX.busy||FX.done)return;FX.busy=true;var list=FX.box&&FX.box.querySelector('.fx-list');var sp=FX.box&&FX.box.querySelector('.fx-spin');if(sp)sp.hidden=false;
 try{var grp=/^group:/.test(FX.tab)?FX.tab.slice(6):null;var r=await sb().rpc('feed_for_you',{p_mode:FX.tab==='foryou'?'foryou':'latest',p_offset:FX.off,p_limit:8,p_group:grp});if(r.error)throw r.error;var rows=r.data||[];
  if(!FX.box||!list)return;var html='';rows.forEach(function(p,k){var prev=FX.posts[FX.posts.length-1];if(FX.tab==='foryou'&&p.seen&&(!prev||!prev.seen)&&FX.posts.length)html+=fxCaught();FX.posts.push(p);html+=fxCard(p,FX.off+k)});
  if(!FX.posts.length)html='<div class="fx-empty"><b>Nothing here yet</b><span>'+(grp?'Be the first to post in this community.':'Posts from myORBUNI appear here as they are shared.')+'</span></div>';
  list.insertAdjacentHTML('beforeend',html);FX.off+=rows.length;if(rows.length<8){FX.done=true;if(FX.posts.length)list.insertAdjacentHTML('beforeend','<div class="fx-end">You’ve seen every post · '+FX.posts.length+'</div>')}
  FX.posts.forEach(function(p){if(!FX.newest||p.created_at>FX.newest)FX.newest=p.created_at});fxWatch(list);fxVids(list);}
 catch(e){if(list&&!FX.posts.length)list.innerHTML='<div class="fx-empty"><b>The feed did not load</b><span>'+E(OX.err?OX.err(e):String(e.message||e))+'</span></div>';FX.done=true;}
 finally{FX.busy=false;if(sp)sp.hidden=true;}}
function fxWatch(list){if(!('IntersectionObserver' in window))return;if(!FX.io)FX.io=new IntersectionObserver(function(es){es.forEach(function(e){var id=e.target.dataset.id;if(e.isIntersecting&&e.intersectionRatio>=.5&&id){FX.seenQ[id]=1;clearTimeout(FX.seenT);FX.seenT=setTimeout(fxFlushSeen,1200)}})},{threshold:[.5]});
 list.querySelectorAll('.fx-post:not([data-w])').forEach(function(a){a.dataset.w=1;FX.io.observe(a)});}
function fxFlushSeen(){var ids=Object.keys(FX.seenQ);FX.seenQ={};if(!ids.length)return;try{sb().rpc('feed_seen',{p_ids:ids}).then(function(){},function(){})}catch(e){}}
async function fxCheckNew(){if(!FX.box||!document.body.contains(FX.box)){clearInterval(FX.poll);FX.poll=null;return}if(!FX.newest)return;
 try{var r=await sb().from('feed_posts').select('id,author_photo,author_name',{count:'exact'}).is('deleted_at',null).is('group_id',null).gt('created_at',FX.newest).order('created_at',{ascending:false}).limit(3);var n=r.count||0;var pill=FX.box.querySelector('.fx-new');
  if(n>0&&pill){pill.innerHTML=FXI.up+(r.data||[]).map(function(p){return fxAv(p)}).join('')+'<span>'+n+' new post'+(n>1?'s':'')+'</span>';pill.classList.add('on')}}catch(e){}}
function fxReset(){FX.posts=[];FX.off=0;FX.done=false;FX.newest=null;var l=FX.box&&FX.box.querySelector('.fx-list');if(l)l.innerHTML='';}
function fxFind(id){return FX.posts.filter(function(p){return p.id===id})[0]}
async function fxAct(btn,art){var id=art.dataset.id,p=fxFind(id);if(!p)return;var a=btn.dataset.a,uid=(me()||{}).id;
 if(a==='like'){var on=!p.liked;p.liked=on;p.like_count=Math.max(0,(p.like_count||0)+(on?1:-1));btn.classList.toggle('on',on);btn.classList.remove('pop');void btn.offsetWidth;if(on)btn.classList.add('pop');btn.querySelector('span').textContent=fxNum(p.like_count);
  var r=on?await sb().from('feed_likes').insert({post_id:id,profile_id:uid}):await sb().from('feed_likes').delete().eq('post_id',id).eq('profile_id',uid);if(r.error&&!/duplicate/i.test(r.error.message||'')){p.liked=!on;btn.classList.toggle('on',!on);try{OX.toast(OX.err(r.error),true)}catch(e){}}return;}
 if(a==='repost'){var on2=!p.reposted;p.reposted=on2;p.repost_count=Math.max(0,(p.repost_count||0)+(on2?1:-1));btn.classList.toggle('on',on2);btn.querySelector('span').textContent=fxNum(p.repost_count);
  var r2=on2?await sb().from('feed_reposts').insert({post_id:id,profile_id:uid}):await sb().from('feed_reposts').delete().eq('post_id',id).eq('profile_id',uid);if(r2.error&&!/duplicate/i.test(r2.error.message||'')){p.reposted=!on2;btn.classList.toggle('on',!on2)}else try{OX.toast(on2?'Reposted':'Repost removed')}catch(e){}return;}
 if(a==='share'){var url='https://myorbuni.com/#post-'+id;try{if(navigator.share){await navigator.share({title:p.title||'Orbuni',url:url});return}}catch(e){return}try{await navigator.clipboard.writeText(url);OX.toast('Link copied')}catch(e){OX.toast(url)}return;}
 if(a==='reply')return fxPostPage(p,true);}
async function fxComments(p,art){var pf={};try{pf=OX.prof()||{}}catch(e){}
 OX.sheet('<div class="fx-cm"><div class="fx-cm-l">'+orbSk(3)+'</div><div class="fx-cm-f"><input id="fx-cm-in" maxlength="1000" placeholder="Post your reply"><button type="button" class="fx-cm-go">Reply</button></div></div>',{title:'Replies'});
 var root=document.querySelector('#ox-sheet .fx-cm');if(!root)return;var L=root.querySelector('.fx-cm-l');
 async function load(){var r=await sb().from('feed_comments').select('id,author_name,author_role,body,created_at').eq('post_id',p.id).is('deleted_at',null).order('created_at',{ascending:true}).limit(100);var c=r.data||[];
  L.innerHTML=c.length?c.map(function(x){return '<div class="fx-cmr">'+fxAv({author_name:x.author_name})+'<div><div class="fx-who"><b>'+E(x.author_name||'Someone')+'</b><span>'+E(x.author_role||'')+' · '+E(fxAgo(x.created_at))+'</span></div><div class="fx-body">'+fxBody(x.body)+'</div></div></div>'}).join(''):'<p class="fx-cm-e">No replies yet. Start the conversation.</p>';}
 await load();var inp=root.querySelector('#fx-cm-in'),go=root.querySelector('.fx-cm-go');
 go.onclick=async function(){var b=(inp.value||'').trim();if(!b)return;go.disabled=true;var nm=((pf.first_name||'')+' '+(pf.last_name||'')).trim()||'Orbuni';
  var r=await sb().from('feed_comments').insert({post_id:p.id,author_id:(me()||{}).id,author_name:nm,author_role:OX.role==='team'?'myORBUNI team':OX.role==='partner'?'Partner':'Student',body:b.slice(0,1000)});go.disabled=false;
  if(r.error){try{OX.toast(OX.err(r.error),true)}catch(e){}return}inp.value='';p.comment_count=(p.comment_count||0)+1;var s=art&&art.querySelector('[data-a=reply] span');if(s)s.textContent=fxNum(p.comment_count);await load();};}
function fxZoom(p,i){var im=(p.images||[]).filter(function(m){return m&&m.src&&m.type!=='video'});if(!im.length)return;var k=Math.min(i,im.length-1);
 var d=document.createElement('div');d.className='fx-lb';d.innerHTML='<button type="button" class="fx-lbx" aria-label="Close">×</button><img alt="">'+(im.length>1?'<div class="fx-lbn"></div>':'');document.body.appendChild(d);
 var show=function(){d.querySelector('img').src=fxSrc(im[k].src);d.querySelector('img').alt=im[k].alt||'';var n=d.querySelector('.fx-lbn');if(n)n.textContent=(k+1)+' / '+im.length};show();requestAnimationFrame(function(){d.classList.add('on')});
 var x0=null;d.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});d.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){k=(k+(dx<0?1:-1)+im.length)%im.length;show()}});
 d.onclick=function(e){if(e.target===d||e.target.closest('.fx-lbx')){d.classList.remove('on');setTimeout(function(){d.remove()},250)}else if(e.target.tagName==='IMG'&&im.length>1){k=(k+1)%im.length;show()}};}
/* 18 Dec: partners get only For you and Latest (their own updates live on Overview) */
function fxTabs(cur){var t=OX.role==='partner'?[['foryou','For you'],['latest','Latest']]:[['today','Today'],['foryou','For you'],['latest','Latest']];
 return '<div class="fx-tabs" role="tablist">'+t.map(function(x){return '<button type="button" role="tab" data-t="'+x[0]+'" aria-selected="'+(x[0]===cur)+'" class="'+(x[0]===cur?'on':'')+'"><span>'+x[1]+'</span></button>'}).join('')+'</div>'}
function fxCanPost(){try{return OX.role==='team'||OX.role==='partner'}catch(e){return false}}
function feedHome(c,arg,col,orig){var cur=FX.tab||(OX.role==='partner'?'foryou':'today');if(OX.role==='partner'&&cur==='today')cur='foryou';FX.tab=cur;document.documentElement.classList.toggle('fx-feed',cur!=='today');
 c.innerHTML=fxTabs(cur)+'<div class="fx-pane"></div>';var pane=c.querySelector('.fx-pane');
 c.querySelector('.fx-tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;var t=b.dataset.t;if(t===FX.tab){if(t!=='today'){window.scrollTo({top:0,behavior:'smooth'})}return}FX.tab=t;feedHome(c,arg,col,orig);try{window.scrollTo(0,0)}catch(_){}};
 if(cur==='today'){clearInterval(FX.poll);FX.poll=null;return orig.call(this,pane,arg,col);}
 fxMount(pane,fxCanPost()?{}:null);}
function fxMount(pane,post){pane.classList.add('fx-pane');setTimeout(function(){fxAutoHide(pane)},50);pane.innerHTML='<button type="button" class="fx-new" aria-live="polite"></button><div class="fx-list"></div><div class="fx-spin" hidden></div><div class="fx-sent" aria-hidden="true"></div>'+(post?'<button type="button" class="fx-fab" aria-label="New post">'+FXI.plus+'</button>':'');
 FX.box=pane;fxReset();
 sb().from('feed_badges').select('profile_id,verified').then(function(r){(r.data||[]).forEach(function(x){if(!x.verified)FX.badgeOff[x.profile_id]=1})},function(){});
 fxPage();
 if('IntersectionObserver' in window){var so=new IntersectionObserver(function(es){if(es[0].isIntersecting)fxPage()},{rootMargin:'900px 0px'});so.observe(pane.querySelector('.fx-sent'));}
 clearInterval(FX.poll);FX.poll=setInterval(fxCheckNew,60000);
 pane.onclick=function(e){var t=e.target;var art=t.closest('.fx-post');
  if(t.closest('.fx-new')){var pl=pane.querySelector('.fx-new');pl.classList.remove('on');fxReset();fxPage();window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.closest('.fx-fab')){fxCompose(post||{});return}
  var gg=t.closest('[data-gid]');if(gg){commOpen(gg.dataset.gid);return}
  var pp=t.closest('[data-pid]');if(pp&&pp.dataset.pid){fxProfile(pp.dataset.pid);return}
  var mu=t.closest('.fx-mute');if(mu){fxSound(mu);return}
  var vv=t.closest('.fx-v');if(vv&&art){fxPlayer(art.dataset.id);return}
  if(!art)return;var b=t.closest('[data-a]');if(b){fxAct(b,art);return}
  var mo=t.closest('.fx-more');if(mo){art.querySelector('.fx-body').classList.remove('clamp');mo.remove();return}
  var z=t.closest('[data-zoom]');if(z){fxZoom(fxFind(art.dataset.id)||{},Number(z.dataset.zoom));return}
  if(t.closest('a,button,video'))return;var pz=fxFind(art.dataset.id);if(pz)fxPostPage(pz,false);};
 pane.addEventListener('dblclick',function(e){var art=e.target.closest('.fx-post');if(!art)return;var lb=art.querySelector('[data-a=like]');if(lb&&!lb.classList.contains('on'))fxAct(lb,art)});}
/* videos play by themselves (muted) while on screen, like X; tap = full-screen player with sound */
function fxVids(list){if(!('IntersectionObserver' in window))return;if(!FX.vio)FX.vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target.querySelector('video');if(!v)return;if(e.isIntersecting&&e.intersectionRatio>=.6){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}else v.pause()})},{threshold:[0,.6]});
 list.querySelectorAll('.fx-v:not([data-w])').forEach(function(d){d.dataset.w=1;FX.vio.observe(d);var v=d.querySelector('video'),t=d.querySelector('.fx-vt');v.addEventListener('timeupdate',function(){var r=Math.max(0,(v.duration||0)-(v.currentTime||0));if(isFinite(r)&&t)t.textContent=Math.floor(r/60)+':'+String(Math.floor(r%60)).padStart(2,'0')})});}
function fxSound(btn){var v=btn.parentNode.querySelector('video');if(!v)return;v.muted=!v.muted;btn.innerHTML=v.muted?FXI.mute:FXI.sound;if(!v.muted){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}}
/* X-style post page: the post large, its time and views, a full action row, replies sorted by Relevant or Newest, each reply with its own
   like and reply, and "Post your reply" fixed at the bottom */
async function fxPostPage(p,focus){var c=OX.push('Post','');if(!c)return;var pf={};try{pf=OX.prof()||{}}catch(e){}var uid=(me()||{}).id;if(!fxFind(p.id))FX.posts.push(p);
 var sort='relevant',cm=[],lk={},mine={};var dt=new Date(p.created_at);
 var when=isNaN(dt)?'':dt.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})+' · '+dt.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
 var card=fxCard(p,0).replace('class="fx-post"','class="fx-post fx-detail"').replace('<div class="fx-acts">','<div class="fx-meta">'+E(when)+(p.view_count?' · <b>'+fxNum(p.view_count)+'</b> Views':'')+'</div><div class="fx-acts">');
 c.innerHTML='<div class="fx-pane fx-pp"><div class="fx-list">'+card+'</div><div class="pp-bar"><button type="button" class="pp-sort">'+'<span>Relevant</span>'+(FXI.chev||'')+'</button><span class="pp-n"></span></div><div class="fx-rp-l">'+orbSk(3)+'</div><div class="fx-rp-pad"></div></div>'
  +'<div class="fx-rbar pp-rbar"><span class="fx-rbar-av">'+fxAv({author_name:((pf.first_name||'')+' '+(pf.last_name||'')).trim(),author_photo_path:pf.photo_path})+'</span><input class="fx-rbar-in" maxlength="1000" placeholder="Post your reply" enterkeyhint="send"><button type="button" class="fx-rbar-go" disabled>Reply</button></div>';
 var pane=c.querySelector('.fx-pp'),L=c.querySelector('.fx-rp-l'),inp=c.querySelector('.fx-rbar-in'),go=c.querySelector('.fx-rbar-go'),bar=c.querySelector('.pp-rbar');
 function teamRole(r){return r&&!/^(student|partner)$/i.test(r)}
 function row(x,i){var n=lk[x.id]||0,on=!!mine[x.id];return '<article class="fx-post fx-reply2" data-c="'+E(x.id)+'" style="--i:'+(i%8)+'">'+fxAv({author_name:x.author_name,author_id:x.author_id})+'<div class="fx-main"><div class="fx-who"><b data-pid="'+E(x.author_id||'')+'" role="button">'+E(x.author_name||'Someone')+'</b>'+(teamRole(x.author_role)?FXI.tick:'')+'<span>'+E(fxHandle(x.author_name))+' · '+E(fxAgo(x.created_at))+'</span></div>'
  +'<div class="fx-body">'+fxBody(x.body)+'</div><div class="fx-acts pp-acts"><button type="button" class="fx-a" data-ra="'+E(x.author_name||'')+'" aria-label="Reply">'+FXI.reply+'<span></span></button><button type="button" class="fx-a lk'+(on?' on':'')+'" data-rl="'+E(x.id)+'" aria-label="Like">'+FXI.like+'<span>'+(fxNum(n)||'')+'</span></button><button type="button" class="fx-a" data-rs="'+E(x.id)+'" aria-label="Share">'+FXI.share+'</button></div></div></article>'}
 function draw(){var v=cm.slice();if(sort==='newest')v.sort(function(a,b){return new Date(b.created_at)-new Date(a.created_at)});else if(sort==='oldest')v.sort(function(a,b){return new Date(a.created_at)-new Date(b.created_at)});else v.sort(function(a,b){return (lk[b.id]||0)-(lk[a.id]||0)||new Date(a.created_at)-new Date(b.created_at)});
  c.querySelector('.pp-n').textContent=cm.length?cm.length+(cm.length===1?' reply':' replies'):'';
  L.innerHTML=v.length?v.map(row).join(''):'<div class="pp-empty"><b>No replies yet</b><span>Start the conversation.</span></div>'}
 async function load(){var r=await sb().from('feed_comments').select('id,author_id,author_name,author_role,body,created_at').eq('post_id',p.id).is('deleted_at',null).order('created_at',{ascending:true}).limit(300);cm=r.data||[];lk={};mine={};
  if(cm.length){try{var q=await sb().from('feed_comment_likes').select('comment_id,profile_id').in('comment_id',cm.map(function(x){return x.id}));(q.data||[]).forEach(function(l){lk[l.comment_id]=(lk[l.comment_id]||0)+1;if(l.profile_id===uid)mine[l.comment_id]=1})}catch(e){}}draw()}
 load();
 pane.onclick=async function(e){var t=e.target,b;var art=t.closest('.fx-detail');
  if((b=t.closest('.pp-sort'))){var s=OX.sheet('<div class="ax-ml">'+[['relevant','Relevant','Most liked first'],['newest','Newest','Latest replies first'],['oldest','Oldest','In the order they came']].map(function(o){return '<button type="button" data-s="'+o[0]+'"><span><b>'+o[1]+'</b><small>'+o[2]+'</small></span>'+(sort===o[0]?FXI.tick:'')+'</button>'}).join('')+'</div>',{title:'Sort replies'});var Lm=document.querySelector('#ox-sheet .ax-ml')||s;if(Lm)Lm.onclick=function(ev){var o=ev.target.closest('[data-s]');if(!o)return;sort=o.dataset.s;b.querySelector('span').textContent=o.querySelector('b').textContent;try{OX.closeSheet()}catch(_){}draw()};return}
  if((b=t.closest('[data-ra]'))){inp.value='@'+fxHandle(b.dataset.ra).slice(1)+' ';inp.focus();go.disabled=false;return}
  if((b=t.closest('[data-rl]'))){var id=b.dataset.rl,on=!mine[id];if(on)mine[id]=1;else delete mine[id];lk[id]=Math.max(0,(lk[id]||0)+(on?1:-1));b.classList.toggle('on',on);b.classList.remove('pop');void b.offsetWidth;if(on)b.classList.add('pop');b.querySelector('span').textContent=fxNum(lk[id])||'';
   var r=on?await sb().from('feed_comment_likes').insert({comment_id:id,profile_id:uid}):await sb().from('feed_comment_likes').delete().eq('comment_id',id).eq('profile_id',uid);if(r.error&&!/duplicate/i.test(r.error.message||'')){try{OX.toast(OX.err(r.error),true)}catch(_){}}return}
  if((b=t.closest('[data-rs]'))){var url='https://myorbuni.com/#post-'+p.id;try{if(navigator.share){await navigator.share({title:p.title||'Orbuni',url:url});return}}catch(_){return}try{await navigator.clipboard.writeText(url);OX.toast('Link copied')}catch(_){}return}
  var pp=t.closest('[data-pid]');if(pp&&pp.dataset.pid)return fxProfile(pp.dataset.pid);
  if(art){var a=t.closest('[data-a]');if(a){if(a.dataset.a==='reply'){inp.focus();return}return fxAct(a,art)}var z=t.closest('[data-zoom]');if(z)return fxZoom(p,Number(z.dataset.zoom));var mu=t.closest('.fx-mute');if(mu)return fxSound(mu);if(t.closest('.fx-v'))return fxPlayer(p.id);var mo=t.closest('.fx-more');if(mo){art.querySelector('.fx-body').classList.remove('clamp');mo.remove()}}};
 inp.addEventListener('input',function(){go.disabled=!inp.value.trim()});inp.addEventListener('focus',function(){bar.classList.add('on')});inp.addEventListener('blur',function(){if(!inp.value.trim())bar.classList.remove('on')});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&!go.disabled){e.preventDefault();go.click()}});
 if(focus)setTimeout(function(){try{inp.focus()}catch(e){}},350);
 go.onclick=async function(){var b=(inp.value||'').trim();if(!b)return;go.disabled=true;var nm=((pf.first_name||'')+' '+(pf.last_name||'')).trim()||'Orbuni';
  var r=await sb().from('feed_comments').insert({post_id:p.id,author_id:uid,author_name:nm,author_role:OX.role==='team'?(pf.job_title||'myORBUNI team'):OX.role==='partner'?'Partner':'Student',body:b.slice(0,1000)});
  if(r.error){go.disabled=false;try{OX.toast(OX.err(r.error),true)}catch(e){}return}inp.value='';inp.blur();bar.classList.remove('on');p.comment_count=(p.comment_count||0)+1;sort='newest';c.querySelector('.pp-sort span').textContent='Newest';await load();var f=L.querySelector('.fx-reply2');if(f)f.scrollIntoView({behavior:'smooth',block:'center'});
  document.querySelectorAll('#ox .fx-post[data-id="'+p.id+'"] [data-a=reply] span').forEach(function(sp){sp.textContent=fxNum(p.comment_count)});};}
/* X-style full-screen video: back and more at the top, the author with Follow and the caption at the bottom, pill buttons for reply,
   repost, like and share, then a progress bar and play, time left, speed, sound and full screen. Swipe up or down for the next video. */
function fxPlayer(id){var list=[];FX.posts.forEach(function(p){(p.images||[]).forEach(function(m){if(m&&m.type==='video'&&m.src)list.push({p:p,m:m})})});var k=Math.max(0,list.findIndex(function(x){return x.p.id===id}));if(!list.length)return;
 document.querySelectorAll('#ox .fx-v video').forEach(function(v){v.pause()});var uid=(me()||{}).id,speeds=[1,1.5,2,0.5],si=0,hideT=null;
 var I={back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg>',dots:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>',
  play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/></svg>',
  full:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>'};
 var d=document.createElement('div');d.className='fx-vp vx';d.setAttribute('role','dialog');d.setAttribute('aria-label','Video');
 d.innerHTML='<video playsinline autoplay preload="auto"></video><div class="vx-top"><button type="button" class="vx-c vx-back" aria-label="Close">'+I.back+'</button><button type="button" class="vx-c vx-more" aria-label="More">'+I.dots+'</button></div><div class="vx-mid" aria-hidden="true"></div>'
  +'<div class="vx-bot"><div class="vx-who"></div><p class="vx-cap"></p><div class="vx-acts"></div><div class="vx-prog"><i></i><b></b></div><div class="vx-ctl"><button type="button" class="vx-pp" aria-label="Pause">'+I.pause+'</button><span class="vx-time">0:00</span><button type="button" class="vx-sp" aria-label="Speed">1x</button><button type="button" class="vx-snd" aria-label="Sound">'+FXI.sound+'</button><button type="button" class="vx-fs" aria-label="Full screen">'+I.full+'</button>'+(list.length>1?'<small class="vx-n"></small>':'')+'</div></div>';
 document.body.appendChild(d);document.documentElement.style.overflow='hidden';var v=d.querySelector('video'),P=function(){return list[k].p};
 function fmt(s){s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
 function acts(){var p=P();d.querySelector('.vx-acts').innerHTML='<button type="button" data-v="reply">'+FXI.reply+'<span>'+(fxNum(p.comment_count)||'0')+'</span></button><button type="button" data-v="repost" class="'+(p.reposted?'on rp':'rp')+'">'+FXI.repost+'<span>'+(fxNum(p.repost_count)||'0')+'</span></button><button type="button" data-v="like" class="'+(p.liked?'on lk':'lk')+'">'+FXI.like+'<span>'+(fxNum(p.like_count)||'0')+'</span></button><button type="button" data-v="share">'+FXI.share+'</button>'}
 function show(dir){var x=list[k],p=x.p;v.src=fxSrc(x.m.src);if(x.m.poster)v.poster=fxSrc(x.m.poster);v.playbackRate=speeds[si];v.muted=false;var pr=v.play();if(pr&&pr.catch)pr.catch(function(){v.muted=true;snd();v.play().catch(function(){})});
  d.querySelector('.vx-who').innerHTML=fxAv(p,'vx-av')+'<div><b data-pid="'+E(p.author_id||'')+'">'+E(p.author_name||'Orbuni')+(p.author_role==='student'?'':FXI.tick)+'</b><span>'+E(fxHandle(p.author_name))+'</span></div>'+(p.author_id&&p.author_id!==uid?'<button type="button" class="vx-fol" data-fol="'+E(p.author_id)+'">Follow</button>':'');
  var cap=String(p.title||p.body||'');d.querySelector('.vx-cap').textContent=cap;d.querySelector('.vx-cap').classList.remove('open');acts();var n=d.querySelector('.vx-n');if(n)n.textContent=(k+1)+' / '+list.length;
  if(dir){v.classList.remove('up','dn');void v.offsetWidth;v.classList.add(dir>0?'up':'dn')}wake()}
 function snd(){d.querySelector('.vx-snd').innerHTML=v.muted?FXI.mute:FXI.sound}
 function pp(){d.querySelector('.vx-pp').innerHTML=v.paused?I.play:I.pause;d.querySelector('.vx-pp').setAttribute('aria-label',v.paused?'Play':'Pause')}
 function wake(){d.classList.remove('idle');clearTimeout(hideT);hideT=setTimeout(function(){if(!v.paused)d.classList.add('idle')},3500)}
 v.addEventListener('timeupdate',function(){var t=v.duration?v.currentTime/v.duration:0;d.querySelector('.vx-prog i').style.width=(t*100)+'%';d.querySelector('.vx-time').textContent='-'+fmt((v.duration||0)-v.currentTime)});
 v.addEventListener('play',pp);v.addEventListener('pause',function(){pp();wake()});v.addEventListener('volumechange',snd);
 show(0);requestAnimationFrame(function(){d.classList.add('on')});
 function close(){d.classList.remove('on');v.pause();document.documentElement.style.overflow='';try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}setTimeout(function(){d.remove()},280);document.removeEventListener('keydown',key)}
 function key(e){if(e.key==='Escape')close();if(e.key===' '){e.preventDefault();v.paused?v.play():v.pause()}}document.addEventListener('keydown',key);
 var prog=d.querySelector('.vx-prog');prog.addEventListener('click',function(e){var r=prog.getBoundingClientRect();if(v.duration)v.currentTime=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*v.duration});
 d.addEventListener('click',async function(e){var t=e.target,b;wake();
  if(t.closest('.vx-back'))return close();
  if(t.closest('.vx-pp')||t===v||t.closest('.vx-mid')){v.paused?v.play():v.pause();var m=d.querySelector('.vx-mid');m.innerHTML=v.paused?I.pause:I.play;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop');return}
  if(t.closest('.vx-sp')){si=(si+1)%speeds.length;v.playbackRate=speeds[si];t.closest('.vx-sp').textContent=speeds[si]+'x';return}
  if(t.closest('.vx-snd')){v.muted=!v.muted;return}
  if(t.closest('.vx-fs')){try{if(document.fullscreenElement)document.exitFullscreen();else if(d.requestFullscreen)d.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()}catch(_){}return}
  if(t.closest('.vx-cap')){t.closest('.vx-cap').classList.toggle('open');return}
  if((b=t.closest('[data-fol]'))){var on=!b.classList.contains('on');b.classList.toggle('on',on);b.textContent=on?'Following':'Follow';var q=await sb().rpc('toggle_follow',{p_id:b.dataset.fol});if(q.error){b.classList.toggle('on',!on);b.textContent=!on?'Following':'Follow';try{OX.toast(OX.err(q.error),true)}catch(_){}}return}
  if((b=t.closest('[data-pid]'))&&b.dataset.pid){close();setTimeout(function(){fxProfile(b.dataset.pid)},280);return}
  if(t.closest('.vx-more')){var p0=P();var sh=OX.sheet('<div class="ax-ml"><button type="button" data-m="open"><span><b>Open the post</b><small>Read the full post and its replies</small></span></button><button type="button" data-m="link"><span><b>Copy link</b></span></button></div>',{title:'Video'});var Lm=document.querySelector('#ox-sheet .ax-ml')||sh;if(Lm)Lm.onclick=function(ev){var o=ev.target.closest('[data-m]');if(!o)return;try{OX.closeSheet(true)}catch(_){}if(o.dataset.m==='open'){close();setTimeout(function(){fxPostPage(p0,false)},300)}else{try{navigator.clipboard.writeText('https://myorbuni.com/#post-'+p0.id);OX.toast('Link copied')}catch(_){}}};return}
  if((b=t.closest('[data-v]'))){var p=P(),a=b.dataset.v;
   if(a==='reply'){close();setTimeout(function(){fxPostPage(p,true)},300);return}
   if(a==='share'){var url='https://myorbuni.com/#post-'+p.id;try{if(navigator.share){await navigator.share({title:p.title||'Orbuni',url:url});return}}catch(_){return}try{await navigator.clipboard.writeText(url);OX.toast('Link copied')}catch(_){}return}
   var tbl=a==='like'?'feed_likes':'feed_reposts',fld=a==='like'?'liked':'reposted',cnt=a==='like'?'like_count':'repost_count',on2=!p[fld];p[fld]=on2;p[cnt]=Math.max(0,(p[cnt]||0)+(on2?1:-1));acts();var nb=d.querySelector('[data-v="'+a+'"]');if(on2&&nb){nb.classList.add('pop')}
   var r=on2?await sb().from(tbl).insert({post_id:p.id,profile_id:uid}):await sb().from(tbl).delete().eq('post_id',p.id).eq('profile_id',uid);if(r.error&&!/duplicate/i.test(r.error.message||'')){p[fld]=!on2;p[cnt]=Math.max(0,(p[cnt]||0)+(on2?-1:1));acts()}
   document.querySelectorAll('#ox .fx-post[data-id="'+p.id+'"] [data-a="'+a+'"]').forEach(function(x){x.classList.toggle('on',p[fld]);var sp=x.querySelector('span');if(sp)sp.textContent=fxNum(p[cnt])});return}});
 var y0=null,x0=0;d.addEventListener('touchstart',function(e){if(e.target.closest('.vx-prog,.vx-acts,.vx-ctl'))return;y0=e.touches[0].clientY;x0=e.touches[0].clientX},{passive:true});
 d.addEventListener('touchend',function(e){if(y0==null)return;var dy=e.changedTouches[0].clientY-y0;y0=null;if(Math.abs(dy)<60)return;if(dy<0&&k<list.length-1){k++;show(1)}else if(dy>0&&k>0){k--;show(-1)}else if(dy>140)close()});
 d.addEventListener('wheel',function(e){if(Math.abs(e.deltaY)<30)return;if(e.deltaY>0&&k<list.length-1){k++;show(1)}else if(e.deltaY<0&&k>0){k--;show(-1)}},{passive:true});}
/* a person's profile: who they are in Orbuni */
async function fxProfile(pid){try{if(typeof pxPage==='function')return pxPage(pid)}catch(e){}try{if(window.OXMeet&&typeof OXMeet.profile==='function')return OXMeet.profile(pid,{from:'feed'})}catch(e){}
 try{var r=await sb().rpc('profile_card',{p_id:pid});var p=r.data;if(!p)return;OX.sheet('<div class="fx-pf">'+fxAv({author_name:p.name,author_photo_path:p.photo_path},'big')+'<h2>'+E(p.name||'')+'</h2><p>'+E(p.title||p.role||'')+'</p>'+(p.bio?'<p class="fx-pf-b">'+E(p.bio)+'</p>':'')+'</div>',{title:'Profile'})}catch(e){}}
/* write a post: anyone on the team; everyone or team only; up to 4 photos or 1 short video */
function fxShrink(file){return new Promise(function(ok){if(!/^image\/(jpe?g|png|webp)$/i.test(file.type)||file.size<1.5e6)return ok(file);var img=new Image(),u=URL.createObjectURL(file);img.onload=function(){var m=2048,w=img.naturalWidth,h=img.naturalHeight,sc=Math.min(1,m/Math.max(w,h));var c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){ok(b?new File([b],file.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):file)},'image/jpeg',.86)};img.onerror=function(){ok(file)};img.src=u})}
function fxCompose(opt){opt=opt||{};var pf={};try{pf=OX.prof()||{}}catch(e){}var m=me()||{};var files=[];var team=OX.role==='team';var par=OX.role==='partner';var stu=OX.role==='student';var aud=stu?'students':'everyone';
 var d=document.createElement('div');d.className='fx-cpx';d.setAttribute('role','dialog');d.setAttribute('aria-label','New post');
 d.innerHTML='<div class="fx-cpx-top"><button type="button" class="fx-cpx-x">Cancel</button><button type="button" class="fx-cpx-go" disabled>Post</button></div>'
  +'<div class="fx-cpx-b"><div class="fx-cpx-r">'+fxAv({author_name:((pf.first_name||'')+' '+(pf.last_name||'')).trim(),author_photo_path:pf.photo_path})+'<div class="fx-cpx-m">'+(opt.group?'<div class="fx-cpx-grp">'+FXI.users+'<span>'+E(opt.groupName||'Community')+'</span></div>':'')+'<textarea maxlength="4000" placeholder="'+(opt.group?'Ask or share something with the community':'What’s happening?')+'" rows="3"></textarea><div class="fx-cp-pv"></div><p class="fx-cp-err" role="alert"></p></div></div></div>'
  +'<div class="fx-cpx-bot">'+(opt.group?'<div class="fx-cpx-aud">'+FXI.users+'<span>Members of '+E(opt.groupName||'this community')+' can see this</span></div>':(stu?'<div class="fx-cpx-aud">'+FXI.users+'<span>Students and the myORBUNI team can see this</span></div>':team||par?'<button type="button" class="fx-cpx-aud" data-aud>'+FXI.globe+'<span>Everyone can see this</span></button>':''))
  +'<div class="fx-cpx-tools">'+(team||par||stu?'<label class="fx-cp-pick" aria-label="Add photos or a video">'+FXI.img+'<input type="file" accept="image/*,video/mp4,video/quicktime,video/webm" multiple hidden></label>':'')+'<span class="fx-cp-n"></span></div></div>';
 document.body.appendChild(d);document.documentElement.style.overflow='hidden';requestAnimationFrame(function(){d.classList.add('on')});
 var ta=d.querySelector('textarea'),go=d.querySelector('.fx-cpx-go'),pv=d.querySelector('.fx-cp-pv'),err=d.querySelector('.fx-cp-err'),n=d.querySelector('.fx-cp-n'),bot=d.querySelector('.fx-cpx-bot');
 setTimeout(function(){try{ta.focus()}catch(e){}},250);
 var vv=window.visualViewport;function kb(){if(!vv)return;var off=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);bot.style.bottom=off+'px'}if(vv){vv.addEventListener('resize',kb);vv.addEventListener('scroll',kb)}
 function close(){d.classList.remove('on');document.documentElement.style.overflow='';if(vv){vv.removeEventListener('resize',kb);vv.removeEventListener('scroll',kb)}setTimeout(function(){d.remove()},280)}
 d.querySelector('.fx-cpx-x').onclick=function(){if((ta.value.trim()||files.length)&&!confirm('Discard this post?'))return;close()};
 function upd(){go.disabled=!((ta.value||'').trim()||files.length);n.textContent=ta.value.length>3500?String(4000-ta.value.length):'';ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,window.innerHeight*.5)+'px'}
 ta.addEventListener('input',upd);
 var ab=d.querySelector('[data-aud]');if(ab)ab.onclick=function(){var lim=par?'partners':'team';aud=aud==='everyone'?lim:'everyone';ab.innerHTML=(aud!=='everyone'?FXI.users:FXI.globe)+'<span>'+(aud==='team'?'Only the myORBUNI team can see this':aud==='partners'?'Only partners and the myORBUNI team can see this':'Everyone can see this')+'</span>'};
 function paint(){pv.innerHTML=files.map(function(f,i){var u=URL.createObjectURL(f);return '<div class="fx-cp-th">'+(/^video/.test(f.type)?'<video src="'+u+'" muted playsinline></video>':'<img src="'+u+'" alt="">')+'<button type="button" data-rm="'+i+'" aria-label="Remove">×</button></div>'}).join('');pv.className='fx-cp-pv n'+files.length;upd()}
 pv.onclick=function(e){var b=e.target.closest('[data-rm]');if(b){files.splice(Number(b.dataset.rm),1);paint()}};
 var fi=d.querySelector('input[type=file]');if(fi)fi.onchange=function(e){err.textContent='';var add=[].slice.call(e.target.files||[]);e.target.value='';
  var vid=add.filter(function(f){return /^video/.test(f.type)});if(vid.length){if(vid[0].size>8e6){err.textContent='That video is over 8 MB. Trim it shorter, then try again.';return}files=[vid[0]]}
  else{if(files.some(function(f){return /^video/.test(f.type)}))files=[];files=files.concat(add.filter(function(f){return /^image/.test(f.type)})).slice(0,4)}paint()};
 go.onclick=async function(){var body=(ta.value||'').trim();if(!body&&!files.length)return;go.disabled=true;go.textContent='Posting…';err.textContent='';
  try{var imgs=[];for(var i=0;i<files.length;i++){var f=await fxShrink(files[i]);var ext=(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5)||'jpg';var path='feed/'+m.id+'/'+Date.now()+'-'+i+'.'+ext;
    var up=await sb().storage.from('article-images').upload(path,f,{contentType:f.type||undefined,upsert:false});if(up.error)throw up.error;imgs.push(/^video/.test(f.type)?{src:path,type:'video',alt:''}:{src:path,alt:''})}
   var nm=((pf.first_name||'')+' '+(pf.last_name||'')).trim()||'Orbuni';
   var row={author_id:m.id,author_name:nm,author_title:team?(pf.job_title||'myORBUNI team'):OX.role==='partner'?'Partner':'Student',author_photo:null,pinned:false,title:null,body:body,images:imgs};
   if(opt.group){row.group_id=opt.group;row.audience='students'}else row.audience=aud;
   var r=await sb().from('feed_posts').insert(row);if(r.error)throw r.error;
   close();try{OX.toast('Posted')}catch(e){}if(typeof opt.done==='function')opt.done();else{FX.tab='latest';try{OX.refresh()}catch(e){}}}
  catch(e){go.disabled=false;go.textContent='Post';err.textContent=OX.err?OX.err(e):String(e.message||e)}};}
/* ===== Students: Feed = Latest · Communities (like X Communities) ===== */
var CM={groups:null,mine:{},cat:'all',q:''};var CMK={university:'Universities',city:'Cities',intake:'Intakes',topic:'Topics'};
async function commLoad(force){if(CM.groups&&!force)return;var r=await Promise.all([sb().from('community_groups').select('id,name,kind,description,member_count,slug').eq('archived',false).order('member_count',{ascending:false}).order('name').limit(300),sb().from('community_group_members').select('group_id').eq('profile_id',(me()||{}).id)]);
 CM.groups=r[0].data||[];CM.mine={};(r[1].data||[]).forEach(function(x){CM.mine[x.group_id]=1});}
function commTile(g,big){var nm=String(g.name||'?');var ini=nm.split(/\s+/).filter(function(w){return /^[A-Za-zÀ-ž]/.test(w)}).map(function(w){return w.charAt(0)}).join('').slice(0,2).toUpperCase()||nm.charAt(0);var hue=FXH[(nm.charCodeAt(0)+nm.length*3)%FXH.length];var uph=g.kind==='university'&&typeof xpPhoto==='function'?xpPhoto(nm):null;return '<span class="cm-tile'+(big?' big':'')+(uph?' ph':'')+'" style="--h:'+hue+'">'+E(ini)+(uph?'<img src="'+E(uph)+'" alt="" loading="lazy" onerror="this.parentNode.classList.remove(\'ph\');this.remove()">':'')+'</span>'}
function commRow(g){var on=!!CM.mine[g.id];return '<div class="cm-row" data-g="'+E(g.id)+'" role="button" tabindex="0">'+commTile(g)+'<div class="cm-t"><b>'+E(g.name)+'</b><small>'+E(CMK[g.kind]||'Community')+' · '+(fxNum(g.member_count||0)||'0')+(g.member_count===1?' member':' members')+'</small>'+(g.description?'<span>'+E(g.description)+'</span>':'')+'</div><button type="button" class="cm-join'+(on?' on':'')+'" data-join="'+E(g.id)+'">'+(on?'Joined':'Join')+'</button></div>'}
async function commHome(pane){pane.innerHTML=orbSk(7);try{await commLoad(true)}catch(e){pane.innerHTML='<div class="fx-empty"><b>Communities did not load</b><span>Try again in a moment.</span></div>';return}
 function draw(){var mine=CM.groups.filter(function(g){return CM.mine[g.id]});var q=CM.q.trim().toLowerCase();var list=CM.groups.filter(function(g){return (CM.cat==='all'||g.kind===CM.cat)&&(!q||(g.name+' '+(g.description||'')).toLowerCase().indexOf(q)>=0)});
  pane.innerHTML='<div class="cm"><label class="cm-q">'+FXI.search+'<input type="search" placeholder="Search communities" value="'+E(CM.q)+'"></label>'
   +(mine.length&&!q?'<h3 class="cm-h">Your communities</h3>'+mine.map(commRow).join(''):'')
   +'<div class="cm-chips" role="tablist">'+[['all','All']].concat(Object.keys(CMK).map(function(k){return [k,CMK[k]]})).map(function(c){return '<button type="button" data-cat="'+c[0]+'" class="'+(CM.cat===c[0]?'on':'')+'">'+c[1]+'</button>'}).join('')+'</div>'
   +'<h3 class="cm-h">'+(q?'Results':'Explore')+'</h3>'+(list.length?list.map(commRow).join(''):'<p class="fx-rp-e">No community matches that.</p>')+'</div>';
  var qi=pane.querySelector('.cm-q input');qi.oninput=function(){CM.q=qi.value;var pos=qi.selectionStart;draw();var nq=pane.querySelector('.cm-q input');nq.focus();try{nq.setSelectionRange(pos,pos)}catch(e){}};}
 draw();
 pane.onclick=async function(e){var t=e.target;var c=t.closest('[data-cat]');if(c){CM.cat=c.dataset.cat;draw();return}var j=t.closest('[data-join]');if(j){await commToggle(j.dataset.join,j);return}var r=t.closest('[data-g]');if(r)commOpen(r.dataset.g)};}
async function commToggle(id,btn){var on=!!CM.mine[id];var uid=(me()||{}).id;var g=(CM.groups||[]).filter(function(x){return x.id===id})[0];
 if(btn){btn.disabled=true}var r=on?await sb().from('community_group_members').delete().eq('group_id',id).eq('profile_id',uid):await sb().from('community_group_members').insert({group_id:id,profile_id:uid});if(btn)btn.disabled=false;
 if(r.error&&!/duplicate/i.test(r.error.message||'')){try{OX.toast(OX.err(r.error),true)}catch(e){}return on}
 if(on)delete CM.mine[id];else CM.mine[id]=1;if(g)g.member_count=Math.max(0,(g.member_count||0)+(on?-1:1));
 document.querySelectorAll('[data-join="'+id+'"]').forEach(function(b){b.classList.toggle('on',!on);b.textContent=!on?'Joined':'Join'});try{OX.toast(on?'You left '+(g?g.name:'the community'):'You joined '+(g?g.name:'the community'))}catch(e){}return !on;}
async function commOpen(id){await commLoad();var g=(CM.groups||[]).filter(function(x){return x.id===id})[0];if(!g)return;var c=OX.push(g.name,'');if(!c)return;
 function head(){var on=!!CM.mine[id];return '<div class="cm-head">'+commTile(g,true)+'<h2>'+E(g.name)+'</h2>'+(g.description?'<p>'+E(g.description)+'</p>':'')+'<div class="cm-meta">'+FXI.users+'<span>'+(fxNum(g.member_count||0)||'0')+(g.member_count===1?' member':' members')+' · '+E(CMK[g.kind]||'Community')+'</span></div><button type="button" class="cm-join big'+(on?' on':'')+'" data-join="'+E(g.id)+'">'+(on?'Joined':'Join')+'</button></div>'}
 c.innerHTML=head()+'<div class="cm-posts"></div>';var pane=c.querySelector('.cm-posts');
 c.querySelector('.cm-head').onclick=async function(e){var j=e.target.closest('[data-join]');if(!j)return;await commToggle(id,j);mount()};
 function mount(){FX.tab='group:'+id;fxMount(pane,CM.mine[id]?{group:id,groupName:g.name,done:function(){mount()}}:null)}mount();}
async function stFeed(focus){var c=OX.push('Feed','');if(!c)return;var tab=focus==='communities'?'communities':'latest';
 c.innerHTML='<div class="fx-tabs st" role="tablist"><button type="button" role="tab" data-t="latest"><span>Latest</span></button><button type="button" role="tab" data-t="communities"><span>Communities</span></button></div><div class="st-pane"></div>';
 var pane=c.querySelector('.st-pane');
 function show(t){tab=t;c.querySelectorAll('.fx-tabs [data-t]').forEach(function(b){var on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  if(t==='latest'){FX.tab='latest';fxMount(pane,{student:true});if(focus&&focus!=='communities'){var tries=0;var iv=setInterval(function(){var a=pane.querySelector('.fx-post[data-id="'+focus+'"]');if(a||++tries>20){clearInterval(iv);if(a)a.scrollIntoView({block:'start',behavior:'smooth'})}},250)}}
  else{clearInterval(FX.poll);pane.className='st-pane';commHome(pane)}}
 c.querySelector('.fx-tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(b&&b.dataset.t!==tab)show(b.dataset.t)};show(tab);fxSwipe(pane,function(dir){var nt=dir<0&&tab==='latest'?'communities':dir>0&&tab==='communities'?'latest':null;if(nt){pane.classList.remove('sw-l','sw-r');void pane.offsetWidth;pane.classList.add(dir<0?'sw-l':'sw-r');show(nt)}});}
/* swipe left or right on a feed to move between its tabs */
function fxSwipe(el,cb){var x0=null,y0=0,t0=0;el.addEventListener('touchstart',function(e){if(e.touches.length!==1)return;var t=e.touches[0];if(e.target.closest('input,textarea,.fx-media,.cm-chips,.xp-tabs,video'))return;x0=t.clientX;y0=t.clientY;t0=Date.now()},{passive:true});el.addEventListener('touchend',function(e){if(x0==null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8&&Date.now()-t0<600)cb(dx<0?-1:1)},{passive:true})}
function hookStudentFeed(){try{if(!window.OCS||!window.OX||OX.role!=='student'||OCS.__fx)return;OCS.__fx=1;OCS.post=function(id){stFeed(id)};OCS.all=function(){stFeed()};window.OCF=stFeed;}catch(e){}}
/* ===== Profile like iOS Settings: grouped rows, tap a row to change it ===== */
var PFX=[["About you",[["first_name","First name","p"],["last_name","Last name","p"],["phone","Phone","p","tel"],["whatsapp","WhatsApp","p","tel"],["date_of_birth","Date of birth","d","date"],["place_of_birth","Place of birth","d"],["country_of_birth","Country of birth","d"],["nationality","Nationality","d"],["mother_name","Mother’s name","d"],["father_name","Father’s name","d"],["address_line","Address","d"],["city","City","d"],["country","Country","d"]]],
 ["Passport",[["passport_number","Passport number","d"],["passport_issue_date","Issue date","d","date"],["passport_expiry","Expiry date","d","date"]]],
 ["Education",[["level_of_study","Level you want to study","d"],["highest_qualification","Highest qualification","d"],["institution_attended","School or university","d"],["year_completed","Year completed","d","number"],["grade_or_cgpa","Grade or CGPA","d"],["english_proficiency","English test","d"],["english_score","English score","d"]]],
 ["Plans",[["field_of_interest","Field of interest","d"],["intake_preference","Preferred intake","d"],["budget_usd","Yearly budget (USD)","d","number"],["sponsor","Who pays","d"]]],
 ["Emergency contact",[["emergency_name","Name","d"],["emergency_phone","Phone","d","tel"],["emergency_relation","Relationship","d"]]]];
function pfVal(f,v){if(v==null||v==='')return '';if(f[3]==='date'){try{return new Date(String(v).slice(0,10)+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}catch(e){return v}}if(f[0]==='budget_usd')return fmoney(Number(v));return String(v)}
async function profileX(){try{OX.closeSheet(true)}catch(e){}var c=OX.push('Profile',OX.skel?OX.skel(6):'');if(!c)return;var p=OX.prof()||{};
 var r=await sb().from('student_details').select('*').eq('profile_id',(me()||{}).id).maybeSingle();var d=r.data||{};
 var all=[],done=0,pct=0;PFX.forEach(function(g){g[1].forEach(function(f){all.push(f)})});
 function count(){done=0;all.forEach(function(x){var vv=x[2]==='p'?p[x[0]]:d[x[0]];if(vv!=null&&vv!=='')done++});pct=Math.round(done/all.length*100)}count();
 function draw(){c.innerHTML='<div class="pf"><div class="pf-top"><button type="button" class="pf-ph" aria-label="Change photo">'+OX.face(OX.name(p),p.photo_path,'lg')+'</button><h2>'+E(OX.name(p))+'</h2><p>'+E(p.email||'')+'</p><button type="button" class="pf-chg">Change photo</button></div>'
  +'<div class="pf-g"><div class="pf-r pf-prog"><span>Profile complete</span><em>'+pct+'%</em></div><div class="pf-bar"><i style="width:'+pct+'%"></i></div></div><p class="pf-note">Your counsellor uses these details on your applications. Tap a row to change it.</p>'
  +PFX.map(function(g){return '<h3 class="pf-h">'+E(g[0])+'</h3><div class="pf-g">'+g[1].map(function(f){var v=f[2]==='p'?p[f[0]]:d[f[0]];var t=pfVal(f,v);return '<button type="button" class="pf-r" data-k="'+f[0]+'"><span>'+E(f[1])+'</span><em class="'+(t?'':'add')+'">'+E(t||'Add')+'</em>'+FXI.chev+'</button>'}).join('')+'</div>'}).join('')
  +'<h3 class="pf-h">Account</h3><div class="pf-g"><button type="button" class="pf-r" data-go="privacy"><span>Privacy and access</span><em></em>'+FXI.chev+'</button><button type="button" class="pf-r" data-go="services"><span>Services and payments</span><em></em>'+FXI.chev+'</button></div></div>';}
 draw();
 c.onclick=function(e){var t=e.target;if(t.closest('.pf-ph,.pf-chg')){try{changeMyPhoto()}catch(_){}return}var g=t.closest('[data-go]');if(g){if(g.dataset.go==='privacy'){try{OXS.privacy()}catch(_){}}else{try{OXS.packages()}catch(_){}}return}
  var row=t.closest('.pf-r[data-k]');if(!row)return;if(/^passport_/.test(row.dataset.k)&&OXS.identity){OXS.identity({done:function(){try{OX.popTop()}catch(_){}setTimeout(profileX,60)}});return}var f=all.filter(function(x){return x[0]===row.dataset.k})[0];if(!f)return;var cur=f[2]==='p'?p[f[0]]:d[f[0]];
  OX.sheet('<div class="pf-ed"><label class="pf-ed-l">'+E(f[1])+'</label><input class="pf-ed-in" type="'+(f[3]||'text')+'" value="'+E(cur==null?'':cur)+'" '+(f[3]==='tel'?'inputmode="tel" autocomplete="tel"':'')+(f[0]==='first_name'?' autocomplete="given-name"':f[0]==='last_name'?' autocomplete="family-name"':'')+'><p class="pf-ed-err" role="alert"></p><button type="button" class="oc-btn gold pf-ed-go">Save</button></div>',{title:f[1]});
  var root=document.querySelector('#ox-sheet .pf-ed');if(!root)return;var inp=root.querySelector('.pf-ed-in'),go=root.querySelector('.pf-ed-go'),er=root.querySelector('.pf-ed-err');setTimeout(function(){try{inp.focus()}catch(_){}},250);
  inp.addEventListener('keydown',function(ev){if(ev.key==='Enter')go.click()});
  go.onclick=async function(){var v=(inp.value||'').trim();if(/^(first|last)_name$/.test(f[0])&&!v){er.textContent='Please add your '+f[1].toLowerCase()+'.';return}go.disabled=true;go.textContent='Saving…';
   var val=v===''?null:(f[3]==='number'?Number(v):v);var res;if(f[2]==='p'){var o={};o[f[0]]=val===null&&/^(first|last)_name$/.test(f[0])?'':val;res=await sb().from('profiles').update(o).eq('id',(me()||{}).id);if(!res.error){p[f[0]]=o[f[0]];try{Object.assign(OX.prof(),o)}catch(_){}}}
   else{var o2={profile_id:(me()||{}).id};o2[f[0]]=val;res=await sb().from('student_details').upsert(o2,{onConflict:'profile_id'});if(!res.error)d[f[0]]=val;}
   if(res.error){go.disabled=false;go.textContent='Save';er.textContent=OX.err?OX.err(res.error):res.error.message;return}
   OX.closeSheet();count();draw();try{OX.toast('Saved')}catch(_){}};};}
function hookProfileX(){try{if(!window.OXS||!window.OX||OX.role!=='student'||OXS.__pfx)return;OXS.__pfx=1;OXS.profile=profileX;}catch(e){}}
/* ===== Students: Search is a full Explore page, like X: search bar, tabs, a big story at the top, then rows with pictures.
   Tabs: For you · Universities · Programmes · Scholarships · Housing · Guides. Typing shows live results. */
var XP={tab:'foryou',data:null};var XPF="u001-yasar-university,u002-istanbul-nisantasi-university,u003-beykoz-university,u004-turkish-aeronautical-association-u,u005-synergy-university,u006-ibn-haldun-university,u007-cyprus-aydin-university,u008-istanbul-bilgi-university,u009-istanbul-atlas-university,u010-istanbul-galata-university,u011-istanbul-medipol-university,u012-istanbul-uskudar-university,u013-ostim-technical-university,u014-istanbul-okan-university,u015-istanbul-health-and-technology-uni,u016-kadir-has-university,u017-ted-university,u018-istanbul-kultur-university,u019-istanbul-sabahattin-zaim-universit,u020-i-stanbul-beykent-university,u021-istanbul-aydin-university,u022-alanya-university,u023-altinbas-university,u024-avrasya-university,u025-isik-university,u026-grozny-state-oil-technical-univers,u027-biruni-university,u028-istinye-university,u029-mersin-toros-university,u030-istanbul-commerce-university,u031-antalya-bilim-university,u032-istanbul-gelisim-university,u033-lokman-hekim-university,u034-bahcesehir-university,u035-tobb-etu-university-of-economics-t,u036-sabanci-university,u037-halic-university,u038-istanbul-kent-university,u039-ozyegin-university,u040-gisma-university-of-applied-scienc,u041-acibadem-university,u042-yeditepe-university,u043-atilim-university,u044-constructor-university,u045-nova-university-lisbon,u046-istanbul-arel-university,u047-coventry-university,u048-plekhanov-university,u049-ankara-medipol-university".split(",");
function xpSlug(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,35)}
window.__ocXpPhoto=function(n){return xpPhoto(n)};function xpPhoto(name,kind){var s=xpSlug(name);var f=XPF.filter(function(x){return x.replace(/^u\d+-/,'')===s})[0];return f?'/photos/'+f+'/01-'+(kind||'thumb')+'.webp':null}
var XPS=[['Medicine','medicine'],['Dentistry','dent'],['Pharmacy','pharm'],['Nursing','nurs'],['Computer engineering','computer'],['Software engineering','software'],['Business','business'],['Law','law'],['Architecture','architect'],['Psychology','psycholog'],['Civil engineering','civil'],['Aviation','aviation'],['International relations','international relations'],['Economics','economics'],['Graphic design','design']];
async function xpLoad(){if(XP.data)return XP.data;var q=await Promise.all([sb().from('universities').select('id,name,city,country').eq('active',true).order('name'),sb().from('programme_search').select('university_id,course').limit(5000),sb().from('scholarship_offers').select('*').order('sort'),sb().from('housing_listings_public').select('id,name,gender,city,district,image_path,room_types').limit(60),sb().from('articles').select('id,slug,category,title,dek,read_minutes,image_path').eq('published',true).order('sort'),sb().rpc('feed_for_you',{p_mode:'latest',p_offset:0,p_limit:8})]);
 var progs=q[1].data||[];var byU={};progs.forEach(function(p){byU[p.university_id]=(byU[p.university_id]||0)+1});
 var subj=XPS.map(function(s){var n=progs.filter(function(p){return String(p.course||'').toLowerCase().indexOf(s[1])>=0}).length;return {label:s[0],q:s[1],n:n}}).filter(function(s){return s.n>0}).sort(function(a,b){return b.n-a.n});
 var unis=(q[0].data||[]).map(function(u){u.n=byU[u.id]||0;return u}).sort(function(a,b){return b.n-a.n});
 XP.data={unis:unis,subj:subj,sch:q[2].data||[],homes:q[3].data||[],arts:q[4].data||[],posts:(q[5].data||[]),total:progs.length};return XP.data;}
function xpRow(o){return '<button type="button" class="xp-row" '+o.attr+'><div class="xp-rt">'+(o.kick?'<small>'+o.kick+'</small>':'')+'<b>'+E(o.title)+'</b>'+(o.meta?'<span>'+o.meta+'</span>':'')+'</div>'+(o.img?'<span class="xp-th"><img src="'+E(o.img)+'" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'none\');this.remove()"></span>':(o.ico?'<span class="xp-th ico">'+o.ico+'</span>':''))+'</button>'}
function xpPostImg(p){var m=(p.images||[]).filter(function(x){return x&&x.src})[0];return m?fxSrc(m.type==='video'&&m.poster?m.poster:m.src):null}
function xpPane(t){var D=XP.data;var h='';
 if(t==='foryou'){var hero=D.posts.filter(function(p){return xpPostImg(p)})[0];
  if(hero)h+='<button type="button" class="xp-hero" data-post="'+E(hero.id)+'"><img src="'+E(xpPostImg(hero))+'" alt=""><div class="xp-hero-t"><b>'+E(hero.title||String(hero.body||'').slice(0,80))+'</b><span>From myORBUNI · '+E(fxAgo(hero.created_at))+'</span></div></button>';
  h+='<h3 class="xp-h">Today on myORBUNI</h3>'+D.posts.filter(function(p){return p!==hero}).slice(0,4).map(function(p){return xpRow({attr:'data-post="'+E(p.id)+'"',title:p.title||String(p.body||'').slice(0,90),meta:'<i class="xp-avs">'+fxAv(p)+'</i>'+E(fxAgo(p.created_at))+' · '+(p.group_name?E(p.group_name):'From myORBUNI')+(p.like_count?' · '+fxNum(p.like_count)+' likes':''),img:xpPostImg(p)})}).join('');
  h+='<h3 class="xp-h">Trending programmes</h3>'+D.subj.slice(0,6).map(function(s,i){return xpRow({attr:'data-cat="'+E(s.label)+'" data-q="'+E(s.q)+'"',kick:(i+1)+' · Trending in Türkiye',title:s.label,meta:fxNum(s.n)+(s.n==1?' programme':' programmes')})}).join('');
  h+='<h3 class="xp-h">Popular universities</h3>'+D.unis.slice(0,5).map(function(u){return xpRow({attr:'data-uni="'+u.id+'"',title:u.name,meta:E((u.city||'')+(u.country?', '+u.country:''))+' · '+u.n+(u.n==1?' programme':' programmes'),img:xpPhoto(u.name)})}).join('');
  if(D.homes.length)h+='<h3 class="xp-h">Student housing</h3>'+D.homes.slice(0,3).map(function(x){return xpRow({attr:'data-home="'+x.id+'"',title:x.name,meta:E((x.district||'')+' · '+(x.city||'Istanbul')),img:x.image_path})}).join('');
  if(D.arts.length)h+='<h3 class="xp-h">Guides</h3>'+D.arts.slice(0,3).map(function(a){return xpRow({attr:'data-art="'+a.id+'"',kick:E(a.category||'Guide'),title:a.title,meta:(a.read_minutes||5)+' min read',ico:FXI.doc})}).join('');}
 else if(t==='unis')h+=D.unis.map(function(u){return xpRow({attr:'data-uni="'+u.id+'"',title:u.name,meta:E((u.city||'')+(u.country?', '+u.country:''))+' · '+u.n+(u.n==1?' programme':' programmes'),img:xpPhoto(u.name)})}).join('');
 else if(t==='progs')h+='<p class="xp-sub">'+fxNum(D.total)+' programmes at '+D.unis.length+' universities</p>'+D.subj.map(function(s,i){return xpRow({attr:'data-cat="'+E(s.label)+'" data-q="'+E(s.q)+'"',kick:(i+1)+' · Trending',title:s.label,meta:fxNum(s.n)+(s.n==1?' programme':' programmes')})}).join('');
 else if(t==='sch')h+=(D.sch.length?D.sch.map(function(s){return xpRow({attr:'data-sch="'+s.id+'"',kick:s.places?E(s.places)+' places left':'Scholarship',title:(s.programme||'')+' · '+(s.university||''),meta:E([s.level,s.language,s.total_price?fmoney(Number(s.total_price)):''].filter(Boolean).join(' · ')),img:xpPhoto(s.university)})}).join(''):'<p class="xp-sub">New scholarship places appear here first.</p>');
 else if(t==='homes')h+=D.homes.map(function(x){return xpRow({attr:'data-home="'+x.id+'"',kick:E(x.gender==='female'?'Women':x.gender==='male'?'Men':'Mixed'),title:x.name,meta:E((x.district||'')+' · '+(x.city||'Istanbul')),img:x.image_path})}).join('');
 else if(t==='arts')h+=D.arts.map(function(a){return xpRow({attr:'data-art="'+a.id+'"',kick:E(a.category||'Guide'),title:a.title,meta:(a.read_minutes||5)+' min read'+(a.dek?' · '+E(a.dek):''),ico:FXI.doc})}).join('');
 return h;}
function xpResults(q){var D=XP.data;q=q.toLowerCase();var m=function(s){return String(s||'').toLowerCase().indexOf(q)>=0};
 var u=D.unis.filter(function(x){return m(x.name)||m(x.city)}).slice(0,6),s=D.subj.filter(function(x){return m(x.label)}).slice(0,5),h=D.homes.filter(function(x){return m(x.name)||m(x.district)}).slice(0,4),a=D.arts.filter(function(x){return m(x.title)||m(x.category)}).slice(0,4);
 var out='';if(s.length)out+='<h3 class="xp-h">Programmes</h3>'+s.map(function(x){return xpRow({attr:'data-cat="'+E(x.label)+'" data-q="'+E(x.q)+'"',title:x.label,meta:fxNum(x.n)+(x.n==1?' programme':' programmes')})}).join('');
 out+='<button type="button" class="xp-row xp-all" data-cat="'+E(q)+'" data-q="'+E(q)+'"><div class="xp-rt"><b>Search programmes for “'+E(q)+'”</b></div><span class="xp-th ico">'+FXI.search+'</span></button>';
 if(u.length)out+='<h3 class="xp-h">Universities</h3>'+u.map(function(x){return xpRow({attr:'data-uni="'+x.id+'"',title:x.name,meta:E(x.city||'')+' · '+x.n+(x.n==1?' programme':' programmes'),img:xpPhoto(x.name)})}).join('');
 if(h.length)out+='<h3 class="xp-h">Housing</h3>'+h.map(function(x){return xpRow({attr:'data-home="'+x.id+'"',title:x.name,meta:E(x.district||''),img:x.image_path})}).join('');
 if(a.length)out+='<h3 class="xp-h">Guides</h3>'+a.map(function(x){return xpRow({attr:'data-art="'+x.id+'"',title:x.title,meta:E(x.category||''),ico:FXI.doc})}).join('');
 return out;}
async function exploreX(c){try{OX.el.classList.remove('tv-onhero')}catch(e){}var pf={};try{pf=OX.prof()||{}}catch(e){}
 var T=[['foryou','For you'],['unis','Universities'],['progs','Programmes'],['sch','Scholarships'],['homes','Housing'],['arts','Guides']];
 c.innerHTML='<div class="xp"><div class="xp-top"><button type="button" class="xp-me" aria-label="Profile">'+fxAv({author_name:OX.name?OX.name(pf):'',author_photo_path:pf.photo_path})+'</button><label class="xp-q">'+FXI.search+'<input type="search" placeholder="Search myORBUNI" enterkeyhint="search"></label><button type="button" class="xp-set" aria-label="Settings">'+FXI.gear+'</button></div>'
  +'<div class="xp-tabs" role="tablist">'+T.map(function(t){return '<button type="button" role="tab" data-t="'+t[0]+'" class="'+(XP.tab===t[0]?'on':'')+'"><span>'+t[1]+'</span></button>'}).join('')+'</div><div class="xp-body">'+orbSk(7)+'</div></div>';
 var body=c.querySelector('.xp-body'),inp=c.querySelector('.xp-q input');
 try{await xpLoad()}catch(e){body.innerHTML='<div class="fx-empty"><b>Search did not load</b><span>Try again in a moment.</span></div>';return}
 function paint(){body.innerHTML=xpPane(XP.tab)}paint();
 var tq=null;inp.oninput=function(){clearTimeout(tq);tq=setTimeout(function(){var v=inp.value.trim();c.querySelector('.xp-tabs').hidden=!!v;body.innerHTML=v?xpResults(v):xpPane(XP.tab)},180)};
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&inp.value.trim()){try{OXS.cat(inp.value.trim(),inp.value.trim())}catch(_){}}});
 c.querySelector('.xp-tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;XP.tab=b.dataset.t;c.querySelectorAll('.xp-tabs button').forEach(function(x){x.classList.toggle('on',x===b)});b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});paint();window.scrollTo(0,0)};
 c.querySelector('.xp-me').onclick=function(){try{OXS.profile()}catch(_){}};c.querySelector('.xp-set').onclick=function(){try{OXS.profile()}catch(_){}};
 body.onclick=function(e){var t=e.target;var x;
  if((x=t.closest('[data-post]'))){try{stFeed(x.dataset.post)}catch(_){}return}
  if((x=t.closest('[data-uni]'))){try{OXS.uni(Number(x.dataset.uni))}catch(_){}return}
  if((x=t.closest('[data-cat]'))){try{OXS.cat(x.dataset.cat,x.dataset.q)}catch(_){}return}
  if((x=t.closest('[data-sch]'))){try{OXS.sch(x.dataset.sch)}catch(_){}return}
  if((x=t.closest('[data-home]'))){try{OCS.home(Number(x.dataset.home))}catch(_){}return}
  if((x=t.closest('[data-art]'))){xpArticle(x.dataset.art);return}};}
async function xpArticle(id){var r=await sb().from('articles').select('title,category,read_minutes,body,dek').eq('id',id).maybeSingle();var a=r.data;if(!a)return;var c=OX.push(a.category||'Guide','');if(!c)return;
 var body=String(a.body||'');var html=/<\w+[^>]*>/.test(body)?body.replace(/<script[\s\S]*?<\/script>/gi,''):fxBody(body);
 c.innerHTML='<article class="xp-art"><small>'+E(a.category||'Guide')+' · '+(a.read_minutes||5)+' min read</small><h1>'+E(a.title)+'</h1>'+(a.dek?'<p class="xp-dek">'+E(a.dek)+'</p>':'')+'<div class="xp-art-b">'+html+'</div></article>';}
function hookExplore(){try{if(!window.OX||OX.role!=='student'||!OX.R||!OX.R.byId||!OX.R.byId.search)return;var s=OX.R.byId.search;if(s.__xp)return;s.__xp=1;s.noHead=true;s.render=function(b){return exploreX(b)};if(OX.cur==='search')OX.refresh();}catch(e){}}
/* ===== Analytics like X: Overview · Content · Audience, 7D/2W/4W/3M/1Y, metric picker over a blue bar chart, cards with change vs the period before, top posts ===== */
var AXM=[['views','Impressions','How many times posts were seen'],['er','Engagement rate','Engagements divided by impressions'],['eng','Engagements','Likes, replies and reposts together'],['likes','Likes'],['replies','Replies'],['reposts','Reposts'],['posts','Posts','New posts from the team'],['signups','New students','Student accounts created'],['joins','Community joins','People who joined a community']];
var AXR=[['7','7D'],['14','2W'],['28','4W'],['90','3M'],['365','1Y']];
var AX={days:'28',metric:'views',tab:'overview',data:{},sort:'views'};
function axNum(n,k){if(k==='er')return (n*100).toFixed(n&&n<.1?1:0)+'%';n=Number(n||0);return n>=1e4?fxNum(n):n.toLocaleString()}
function axSum(d,k){if(k==='eng')return axSum(d,'likes')+axSum(d,'replies')+axSum(d,'reposts');if(k==='er'){var v=axSum(d,'views');return v?axSum(d,'eng')/v:0}return d.reduce(function(s,x){return s+Number(x[k]||0)},0)}
function axPrev(p,k){p=p||{};if(k==='eng')return (p.likes||0)+(p.replies||0)+(p.reposts||0);if(k==='er')return p.views?((p.likes||0)+(p.replies||0)+(p.reposts||0))/p.views:0;return Number(p[k]||0)}
var AXA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
function axChg(cur,prev){if(!prev&&!cur)return '<span class="ax-chg">0%</span>';if(!prev)return '<span class="ax-chg up">'+AXA+'New</span>';var p=Math.round((cur-prev)/prev*100);return '<span class="ax-chg'+(p>0?' up':p<0?' dn':'')+'">'+(p>0?AXA:p<0?'<i class="ax-flip">'+AXA+'</i>':'')+Math.abs(p)+'%</span>'}
function axVal(x,k){if(k==='eng')return (x.likes||0)+(x.replies||0)+(x.reposts||0);if(k==='er'){var e=(x.likes||0)+(x.replies||0)+(x.reposts||0);return x.views?e/x.views:0}return Number(x[k]||0)}
/* daily rows into bars: days for up to 4W, weeks for 3M, months for 1Y */
function axBuckets(daily,days){var mode=days>120?'m':days>31?'w':'d',out=[],cur=null;daily.forEach(function(x){var dt=new Date(x.d+'T12:00:00');var key=mode==='d'?x.d:mode==='w'?Math.floor((dt-new Date(daily[0].d+'T12:00:00'))/6048e5):dt.getFullYear()+'-'+dt.getMonth();
  if(!cur||cur.key!==key){cur={key:key,start:dt,end:dt,views:0,likes:0,replies:0,reposts:0,posts:0,signups:0,joins:0};out.push(cur)}cur.end=dt;['views','likes','replies','reposts','posts','signups','joins'].forEach(function(k){cur[k]+=Number(x[k]||0)})});
 out.forEach(function(b){var o={day:'numeric',month:'short'};b.l=mode==='m'?b.start.toLocaleDateString(undefined,{month:'short'}):b.start.toLocaleDateString(undefined,o);b.tip=mode==='d'?b.start.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'}):mode==='w'?b.start.toLocaleDateString(undefined,o)+' – '+b.end.toLocaleDateString(undefined,o):b.start.toLocaleDateString(undefined,{month:'long',year:'numeric'})});return out}
function axNice(m){if(m<=0)return 4;var q=m/4,p=Math.pow(10,Math.floor(Math.log10(q))),s=[1,2,2.5,5,10];for(var i=0;i<s.length;i++)if(s[i]*p>=q)return s[i]*p*4;return 40*p}
function axChart(b,k){if(!b.length)return '';var vals=b.map(function(x){return axVal(x,k)}),mx=Math.max.apply(null,vals),top=k==='er'?Math.max(.04,Math.ceil(mx*25)/25||.04):axNice(mx);if(k!=='er'&&top<4)top=4;
 var grid=[1,.75,.5,.25,0].map(function(f){return '<div class="ax-gl" style="bottom:'+(f*100)+'%"><span>'+(k==='er'?Math.round(top*f*100)+'%':fxNum(Math.round(top*f))||'0')+'</span></div>'}).join('');
 var step=Math.max(1,Math.ceil(b.length/5));
 return '<div class="ax-chart" role="img" aria-label="'+E(AXM.filter(function(m){return m[0]===k})[0][1])+' over time"><div class="ax-plot">'+grid+'<div class="ax-bars'+(b.length>20?' thin':'')+'">'+b.map(function(x,i){var v=vals[i];return '<button type="button" class="ax-bar" data-i="'+i+'" style="--h:'+(top?Math.max(v?1.5:0,v/top*100):0)+'%" aria-label="'+E(x.tip)+': '+E(axNum(v,k))+'"><i></i></button>'}).join('')+'</div></div>'
  +'<div class="ax-xl">'+b.map(function(x,i){return '<span>'+(i%step===0?E(x.l):'')+'</span>'}).join('')+'</div><div class="ax-tip" hidden></div></div>'}
function axCards(D){var d=D.daily||[];return '<div class="ax-cards">'+AXM.map(function(m){var cur=axSum(d,m[0]),pv=axPrev(D.prev,m[0]);return '<button type="button" class="ax-card'+(AX.metric===m[0]?' on':'')+'" data-m="'+m[0]+'"><span class="ax-cl">'+E(m[1])+'</span><b>'+axNum(cur,m[0])+'</b>'+axChg(cur,pv)+'</button>'}).join('')+'</div>'}
function axOverview(D){var d=D.daily||[],m=AXM.filter(function(x){return x[0]===AX.metric})[0],cur=axSum(d,m[0]),pv=axPrev(D.prev,m[0]);
 return '<button type="button" class="ax-pick" aria-haspopup="listbox"><span>'+E(m[1])+'</span>'+FXI.chev+'</button><div class="ax-big"><b>'+axNum(cur,m[0])+'</b>'+axChg(cur,pv)+'</div><p class="ax-vs">vs the '+E(AXR.filter(function(r){return r[0]===AX.days})[0][1].replace('D',' days').replace('W',' weeks').replace('M',' months').replace('1Y','year'))+' before</p>'
  +axChart(axBuckets(d,Number(AX.days)),m[0])+'<h3 class="ax-h">Your numbers</h3>'+axCards(D)
  +'<h3 class="ax-h">Top post</h3>'+((D.top||[])[0]?axPost(D.top[0],0):'<p class="ax-none">No posts in this period yet.</p>')}
function axPost(p,i){var img=(p.images||[])[0];var src=img?fxSrc(img.src||img.url||img.path||img):'';var t=p.title||p.body||'';
 return '<article class="ax-post" data-p="'+E(p.id)+'" style="--i:'+i+'">'+fxAv(p,'ax-av')+'<div class="ax-pb"><p class="ax-pt"><b>'+E(p.author_name||'Orbuni')+'</b><time> · '+E(fxAgo(p.created_at))+'</time></p><p class="ax-px">'+E(t).slice(0,200)+'</p>'
  +'<div class="ax-pm"><span>'+FXI.views+'<b>'+axNum(p.views)+'</b></span><span>'+FXI.like+'<b>'+axNum(p.likes)+'</b></span><span>'+FXI.reply+'<b>'+axNum(p.replies)+'</b></span><span>'+FXI.repost+'<b>'+axNum(p.reposts)+'</b></span></div></div>'+(src?'<img class="ax-th" src="'+E(src)+'" alt="" loading="lazy">':'')+'</article>'}
function axContent(D){var t=(D.top||[]).slice().sort(function(a,b){return (b[AX.sort]||0)-(a[AX.sort]||0)});
 return '<div class="ax-sort" role="radiogroup">'+[['views','Impressions'],['likes','Likes'],['replies','Replies'],['reposts','Reposts']].map(function(s){return '<button type="button" data-s="'+s[0]+'" class="'+(AX.sort===s[0]?'on':'')+'">'+s[1]+'</button>'}).join('')+'</div>'
  +(t.length?t.map(axPost).join(''):'<p class="ax-none">No posts in this period yet.</p>')+'<p class="ax-foot">Counts are for the period you picked. Tap a post to open it.</p>'}
function axAudience(D){var a=D.audience||{},mem=D.members||{},tot=Object.keys(a).reduce(function(s,k){return s+a[k]},0);var lab={student:'Students',admin:'Team',staff:'Team',team:'Team',partner:'Partners',other:'Others'};
 var merged={};Object.keys(a).forEach(function(k){var l=lab[k]||k;merged[l]=(merged[l]||0)+a[k]});var rows=Object.keys(merged).sort(function(x,y){return merged[y]-merged[x]});
 var ms={};Object.keys(mem).forEach(function(k){var l=lab[k]||k;ms[l]=(ms[l]||0)+mem[k]});var d=D.daily||[];
 return '<h3 class="ax-h">Who saw your posts</h3>'+(rows.length?'<div class="ax-aud">'+rows.map(function(k){var p=tot?Math.round(merged[k]/tot*100):0;return '<div class="ax-ar"><div class="ax-at"><span>'+E(k)+'</span><b>'+p+'%</b></div><div class="ax-ab"><i style="width:'+p+'%"></i></div></div>'}).join('')+'</div>':'<p class="ax-none">Nobody has seen a post in this period yet.</p>')
  +(D.own?'<p class="ax-foot">These are the numbers of your own posts.</p>':'<h3 class="ax-h">People on myORBUNI</h3><div class="ax-cards three">'+['Students','Team','Partners'].map(function(k){return '<div class="ax-card"><span class="ax-cl">'+k+'</span><b>'+axNum(ms[k]||0)+'</b></div>'}).join('')+'</div>'
  +'<h3 class="ax-h">New students</h3><div class="ax-big sm"><b>'+axNum(axSum(d,'signups'))+'</b>'+axChg(axSum(d,'signups'),axPrev(D.prev,'signups'))+'</div>'+axChart(axBuckets(d,Number(AX.days)),'signups'))}
async function analyticsX(c){c.innerHTML='<div class="ax"><div class="fx-tabs ax-tabs" role="tablist">'+[['overview','Overview'],['content','Content'],['audience','Audience']].map(function(t){return '<button type="button" role="tab" data-t="'+t[0]+'" class="'+(AX.tab===t[0]?'on':'')+'"><span>'+t[1]+'</span></button>'}).join('')+'</div><div class="ax-range" role="radiogroup" aria-label="Period">'+AXR.map(function(r){return '<button type="button" data-r="'+r[0]+'" class="'+(AX.days===r[0]?'on':'')+'">'+r[1]+'</button>'}).join('')+'</div><div class="ax-body">'+orbSk(4,'t')+'</div></div>';
 var B=c.querySelector('.ax-body');
 async function load(){var key=AX.days;if(!AX.data[key]){B.innerHTML=orbSk(4,'t');try{var r=await sb().rpc('feed_analytics',{p_days:Number(key)});if(r.error)throw r.error;AX.data[key]=r.data||{}}catch(e){B.innerHTML='<p class="ax-none">Couldn’t load analytics. '+E(e&&e.message||'')+'</p>';return}}if(key===AX.days)draw()}
 function draw(){var D=AX.data[AX.days]||{};B.innerHTML=AX.tab==='content'?axContent(D):AX.tab==='audience'?axAudience(D):axOverview(D);B.classList.remove('ax-in');void B.offsetWidth;B.classList.add('ax-in')}
 c.querySelector('.ax-tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;AX.tab=b.dataset.t;c.querySelectorAll('.ax-tabs button').forEach(function(x){x.classList.toggle('on',x===b)});draw()};
 c.querySelector('.ax-range').onclick=function(e){var b=e.target.closest('[data-r]');if(!b)return;AX.days=b.dataset.r;c.querySelectorAll('.ax-range button').forEach(function(x){x.classList.toggle('on',x===b)});load()};
 B.onclick=function(e){var t;
  if((t=e.target.closest('.ax-card[data-m]'))){AX.metric=t.dataset.m;draw();B.querySelector('.ax-pick').scrollIntoView({block:'nearest',behavior:'smooth'});return}
  if(e.target.closest('.ax-pick')){var sh=OX.sheet('<div class="ax-ml" role="listbox">'+AXM.map(function(m){return '<button type="button" role="option" data-m="'+m[0]+'" class="'+(AX.metric===m[0]?'on':'')+'"><span><b>'+E(m[1])+'</b>'+(m[2]?'<small>'+E(m[2])+'</small>':'')+'</span>'+(AX.metric===m[0]?FXI.tick:'')+'</button>'}).join('')+'</div>',{title:'Metric'});
   var L=document.querySelector('#ox-sheet .ax-ml')||sh;if(L)L.onclick=function(ev){var o=ev.target.closest('[data-m]');if(!o)return;AX.metric=o.dataset.m;try{OX.closeSheet()}catch(_){}draw()};return}
  if((t=e.target.closest('.ax-sort [data-s]'))){AX.sort=t.dataset.s;draw();return}
  if((t=e.target.closest('.ax-bar'))){var ch=t.closest('.ax-chart'),tip=ch.querySelector('.ax-tip'),D=AX.data[AX.days]||{},bk=axBuckets(D.daily||[],Number(AX.days))[t.dataset.i];var k=ch.closest('.ax-body')&&AX.tab==='audience'?'signups':AX.metric;
   ch.querySelectorAll('.ax-bar.sel').forEach(function(x){x.classList.remove('sel')});t.classList.add('sel');tip.hidden=false;tip.innerHTML='<small>'+E(bk.tip)+'</small><b>'+axNum(axVal(bk,k),k)+'</b>';
   var r=t.getBoundingClientRect(),cr=ch.getBoundingClientRect();tip.style.left=Math.min(Math.max(r.left-cr.left+r.width/2,60),cr.width-60)+'px';return}
  if((t=e.target.closest('.ax-post[data-p]'))){axOpenPost(t.dataset.p)}};
 load()}
async function axOpenPost(id){try{var r=await sb().from('feed_posts').select('*').eq('id',id).maybeSingle();if(r.data)fxPostPage(r.data)}catch(e){}}
window.orbAnalytics=function(){try{OX.closeSheet(true)}catch(e){}var c=OX.push('Analytics','');if(c)analyticsX(c)};
/* ===== Profile page like X: header photo, big face over it, name, role, bio, joined, following/followers, Message + Follow, Communities, Posts · Replies · Media ===== */
var PXI={back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 dots:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
 msg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
 cap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 5 2 10l10 5 10-5z"/><path d="M6 12.2V16c1.7 1.5 3.8 2.3 6 2.3s4.3-.8 6-2.3v-3.8"/></svg>',
 team:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.8 6.5-5.8s5.9 2.2 6.5 5.8M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.6c1.7.8 2.8 2.6 3 5.4"/></svg>',
 globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 8h3l1.7-2.5h6.6L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'};
var PXR={student:'Student',partner:'Partner',admin:'myORBUNI team',staff:'myORBUNI team'};
function pxDm(pid){var sec=(window.OXSP&&OXSP.cfg&&OXSP.cfg().sec)||'space';var list=window.OXSP&&OXSP.list?OXSP.list():[];var dm=list.filter(function(c){return OXSP.isOne&&OXSP.isOne(c)&&OXSP.counterpart(c)===pid})[0];
 if(dm)return OX.go(sec,dm.id);sb().rpc('open_dm',{p_other:pid}).then(function(o){if(o.error)return OX.toast(OX.err(o.error),true);OX.go(sec,o.data)})}
function pxComm(g){var ph=g.university_id&&typeof xpPhoto==='function'?xpPhoto(g.name):'';var faces=(g.faces||[]).map(function(f){return fxAv({author_name:f.name,author_photo_path:f.photo_path},'px-cf')}).join('');
 return '<div class="px-cc" data-g="'+E(g.id)+'" role="button" tabindex="0"><div class="px-cc-r">'+(ph?'<img class="px-cc-i" src="'+E(ph)+'" alt="" loading="lazy" onerror="this.outerHTML=\''+commTile(g,true).replace(/'/g,'&#39;').replace(/"/g,'&quot;')+'\'">':'<span class="px-cc-t">'+commTile(g,true)+'</span>')
  +'<div class="px-cc-b"><b>'+E(g.name)+'</b>'+(g.description?'<p>'+E(g.description)+'</p>':'')+'<div class="px-cc-m">'+(faces?'<span class="px-cfs">'+faces+'</span>':'')+'<span>'+(fxNum(g.member_count||0)||'0')+(g.member_count===1?' Member':' Members')+'</span></div></div></div><span class="px-cc-v">View</span></div>'}
function pxReply(x,i){return '<article class="fx-post px-rep" data-post="'+E(x.post_id)+'" style="--i:'+(i%8)+'"><div class="fx-main"><p class="px-rep-to">Replying to <b>'+E(x.post_author?fxHandle(x.post_author):'a post')+'</b> · '+E(fxAgo(x.created_at))+'</p><div class="fx-body">'+fxBody(x.body)+'</div>'
 +'<div class="px-rep-q"><b>'+E(x.post_title||x.post_author||'Post')+'</b><span>'+E(x.post_body||'')+'</span></div></div></article>'}
async function pxPage(pid,seed,into){if(!pid)return;if(!into)try{OX.closeSheet(true)}catch(e){}seed=seed||{};var c=into||OX.push(seed.name||'Profile','');if(!c)return;var pg=c.closest('.om-page');if(pg)pg.classList.add('px-page');
 var uid=(me()||{}).id,self=pid===uid;var P=null,tab='posts',off=0,busy=false,done=false;
 c.innerHTML='<div class="px"><div class="px-bar"><div class="px-bar-bg"></div><button type="button" class="px-ic px-back" aria-label="Back">'+PXI.back+'</button><div class="px-bar-t"><b>'+E(seed.name||'')+'</b><span></span></div><button type="button" class="px-ic px-more" aria-label="More">'+PXI.dots+'</button><span class="px-bar-f"></span></div>'
  +'<div class="px-cover"><div class="px-cov-img"></div></div><div class="px-head"><div class="px-row"><span class="px-avw">'+fxAv({author_name:seed.name||'?',author_photo_path:seed.photo_path},'px-av')+'</span><div class="px-acts"></div></div><div class="px-info">'+orbSk(1,'p')+'</div></div><div class="px-body" hidden></div></div>';
 var X=c.querySelector('.px'),bar=X.querySelector('.px-bar');
 X.querySelector('.px-back').onclick=function(){history.back()};
 var sc=pg&&pg.scrollHeight>pg.clientHeight?pg:null;function onScroll(){var y=sc?sc.scrollTop:window.scrollY;var nm=X.querySelector('.px-nm');var lim=nm?nm.getBoundingClientRect().bottom<70:y>200;bar.classList.toggle('on',lim);bar.classList.toggle('dim',y>20)}
 (pg||window).addEventListener('scroll',onScroll,{passive:true});window.addEventListener('scroll',onScroll,{passive:true});
 var r;try{r=await sb().rpc('profile_x',{p_id:pid})}catch(e){r={error:e}}
 if(!r||r.error||!r.data){X.querySelector('.px-info').innerHTML='<p class="px-err">'+E(r&&r.error?'You can see someone’s profile once you share a chat or a community with them.':'This profile isn’t available.')+'</p>';return}
 P=r.data;var first=String(P.name||'').split(' ')[0];var staff=P.role==='admin'||P.role==='staff';
 /* header photo: their own; our team: the myORBUNI cover; everyone else: their face blurred, else a colour from their name */
 var cov=X.querySelector('.px-cover'),bg=X.querySelector('.px-bar-bg');var hue=FXH[(String(P.name||'O').charCodeAt(0)+String(P.name||'').length)%FXH.length];cov.style.setProperty('--h',hue);bg.style.setProperty('--h',hue);
 function setCover(u,blur){cov.querySelector('.px-cov-img').innerHTML='<img src="'+E(u)+'" alt=""'+(blur?' class="blur"':'')+'>';bg.style.backgroundImage='url("'+u.replace(/"/g,'%22')+'")'}
 var cp=P.cover_path||P.photo_path;if(staff&&!P.cover_path)setCover(orbImg('brand/cover.webp'));else if(cp&&OX.photo)OX.photo(cp).then(function(u){if(u)setCover(u,!P.cover_path)});
 if(self)cov.insertAdjacentHTML('beforeend','<button type="button" class="px-cov-ed" aria-label="Change header photo">'+PXI.cam+'</button><input type="file" accept="image/*" hidden class="px-cov-in">');
 var av=X.querySelector('.px-avw');av.innerHTML=fxAv({author_name:P.name,author_photo_path:P.photo_path},'px-av');
 var canMsg=!self&&(OX.role==='team'||staff||P.linked);
 X.querySelector('.px-acts').innerHTML=self?'<button type="button" class="px-ic px-o" data-x="share" aria-label="Share profile">'+PXI.share+'</button><button type="button" class="px-pill px-edit">Edit profile</button>':(canMsg?'<button type="button" class="px-ic px-o" data-x="msg" aria-label="Message">'+PXI.msg+'</button>':'')+'<button type="button" class="px-ic px-o" data-x="share" aria-label="Share profile">'+PXI.share+'</button>';
 var meta=[];if(staff&&P.departments&&P.departments.length)meta.push([PXI.team,P.departments.slice(0,2).join(', ')+(P.departments.length>2?' +'+(P.departments.length-2):'')]);
 if(P.programme)meta.push([PXI.cap,P.programme]);if(P.agency)meta.push([PXI.team,P.agency]);if(P.country)meta.push([PXI.pin,P.country]);
 if(staff&&P.languages&&P.languages.length)meta.push([PXI.globe,P.languages.join(', ')]);
 if(staff&&P.response_mins!=null&&P.response_mins<1440)meta.push([PXI.clock,P.response_mins<60?'Usually replies within an hour':'Usually replies within a few hours']);
 if(P.member_since)meta.push([PXI.cal,'Joined '+new Date(P.member_since).toLocaleDateString(undefined,{month:'long',year:'numeric'}),1]);
 var fb=P.followed_by||[],fbn=P.followed_by_count||0;
 function fbtn(){return P.am_following?'<button type="button" class="px-btn px-fol on" data-x="follow"><span class="a">Following</span><span class="b">Unfollow</span></button>':'<button type="button" class="px-btn px-fol" data-x="follow">'+(P.follows_me?'Follow back':'Follow')+'</button>'}
 X.querySelector('.px-info').innerHTML='<h1 class="px-nm">'+E(P.name)+(P.verified&&P.role!=='student'?FXI.tick:'')+(staff?'<img class="px-aff" src="'+orbImg('brand/badge.png')+'" alt="myORBUNI team">':'')+'</h1><p class="px-hd">'+E(fxHandle(P.name))+(P.follows_me?' <em>Follows you</em>':'')+'</p>'
  +'<p class="px-role">'+(staff?'<img class="px-aff" src="'+orbImg('brand/badge.png')+'" alt="">':P.role==='partner'?PXI.team:PXI.cap)+'<span>'+E(staff?(P.title?P.title+' · myORBUNI':'myORBUNI team'):(PXR[P.role]||''))+'</span></p>'
  +(P.bio?'<p class="px-bio">'+fxBody(P.bio).replace(/<\/?p>/g,' ')+'</p>':(self?'<button type="button" class="px-addbio">Add a bio so people know who you are</button>':''))
  +(meta.length?'<div class="px-meta">'+meta.map(function(m){return m[2]?'<button type="button" data-about>'+m[0]+E(m[1])+FXI.chev+'</button>':'<span>'+m[0]+E(m[1])+'</span>'}).join('')+'</div>':'')
  +'<div class="px-cnt"><span><b class="px-n-fing">'+(fxNum(P.following)||'0')+'</b> Following</span><span><b class="px-n-fers">'+(fxNum(P.followers)||'0')+'</b> Followers</span><span><b>'+(fxNum(P.posts)||'0')+'</b> Posts</span></div>'
  +(fb.length&&!self?'<div class="px-fb"><span class="px-cfs">'+fb.map(function(f){return fxAv({author_name:f.name,author_photo_path:f.photo_path},'px-cf')}).join('')+'</span><span>Followed by '+E(fb.map(function(f){return f.name}).slice(0,2).join(', '))+(fbn>2?', and '+(fbn-2)+' other'+(fbn-2>1?'s':''):'')+'</span></div>':'')
  +(!self?'<div class="px-btns">'+(canMsg?'<button type="button" class="px-btn px-msg" data-x="msg">Message</button>':'')+fbtn()+'</div>':'');
 X.querySelector('.px-bar-t b').textContent=P.name;X.querySelector('.px-bar-t span').textContent=(fxNum(P.posts)||'0')+(P.posts===1?' post':' posts');
 if(!self)X.querySelector('.px-bar-f').innerHTML=fbtn();
 var cm=P.communities||[];var B=X.querySelector('.px-body');B.hidden=false;
 B.innerHTML=(cm.length?'<h2 class="px-h">Communities</h2><div class="px-ccs">'+cm.slice(0,1).map(pxComm).join('')+'</div>'+(cm.length>1?'<button type="button" class="px-all">Show all '+cm.length+' communities</button>':''):'')
  +'<div class="fx-tabs px-tabs" role="tablist"><button type="button" role="tab" data-t="posts" class="on"><span>Posts</span></button><button type="button" role="tab" data-t="apps" hidden><span>Applications</span></button><button type="button" role="tab" data-t="svcs" hidden><span>Services</span></button><button type="button" role="tab" data-t="replies"><span>Replies</span></button><button type="button" role="tab" data-t="media"><span>Media</span></button></div>'
  +'<div class="fx-pane px-pane"><div class="fx-list"></div><div class="fx-spin" hidden></div><div class="px-sent"></div></div>';
 var pane=B.querySelector('.px-pane'),L=pane.querySelector('.fx-list'),sp=pane.querySelector('.fx-spin');
 /* applications: asked with the viewer's own rights, so the database decides: the owners see every student's, a team member their own students', a partner the students they brought */
 var AP=[],SV=[];
 (async function(){try{if(P.role==='student'){var q=await sb().from('applications').select('id,status,choice_rank,submitted_at,updated_at,programmes(course,level,language,duration,universities(name,city))').eq('profile_id',pid).order('choice_rank');AP=(q&&!q.error&&q.data)||[];if(AP.length){var b=B.querySelector('[data-t=apps]');b.hidden=false;b.querySelector('span').innerHTML='Applications <i>'+AP.length+'</i>';if(!self){b.parentNode.insertBefore(b,b.parentNode.firstChild);if(tab==='posts'&&!pg.scrollTop)b.click()}}}
   else{var s=await sb().rpc('market_list',{p_scope:'live'});SV=((s&&s.data)||[]).filter(function(x){return x.seller_profile===pid||(P.partner_id&&x.partner_id===P.partner_id)});if(SV.length){var v=B.querySelector('[data-t=svcs]');v.hidden=false;v.querySelector('span').innerHTML='Services <i>'+SV.length+'</i>'}}}catch(e){}})();
 async function more(){if(tab==='apps'){done=true;L.innerHTML=pxApps(AP,OX.role==='team'&&!self);return}if(tab==='svcs'){done=true;L.innerHTML=SV.map(function(s){return '<button type="button" class="px-ap" data-svc="'+E(s.id)+'"><span><b>'+E(s.title)+'</b><small>'+E(s.summary||'')+'</small></span><em>'+E(fmoney(s.price))+'</em></button>'}).join('');return}if(busy||done)return;busy=true;sp.hidden=false;var t=tab;var q;try{q=await sb().rpc('profile_posts',{p_id:pid,p_tab:t,p_offset:off,p_limit:12})}catch(e){q={error:e}}sp.hidden=true;busy=false;if(t!==tab)return;
  var rows=(q&&q.data)||[];if(q&&q.error){done=true;L.innerHTML='<p class="px-none">'+E(OX.err?OX.err(q.error):'Couldn’t load posts.')+'</p>';return}
  if(t!=='replies')rows.forEach(function(p){if(!fxFind(p.id))FX.posts.push(p)});
  L.insertAdjacentHTML('beforeend',rows.map(function(p,i){return t==='replies'?pxReply(p,off+i):fxCard(p,off+i)}).join(''));off+=rows.length;if(rows.length<12)done=true;
  if(!off)L.innerHTML='<div class="px-empty"><b>'+(t==='replies'?(self?'You haven’t replied yet':first+' hasn’t replied yet'):t==='media'?(self?'No photos or videos yet':first+' hasn’t posted media yet'):(self?'You haven’t posted yet':first+' hasn’t posted yet'))+'</b><span>'+(t==='media'?'Photos and videos '+(self?'you':'they')+' post show up here.':'When '+(self?'you post':'they post')+', it shows up here.')+'</span></div>';
  if(typeof fxVids==='function')try{fxVids(L)}catch(e){}}
 if('IntersectionObserver' in window){new IntersectionObserver(function(es){if(es[0].isIntersecting)more()},{rootMargin:'700px 0px'}).observe(pane.querySelector('.px-sent'))}
 more();
 B.querySelector('.px-tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(!b||b.dataset.t===tab)return;tab=b.dataset.t;B.querySelectorAll('.px-tabs button').forEach(function(x){x.classList.toggle('on',x===b)});off=0;done=false;L.innerHTML='';more()};
 function edit(){pxEdit(P,function(){pxPage(pid,{name:P.name,photo_path:P.photo_path},c)})}
 async function follow(){var was=P.am_following;P.am_following=!was;P.followers=Math.max(0,(P.followers||0)+(was?-1:1));paintFollow();
  var q=await sb().rpc('toggle_follow',{p_id:pid});if(q.error){P.am_following=was;P.followers=Math.max(0,(P.followers||0)+(was?1:-1));paintFollow();try{OX.toast(OX.err(q.error),true)}catch(e){}return}
  if(q.data!==P.am_following){P.am_following=!!q.data;paintFollow()}try{if(P.am_following)OX.toast('You’re following '+first)}catch(e){}}
 function paintFollow(){X.querySelectorAll('.px-fol').forEach(function(b){b.outerHTML=fbtn()});var n=X.querySelector('.px-n-fers');if(n)n.textContent=fxNum(P.followers)||'0'}
 X.onclick=function(e){var t=e.target,b;
  if(t.closest('.px-full')){try{suPage(pid)}catch(_){}return}if((b=t.closest('[data-svc]'))){var sid=b.dataset.svc;OX.go('market');setTimeout(function(){try{OXMK.open(sid)}catch(_){}},1400);return}if(t.closest('[data-about]'))return pxAbout(P,self);
  if(t.closest('[data-x=follow]'))return follow();
  if(t.closest('[data-x=msg]'))return pxDm(pid);
  if(t.closest('[data-x=share]'))return pxShare(P);
  if(t.closest('.px-more')){var rows=[];if(!self&&window.OXMeet&&OXMeet.profile)rows.push(['card','Contact details, calls and meetings']);rows.push(['share','Share profile']);if(self)rows.push(['edit','Edit profile']);
   var sh=OX.sheet('<div class="ax-ml">'+rows.map(function(x){return '<button type="button" data-k="'+x[0]+'"><span><b>'+E(x[1])+'</b></span></button>'}).join('')+'</div>',{title:P.name});var Lm=document.querySelector('#ox-sheet .ax-ml')||sh;
   if(Lm)Lm.onclick=function(ev){var o=ev.target.closest('[data-k]');if(!o)return;var k=o.dataset.k;try{OX.closeSheet(true)}catch(_){}if(k==='card')setTimeout(function(){OXMeet.profile(pid,{from:'profile'})},250);if(k==='edit')setTimeout(edit,250);if(k==='share')setTimeout(function(){pxShare(P)},250)};return}
  if(t.closest('.px-edit,.px-addbio'))return edit();
  if(t.closest('.px-cov-ed')){X.querySelector('.px-cov-in').click();return}
  if((b=t.closest('.px-cc[data-g]'))){commOpen(b.dataset.g);return}
  if(t.closest('.px-all')){B.querySelector('.px-ccs').innerHTML=cm.map(pxComm).join('');t.closest('.px-all').remove();return}
  if((b=t.closest('.px-rep[data-post]'))){axOpenPost(b.dataset.post);return}
  var art=t.closest('.fx-post[data-id]');if(!art)return;
  var pp=t.closest('[data-pid]');if(pp&&pp.dataset.pid){if(pp.dataset.pid!==pid)pxPage(pp.dataset.pid);return}
  var gg=t.closest('[data-gid]');if(gg){commOpen(gg.dataset.gid);return}
  var mu=t.closest('.fx-mute');if(mu){fxSound(mu);return}
  if(t.closest('.fx-v')){fxPlayer(art.dataset.id);return}
  if((b=t.closest('[data-a]'))){fxAct(b,art);return}
  var mo=t.closest('.fx-more');if(mo){art.querySelector('.fx-body').classList.remove('clamp');mo.remove();return}
  var z=t.closest('[data-zoom]');if(z){fxZoom(fxFind(art.dataset.id)||{},Number(z.dataset.zoom));return}
  if(t.closest('a,button,video'))return;var pz=fxFind(art.dataset.id);if(pz)fxPostPage(pz,false)};
 var ci=X.querySelector('.px-cov-in');if(ci)ci.onchange=async function(){var f=ci.files&&ci.files[0];if(!f)return;try{OX.toast('Uploading…')}catch(e){}
  try{var file=await fxShrink(f);var path=uid+'/cover-'+Date.now()+'.jpg';var up=await sb().storage.from('avatars').upload(path,file,{contentType:file.type||'image/jpeg',upsert:true});if(up.error)throw up.error;
   var u2=await sb().from('profiles').update({cover_path:path}).eq('id',uid);if(u2.error)throw u2.error;P.cover_path=path;var url=await OX.photo(path);if(url)setCover(url,false);try{OX.toast('Header photo updated')}catch(e){}}
  catch(e){try{OX.toast(OX.err?OX.err(e):'Couldn’t upload that photo',true)}catch(_){}}ci.value=''};
 onScroll();}
var PXS={draft:['Not sent yet',0],submitted:['Submitted',1],in_review:['Being reviewed',2],docs_needed:['Needs a document',2,'bad'],sent_to_university:['With the university',3],offer_received:['Offer received',4,'ok'],offer_accepted:['Offer accepted',5,'ok'],deposit_paid:['Deposit paid',6,'ok'],visa_stage:['Visa',7,'ok'],enrolled:['Enrolled',8,'ok'],rejected:['Not successful',0,'bad'],withdrawn:['Withdrawn',0]};
function pxApps(a,full){return a.map(function(x){var p=x.programmes||{},u=p.universities||{},s=PXS[x.status]||[String(x.status||'').replace(/_/g,' '),0],n=s[1],w='';for(var i=1;i<9;i++)w+='<i'+(i<=n?' class="d"':'')+'></i>';
  return '<div class="px-ap"><span><small class="px-st '+(s[2]||'')+'">'+E(s[0])+'</small><b>'+E(p.course||'Programme')+'</b><small>'+E([u.name,p.level,p.language].filter(Boolean).join(' · '))+'</small><span class="px-bars" role="img" aria-label="Step '+n+' of 8">'+w+'</span></span></div>'}).join('')+(full?'<button type="button" class="px-btn px-full">Open the full student file</button>':'')}
/* Edit profile, like X (22 Dec 2026): Cancel, the title, Done (grey until something changed); header photo and face with a camera on them, then quiet
   rows. It is the same page for students, partners and the team; a student's papers and dates stay on their own page. */
function pxEdit(P,done){var c=OX.push('Edit profile','');if(!c)return;var pg=c.closest('.om-page');if(pg)pg.classList.add('px-page');var me0=OX.prof()||{},uid=(me()||{}).id,stu=OX.role==='student',f0={first_name:me0.first_name||'',last_name:me0.last_name||'',bio:P.bio||'',languages:(P.languages||[]).join(', '),whatsapp:me0.whatsapp||''},file=null;
 c.innerHTML='<form class="pe" novalidate><div class="pe-h"><button type="button" class="pe-x">Cancel</button><b>Edit profile</b><button type="submit" class="pe-ok" disabled>Done</button></div><div class="px-cover pe-cov"><div class="px-cov-img"></div><button type="button" class="pe-cam" aria-label="Change header photo">'+PXI.cam+'</button><input type="file" accept="image/*" hidden></div><button type="button" class="pe-av" aria-label="Change your photo">'+fxAv({author_name:P.name,author_photo_path:P.photo_path},'px-av')+'<i>'+PXI.cam+'</i></button>'
  +[['first_name','First name','given-name'],['last_name','Last name','family-name']].map(function(x){return '<label class="pe-r"><span>'+x[1]+'</span><input name="'+x[0]+'" maxlength="60" autocomplete="'+x[2]+'" value="'+E(f0[x[0]])+'"></label>'}).join('')
  +'<label class="pe-r top"><span>Bio</span><textarea name="bio" rows="3" maxlength="160" placeholder="'+(stu?'What do you want to study? Where are you from?':OX.role==='partner'?'What does your agency do best?':'What do you help people with?')+'">'+E(f0.bio)+'</textarea></label><p class="pe-n" aria-live="polite"></p>'
  +'<label class="pe-r"><span>Languages</span><input name="languages" maxlength="120" placeholder="English, Hausa" value="'+E(f0.languages)+'"></label><label class="pe-r"><span>WhatsApp</span><input name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="+234 801 234 5678" value="'+E(f0.whatsapp)+'"></label><p class="pe-t">Your WhatsApp number is only for the myORBUNI team. It never shows on your profile.</p>'
  +(stu?'<button type="button" class="pe-more"><span><b>Your application details</b><small>Passport, education, plans and family</small></span>'+FXI.chev+'</button>':'')+'<p class="pe-e" role="alert"></p></form>';
 var F=c.querySelector('.pe'),ok=F.querySelector('.pe-ok'),er=F.querySelector('.pe-e'),cov=F.querySelector('.pe-cov'),img=cov.querySelector('.px-cov-img'),inp=cov.querySelector('input'),n=F.querySelector('.pe-n');cov.style.setProperty('--h',FXH[(String(P.name||'O').charCodeAt(0)+String(P.name||'').length)%FXH.length]);
 if(!P.cover_path&&/^(admin|staff)$/.test(P.role||''))img.innerHTML='<img src="'+orbImg('brand/cover.webp')+'" alt="">';if(P.cover_path&&OX.photo)OX.photo(P.cover_path).then(function(u){if(u&&!file)img.innerHTML='<img src="'+E(u)+'" alt="">'});
 function langs(v){return v.split(/[,;]+/).map(function(x){return x.trim().slice(0,30)}).filter(Boolean).slice(0,8)}
 function diff(){var o={};['first_name','last_name','bio','whatsapp'].forEach(function(k){var v=F.elements[k].value.trim();if(v!==String(f0[k]).trim())o[k]=v||(/name/.test(k)?'':null)});var l=langs(F.elements.languages.value);if(l.join(', ')!==langs(f0.languages).join(', '))o.languages=l;return o}
 function dirty(){return !!file||Object.keys(diff()).length>0}
 function look(){var t=F.elements.bio;n.textContent=t.value.length+' / 160';ok.disabled=!dirty()||F.classList.contains('on');er.textContent='';t.style.height='auto';t.style.height=t.scrollHeight+'px'}
 F.addEventListener('input',look);look();
 function leave(){F.dataset.go='1';history.back()}
 F.querySelector('.pe-x').onclick=function(){if(!dirty())return leave();OX.sheet('<div class="pe-q"><p>What you changed is not saved yet.</p><button type="button" class="px-btn on" data-q="s">Save it</button><button type="button" class="px-btn" data-q="l">Leave without saving</button></div>',{title:'Leave this page?'});var q=[].slice.call(document.querySelectorAll('#ox-sheet .pe-q')).pop();if(q)q.onclick=function(e){var b=e.target.closest('[data-q]');if(!b)return;OX.closeSheet(true);setTimeout(b.dataset.q==='s'?save:leave,260)}};
 F.querySelector('.pe-cam').onclick=function(){inp.click()};inp.onchange=function(){var f=inp.files&&inp.files[0];inp.value='';if(!f)return;if(!/^image\//.test(f.type)){er.textContent='Please choose a photo.';return}file=f;img.innerHTML='<img src="'+URL.createObjectURL(f)+'" alt="">';look()};
 F.querySelector('.pe-av').onclick=function(){try{changeMyPhoto()}catch(e){}};var last=me0.photo_path,iv=setInterval(function(){if(!document.body.contains(F))return clearInterval(iv);var np=(OX.prof()||{}).photo_path;if(np&&np!==last){last=np;P.photo_path=np;P.__ph=1;F.querySelector('.pe-av .px-av').outerHTML=fxAv({author_name:P.name,author_photo_path:np},'px-av')}},700);
 var m=F.querySelector('.pe-more');if(m)m.onclick=function(){profileX()};
 F.onsubmit=function(e){e.preventDefault();save()};
 async function save(){var o=diff();if('first_name' in o&&!o.first_name){er.textContent='Please add your first name.';F.elements.first_name.focus();try{orbTap('error')}catch(e){}return}if(o.whatsapp&&!/^\+?[\d\s()-]{8,}$/.test(o.whatsapp)){er.textContent='Please check the WhatsApp number. Start with + and the country code.';F.elements.whatsapp.focus();try{orbTap('error')}catch(e){}return}if(!dirty())return leave();
  F.classList.add('on');ok.disabled=true;ok.innerHTML='<i class="pe-sp"></i>';
  try{if(file){var f=await fxShrink(file),path=uid+'/cover-'+Date.now()+'.jpg',up=await sb().storage.from('avatars').upload(path,f,{contentType:f.type||'image/jpeg',upsert:true});if(up.error)throw up.error;o.cover_path=path}
   var q=await sb().from('profiles').update(o).eq('id',uid);if(q.error)throw q.error;Object.assign(OX.prof()||{},o);if('bio' in o)P.bio=o.bio;if(o.languages)P.languages=o.languages;if(o.cover_path)P.cover_path=o.cover_path;if('first_name' in o||'last_name' in o)P.name=[('first_name' in o?o.first_name:f0.first_name),('last_name' in o?o.last_name:f0.last_name)].filter(Boolean).join(' ');
   try{orbTap('success')}catch(e){}leave();setTimeout(function(){try{done&&done()}catch(e){}OX.toast('Saved')},420)}
  catch(e){F.classList.remove('on');ok.textContent='Done';look();er.textContent=OX.err?OX.err(e):'That didn’t save. Please try again.';try{orbTap('error')}catch(_){}}}
}
/* Share a profile, like X: your chats first (one tap sends it), then copy, WhatsApp and the phone's own share sheet */
function pxLink(id){return 'https://myorbuni.com/app/#x/home/u-'+id}
async function pxShare(P){var S=window.OXSP,L=[];try{L=(S&&S.list())||[];if(S&&!L.length&&S.loadList){await S.loadList();L=S.list()||[]}}catch(e){}L=L.filter(function(x){return !x.archived});var url=pxLink(P.id),wa='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4.1A8 8 0 1 1 20 11.7z"/><path d="M9 8.8c.2 3 2.8 5.6 6 6l1-1.5-1.9-1-1 .8a5.5 5.5 0 0 1-2.2-2.2l.8-1-1-1.9z"/></svg>',lk='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/></svg>';
 OX.sheet('<div class="ps">'+(L.length>5?'<label class="ps-q">'+OX.i('search')+'<input type="search" placeholder="Search your chats" aria-label="Search your chats"></label>':'')+'<div class="ps-l"></div><div class="ps-a"><button type="button" data-k="copy"><i>'+lk+'</i>Copy link</button><button type="button" data-k="wa"><i>'+wa+'</i>WhatsApp</button>'+(navigator.share?'<button type="button" data-k="via"><i>'+PXI.share+'</i>Share to…</button>':'')+'</div></div>',{title:'Share profile'});
 var R=[].slice.call(document.querySelectorAll('#ox-sheet .ps')).pop();if(!R)return;var l=R.querySelector('.ps-l'),sent={},q=R.querySelector('input');
 function draw(){var t=((q&&q.value)||'').trim().toLowerCase(),a=L.filter(function(x){return !t||String(S.title(x)).toLowerCase().indexOf(t)>=0}).slice(0,t?20:12);l.innerHTML=a.map(function(x){return '<button type="button" data-to="'+E(x.id)+'">'+S.faceFor(x)+'<b>'+E(S.title(x))+'</b><em'+(sent[x.id]?' class="on"':'')+'>'+(sent[x.id]?'Sent':'Send')+'</em></button>'}).join('')||(t?'<p>No chat with that name.</p>':'')}
 if(S)draw();if(q)q.oninput=draw;
 R.onclick=async function(e){var b=e.target.closest('[data-to]'),k=e.target.closest('[data-k]');if(b){var id=b.dataset.to;if(sent[id])return;sent[id]=1;draw();var r=await sb().from('messages').insert({channel_id:id,author_id:(me()||{}).id,body:P.name+' on myORBUNI\n'+url});if(r.error){delete sent[id];draw();OX.toast(OX.err(r.error),true)}else try{orbTap('success')}catch(_){}return}
  if(!k)return;k=k.dataset.k;if(k==='copy'){try{await navigator.clipboard.writeText(url);OX.closeSheet();OX.toast('Link copied')}catch(_){OX.toast('Couldn’t copy. Hold the link to copy it.',true)}}
  if(k==='wa')window.open('https://wa.me/?text='+encodeURIComponent(P.name+' on myORBUNI: '+url),'_blank','noopener');if(k==='via')navigator.share({title:P.name+' on myORBUNI',url:url}).catch(function(){})}}
/* a shared profile link opens that person, now or after signing in */
(function(){var re=/#x\/home\/u-([0-9a-f-]{36})$/,want=null;function take(h){var m=re.exec(h||'');return m&&m[1]}
 function go(){var n=0,iv=setInterval(function(){if(!want||++n>900)return clearInterval(iv);if(window.OX&&OX.role&&OX.el&&(me()||{}).id&&document.documentElement.classList.contains('ox-on')){clearInterval(iv);var id=want;want=null;setTimeout(function(){pxPage(id)},700)}},400)}
 function read(){var id=take(location.hash);if(!id)return;want=id;history.replaceState(history.state,'',location.pathname+location.search+'#x/home');go()}
 read();window.addEventListener('hashchange',read);document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="#x/home/u-"]'),id=a&&take(a.href);if(!id||!window.OX||!OX.role)return;e.preventDefault();e.stopPropagation();pxPage(id)},true)})();
/* "About this account", like X: a calm page of plain facts */
function pxAbout(P,self){var c=OX.push('About this account','');if(!c)return;var staff=P.role==='admin'||P.role==='staff',d=P.member_since?new Date(P.member_since).toLocaleDateString(undefined,{month:'long',year:'numeric'}):'';
 var R=[[PXI.cal,'Date joined',d]];if(P.country)R.push([PXI.pin,P.role==='partner'?'Agency based in':'From',P.country]);if(P.agency)R.push([PXI.team,'Agency',P.agency]);if(staff)R.push([PXI.team,'Works at','myORBUNI'+(P.title?' as '+P.title:'')]);if(P.programme)R.push([PXI.cap,'Studying',P.programme]);if(P.verified&&P.role!=='student')R.push([FXI.tick,'Checked by myORBUNI',staff?'A real member of our team':'An approved partner agency']);if(P.languages&&P.languages.length)R.push([PXI.globe,'Speaks',P.languages.join(', ')]);
 c.innerHTML='<div class="px-abt">'+fxAv({author_name:P.name,author_photo_path:P.photo_path},'px-av')+'<h2>'+E(P.name)+(P.verified&&P.role!=='student'?FXI.tick:'')+'</h2><p>'+E(fxHandle(P.name))+'</p><div class="px-abl">'+R.map(function(r){return '<div>'+r[0]+'<span><b>'+E(r[1])+'</b><small>'+E(r[2])+'</small></span></div>'}).join('')+'</div>'+(self?'<button type="button" class="px-btn px-abe">Edit profile</button>':'')+'</div>';var e=c.querySelector('.px-abe');if(e)e.onclick=function(){pxEdit(P,function(){c.querySelector('h2').firstChild.nodeValue=P.name})}}
/* every place that opened the small card (a chat's name or photo, a member, a call) opens the real profile page now; the card stays behind "…" for calls and meetings */
function hookCard(){var M=window.OXMeet;if(!M||typeof M.profile!=='function'||M.profile.__px)return;var f=M.profile,w=function(id,ctx){if(ctx&&(ctx.from==='profile'||ctx.card))return f.apply(this,arguments);var s={};try{var P2=window.OXSP&&OXSP.PEOPLE;if(P2&&P2[id])s={name:P2[id].name,photo_path:P2[id].photo_path}}catch(e){}return pxPage(id,s)};w.__px=1;M.profile=w}
setInterval(hookCard,900);hookCard();
window.orbProfile=function(pid,seed){return pxPage(pid,seed)};
/* ===== Side drawer like X: face, name, @handle, Following · Followers, big rows (Profile, Communities, Analytics…), small rows at the bottom ===== */
var XDI={user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="4.2"/><path d="M4 21c.7-4.3 3.9-7 8-7s7.3 2.7 8 7"/></svg>',
 comm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="8" cy="8" r="3.3"/><circle cx="16.5" cy="8" r="3.3"/><path d="M2 20c.5-3.4 2.8-5.6 6-5.6s5.5 2.2 6 5.6M14 14.6c.8-.2 1.6-.2 2.5-.2 3.2 0 5.5 2.2 6 5.6"/></svg>',
 rocket:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M14.5 4.5c2.7-1.3 5-1.2 5-1.2s.1 2.3-1.2 5l-6 6-3.8-3.8z"/><path d="M8.5 10.5 5 10l-2 2 4 1.5M13.5 15.5l.5 3.5-2 2-1.5-4M6 18l-2 2"/></svg>',
 inbox:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 13.5 5.5 5h13l2.5 8.5V19H3z"/><path d="M3 13.5h5l1.5 2.5h5l1.5-2.5h5"/></svg>',
 apps:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 20V11M10 20V4M16 20v-7M2 20h20"/></svg>',
 grad:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 5 2 10l10 5 10-5z"/><path d="M6 12.2V16c1.7 1.5 3.8 2.3 6 2.3s4.3-.8 6-2.3v-3.8"/></svg>',
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
 money:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 0 1 7.5-7.5h.5a7 7 0 0 1 7 7c0 3.9-3.1 7-7 7H9.8L5.5 21v-4.4A7.4 7.4 0 0 1 4.5 12z"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17.2h.01"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'};
function xdCommunities(){var c=OX.push('Communities','');if(c){c.innerHTML='<div class="fx-pane cm-page"></div>';commHome(c.firstChild)}}
function xDrawer(w){try{var nav=w.querySelector('.ox-dr');if(!nav||nav.dataset.xd)return;nav.dataset.xd='1';nav.classList.add('xd');var p=OX.prof()||{},m=me()||{};var nm=(OX.name?OX.name(p):((p.first_name||'')+' '+(p.last_name||'')).trim())||'You';
 var role=OX.role,secs=(OX.R&&OX.R.sections||[]).filter(function(s){return !s.hidden});var has=function(id){return secs.some(function(s){return s.id===id})};
 var big=[['act','profile',XDI.user,'Profile']];
 if(role==='team'){[['leads',XDI.inbox,'Leads'],['apps',XDI.apps,'Applications'],['students',XDI.grad,'Students'],['progs',XDI.prog||OX.i('cap'),'Programmes'],['docs',XDI.doc,'Documents'],['finance',XDI.money,'Finance']].forEach(function(x){if(has(x[0]))big.push(['href',x[0],x[1],x[2]])});
  big.push(['act','comm',XDI.comm,'Communities']);big.push(['act','studio',XDI.rocket,'myORBUNI Studio']);if(has('manage'))big.push(['href','manage',XDI.grid,'More tools']);}
 else{secs.forEach(function(s){big.push(['href',s.id,OX.i?OX.i(s.icon):'',s.label])});if(role==='partner')big.push(['act','comm',XDI.comm,'Communities']);}
 var small=[];if(role==='team'&&has('ai'))small.push(['href','ai',XDI.star,'myORBUNI AI']);small.push(['act','settings',XDI.gear,'Settings and privacy']);small.push(['act','help',XDI.help,'Help and Support']);
 var row=function(x,cls){return x[0]==='href'?'<a class="'+cls+'" href="#x/'+E(x[1])+'">'+x[2]+'<span>'+E(x[3])+'</span></a>':'<button type="button" class="'+cls+'" data-xd="'+E(x[1])+'">'+x[2]+'<span>'+E(x[3])+'</span></button>'};
 nav.innerHTML='<div class="xd-me"><div class="xd-top"><button type="button" class="xd-face" data-xd="profile" aria-label="Your profile">'+fxAv({author_name:nm,author_photo_path:p.photo_path},'xd-av')+'</button><button type="button" class="xd-ic" data-xd="theme" aria-label="Light or dark">'+XDI.moon+'</button></div>'
  +'<button type="button" class="xd-nm" data-xd="profile"><b>'+E(nm)+'</b>'+(role==='team'?FXI.tick:'')+'</button><p class="xd-hd">'+E(fxHandle(nm))+'</p><p class="xd-cnt"><span><b class="xd-fing">0</b> Following</span><span><b class="xd-fers">0</b> Followers</span></p><div id="ox-dr-stats" hidden></div></div>'
  +'<div class="xd-list">'+big.map(function(x){return row(x,'xd-r')}).join('')+'</div><hr class="xd-hr"><div class="xd-small">'+small.map(function(x){return row(x,'xd-s')}).join('')+'</div>';
 if(m.id){Promise.all([sb().from('profile_follows').select('followee_id',{count:'exact',head:true}).eq('follower_id',m.id),sb().from('profile_follows').select('follower_id',{count:'exact',head:true}).eq('followee_id',m.id)]).then(function(r){var a=nav.querySelector('.xd-fing'),b=nav.querySelector('.xd-fers');if(a)a.textContent=fxNum(r[0].count)||'0';if(b)b.textContent=fxNum(r[1].count)||'0'},function(){})}
 nav.addEventListener('click',function(e){var an=e.target.closest('a.xd-r[href^="#x/"],a.xd-s[href^="#x/"]');if(an){e.preventDefault();e.stopPropagation();var sid=an.getAttribute('href').slice(3);try{OX.closeDrawer()}catch(_){}setTimeout(function(){try{OX.go(sid)}catch(_){}},300);return}var b=e.target.closest('[data-xd]');if(!b)return;e.preventDefault();e.stopPropagation();var k=b.dataset.xd;
  if(k==='theme'){var lt=document.documentElement.getAttribute('data-theme')==='light';try{if(typeof window.th7Set==='function')return th7Set(lt?'dark':'light')}catch(_){}try{localStorage.setItem('orb-theme',lt?'dark':'light')}catch(_){}if(lt)document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme','light');return}
  try{OX.closeDrawer()}catch(_){}
  setTimeout(function(){try{if(k==='profile')pxPage(m.id,{name:nm,photo_path:p.photo_path});else if(k==='comm'){if(role==='student')stFeed('communities');else xdCommunities()}else if(k==='analytics')orbAnalytics();else if(k==='studio')studioX();else if(k==='settings')OX.account();else if(k==='help')orbHelp()}catch(_){}},320)});}catch(e){}}
function hookDrawer(){try{if(!window.OX||!OX.drawer||OX.drawer.__xd)return;var od=OX.drawer;OX.drawer=function(){var r=od.apply(this,arguments);var w=document.getElementById('ox-drawer');if(w)xDrawer(w);return r};OX.drawer.__xd=1}catch(e){}}
/* ===== Team search like X Explore: For you · Trending · Communities · Programmes · Team; type to search people, posts, communities, universities and programmes ===== */
var TX={tab:'foryou',rtab:'top',d:null,res:null,q:''};
var TXK='orb-tx-recent';
function txRecent(){try{return JSON.parse(localStorage.getItem(TXK)||'[]')}catch(e){return []}}
function txRemember(q){q=String(q||'').trim();if(q.length<2)return;try{sb().rpc('log_search',{p_term:q}).then(function(){},function(){})}catch(e){}try{var a=txRecent().filter(function(x){return x.toLowerCase()!==q.toLowerCase()});a.unshift(q);localStorage.setItem(TXK,JSON.stringify(a.slice(0,8)))}catch(e){}}
async function txLoad(){if(TX.d)return TX.d;var q=await Promise.all([xpLoad().catch(function(){return {unis:[],subj:[],arts:[],homes:[],sch:[],total:0,posts:[]}}),
 sb().rpc('feed_for_you',{p_mode:'foryou',p_offset:0,p_limit:30}),
 sb().from('community_groups').select('id,name,kind,description,member_count,university_id').eq('archived',false).order('member_count',{ascending:false}).limit(60),
 sb().from('profiles').select('id,first_name,last_name,photo_path,job_title,role').in('role',['admin','staff']).limit(60),
 sb().from('profile_follows').select('followee_id').eq('follower_id',(me()||{}).id),
 sb().rpc('feed_trending',{p_limit:20}),sb().rpc('trending_searches',{p_limit:8})]);
 var posts=(q[1].data||[]);var hot=posts.slice().sort(function(a,b){var s=function(p){return (p.like_count||0)*2+(p.comment_count||0)*3+(p.repost_count||0)*2+(p.view_count||0)*.05};return s(b)-s(a)});
 var fol={};(q[4].data||[]).forEach(function(r){fol[r.followee_id]=1});
 var tr=(q[5]&&q[5].data)||[];if(tr.length){hot=tr;tr.forEach(function(p){if(!fxFind(p.id))FX.posts.push(p)})}
 TX.d={x:q[0],posts:posts,hot:hot,comms:q[2].data||[],team:(q[3].data||[]).filter(function(p){return p.id!==(me()||{}).id}),fol:fol,searches:(q[6]&&q[6].data)||[]};return TX.d}
function txSearches(D){return (D.searches||[]).length?'<h3 class="xp-h">Trending searches</h3>'+D.searches.map(function(t,i){return xpRow({attr:'data-tq="'+E(t.term)+'"',kick:(i+1)+' · Trending on myORBUNI',title:t.term,meta:t.people+(t.people===1?' person':' people')+' searched this'})}).join(''):''}
function txPerson(p,kind){var nm=((p.first_name||'')+' '+(p.last_name||'')).trim()||p.name||'Someone';var sub=kind==='lead'?[p.country,p.stage&&String(p.stage).replace(/_/g,' ')].filter(Boolean).join(' · '):kind==='student'?(p.email||'Student'):(p.job_title||'myORBUNI team');
 var fol=kind==='team'&&TX.d&&TX.d.fol[p.id];
 return '<div class="tx-pp" data-'+kind+'="'+E(p.id)+'" role="button" tabindex="0">'+fxAv({author_name:nm,author_photo_path:p.photo_path})+'<div class="tx-pp-b"><b>'+E(nm)+(kind==='team'?FXI.tick:'')+'</b><span>'+E(kind==='team'?fxHandle(nm):kind==='lead'?'Lead':'Student')+'</span><small>'+E(sub)+'</small></div>'
  +(kind==='team'?'<button type="button" class="tx-fol'+(fol?' on':'')+'" data-follow="'+E(p.id)+'">'+(fol?'Following':'Follow')+'</button>':'<span class="tx-tag">'+(kind==='lead'?'Lead':'Student')+'</span>')+'</div>'}
function txComm(g){return '<div class="cm-row tx-cm" data-g="'+E(g.id)+'" role="button" tabindex="0">'+commTile(g)+'<div class="cm-t"><b>'+E(g.name)+'</b><span>'+(fxNum(g.member_count||0)||'0')+(g.member_count===1?' member':' members')+(g.description?' · '+E(g.description):'')+'</span></div></div>'}
function txTrend(p,i){return xpRow({attr:'data-post="'+E(p.id)+'"',kick:'',title:p.title||String(p.body||'').slice(0,90),meta:'<i class="xp-avs">'+fxAv(p)+'</i><span class="xp-w">'+E(p.author_name||'myORBUNI')+'</span><span class="xp-c">· '+(p.like_count||p.comment_count?[p.like_count?fxNum(p.like_count)+(p.like_count===1?' like':' likes'):'',p.comment_count?fxNum(p.comment_count)+(p.comment_count===1?' reply':' replies'):''].filter(Boolean).join(' · '):fxAgo(p.created_at))+'</span>',img:xpPostImg(p)})}
function txPane(t){var D=TX.d,X=D.x,h='';
 if(t==='foryou'){var hero=D.posts.filter(function(p){return xpPostImg(p)})[0];
  if(hero)h+='<button type="button" class="xp-hero" data-post="'+E(hero.id)+'"><img src="'+E(xpPostImg(hero))+'" alt=""><div class="xp-hero-t"><b>'+E(hero.title||String(hero.body||'').slice(0,80))+'</b><span>'+E(hero.author_name||'Orbuni')+' · '+E(fxAgo(hero.created_at))+'</span></div></button>';
  h+='<h3 class="xp-h">What’s happening</h3>'+D.hot.filter(function(p){return !hero||p.id!==hero.id}).slice(0,4).map(txTrend).join('')+txSearches(D);
  if(D.comms.length)h+='<h3 class="xp-h">Communities</h3>'+D.comms.slice(0,3).map(txComm).join('')+'<button type="button" class="tx-more" data-t="comms">Show more</button>';
  if(D.team.length)h+='<h3 class="xp-h">Who to follow</h3>'+D.team.filter(function(p){return !D.fol[p.id]}).slice(0,3).map(function(p){return txPerson(p,'team')}).join('')+'<button type="button" class="tx-more" data-t="team">Show more</button>';
  if(X.subj.length)h+='<h3 class="xp-h">Trending programmes</h3>'+X.subj.slice(0,5).map(function(s,i){return xpRow({attr:'data-prog="'+E(s.q)+'"',kick:(i+1)+' · Trending in Türkiye',title:s.label,meta:fxNum(s.n)+(s.n==1?' programme':' programmes')})}).join('');
  if(X.arts.length)h+='<h3 class="xp-h">Guides</h3>'+X.arts.slice(0,2).map(function(a){return xpRow({attr:'data-art="'+a.id+'"',kick:E(a.category||'Guide'),title:a.title,meta:(a.read_minutes||5)+' min read',ico:FXI.doc})}).join('');}
 else if(t==='trend')h+=txSearches(D)+(D.hot.length?'<h3 class="xp-h">Posts</h3>'+D.hot.slice(0,20).map(txTrend).join(''):'<p class="xp-sub">Nothing is trending yet.</p>');
 else if(t==='comms')h+='<p class="xp-sub">'+D.comms.length+' communities</p>'+D.comms.map(txComm).join('');
 else if(t==='progs')h+='<p class="xp-sub">'+fxNum(X.total)+' programmes at '+X.unis.length+' universities</p>'+X.subj.map(function(s,i){return xpRow({attr:'data-prog="'+E(s.q)+'"',kick:(i+1)+' · Trending',title:s.label,meta:fxNum(s.n)+(s.n==1?' programme':' programmes')})}).join('')
  +'<h3 class="xp-h">Universities</h3>'+X.unis.slice(0,30).map(function(u){return xpRow({attr:'data-uni="'+u.id+'"',title:u.name,meta:E((u.city||'')+(u.country?', '+u.country:''))+' · '+u.n+(u.n==1?' programme':' programmes'),img:xpPhoto(u.name)})}).join('');
 else if(t==='team')h+=D.team.map(function(p){return txPerson(p,'team')}).join('');
 return h}
async function txSearch(q){var s=q.replace(/[,%()*]/g,' ').trim();var like='%'+s+'%';var D=TX.d,X=D.x,lq=s.toLowerCase();var m=function(v){return String(v||'').toLowerCase().indexOf(lq)>=0};
 var r=await Promise.all([
  sb().from('profiles').select('id,first_name,last_name,email,photo_path,role').eq('role','student').or('first_name.ilike.'+like+',last_name.ilike.'+like+',email.ilike.'+like).limit(8),
  sb().from('leads').select('id,name,email,country,stage').or('name.ilike.'+like+',email.ilike.'+like).limit(8),
  sb().from('feed_posts').select('id,author_id,author_name,author_title,author_photo,title,body,images,audience,pinned,like_count,comment_count,repost_count,view_count,created_at,group_id').is('deleted_at',null).or('title.ilike.'+like+',body.ilike.'+like).order('created_at',{ascending:false}).limit(20),
  sb().from('programme_search').select('university_id,course').ilike('course',like).limit(40)]).catch(function(){return [{},{},{},{}]});
 var team=D.team.filter(function(p){return m(p.first_name+' '+p.last_name)||m(p.job_title)});
 var posts=(r[2].data||[]);posts.forEach(function(p){if(!fxFind(p.id))FX.posts.push(p)});
 var byU={};X.unis.forEach(function(u){byU[u.id]=u});var seen={},progs=[];(r[3].data||[]).forEach(function(p){var k=p.course+'|'+p.university_id;if(seen[k])return;seen[k]=1;progs.push({course:p.course,uni:byU[p.university_id]})});
 TX.res={q:s,students:r[0].data||[],leads:r[1].data||[],team:team,posts:posts,comms:D.comms.filter(function(g){return m(g.name)||m(g.description)}),unis:X.unis.filter(function(u){return m(u.name)||m(u.city)}),progs:progs,arts:X.arts.filter(function(a){return m(a.title)||m(a.category)})};return TX.res}
function txResPane(t){var R=TX.res;if(!R)return '';var h='';var people=function(n){return R.team.slice(0,n).map(function(p){return txPerson(p,'team')}).join('')+R.students.slice(0,n).map(function(p){return txPerson(p,'student')}).join('')+R.leads.slice(0,n).map(function(p){return txPerson(p,'lead')}).join('')};
 var progRow=function(p){return xpRow({attr:'data-prog="'+E(p.course)+'"',title:p.course,meta:p.uni?E(p.uni.name):'',img:p.uni?xpPhoto(p.uni.name):null})};
 var uniRow=function(u){return xpRow({attr:'data-uni="'+u.id+'"',title:u.name,meta:E((u.city||'')+(u.country?', '+u.country:''))+' · '+u.n+(u.n==1?' programme':' programmes'),img:xpPhoto(u.name)})};
 if(t==='top'){var pp=people(2);if(pp)h+='<h3 class="xp-h">People</h3>'+pp+'<button type="button" class="tx-more" data-r="people">View all</button>';
  if(R.posts.length)h+='<h3 class="xp-h">Posts</h3><div class="fx-pane tx-posts"><div class="fx-list">'+R.posts.slice(0,3).map(fxCard).join('')+'</div></div>'+(R.posts.length>3?'<button type="button" class="tx-more" data-r="latest">View all</button>':'');
  if(R.comms.length)h+='<h3 class="xp-h">Communities</h3>'+R.comms.slice(0,3).map(txComm).join('');
  if(R.unis.length||R.progs.length)h+='<h3 class="xp-h">Universities and programmes</h3>'+R.unis.slice(0,3).map(uniRow).join('')+R.progs.slice(0,4).map(progRow).join('');
  if(R.arts.length)h+='<h3 class="xp-h">Guides</h3>'+R.arts.slice(0,3).map(function(a){return xpRow({attr:'data-art="'+a.id+'"',title:a.title,meta:E(a.category||''),ico:FXI.doc})}).join('');}
 else if(t==='latest')h+=R.posts.length?'<div class="fx-pane tx-posts"><div class="fx-list">'+R.posts.map(fxCard).join('')+'</div></div>':'';
 else if(t==='people'){if(R.team.length)h+='<h3 class="xp-h">Team</h3>'+R.team.map(function(p){return txPerson(p,'team')}).join('');if(R.students.length)h+='<h3 class="xp-h">Students</h3>'+R.students.map(function(p){return txPerson(p,'student')}).join('');if(R.leads.length)h+='<h3 class="xp-h">Leads</h3>'+R.leads.map(function(p){return txPerson(p,'lead')}).join('')}
 else if(t==='comms')h+=R.comms.map(txComm).join('');
 else if(t==='unis')h+=R.unis.map(uniRow).join('')+(R.progs.length?'<h3 class="xp-h">Programmes</h3>'+R.progs.map(progRow).join(''):'');
 return h||'<div class="px-empty"><b>No results for “'+E(R.q)+'”</b><span>Try a name, an email, a university, a programme or a word from a post.</span></div>'}
async function teamSearchX(c,focus){var pf={};try{pf=OX.prof()||{}}catch(e){}
 var T=[['foryou','For you'],['trend','Trending'],['comms','Communities'],['progs','Programmes'],['team','Team']].filter(function(t){return OX.role!=='partner'||t[0]!=='team'}),RT=[['top','Top'],['latest','Latest'],['people','People'],['comms','Communities'],['unis','Universities']];
 c.innerHTML='<div class="xp tx"><div class="xp-top"><button type="button" class="xp-me" aria-label="Menu">'+fxAv({author_name:OX.name?OX.name(pf):'',author_photo_path:pf.photo_path})+'</button><label class="xp-q">'+FXI.search+'<input type="search" placeholder="Search myORBUNI" enterkeyhint="search" autocomplete="off"></label><button type="button" class="xp-set tx-x" aria-label="Clear" hidden>Cancel</button></div>'
  +'<div class="xp-tabs tx-tabs" role="tablist">'+T.map(function(t){return '<button type="button" role="tab" data-t="'+t[0]+'" class="'+(TX.tab===t[0]?'on':'')+'"><span>'+t[1]+'</span></button>'}).join('')+'</div>'
  +'<div class="xp-tabs tx-rtabs" role="tablist" hidden>'+RT.map(function(t){return '<button type="button" role="tab" data-r="'+t[0]+'" class="'+(TX.rtab===t[0]?'on':'')+'"><span>'+t[1]+'</span></button>'}).join('')+'</div><div class="tx-rec" hidden></div><div class="xp-body">'+orbSk(7)+'</div></div>';
 var body=c.querySelector('.xp-body'),inp=c.querySelector('.xp-q input'),tabs=c.querySelector('.tx-tabs'),rtabs=c.querySelector('.tx-rtabs'),rec=c.querySelector('.tx-rec'),cx=c.querySelector('.tx-x');
 try{await txLoad()}catch(e){body.innerHTML='<div class="px-empty"><b>Search did not load</b><span>Try again in a moment.</span></div>';return}
 function home(){tabs.hidden=false;rtabs.hidden=true;rec.hidden=true;body.hidden=false;body.classList.remove('orb-dim');delete body.dataset.r;body.innerHTML=txPane(TX.tab)}
 function showRec(){var a=txRecent();if(inp.value.trim()){rec.hidden=true;return}tabs.hidden=true;rtabs.hidden=true;body.hidden=true;rec.hidden=false;if(!a.length){rec.innerHTML='<p class="xp-sub">Search for people, students, leads, posts, communities, universities and programmes.</p>';return}rec.innerHTML='<div class="tx-rec-h"><b>Recent</b><button type="button" data-clear>Clear all</button></div>'+a.map(function(x){return '<button type="button" class="tx-rec-r" data-q="'+E(x)+'">'+FXI.search+'<span>'+E(x)+'</span></button>'}).join('')}
 var seq=0;async function run(v){var my=++seq;tabs.hidden=true;rtabs.hidden=false;rec.hidden=true;body.hidden=false;if(body.dataset.r&&body.children.length)body.classList.add('orb-dim');else body.innerHTML=orbSk(6,'l','Looking through people, students, leads, programmes and posts');try{await txSearch(v)}catch(e){}if(my!==seq)return;body.classList.remove('orb-dim');body.dataset.r='1';body.innerHTML=txResPane(TX.rtab);if(typeof fxVids==='function')try{fxVids(body)}catch(_){}}
 home();if(TX.want){inp.value=TX.want;TX.want='';cx.hidden=false;run(inp.value)}else if(focus){try{inp.focus({preventScroll:true})}catch(e){}showRec()}
 var tq=null;inp.oninput=function(){clearTimeout(tq);var v=inp.value.trim();cx.hidden=!v&&document.activeElement!==inp;if(!v){seq++;home();if(document.activeElement===inp)showRec();return}tq=setTimeout(function(){run(v)},260)};
 inp.addEventListener('focus',function(){cx.hidden=false;if(!inp.value.trim())showRec()});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&inp.value.trim()){txRemember(inp.value);clearTimeout(tq);run(inp.value.trim());inp.blur()}});
 cx.onclick=function(){inp.value='';cx.hidden=true;seq++;inp.blur();home()};
 tabs.onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;TX.tab=b.dataset.t;tabs.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});body.innerHTML=txPane(TX.tab)};
 rtabs.onclick=function(e){var b=e.target.closest('[data-r]');if(!b)return;TX.rtab=b.dataset.r;rtabs.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});body.innerHTML=txResPane(TX.rtab)};
 rec.onclick=function(e){if(e.target.closest('[data-clear]')){try{localStorage.removeItem(TXK)}catch(_){}rec.hidden=true;return}var r=e.target.closest('[data-q]');if(!r)return;inp.value=r.dataset.q;txRemember(r.dataset.q);run(r.dataset.q)};
 c.querySelector('.xp-me').onclick=function(){try{OX.drawer()}catch(_){}};
 body.onclick=async function(e){var t=e.target,x;if(inp.value.trim())txRemember(inp.value);
  if((x=t.closest('[data-follow]'))){e.stopPropagation();var id=x.dataset.follow;var on=!x.classList.contains('on');x.classList.toggle('on',on);x.textContent=on?'Following':'Follow';var q=await sb().rpc('toggle_follow',{p_id:id});if(q.error){x.classList.toggle('on',!on);x.textContent=!on?'Following':'Follow';try{OX.toast(OX.err(q.error),true)}catch(_){}return}if(q.data)TX.d.fol[id]=1;else delete TX.d.fol[id];return}
  if((x=t.closest('[data-tq]'))){inp.value=x.dataset.tq;txRemember(x.dataset.tq);run(x.dataset.tq);return}
  if((x=t.closest('.tx-more[data-t]'))){var tb=tabs.querySelector('[data-t="'+x.dataset.t+'"]');if(tb)tb.click();c.scrollIntoView&&window.scrollTo(0,0);return}
  if((x=t.closest('.tx-more[data-r]'))){var rb=rtabs.querySelector('[data-r="'+x.dataset.r+'"]');if(rb)rb.click();return}
  if((x=t.closest('[data-team]'))){pxPage(x.dataset.team);return}
  if((x=t.closest('[data-student]'))){try{OXT.student(x.dataset.student)}catch(_){}return}
  if((x=t.closest('[data-lead]'))){try{OXT.lead(x.dataset.lead)}catch(_){}return}
  if((x=t.closest('.tx-cm[data-g]'))){commOpen(x.dataset.g);return}
  if((x=t.closest('[data-uni]'))){window.open('/universities/','_blank','noopener');return}
  if((x=t.closest('[data-prog]'))){window.open('/universities/?q='+encodeURIComponent(x.dataset.prog),'_blank','noopener');return}
  if((x=t.closest('[data-art]'))){xpArticle(x.dataset.art);return}
  if((x=t.closest('[data-post]'))){var p0=fxFind(x.dataset.post)||TX.d.posts.filter(function(p){return p.id===x.dataset.post})[0];if(p0){if(!fxFind(p0.id))FX.posts.push(p0);fxPostPage(p0,false)}return}
  var art=t.closest('.fx-post[data-id]');if(!art)return;
  var pp=t.closest('[data-pid]');if(pp&&pp.dataset.pid){pxPage(pp.dataset.pid);return}
  var gg=t.closest('[data-gid]');if(gg){commOpen(gg.dataset.gid);return}
  var mu=t.closest('.fx-mute');if(mu){fxSound(mu);return}
  if(t.closest('.fx-v')){fxPlayer(art.dataset.id);return}
  if((x=t.closest('[data-a]'))){fxAct(x,art);return}
  var mo=t.closest('.fx-more');if(mo){art.querySelector('.fx-body').classList.remove('clamp');mo.remove();return}
  var z=t.closest('[data-zoom]');if(z){fxZoom(fxFind(art.dataset.id)||{},Number(z.dataset.zoom));return}
  if(t.closest('a,button,video'))return;var pz=fxFind(art.dataset.id);if(pz)fxPostPage(pz,false)}}
function hookTeamSearch(){try{if(!window.OX||(OX.role!=='team'&&OX.role!=='partner')||!OX.R||!OX.R.byId)return;if(!OX.R.byId.find){if(OX.role!=='partner')return;/* 18 Dec: partners get the same search page as the team */var ns={id:'find',label:'Search',icon:'search',noHead:true,wide:true};OX.R.sections.push(ns);OX.R.byId.find=ns}var s=OX.R.byId.find;if(s.__tx)return;s.__tx=1;s.noHead=true;s.render=function(b){var f=TX.focus;TX.focus=false;return teamSearchX(b,f)};
 if(OX.search&&!OX.search.__tx){var os=OX.search;OX.search=function(){if(OX.role==='team'||OX.role==='partner'){try{OX.closeSheet(true)}catch(_){}if(OX.role==='team'&&cxKind()&&!document.querySelector('.cxf-pg'))return cxFind(cxKind());TX.focus=OX.role==='team';if(OX.cur==='find'){var i=document.querySelector('#ox .tx .xp-q input');if(i){i.focus();return}}return OX.go('find')}return os.apply(this,arguments)};OX.search.__tx=1}
 if(OX.cur==='find')OX.refresh()}catch(e){}}
/* ===== Sign-out transition, the mirror of the sign-in one: team = the screen closes into the globe (X), partner = the feed sinks and the globe spins back in (Threads), student = a soft settle (Apple). "See you soon, {first}". ===== */
var BYE={on:false};
function byeKind(){var r=(window.OX&&OX.role)||'';if(r==='team'||r==='admin'||r==='staff')return 'team';if(r==='partner')return 'partner';return 'student'}
function orbBye(){if(BYE.on)return Promise.resolve();BYE.on=true;
 return new Promise(function(done){try{
  var kind=byeKind(),H=document.documentElement,light=H.getAttribute('data-theme')==='light',red=false;try{red=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  var p={};try{p=OX.prof()||{}}catch(e){}var first=String(p.first_name||'').trim();
  var bg=kind==='team'?'#000':light?'#fafafa':(kind==='partner'?'#101010':'#000'),fg=kind!=='team'&&light?'#111':'#f5f5f7';
  var w=document.createElement('div');w.id='orb-bye';w.className='r-'+kind;w.setAttribute('role','status');w.setAttribute('aria-live','polite');
  w.innerHTML='<div class="by-bg" style="background:'+bg+'"></div><div class="by-c"><img class="by-logo" src="/assets/brand/orbuni-mark-256.png" alt="" width="96" height="96"><p class="by-hi" style="color:'+fg+'">'+E(first?'See you soon, '+first:'See you soon')+'<small>You’re signed out</small></p></div>';
  document.body.appendChild(w);try{OX.closeSheet(true)}catch(e){}try{if(OX.closeDrawer)OX.closeDrawer(true)}catch(e){}
  var hold=red?250:400;
  function end(){setTimeout(function(){done()},hold)}
  if(red){w.classList.add('in','show');return end()}
  if(kind==='team'){var b=w.querySelector('.by-bg'),R=Math.hypot(innerWidth,innerHeight)*.6+40,s=performance.now(),D=460;
   b.style.opacity='1';(function f(now){var k=Math.min(1,(now-s)/D),e=1-Math.pow(1-k,3),r=Math.max(0,R*(1-e));var m='radial-gradient(circle at 50% 50%, transparent '+r.toFixed(1)+'px, #000 '+(r+1.5).toFixed(1)+'px)';b.style.webkitMaskImage=m;b.style.maskImage=m;
    if(k<1)requestAnimationFrame(f);else{b.style.webkitMaskImage='none';b.style.maskImage='none'}})(s);
   H.classList.add('by-shrink');setTimeout(function(){w.classList.add('in')},260);setTimeout(function(){w.classList.add('show');end()},520);}
  else if(kind==='partner'){H.classList.add('by-sink');requestAnimationFrame(function(){w.classList.add('fade')});setTimeout(function(){w.classList.add('in')},120);setTimeout(function(){w.classList.add('show');end()},640);}
  else{H.classList.add('by-settle');requestAnimationFrame(function(){w.classList.add('fade')});setTimeout(function(){w.classList.add('in')},90);setTimeout(function(){w.classList.add('show');end()},420);}
 }catch(e){done()}})}
/* ===== "Log out of Orbuni?" like X: logo, title, one line, Log out + Cancel. Every sign-out button asks first. ===== */
function orbLogoutAsk(all){if(BYE.asked)return Promise.resolve(true);return new Promise(function(res){
 var old=document.getElementById('orb-ask');if(old)old.remove();
 var w=document.createElement('div');w.id='orb-ask';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','orb-ask-t');
 w.innerHTML='<div class="ak-dim"></div><div class="ak-card" tabindex="-1"><img class="ak-logo" src="/assets/brand/orbuni-mark-256.png" alt="" width="40" height="40"><h2 id="orb-ask-t">'+(all?'Log out on all devices?':'Log out of Orbuni?')+'</h2><p>'+(all?'You’ll be signed out on this phone and every other device. You can always log back in.':'You can always log back in at any time.')+'</p><button type="button" class="ak-go">Log out</button><button type="button" class="ak-no">Cancel</button></div>';
 document.body.appendChild(w);requestAnimationFrame(function(){w.classList.add('on')});var prev=document.activeElement;
 function close(ok){if(!w.isConnected)return;document.removeEventListener('keydown',key,true);w.classList.remove('on');setTimeout(function(){w.remove()},180);if(ok)BYE.asked=true;else try{prev&&prev.focus&&prev.focus()}catch(e){}res(!!ok)}
 function key(e){if(e.key==='Escape'){e.preventDefault();close(false)}if(e.key==='Tab'){var b=[w.querySelector('.ak-go'),w.querySelector('.ak-no')];var i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+2)%2].focus()}}
 document.addEventListener('keydown',key,true);setTimeout(function(){try{w.querySelector('.ak-card').focus({preventScroll:true})}catch(e){}},60);
 w.querySelector('.ak-go').onclick=function(){close(true)};w.querySelector('.ak-no').onclick=function(){close(false)};w.querySelector('.ak-dim').onclick=function(){close(false)};})}
function opsEmpty(){try{if(!window.OX||OX.role!=='team')return;var pg=[].slice.call(document.querySelectorAll('#ox .tm-page')).filter(function(b){return b.children.length===1&&b.firstElementChild&&b.firstElementChild.classList.contains('tm-stats')&&!b.querySelector('.tm-empty')&&/0\s*Tools/.test(b.textContent)});pg.forEach(function(b){b.insertAdjacentHTML('beforeend','<div class="tm-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg><b>No tools recorded yet</b><span>The apps and services myORBUNI pays for show up here, with what each one costs and when it renews.</span></div>')})}catch(e){}}
/* ===== Student search like X: suggestions appear as you type (subjects, universities, cities, communities), then results by word, so
   "medicine english istanbul" finds "Medicine (English)" at a university in Istanbul. Programmes · Universities · Communities · Posts. ===== */
var SX={seq:0,cache:{}};
var SXSTOP={'in':1,'at':1,'the':1,'of':1,'for':1,'and':1,'a':1,'an':1,'to':1,'with':1,'programme':1,'programmes':1,'program':1,'programs':1,'course':1,'courses':1,'degree':1,'study':1,'university':0};
var SXLANG={english:'English',turkish:'Turkish',ingilizce:'English','türkçe':'Turkish',turkce:'Turkish'};
var SXSUBJ=[['Medicine','medicine','subj-medicine'],['Dentistry','dent','subj-dentistry'],['Pharmacy','pharm','subj-pharmacy'],['Nursing','nurs','subj-nursing'],['Engineering','engineering','subj-engineering'],['Computer science','comput','subj-computer'],['Business','business','subj-business'],['Law','law','subj-law'],['Architecture','architect','subj-architecture'],['Psychology','psycholog','subj-psychology']];
function sxRecent(){try{return JSON.parse(localStorage.getItem('orb_srch')||'[]')}catch(e){return []}}
window.orbRecent=sxRecent;window.orbRemember=function(v){sxRemember(v)};
function sxRemember(v){v=String(v||'').trim();if(v.length<2)return;try{sb().rpc('log_search',{p_term:v}).then(function(){},function(){})}catch(e){}try{var l=sxRecent().filter(function(x){return x.toLowerCase()!==v.toLowerCase()});l.unshift(v);localStorage.setItem('orb_srch',JSON.stringify(l.slice(0,8)))}catch(e){}}
function sxMark(text,q){text=String(text||'');var i=text.toLowerCase().indexOf(q.toLowerCase());if(!q||i<0)return E(text);return E(text.slice(0,i))+'<b>'+E(text.slice(i,i+q.length))+'</b>'+E(text.slice(i+q.length))}
function sxWords(v){var lang=null,w=[];String(v||'').toLowerCase().replace(/[(),%*.]/g,' ').split(/\s+/).forEach(function(x){if(!x)return;if(SXLANG[x]){lang=SXLANG[x];return}if(SXSTOP[x])return;w.push(x)});return {words:w,lang:lang}}
async function sxIndex(){var D={unis:[],subj:[],groups:[]};try{var X=await xpLoad();D.unis=X.unis||[];D.subj=X.subj||[]}catch(e){}try{await commLoad();D.groups=(CM.groups||[]).filter(function(g){return !g.archived})}catch(e){}return D}
function sxSuggest(D,v){var q=v.trim().toLowerCase();if(!q)return [];var out=[],seen={};function add(o){var k=o.kind+'|'+o.label.toLowerCase();if(seen[k])return;seen[k]=1;out.push(o)}
 D.subj.forEach(function(s){if(s.label.toLowerCase().indexOf(q)>=0||q.indexOf(s.q)>=0)add({kind:'subj',label:s.label,sub:fxNum(s.n)+(s.n==1?' programme':' programmes'),q:s.q})});
 D.unis.forEach(function(u){if(String(u.name).toLowerCase().indexOf(q)>=0)add({kind:'uni',label:u.name,sub:(u.city||'')+(u.n?' · '+u.n+(u.n==1?' programme':' programmes'):''),id:u.id,img:xpPhoto(u.name)})});
 var cities={};D.unis.forEach(function(u){if(u.city&&u.city.toLowerCase().indexOf(q)>=0)cities[u.city]=(cities[u.city]||0)+1});Object.keys(cities).forEach(function(c){add({kind:'city',label:c,sub:cities[c]+' universities'})});
 D.groups.forEach(function(g){if(String(g.name).toLowerCase().indexOf(q)>=0)add({kind:'comm',label:g.name,sub:(fxNum(g.member_count||0)||'0')+' members · Community',id:g.id,g:g})});
 sxRecent().forEach(function(r){if(r.toLowerCase().indexOf(q)===0&&r.toLowerCase()!==q)add({kind:'recent',label:r,sub:'Recent'})});
 out.sort(function(a,b){var ai=a.label.toLowerCase().indexOf(q),bi=b.label.toLowerCase().indexOf(q);return (ai===0?0:1)-(bi===0?0:1)});return out.slice(0,7)}
var SXI={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>'};
function sxSugRow(o,q){var ic=o.kind==='uni'?(o.img?'<img src="'+E(o.img)+'" alt="" loading="lazy" onerror="this.remove()">':FXI.users):o.kind==='comm'?commTile(o.g):o.kind==='city'?SXI.pin:o.kind==='recent'?SXI.clock:o.kind==='subj'?SXI.book:SXI.search;
 return '<button type="button" class="sx-sug" data-k="'+o.kind+'" data-v="'+E(o.label)+'"'+(o.id!=null?' data-id="'+E(o.id)+'"':'')+(o.q?' data-q="'+E(o.q)+'"':'')+'><span class="sx-ic'+(o.kind==='uni'||o.kind==='comm'?' ph':'')+'">'+ic+'</span><span class="sx-t"><span>'+sxMark(o.label,q)+'</span><small>'+E(o.sub||'')+'</small></span><i class="sx-fill" data-fill="'+E(o.label)+'" aria-label="Use '+E(o.label)+'">'+SXI.arrow+'</i></button>'}
function sxProg(p){var fee=p.net_fee?fmoney(Number(p.net_fee)):'';return '<div class="sx-prog" data-pid="'+E(p.id)+'" data-uni="'+E(p.university_id)+'" role="button" tabindex="0"><span class="sx-ic ph">'+(xpPhoto(p.university)?'<img src="'+E(xpPhoto(p.university))+'" alt="" loading="lazy" onerror="this.remove()">':SXI.book)+'</span><span class="sx-t"><span><b>'+E(p.course)+'</b></span><small>'+E([p.university,p.degree_level,p.language,p.duration].filter(Boolean).join(' · '))+'</small></span>'+(fee?'<span class="sx-fee">'+(p.discount_pct&&p.published_fee?'<s>'+E(fmoney(Number(p.published_fee)))+'</s>':'')+'<b>'+E(fee)+'</b><small>'+(p.is_yearly===false?'total':'per year')+'</small></span>':'')+'</div>'}
async function sxQuery(v){var W=sxWords(v),cols='id,course,university,university_id,city,degree_level,language,duration,net_fee,published_fee,discount_pct,is_yearly';
 function build(words){var q=sb().from('programme_search').select(cols);words.forEach(function(w){var s=w.replace(/[,()]/g,'');q=q.or('course.ilike.%'+s+'%,university.ilike.%'+s+'%,city.ilike.%'+s+'%')});if(W.lang)q=q.ilike('language','%'+W.lang+'%');return q.order('net_fee',{ascending:true,nullsFirst:false}).limit(40)}
 var words=W.words.length?W.words:[];var r=await build(words);var rows=r.data||[];
 if(!rows.length&&words.length>1){r=await build([words.slice().sort(function(a,b){return b.length-a.length})[0]]);rows=r.data||[]}
 if(!rows.length&&words.length===1&&words[0].length>=5){r=await build([words[0].slice(0,words[0].length-2)]);rows=r.data||[]}
 return rows}
async function sxResults(v,D){var q=v.trim(),lq=q.toLowerCase(),W=sxWords(q);var m=function(s){var t=String(s||'').toLowerCase();return W.words.length?W.words.every(function(w){return t.indexOf(w)>=0}):t.indexOf(lq)>=0};
 var res=await Promise.all([sxQuery(q).catch(function(){return []}),sb().from('feed_posts').select('id,author_id,author_name,author_title,author_photo,title,body,images,audience,pinned,like_count,comment_count,repost_count,view_count,created_at,group_id').is('deleted_at',null).or('title.ilike.%'+q.replace(/[,()%*]/g,' ')+'%,body.ilike.%'+q.replace(/[,()%*]/g,' ')+'%').order('created_at',{ascending:false}).limit(8).then(function(r){return r.data||[]},function(){return []})]);
 var progs=res[0],posts=res[1];posts.forEach(function(p){if(!fxFind(p.id))FX.posts.push(p)});
 var unis=D.unis.filter(function(u){return m(u.name+' '+(u.city||''))}).slice(0,6),comms=D.groups.filter(function(g){return m(g.name+' '+(g.description||''))}).slice(0,4);
 var subj=D.subj.filter(function(s){return lq.indexOf(s.q)>=0||s.label.toLowerCase().indexOf(lq)>=0});
 var h='';
 if(subj.length)h+='<div class="sx-chips">'+subj.map(function(s){return '<button type="button" data-cat="'+E(s.label)+'" data-q="'+E(s.q)+'">'+SXI.search+'All '+E(s.label)+' programmes <span>'+fxNum(s.n)+'</span></button>'}).join('')+'</div>';
 if(progs.length)h+='<h3 class="sx-h">Programmes<span>'+progs.length+(progs.length>=40?'+':'')+'</span></h3>'+progs.map(sxProg).join('');
 if(unis.length)h+='<h3 class="sx-h">Universities</h3>'+unis.map(function(u){return '<button type="button" class="sx-sug" data-k="uni" data-id="'+E(u.id)+'"><span class="sx-ic ph">'+(xpPhoto(u.name)?'<img src="'+E(xpPhoto(u.name))+'" alt="" loading="lazy" onerror="this.remove()">':FXI.users)+'</span><span class="sx-t"><span>'+sxMark(u.name,q)+'</span><small>'+E((u.city||'')+(u.n?' · '+u.n+(u.n==1?' programme':' programmes'):''))+'</small></span></button>'}).join('');
 if(comms.length)h+='<h3 class="sx-h">Communities</h3>'+comms.map(function(g){return '<button type="button" class="sx-sug" data-k="comm" data-id="'+E(g.id)+'"><span class="sx-ic ph">'+commTile(g)+'</span><span class="sx-t"><span>'+sxMark(g.name,q)+'</span><small>'+(fxNum(g.member_count||0)||'0')+' members</small></span></button>'}).join('');
 if(posts.length)h+='<h3 class="sx-h">Posts</h3>'+posts.slice(0,5).map(function(p){var im=xpPostImg(p);return '<button type="button" class="sx-sug" data-k="post" data-id="'+E(p.id)+'"><span class="sx-ic ph">'+(im?'<img src="'+E(im)+'" alt="" loading="lazy" onerror="this.remove()">':FXI.doc)+'</span><span class="sx-t"><span>'+sxMark(p.title||String(p.body||'').slice(0,90),q)+'</span><small>'+E((p.author_name||'Orbuni')+' · '+fxAgo(p.created_at))+'</small></span></button>'}).join('');
 return h}
async function sxFind(q0){try{OXS.closeFind&&OXS.closeFind()}catch(e){}try{OX.closeSheet(true)}catch(e){}
 var o=document.createElement('div');o.id='np-find';o.className='np-find sx';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Search');
 o.innerHTML='<div class="np-fh"><div class="np-fin">'+SXI.search+'<input id="np-q" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search myORBUNI" value="'+E(q0||'')+'"><button class="np-clr" aria-label="Clear" hidden>×</button></div><button class="np-cancel">Cancel</button></div><div class="np-fb sx-b"><div class="sx-sugs"></div><div class="sx-res"></div></div>';
 document.body.appendChild(o);document.documentElement.classList.add('np-finding');requestAnimationFrame(function(){o.classList.add('on')});
 /* Back closes the search first and leaves the page under it alone */
 var H1=false;try{history.pushState({ox:'find'},'',location.href);H1=true;OX._skipPop=true}catch(e){}
 function popF(){if(!o.isConnected){removeEventListener('popstate',popF);return}if(history.state&&history.state.ox==='find'){OX._skipPop=true;return}H1=false;removeEventListener('popstate',popF);close()}addEventListener('popstate',popF);
 var inp=o.querySelector('#np-q'),SG=o.querySelector('.sx-sugs'),RS=o.querySelector('.sx-res'),clr=o.querySelector('.np-clr'),D={unis:[],subj:[],groups:[]},t=null;
 function close(){if(H1&&history.state&&history.state.ox==='find'){H1=false;OX._skipPop=true;history.back()}o.classList.remove('on');document.documentElement.classList.remove('np-finding');setTimeout(function(){o.remove()},260)}
 o.querySelector('.np-cancel').onclick=close;
 var tab='foryou',TR={posts:[],searches:[]};
 function trRow(p){var im=xpPostImg(p);return '<button type="button" class="sx-sug" data-k="post" data-id="'+E(p.id)+'"><span class="sx-ic ph">'+(im?'<img src="'+E(im)+'" alt="" loading="lazy" onerror="this.remove()">':FXI.doc)+'</span><span class="sx-t"><span>'+E(p.title||String(p.body||'').slice(0,90))+'</span><small>'+E((p.author_name||'Orbuni')+' · '+(fxNum(p.like_count)||'0')+' likes · '+(fxNum(p.comment_count)||'0')+' replies')+'</small></span></button>'}
 function trSearch(){return TR.searches.length?'<h3 class="sx-h">Trending searches</h3>'+TR.searches.map(function(t,i){return '<button type="button" class="sx-sug" data-try="'+E(t.term)+'"><span class="sx-ic">'+SXI.search+'</span><span class="sx-t"><small>'+(i+1)+' · Trending on myORBUNI</small><span><b>'+E(t.term)+'</b></span><small>'+t.people+(t.people===1?' person':' people')+' searched this</small></span></button>'}).join(''):''}
 function pane(){var rc=sxRecent(),h='';
  if(tab==='foryou'){h+=(rc.length?'<h3 class="sx-h">Recent<button type="button" class="sx-clear">Clear</button></h3>'+rc.slice(0,5).map(function(x){return sxSugRow({kind:'recent',label:x,sub:''},'')}).join(''):'')
   +trSearch()+(TR.posts.length?'<h3 class="sx-h">What’s happening</h3>'+TR.posts.slice(0,4).map(function(p){FX.posts.indexOf(p)<0&&!fxFind(p.id)&&FX.posts.push(p);return trRow(p)}).join(''):'')
   +'<h3 class="sx-h">Browse by subject</h3><div class="np-tiles sx-tiles">'+SXSUBJ.map(function(s){return '<button class="np-tile" data-cat="'+E(s[0])+'" data-q="'+E(s[1])+'"><img src="/assets/img/hd/'+s[2]+'-800.webp" alt="" loading="lazy" decoding="async" width="800" height="450"><b>'+E(s[0])+'</b></button>'}).join('')+'</div>'}
  else if(tab==='trend'){h+=trSearch()+(TR.posts.length?'<h3 class="sx-h">Posts</h3>'+TR.posts.map(function(p){!fxFind(p.id)&&FX.posts.push(p);return trRow(p)}).join(''):'')+(!TR.searches.length&&!TR.posts.length?'<div class="sx-empty"><b>Nothing trending yet</b><span>As people post and search, what’s popular shows up here.</span></div>':'')}
  else if(tab==='comms'){h+=D.groups.length?D.groups.slice().sort(function(a,b){return (b.member_count||0)-(a.member_count||0)}).map(function(g){return '<button type="button" class="sx-sug" data-k="comm" data-id="'+E(g.id)+'"><span class="sx-ic ph">'+commTile(g)+'</span><span class="sx-t"><span>'+E(g.name)+'</span><small>'+(fxNum(g.member_count||0)||'0')+' members'+(g.description?' · '+E(g.description):'')+'</small></span></button>'}).join(''):orbSk(6)}
  else if(tab==='unis'){h+=D.unis.length?D.unis.map(function(u){return '<button type="button" class="sx-sug" data-k="uni" data-id="'+E(u.id)+'"><span class="sx-ic ph">'+(xpPhoto(u.name)?'<img src="'+E(xpPhoto(u.name))+'" alt="" loading="lazy" onerror="this.remove()">':FXI.users)+'</span><span class="sx-t"><span>'+E(u.name)+'</span><small>'+E((u.city||'')+(u.n?' · '+u.n+(u.n==1?' programme':' programmes'):''))+'</small></span></button>'}).join(''):orbSk(6)}
  return h}
 function idle(){SG.innerHTML='';RS.classList.remove('orb-dim');delete RS.dataset.r;RS.innerHTML='<div class="sx-tabs" role="tablist">'+[['foryou','For you'],['trend','Trending'],['comms','Communities'],['unis','Universities']].map(function(t){return '<button type="button" role="tab" data-tab="'+t[0]+'" class="'+(tab===t[0]?'on':'')+'"><span>'+t[1]+'</span></button>'}).join('')+'</div><div class="sx-pane">'+pane()+'</div>'}
 Promise.all([sb().rpc('feed_trending',{p_limit:15}),sb().rpc('trending_searches',{p_limit:8})]).then(function(r){TR.posts=(r[0]&&r[0].data)||[];TR.searches=(r[1]&&r[1].data)||[];if(!inp.value.trim())idle()},function(){});
 function typing(){var v=inp.value.trim();clr.hidden=!v;if(!v){SX.seq++;idle();return}
  var sg=sxSuggest(D,v);SG.innerHTML=sg.length?sg.map(function(x){return sxSugRow(x,v)}).join(''):'';
  clearTimeout(t);if(v.length<2){RS.classList.remove('orb-dim');delete RS.dataset.r;RS.innerHTML='';return}var my=++SX.seq;if(RS.dataset.r&&RS.children.length)RS.classList.add('orb-dim');else RS.innerHTML=orbSk(5,'l',sxLook(D));
  t=setTimeout(async function(){var h='';try{h=await sxResults(v,D)}catch(e){}if(my!==SX.seq)return;RS.classList.remove('orb-dim');RS.dataset.r='1';RS.innerHTML=h||'<div class="sx-empty"><b>No results for “'+E(v)+'”</b><span>Try a subject like Medicine, a university, or a city like Istanbul.</span></div>';try{fxVids(RS)}catch(_){}},260)}
 function go(v){inp.value=v;sxRemember(v);typing();inp.blur()}
 inp.addEventListener('input',typing);inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();sxRemember(inp.value);typing();inp.blur()}if(e.key==='Escape')close()});
 clr.onclick=function(){inp.value='';typing();inp.focus()};
 o.addEventListener('click',function(e){var x=e.target,b;
  if((b=x.closest('[data-fill]'))){e.stopPropagation();inp.value=b.dataset.fill+' ';inp.focus();typing();return}
  if(x.closest('.sx-clear')){try{localStorage.removeItem('orb_srch')}catch(_){}idle();return}
  if((b=x.closest('[data-tab]'))){tab=b.dataset.tab;idle();return}
  if((b=x.closest('[data-try]'))){go(b.dataset.try);return}
  if((b=x.closest('[data-cat]'))){if(inp.value.trim())sxRemember(inp.value);close();setTimeout(function(){try{OXS.cat(b.dataset.cat,b.dataset.q)}catch(_){}},200);return}
  if((b=x.closest('.sx-sug'))){var k=b.dataset.k;if(inp.value.trim())sxRemember(inp.value);
   if(k==='uni'){close();setTimeout(function(){try{OXS.uni(b.dataset.id)}catch(_){}},200);return}
   if(k==='comm'){close();setTimeout(function(){commOpen(b.dataset.id)},200);return}
   if(k==='post'){var pp=fxFind(b.dataset.id);close();if(pp)setTimeout(function(){fxPostPage(pp,false)},200);return}
   if(k==='subj'){close();setTimeout(function(){try{OXS.cat(b.dataset.v,b.dataset.q)}catch(_){}},200);return}
   go(b.dataset.v);return}
  if((b=x.closest('.sx-prog[data-uni]'))){sxRemember(inp.value);close();setTimeout(function(){try{OXS.uni(b.dataset.uni)}catch(_){}},200);return}
  var art=x.closest('.fx-post[data-id]');if(art){var p=fxFind(art.dataset.id);var a=x.closest('[data-a]');if(a&&p){fxAct(a,art);return}if(x.closest('[data-zoom]')){fxZoom(p||{},Number(x.closest('[data-zoom]').dataset.zoom));return}if(p){close();setTimeout(function(){fxPostPage(p,false)},200)}}});
 idle();if(q0)typing();setTimeout(function(){try{inp.focus()}catch(e){}},80);
 sxIndex().then(function(d){D=d;if(inp.value.trim())typing();else idle()});}
function hookStudentSearch(){try{if(!window.OX||OX.role!=='student'||!window.OXS||OXS.__sx)return;OXS.__sx=1;OXS.find=function(q){return sxFind(q)};
 if(OX.search&&!OX.search.__sx){var os=OX.search;OX.search=function(){if(OX.role==='student')return sxFind();return os.apply(this,arguments)};OX.search.__sx=1}}catch(e){}}
/* ===== Feed: the tab bar and the + button slide away while you scroll down to read, and come back the moment you scroll up (X) ===== */
function fxAutoHide(pane){try{var sc=pane.closest('.om-page');var H=document.documentElement;var last=0,acc=0;
 function y(){return sc&&sc.scrollHeight>sc.clientHeight+4?sc.scrollTop:(window.scrollY||0)}
 function on(){if(!document.body.contains(pane)){H.classList.remove('fx-bars-off');return}var v=y(),d=v-last;last=v;if(v<60){acc=0;H.classList.remove('fx-bars-off');return}
  if((d>0&&acc<0)||(d<0&&acc>0))acc=0;acc+=d;if(acc>24)H.classList.add('fx-bars-off');else if(acc<-16)H.classList.remove('fx-bars-off')}
 if(pane.__ah)return;pane.__ah=1;(sc||window).addEventListener('scroll',on,{passive:true});if(sc)window.addEventListener('scroll',on,{passive:true});}catch(e){}}
function fxBarsTidy(){try{var H=document.documentElement;if(!H.classList.contains('fx-bars-off'))return;var ps=document.querySelectorAll('#ox .fx-pane');var vis=[].some.call(ps,function(p){var pg=p.closest('.om-page');return pg&&pg===[].slice.call(document.querySelectorAll('#ox .om-page')).pop()});if(!vis)H.classList.remove('fx-bars-off')}catch(e){}}
(function(){function t(){var H=document.documentElement;var pg=document.querySelector('#ox-col');var y=Math.max(window.scrollY||0,pg&&pg.scrollTop||0);H.classList.toggle('st-top',y<30)}window.addEventListener('scroll',t,{passive:true});document.addEventListener('scroll',t,{passive:true,capture:true});setTimeout(t,500);setInterval(t,1500)})();
/* ===== ORBUNI AI, rebuilt: full screen (no tab bar), a visible thinking process, the answer appears word by word, you can scroll and read
   while it writes (no forced jump), every chat is kept in History. Same AI service as before (orbStream). ===== */
var AIX={archKey:function(s){return 'orb-ai-archive-'+s}};
var AXI={back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 hist:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4"/><path d="M12 8v4l3 2"/></svg>',
 newc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>',
 clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M20.5 11.5 12 20a5 5 0 0 1-7-7l9-9a3.3 3.3 0 0 1 4.7 4.7l-9 9a1.7 1.7 0 0 1-2.4-2.4l8.3-8.3"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/></svg>',
 ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 stop:'<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>'};
function aixMd(s){s=E(s||'');s=s.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')
 .replace(/^#{1,3}\s+(.*)$/gm,'<h4>$1</h4>').replace(/^[ \t]*(?:[-•]|\d+[.)])[ \t]+(.*)$/gm,'<li>$1</li>').replace(/((?:<li>.*<\/li>\n?)+)/g,function(m){return '<ul>'+m.replace(/\n/g,'')+'</ul>\n'});
 return s.split(/\n{2,}/).map(function(x){return /^<(ul|h4)/.test(x)?x:'<p>'+x.replace(/\n/g,'<br>')+'</p>'}).join('').replace(/<br>(<ul>|<h4>)/g,'</p>$1').replace(/(<\/ul>|<\/h4>)<br>/g,'$1<p>').replace(/<p>(<br>)*<\/p>/g,'')}
function aixArchive(section){try{return JSON.parse(localStorage.getItem(AIX.archKey(section))||'[]')}catch(e){return []}}
function aixSaveArchive(section,a){try{localStorage.setItem(AIX.archKey(section),JSON.stringify(a.slice(0,30)))}catch(e){}}
function aixX(host,section,chips){
 var A=OX.x('ASK')||{history:{},drafts:{}};if(!A.history)A.history={};var thread=A.history[section]||(A.history[section]=[]);
 var persist=function(){try{var ap=OX.x('askPersist');if(typeof ap==='function')ap()}catch(e){}};
 var pf={};try{pf=OX.prof()||{}}catch(e){}var first=String(pf.first_name||'').trim();
 document.documentElement.classList.add('aix-on');
 host.innerHTML='<div class="aix"><header class="aix-h"><button type="button" class="aix-ic aix-back" aria-label="Back">'+AXI.back+'</button><div class="aix-t"><img src="/assets/brand/orbuni-mark-transparent-112.png" alt=""><b>myORBUNI AI</b></div><button type="button" class="aix-ic aix-hist" aria-label="History">'+AXI.hist+'</button><button type="button" class="aix-ic aix-new" aria-label="New chat">'+AXI.newc+'</button></header>'
  +'<div class="aix-log" role="log" aria-live="polite"></div><button type="button" class="aix-down" aria-label="Scroll to the newest" hidden>'+AXI.down+'</button>'
  +'<div class="aix-bot"><div class="aix-att" hidden></div><form class="aix-bar"><label class="aix-ic aix-clip" aria-label="Attach a photo or PDF">'+AXI.clip+'<input type="file" accept="image/*,application/pdf" hidden></label><textarea rows="1" placeholder="Ask ORBUNI anything" aria-label="Ask ORBUNI"></textarea><button class="aix-send" aria-label="Send" disabled>'+AXI.send+'</button></form><p class="aix-note">myORBUNI AI prepares it, you press the button. Check names and amounts first.</p></div></div>';
 var root=host.querySelector('.aix'),log=root.querySelector('.aix-log'),inp=root.querySelector('textarea'),sendB=root.querySelector('.aix-send'),down=root.querySelector('.aix-down'),attEl=root.querySelector('.aix-att'),att=null,live=null;
 function near(){var pad=log.querySelector('.aix-pad');return log.scrollHeight-(pad?pad.offsetHeight:0)-log.scrollTop-log.clientHeight<80}
 function bubble(m,i){
  if(m.kind==='proposal')return orbAct.card(m);
  if(m.role==='user')return '<div class="aix-m me" data-i="'+i+'"><div class="aix-u">'+E(m.text)+(m.attachment?'<small>'+AXI.clip+E(m.attachment.name||'file')+'</small>':'')+'</div></div>';
  var steps=(m.steps||[]).map(function(s,k,a){var done=k<a.length-1||!m.think;return '<li class="'+(done?'ok':'')+'">'+(done?AXI.ok:'<i class="aix-sp"></i>')+'<span>'+E(s)+'</span></li>'}).join('');
  return '<div class="aix-m ai" data-i="'+i+'"><span class="aix-av"><img src="/assets/brand/orbuni-mark-transparent-112.png" alt=""></span><div class="aix-a">'
   +(m.think||(m.steps&&m.steps.length)?'<details class="aix-think"'+(m.think?' open':'')+'><summary>'+(m.think?'<span class="aix-shim">Thinking</span>':'Thought for '+(m.secs||1)+'s')+'</summary>'+(steps?'<ul>'+steps+'</ul>':'')+'</details>':'')
   +'<div class="aix-txt">'+aixMd(m.live?(m.shown||''):m.text)+(m.live&&!m.think?'<i class="aix-caret"></i>':'')+'</div></div></div>'}
 function paint(keep){var y=log.scrollTop;var real=thread.filter(function(m){return (m.text||'').trim()||m.kind||m.live});
  if(!real.length){log.innerHTML='<div class="aix-empty"><img src="/assets/brand/orbuni-mark-256.png" alt=""><h2>'+(first?'Hi '+E(first)+', what can I help with?':'What can I help with?')+'</h2><p>'+(section==='partner'?'Ask anything, or tell it what to do: send a bill, write to a student, remind someone to pay.':'Ask anything, or tell it what to do: ask for a document, write to someone, post on the feed.')+'</p><div class="aix-chips">'+(chips||[]).map(function(c){return '<button type="button">'+E(c)+'</button>'}).join('')+'</div></div>';return}
  log.innerHTML='<div class="aix-list">'+thread.map(bubble).join('')+'<div class="aix-pad"></div></div>';if(keep)log.scrollTop=y}
 OX.aiPaint=function(){paint(true)};
 function updateLive(){if(!live)return;var el=log.querySelector('.aix-m.ai[data-i="'+thread.indexOf(live)+'"]');if(!el){paint(true);return}var wasNear=near();
  var tmp=document.createElement('div');tmp.innerHTML=bubble(live,thread.indexOf(live));var nb=tmp.firstChild;
  var th=el.querySelector('.aix-think'),nth=nb.querySelector('.aix-think');if(th&&nth){th.querySelector('summary').innerHTML=nth.querySelector('summary').innerHTML;var u=th.querySelector('ul'),nu=nth.querySelector('ul');if(nu){if(u)u.outerHTML=nu.outerHTML;else th.appendChild(nu)}if(!live.think)th.removeAttribute('open')}else if(!th&&nth)el.querySelector('.aix-a').insertBefore(nth,el.querySelector('.aix-txt'));
  el.querySelector('.aix-txt').innerHTML=nb.querySelector('.aix-txt').innerHTML;
  down.hidden=near()||wasNear&&false;if(!near())down.hidden=false}
 /* type the answer out: a few characters per frame, faster when a lot is waiting, so it reads like it is being written */
 var typing=false;function type(){if(typing)return;typing=true;(function step(){if(!live){typing=false;return}var tgt=live.text||'',cur=live.shown||'';
  if(cur.length<tgt.length){var left=tgt.length-cur.length,n=Math.max(1,Math.min(14,Math.ceil(left/28)));var nx=tgt.slice(0,cur.length+n);var sp=tgt.indexOf(' ',nx.length);if(sp>0&&sp-nx.length<6)nx=tgt.slice(0,sp+1);live.shown=nx;updateLive()}
  if(live.done&&(live.shown||'').length>=(live.text||'').length){finish();typing=false;return}requestAnimationFrame(step)})()}
 function finish(){var m=live;live=null;if(!m)return;m.live=false;m.think=false;m.shown=undefined;delete m.done;if(!m.text)m.text='No answer this time. Try again.';
  (m._props||[]).forEach(function(p,i){var id=p.ai_action_id||('local-'+Date.now()+'-'+i);A.drafts[id]={proposal:p,ai_action_id:p.ai_action_id||null};thread.push({kind:'proposal',proposal:p,draftId:id,status:'proposed'})});delete m._props;
  persist();paint(true);sendB.disabled=!inp.value.trim();root.classList.remove('busy');sendB.innerHTML=AXI.send;sendB.setAttribute('aria-label','Send')}
 async function send(){var text=inp.value.trim();if(live){return}if(!text&&!att)return;var orbStream=OX.x('orbStream');if(typeof orbStream!=='function'){OX.toast('ORBUNI AI isn’t available here.',true);return}
  var hist=thread.filter(function(m){return !m.kind&&!m.live&&(m.text||'').trim()}).map(function(m){return {role:m.role,content:m.text}});
  thread.push({role:'user',text:text,attachment:att});var m={role:'assistant',text:'',shown:'',think:true,live:true,steps:[],t0:Date.now(),_props:[]};thread.push(m);live=m;
  var sent=att;att=null;attEl.hidden=true;inp.value='';inp.style.height='';sendB.disabled=true;root.classList.add('busy');
  paint();var me=log.querySelectorAll('.aix-m.me');var lastMe=me[me.length-1];if(lastMe)log.scrollTo({top:lastMe.offsetTop-12,behavior:'smooth'});
  var err=null;
  try{await orbStream({section:section,message:text||'(see attached file)',history:hist,attachment:sent},function(ev){
   if(ev.t==='text'){if(m.think){m.think=false;m.secs=Math.max(1,Math.round((Date.now()-m.t0)/1000))}m.text+=ev.d;type()}
   else if(ev.t==='round'){if(m.text.trim()&&!/\n\n$/.test(m.text))m.text+='\n\n'}
   else if(ev.t==='step'){if(ev.label&&m.steps[m.steps.length-1]!==ev.label)m.steps.push(ev.label);updateLive()}
   else if(ev.t==='proposal'){m._props.push(ev.p)}
   else if(ev.t==='done'){if(!m.text.trim()&&ev.reply)m.text=ev.reply}
   else if(ev.t==='error'){err=ev.error}})}catch(e){err=(e&&e.message)||'ORBUNI AI couldn’t answer.'}
  if(m.think){m.think=false;m.secs=Math.max(1,Math.round((Date.now()-m.t0)/1000))}
  m.text=(m.text||'').trim();if(err)m.text=m.text?m.text+'\n\n'+err:err;m.done=true;typing=false;type()}
 paint();if(thread.length)setTimeout(function(){log.scrollTop=log.scrollHeight},30);
 inp.addEventListener('input',function(){inp.style.height='auto';inp.style.height=Math.min(150,inp.scrollHeight)+'px';sendB.disabled=!inp.value.trim()&&!att});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&window.innerWidth>700){e.preventDefault();send()}});
 root.querySelector('.aix-bar').onsubmit=function(e){e.preventDefault();send()};
 log.addEventListener('scroll',function(){if(near())down.hidden=true},{passive:true});
 down.onclick=function(){log.scrollTo({top:log.scrollHeight,behavior:'smooth'});down.hidden=true};
 log.addEventListener('click',function(e){if(e.target.closest('.do'))return void orbAct.tap(e,thread,section,persist,paint);var c=e.target.closest('.aix-chips button');if(c){inp.value=c.textContent;send()}});
 root.querySelector('.aix-back').onclick=function(){/* the arrow goes back to where you came from, it never adds a step (or Back later lands on the AI again) */try{if(OX.depth||window.ORBPLACE&&!ORBPLACE.tab())history.back();else{window.__plSwap=1;location.replace(location.href.replace(/#.*$/,'')+'#x/'+OX.R.home)}}catch(_){OX.go(OX.R.home)}};
 root.querySelector('.aix-new').onclick=function(){if(live)return;if(!thread.length){inp.focus();return}var a=aixArchive(section);var t=thread.filter(function(m){return m.role==='user'})[0];a.unshift({at:Date.now(),title:(t&&t.text||'Chat').slice(0,80),msgs:thread.filter(function(m){return !m.live}).slice()});aixSaveArchive(section,a);thread.length=0;persist();paint();inp.focus()};
 root.querySelector('.aix-hist').onclick=function(){var a=aixArchive(section);var b=OX.sheet('<div class="aix-hl">'+(a.length?a.map(function(c,i){return '<button type="button" data-h="'+i+'"><b>'+E(c.title)+'</b><small>'+E(new Date(c.at).toLocaleString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))+' · '+c.msgs.length+' messages</small></button>'}).join(''):'<p class="aix-hl-e">Your past chats will show up here. Start a new chat and this one is saved.</p>')+'</div>',{title:'History'});
  var L=document.querySelector('#ox-sheet .aix-hl')||b;if(L)L.onclick=function(ev){var x=ev.target.closest('[data-h]');if(!x)return;var arr=aixArchive(section),c=arr[+x.dataset.h];if(!c)return;arr.splice(+x.dataset.h,1);if(thread.length){var t=thread.filter(function(m){return m.role==='user'})[0];arr.unshift({at:Date.now(),title:(t&&t.text||'Chat').slice(0,80),msgs:thread.slice()})}aixSaveArchive(section,arr);thread.length=0;c.msgs.forEach(function(m){thread.push(m)});persist();try{OX.closeSheet()}catch(_){}paint();setTimeout(function(){log.scrollTop=log.scrollHeight},40)}};
 root.querySelector('.aix-clip input').onchange=async function(){var f=this.files&&this.files[0];this.value='';if(!f)return;var pdf=f.type==='application/pdf';if(!/^image\//.test(f.type)&&!pdf){OX.toast('Attach a photo or a PDF.',true);return}if(f.size>10485760){OX.toast('That file is over 10 MB.',true);return}
  var ext=(f.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');var path='orbuni/'+section+'/'+Date.now()+'-'+Math.floor(performance.now())+'.'+ext;var up=await OX.sb().storage.from('chat').upload(path,f,{contentType:pdf?'application/pdf':f.type});if(up.error){OX.toast(OX.err(up.error),true);return}
  att={path:path,mime:pdf?'application/pdf':f.type,name:f.name.slice(0,120)};attEl.hidden=false;attEl.innerHTML=AXI.clip+'<span>'+E(att.name)+'</span><button type="button" aria-label="Remove">×</button>';sendB.disabled=false;attEl.querySelector('button').onclick=function(){att=null;attEl.hidden=true;sendB.disabled=!inp.value.trim()}};}
function hookAIX(){try{if(!window.OX||!OX.ai||OX.ai.__x)return;OX.ai=function(host,section,chips){return aixX(host,section,chips)};OX.ai.__x=1;if(OX.cur==='ai')OX.refresh()}catch(e){}}
function aixTidy(){try{var on=!!document.querySelector('#ox .aix');document.documentElement.classList.toggle('aix-on',on)}catch(e){}}
/* ===== Orbuni Studio: one place for growth. This week's numbers at the top, then Analytics, Marketing, Reach, Content & ads, Challenges and Guides. ===== */
var STUDIO=[['analytics','Analytics','Impressions, engagement and top posts','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'],
 ['marketing','Marketing engine','Your funnel, videos and groups','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7M19 5.5a8.5 8.5 0 0 1 0 13"/></svg>'],
 ['reach','Reach','Email and WhatsApp to many people','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M21.5 3 10 14.5M21.5 3 14.5 21l-4.5-6.5L3 10z"/></svg>'],
 ['content','Content & ads','Content pieces and ads','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/></svg>'],
 ['chall','Challenges','The student cashback programme','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'],
 ['arts','Guides','Guides and films on the website','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>']];
var STUDIO_T={marketing:'Marketing engine',reach:'Reach',content:'Content & ads',chall:'Challenges',arts:'Guides'};
function studioOpen(k){if(k==='analytics')return orbAnalytics();try{if(window.OXTM&&OXTM.has(k))return OX.go('m',k)}catch(e){}try{OX.classic(k,STUDIO_T[k]||k)}catch(e){}}
async function studioX(){try{OX.closeSheet(true)}catch(e){}var c=OX.push('myORBUNI Studio','');if(!c)return;
 c.innerHTML='<div class="st"><div class="st-hero"><small>This week</small><div class="st-kpis"><div><b class="st-v" data-k="views">–</b><span>Impressions</span><em data-c="views"></em></div><div><b class="st-v" data-k="eng">–</b><span>Engagements</span><em data-c="eng"></em></div><div><b class="st-v" data-k="signups">–</b><span>New students</span><em data-c="signups"></em></div></div><div class="st-bars"></div><button type="button" class="st-open" data-k="analytics">Open analytics</button></div>'
  +'<h3 class="st-h">Grow</h3>'+STUDIO.map(function(s){return '<button type="button" class="st-row" data-k="'+s[0]+'"><span class="st-ic">'+s[3]+'</span><span class="st-t"><b>'+E(s[1])+'</b><small>'+E(s[2])+'</small></span>'+(FXI.chev||'')+'</button>'}).join('')+'</div>';
 c.querySelector('.st').onclick=function(e){var b=e.target.closest('[data-k]');if(b)studioOpen(b.dataset.k)};
 try{var r=await sb().rpc('feed_analytics',{p_days:7});var D=r.data||{};var d=D.daily||[];if(D.own){var sv=c.querySelector('.st-v[data-k="signups"]');if(sv)sv.closest('.st-kpis>div').remove();var sm=c.querySelector('.st-hero>small');if(sm)sm.textContent='Your posts this week'}
  [['views'],['eng'],['signups']].forEach(function(x){var k=x[0],cur=axSum(d,k),pv=axPrev(D.prev,k);var v=c.querySelector('[data-k="'+k+'"].st-v');if(v)v.textContent=axNum(cur,k);var ch=c.querySelector('[data-c="'+k+'"]');if(ch)ch.innerHTML=axChg(cur,pv)});
  var mx=Math.max.apply(null,d.map(function(x){return x.views||0}).concat([1]));c.querySelector('.st-bars').innerHTML=d.map(function(x){return '<i style="--h:'+Math.max(4,(x.views||0)/mx*100)+'%" title="'+E(x.d)+'"></i>'}).join('')}catch(e){}}
window.orbStudio=function(){return studioX()};
/* welcome after an email-link or Google sign-in (the sign-in form already plays it; this covers the redirect paths) */
function freshWelcome(){try{var f=sessionStorage.getItem('orb-fresh-in');if(!f)return;if(Date.now()-Number(f)>10*60*1000){sessionStorage.removeItem('orb-fresh-in');return}
 if(!window.OX||!OX.el||!OX.role)return;sessionStorage.removeItem('orb-fresh-in');if(document.getElementById('orb-welcome'))return;var p=OX.prof&&OX.prof();if(p&&window.OXOpen)OXOpen(p,false)}catch(e){}}
/* ===== "While you were away": the first time the portal opens in a session, unread notifications are shown in one calm sheet ===== */
var AWAY={done:false};
async function awaySheet(){try{if(AWAY.done||!window.OX||!OX.el||!OX.role||!window.OXN||!OXN.fetch)return;if(document.getElementById('orb-welcome')||document.getElementById('orb-bye'))return;
 var k='orb-away-'+((me()||{}).id||'');if(sessionStorage.getItem(k)){AWAY.done=true;return}AWAY.done=true;sessionStorage.setItem(k,'1');
 var list=[];try{list=await OXN.fetch(30)}catch(e){}var un=(list||[]).filter(function(n){return !n.read_at});if(!un.length)return;
 await new Promise(function(r){setTimeout(r,1200)});if(document.querySelector('.om-sheetwrap.on'))return;
 var rows=un.slice(0,5).map(function(n){var kd=nxKind(n);return '<button type="button" class="aw-r" data-n="'+E(n.id)+'"><span class="aw-ic" style="color:'+kd[2]+'">'+NXI[kd[1]]+'</span><span class="aw-t"><b>'+E(n.title||'Update')+'</b>'+(n.body?'<small>'+E(n.body)+'</small>':'')+'</span><time>'+E(fxAgo(n.created_at))+'</time></button>'}).join('');
 var b=OX.sheet('<div class="aw"><p class="aw-s">'+un.length+(un.length===1?' new update':' new updates')+' since you were last here.</p>'+rows+'<button type="button" class="aw-all">See all notifications</button></div>',{title:'While you were away'});
 var root=document.querySelector('#ox-sheet .aw')||b;if(!root)return;root.onclick=function(e){var r=e.target.closest('[data-n]');if(r){try{OX.closeSheet(true)}catch(_){}setTimeout(function(){try{OXN.openId(r.dataset.n)}catch(_){}},250);return}
  if(e.target.closest('.aw-all')){try{OX.closeSheet(true)}catch(_){}setTimeout(function(){try{if(OX.R.byId.alerts)OX.go('alerts');else OXS.alerts()}catch(_){}},250)}}}catch(e){}}
setTimeout(function(){var iv=setInterval(function(){if(window.OX&&OX.el&&OX.role){clearInterval(iv);setTimeout(awaySheet,2600)}},500)},800);
/* ===== Tap a profile photo to see it full screen (like X) ===== */
function photoView(src){var o=document.createElement('div');o.className='pv';o.innerHTML='<button type="button" class="pv-x" aria-label="Close">×</button><img src="'+E(src)+'" alt="Photo">';document.body.appendChild(o);requestAnimationFrame(function(){o.classList.add('on')});
 var y0=null;function close(){o.classList.remove('on');setTimeout(function(){o.remove()},260);document.removeEventListener('keydown',key)}function key(e){if(e.key==='Escape')close()}document.addEventListener('keydown',key);
 o.onclick=function(e){if(e.target.tagName!=='IMG'||e.target.closest('.pv-x'))close()};o.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});o.addEventListener('touchend',function(e){if(y0!=null&&Math.abs(e.changedTouches[0].clientY-y0)>90)close();y0=null},{passive:true})}
document.addEventListener('click',function(e){var im=e.target.closest&&e.target.closest('.px-avw img,.ox-av.xl img,.oxpc-hd .ox-av img,.pf-av img,.pf-hd img');if(!im||!im.src)return;e.preventDefault();e.stopPropagation();photoView(im.src)},true);
/* ===== Letters & documents on the team's student page. The team adds an offer letter, acceptance letter, visa document or anything
   important by hand: the type is guessed from the file (name, then PDF title/text), the team can change it, change it later, or delete it.
   Adding an offer letter can move the application to "Offer received"; the student is told once ("Your offer letter is ready… pay the
   service fee to open it"). Replaces the AskUni bot, which is paused. ===== */
var DXK=[['offer_letter','Offer letter'],['acceptance_letter','Acceptance letter'],['visa_document','Visa document'],['payment_receipt','Payment receipt'],['passport','Passport'],['passport_photo','Passport photo'],['transcript','Transcript'],['certificate','Certificate'],['english_test','English test'],['birth_certificate','Birth certificate'],['other','Other']];
var DXL={};DXK.forEach(function(k){DXL[k[0]]=k[1]});DXL.profile_photo='Profile photo';
var DXLET={offer_letter:1,acceptance_letter:1,visa_document:1,payment_receipt:1};
var DXM={offer_letter:'offer_received',acceptance_letter:'offer_accepted',visa_document:'visa_stage'};
var DXO=['draft','submitted','in_review','docs_needed','sent_to_university','offer_received','offer_accepted','deposit_paid','visa_stage','enrolled'];
var DXS={draft:'Draft',submitted:'Submitted',in_review:'Being reviewed',docs_needed:'Documents needed',sent_to_university:'With the university',offer_received:'Offer received',offer_accepted:'Offer accepted',deposit_paid:'Deposit paid',visa_stage:'Visa',enrolled:'Enrolled',rejected:'Not successful',withdrawn:'Withdrawn'};
var DXR=[[/accept|confirmation of (acceptance|enrol)|\bcoe\b|\bcas\b|enrol?ment|final admission/,'acceptance_letter'],
 [/visa|residence permit|ikamet|study permit|\bvfs\b|biometric|\bbrp\b|\bi ?20\b/,'visa_document'],
 [/offer|admission|conditional|unconditional|\bloa\b|pre ?accept/,'offer_letter'],
 [/receipt|invoice|payment|paid|transfer|swift|deposit|proof of pay/,'payment_receipt'],
 [/passport ?(photo|picture|pic)|headshot/,'passport_photo'],[/passport|data ?page|\bnin\b|national id/,'passport'],
 [/transcript|statement of result|results?\b|waec|neco|grades?\b/,'transcript'],[/certificate|diploma|degree|wassce|\bcert\b/,'certificate'],
 [/ielts|toefl|duolingo|\bpte\b|english/,'english_test'],[/birth/,'birth_certificate']];
var DXI={doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
 letter:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 open:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 tag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.6"/></svg>',
 bin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>'};
function dxGuess(t){t=String(t||'').toLowerCase().replace(/[_\-.+]+/g,' ');for(var i=0;i<DXR.length;i++)if(DXR[i][0].test(t))return DXR[i][1];return null}
async function dxSniff(f){try{if(!/pdf/i.test(f.type||'')&&!/\.pdf$/i.test(f.name||''))return '';var s=new TextDecoder('latin1').decode(await f.slice(0,600000).arrayBuffer());var m=[];
 s.replace(/\/(Title|Subject|Keywords)\s*\(([^)]{2,200})\)/g,function(_,k,v){m.push(v)});s.replace(/\(([A-Za-z][A-Za-z ,.'-]{5,80})\)\s*Tj/g,function(_,v){if(m.length<80)m.push(v)});return m.join(' ')}catch(e){return ''}}
async function dxDetect(f){var g=dxGuess(f.name);if(g)return {kind:g,how:'name'};var t=await dxSniff(f);g=dxGuess(t);if(g)return {kind:g,how:'text'};
 if(/^image\//.test(f.type||''))return {kind:'other',how:''};return {kind:'other',how:''}}
function dxSize(b){b=+b||0;return b>1048576?(b/1048576).toFixed(1)+' MB':b>1024?Math.round(b/1024)+' KB':b?b+' B':''}
function dxMe(){try{return (OX.prof()||{}).id||''}catch(e){return ''}}
window.orbAskYes=function(){return dxAsk.apply(null,arguments)};
function dxAsk(t,b,ok,calm){return new Promise(function(res){var old=document.getElementById('orb-ask');if(old)old.remove();
 var w=document.createElement('div');w.id='orb-ask';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','orb-ask-t');
 w.innerHTML='<div class="ak-dim"></div><div class="ak-card" tabindex="-1"><h2 id="orb-ask-t">'+E(t)+'</h2><p>'+E(b)+'</p><button type="button" class="ak-go'+(calm?'':' dx-red')+'">'+E(ok)+'</button><button type="button" class="ak-no">Cancel</button></div>';
 document.body.appendChild(w);requestAnimationFrame(function(){w.classList.add('on')});
 function close(v){if(!w.isConnected)return;document.removeEventListener('keydown',key,true);w.classList.remove('on');setTimeout(function(){w.remove()},180);res(!!v)}
 function key(e){if(e.key==='Escape'){e.preventDefault();close(false)}}
 document.addEventListener('keydown',key,true);setTimeout(function(){try{w.querySelector('.ak-card').focus({preventScroll:true})}catch(e){}},60);
 w.querySelector('.ak-go').onclick=function(){close(true)};w.querySelector('.ak-no').onclick=function(){close(false)};w.querySelector('.ak-dim').onclick=function(){close(false)}})}
/* the website's language: a stray tap above "Sign out" used to change it without a word */
/* Scholarships, on a page of their own (22 Dec 2026): the places open today, then every university by its highest discount, from the real programme list */
window.ocSch=async function(){var c=OX.push('Scholarships','<div class="sc-w"><div class="oc-skel sc-sk"></div><div class="oc-skel sc-sk"></div><div class="oc-skel sc-sk"></div></div>');if(!c)return;
 var q=await Promise.all([sb().rpc('scholarship_board'),sb().from('scholarship_offers').select('*').order('sort')]),L=(q[0]&&q[0].data)||[],O=(q[1]&&q[1].data)||[],f='all';if(!c.isConnected)return;
 if(q[0].error){c.innerHTML=OX.fail?OX.fail(q[0].error,{retry:"history.back();setTimeout(OCS.sch,400)"}):'';return}
 var days=function(d){var n=Math.ceil((new Date(d+'T23:59:59')-Date.now())/864e5);return n<1?'Last day today':n===1?'1 day left':n<31?n+' days left':'Until '+new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'long'})};
 function photo(u){var p=xpPhoto(u,'thumb');return p?'<img src="'+E(p)+'" alt="" loading="lazy" decoding="async" onerror="this.remove()">':''}
 function row(u){return '<button type="button" class="sc-r" data-u="'+E(u.university_id)+'"><span class="sc-ph"><i>'+E(u.university.replace(/^(Istanbul|University of) /,'').charAt(0))+'</i>'+photo(u.university)+'</span><span class="sc-t"><b>'+E(u.university)+'</b><small>'+E([u.city,u.n+' programme'+(u.n===1?'':'s')].filter(Boolean).join(' · '))+(u.from_fee?'<br>From '+E(OX.money(u.from_fee))+' a year':'')+'</small></span><span class="sc-p"><b>'+u.best+'%</b><small>off, highest</small></span></button>'}
 function list(){var l=L.filter(function(u){return f==='all'||u.best>=+f});return l.map(row).join('')||'<p class="sc-n">No university here yet.</p>'}
 c.innerHTML='<div class="sc-w"><p class="sc-l">The university takes this off your tuition. We ask for the highest one your grades allow, and you pay the university directly.</p>'
  +(O.length?'<h3>Places open now</h3><div class="sc-os">'+O.map(function(o){return '<button type="button" class="sc-o" data-o="'+E(o.id)+'">'+photo(o.university)+'<span><em>'+(o.places?o.places+' place'+(o.places===1?'':'s')+' · ':'')+E(o.expires_on?days(o.expires_on):'Open')+'</em><b>'+E(o.programme)+'</b><small>'+E(o.university)+(o.total_price?' · '+E(OX.money(o.total_price)):'')+'</small></span></button>'}).join('')+'</div>':'')
  +'<h3>By university</h3><div class="sc-f" role="group" aria-label="Discount">'+[['all','All'],['50','50% and more'],['60','60% and more'],['70','70% and more']].map(function(x){return '<button type="button" data-f="'+x[0]+'" aria-pressed="'+(x[0]===f)+'">'+x[1]+'</button>'}).join('')+'</div><div class="sc-b">'+list()+'</div></div>';
 c.querySelector('.sc-w').onclick=function(e){var b=e.target.closest('[data-f]');if(b){f=b.dataset.f;c.querySelectorAll('[data-f]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});c.querySelector('.sc-b').innerHTML=list();return}b=e.target.closest('[data-u]');if(b){var id=+b.dataset.u;return OXS.uni(isNaN(id)?b.dataset.u:id)}b=e.target.closest('[data-o]');if(b)OXS.sch(b.dataset.o)}};
(function(){var n=0,t=setInterval(function(){if(window.OCS){OCS.sch=ocSch;clearInterval(t)}else if(++n>200)clearInterval(t)},50)})();
window.orbLangAsk=async function(k,go){var N={en:'English',fr:'Français',ar:'العربية'},ok=await dxAsk('Change the website to '+N[k]+'?','The website changes to '+N[k]+' on this device, also after you sign out. The portal stays in English.','Change to '+N[k],1);if(ok)return go();
 var now=window.ORB_LANG||'en';document.querySelectorAll('#ox-lang button,#p3-lg button').forEach(function(b){b.classList.toggle('on',b.dataset.v===now)})};
var DX={};
function dxRow(d,sid){var st=d.status==='verified'?['Checked','ok']:d.status==='rejected'?['Asked again','bad']:d.status==='expired'?['Expired','bad']:['To check','wait'];
 var team=d.uploaded_by&&d.uploaded_by!==sid;
 return '<div class="dx-row'+(DXLET[d.kind]?' dx-let':'')+'" data-id="'+E(d.id)+'"><button type="button" class="dx-open" data-open="'+E(d.id)+'"><span class="dx-ic">'+(DXLET[d.kind]?DXI.letter:DXI.doc)+'</span><span class="dx-t"><b>'+E(DXL[d.kind]||'Document')+'</b><small>'+E([d.original_name||'',OX.ago&&d.uploaded_at?OX.ago(d.uploaded_at):'just now',team?'added by the team':''].filter(Boolean).join(' · '))+'</small></span></button>'
  +(d.status==='uploaded'?'<button type="button" class="dx-ver" data-ver="'+E(d.id)+'">Verify</button>':'<span class="dx-st '+st[1]+'">'+st[0]+'</span>')
  +'<button type="button" class="dx-more" data-more="'+E(d.id)+'" aria-label="Options for '+E(DXL[d.kind]||'document')+'">'+DXI.more+'</button></div>'}
function dxPaint(sec){var S=DX[sec.dataset.dx];if(!S)return;var L=S.docs.filter(function(d){return DXLET[d.kind]}),O=S.docs.filter(function(d){return !DXLET[d.kind]});
 sec.innerHTML='<div class="dx-h"><h3>Documents</h3><button type="button" class="dx-add" data-add>'+DXI.plus+'<span>Add</span></button></div>'
  +'<button type="button" class="dx-drop" data-add><span class="dx-ic">'+DXI.plus+'</span><span class="dx-t"><b>Add a letter or document</b><small>Offer, acceptance or visa letters and more. We’ll spot the type.</small></span></button>'
  +(L.length?'<p class="dx-g">Letters</p>'+L.map(function(d){return dxRow(d,S.sid)}).join(''):'')
  +'<p class="dx-g">'+(L.length?'Student’s documents':'Uploaded')+'</p>'+(O.length?O.map(function(d){return dxRow(d,S.sid)}).join(''):'<p class="dx-none">Nothing uploaded yet.</p>')
  +'<input type="file" class="dx-in" hidden accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx,application/pdf,image/*">';
 if(S.fresh){var r=sec.querySelector('[data-id="'+S.fresh+'"]');if(r){setTimeout(function(){try{r.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}r.classList.add('dx-new')},420);setTimeout(function(){r.classList.remove('dx-new')},2100)}S.fresh=null}}
async function dxLoad(sid){var q=await Promise.all([sb().from('documents').select('id,kind,status,original_name,storage_path,uploaded_at,reject_reason,uploaded_by,size_bytes').eq('profile_id',sid).order('uploaded_at',{ascending:false}),
 sb().from('applications').select('id,status,choice_rank,programmes(course,universities(name))').eq('profile_id',sid).order('choice_rank'),
 sb().from('profiles').select('first_name').eq('id',sid).maybeSingle()]);
 return {sid:sid,docs:q[0].data||[],apps:q[1].data||[],first:((q[2].data||{}).first_name||'').trim(),err:q[0].error}}
async function dxMount(sid,box){var pg=box||document.querySelector('#ox-stack .om-page:last-child')||document;var sec=null;
 [].some.call(pg.querySelectorAll('.ox-sec'),function(s){var h=s.querySelector('h3');if(h&&h.textContent.trim()==='Documents'){sec=s;return true}});if(!sec||sec.dataset.dx)return;
 sec.dataset.dx=sid;sec.classList.add('dx-sec');var S=await dxLoad(sid);if(S.err)return;DX[sid]=S;dxPaint(sec);
 sec.addEventListener('click',function(e){var b;
  if(b=e.target.closest('[data-add]')){var i=sec.querySelector('.dx-in');i.value='';i.click();return}
  if(b=e.target.closest('[data-open]')){var d=dxFind(sid,b.dataset.open);if(d)OX.file(d.storage_path,d.original_name||DXL[d.kind]);return}
  if(b=e.target.closest('[data-ver]')){dxVerify(sec,b.dataset.ver,b);return}
  if(b=e.target.closest('[data-more]')){dxMore(sec,b.dataset.more);return}});
 sec.addEventListener('change',function(e){if(e.target.classList.contains('dx-in')&&e.target.files[0])dxAdd(sec,e.target.files[0])})}
function dxFind(sid,id){var S=DX[sid];return S&&S.docs.filter(function(d){return d.id===id})[0]}
async function dxVerify(sec,id,btn){btn.disabled=true;btn.textContent='…';var r=await sb().from('documents').update({status:'verified',verified_by:dxMe(),verified_at:new Date().toISOString()}).eq('id',id);
 if(r.error){btn.disabled=false;btn.textContent='Verify';return OX.toast(OX.err?OX.err(r.error):'Couldn’t verify.',true)}var d=dxFind(sec.dataset.dx,id);if(d)d.status='verified';DX[sec.dataset.dx].fresh=id;dxPaint(sec)}
function dxKinds(cur){return '<div class="dx-kinds" role="radiogroup" aria-label="Document type">'+DXK.map(function(k){return '<button type="button" role="radio" aria-checked="'+(k[0]===cur)+'" class="dx-k'+(k[0]===cur?' on':'')+(DXLET[k[0]]?' let':'')+'" data-k="'+k[0]+'">'+E(k[1])+'</button>'}).join('')+'</div>'}
/* an offer letter: which university (also one the student did not pick), what it costs in this offer and until when. The rest happens by itself. */
function dxOffer(S){var live=S.apps.filter(function(a){return a.status!=='withdrawn'&&a.status!=='rejected'});
 return '<div class="dx-app dx-of"><label class="dx-lbl" for="dx-ofs">Which university is it from?</label><select id="dx-ofs" class="ox-in dx-appsel">'+live.map(function(a){var p=a.programmes||{};return '<option value="'+E(a.id)+'">'+E((p.universities||{}).name||'University')+' · '+E(p.course||'Programme')+'</option>'}).join('')+'<option value="other"'+(live.length?'':' selected')+'>A different university…</option></select>'
  +'<div class="dx-ofo"'+(live.length?' hidden':'')+'><input class="ox-in dx-ofq" type="search" autocomplete="off" placeholder="University or course, e.g. Kultur International Relations" aria-label="Find the programme"><div class="dx-ofl" role="listbox"></div></div>'
  +'<div class="dx-of2"><label>To pay after discount<span class="dx-usd"><i>$</i><input class="ox-in dx-ofn" inputmode="decimal" placeholder="3000"></span></label><label>Valid until<input class="ox-in dx-ofd" type="date"></label></div></div>'}
function dxOfferWire(sh,S){var b=sh.querySelector('.dx-of');if(!b||b.dataset.w)return;b.dataset.w='1';var sel=b.querySelector('.dx-appsel'),o=b.querySelector('.dx-ofo'),q=b.querySelector('.dx-ofq'),l=b.querySelector('.dx-ofl'),t,n=0;S.pick=null;
 sel.onchange=function(){o.hidden=sel.value!=='other';if(!o.hidden)q.focus()};
 q.oninput=function(){S.pick=null;clearTimeout(t);var v=q.value.replace(/[%_,()]/g,' ').trim();if(v.length<3){l.innerHTML='';return}t=setTimeout(async function(){var my=++n,x=sb().from('programme_search').select('id,course,university,degree_level,language').limit(12);v.split(/\s+/).slice(0,5).forEach(function(w){w=w.replace(/[^\x00-\x7f]/g,'_');x=x.or('course.ilike.*'+w+'*,university.ilike.*'+w+'*,degree_level.ilike.*'+w+'*')});var r=await x;if(my!==n)return;
  l.innerHTML=(r.data||[]).map(function(p){return '<button type="button" role="option" data-p="'+E(p.id)+'"><b>'+E(p.course)+'</b><small>'+E([p.university,p.degree_level,p.language].filter(Boolean).join(' · '))+'</small></button>'}).join('')||'<p class="dx-none">Nothing found. Try fewer words.</p>'},260)};
 l.onclick=function(e){var p=e.target.closest('[data-p]');if(!p)return;S.pick=+p.dataset.p;q.value=p.querySelector('b').textContent+' · '+p.querySelector('small').textContent.split(' · ')[0];l.innerHTML=''}}
function dxAppBlock(S,kind){if(kind==='offer_letter')return dxOffer(S);var to=DXM[kind];if(!to||!S.apps.length)return '';var best=S.apps.filter(function(a){return a.status!=='withdrawn'&&a.status!=='rejected'});if(!best.length)best=S.apps;
 var pick=best.filter(function(a){return DXO.indexOf(a.status)<DXO.indexOf(to)})[0]||best[0];var behind=DXO.indexOf(pick.status)<DXO.indexOf(to);
 return '<div class="dx-app"><p class="dx-lbl">Which application is it for?</p><select class="ox-in dx-appsel">'+S.apps.map(function(a){var p=a.programmes||{};return '<option value="'+E(a.id)+'"'+(a.id===pick.id?' selected':'')+'>'+E((p.universities||{}).name||'University')+' · '+E(p.course||'Programme')+' ('+E(DXS[a.status]||a.status)+')</option>'}).join('')+'</select>'
  +'<label class="dx-tog"><input type="checkbox" class="dx-move"'+(behind?' checked':'')+'><span class="dx-sw" aria-hidden="true"></span><span>Move it to “'+E(DXS[to])+'”</span></label></div>'}
function dxTell(S,kind){var n=S.first||'The student';if(kind==='offer_letter')return n+' is told on the portal, by email and on WhatsApp that the offer letter is ready, until when, and how to pay in parts. The letter stays locked and opens by itself when the service fee, or its first part, is paid.';
 if(DXLET[kind])return n+' is told right away and can open it under Documents.';return 'It’s saved to '+(S.first?S.first+'’s':'their')+' file as checked.'}
async function dxAdd(sec,file){var S=DX[sec.dataset.dx];if(!S)return;if(file.size>25*1048576)return OX.toast('That file is over 25 MB. Try a smaller copy.',true);
 var det=await dxDetect(file);var kind=det.kind;
 OX.sheet('<div class="dx-sheet"><div class="dx-file"><span class="dx-ic">'+DXI.doc+'</span><span class="dx-t"><b>'+E(file.name)+'</b><small>'+E(dxSize(file.size))+'</small></span></div>'
  +'<p class="dx-lbl">What is it? '+(det.how?'<em class="dx-det">'+DXI.check+'Detected</em>':'<em class="dx-det no">Pick one</em>')+'</p>'+dxKinds(kind)
  +'<div class="dx-appw">'+dxAppBlock(S,kind)+'</div><p class="dx-tell">'+E(dxTell(S,kind))+'</p>'
  +'<button type="button" class="dx-go"><span class="dx-go-t">Add '+E((DXL[kind]||'document').toLowerCase())+'</span><span class="dx-go-ok">'+DXI.check+'</span></button></div>',{title:'Add a document'});
 var sh=document.querySelector('#ox-sheet .dx-sheet');if(!sh)return;
 function sync(){sh.querySelectorAll('.dx-k').forEach(function(b){var on=b.dataset.k===kind;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});sh.querySelector('.dx-appw').innerHTML=dxAppBlock(S,kind);dxOfferWire(sh,S);sh.querySelector('.dx-tell').textContent=dxTell(S,kind);sh.querySelector('.dx-go-t').textContent='Add '+(DXL[kind]||'document').toLowerCase();var dt=sh.querySelector('.dx-det');if(dt&&det.kind!==kind){dt.className='dx-det no';dt.textContent='Changed'}}
 dxOfferWire(sh,S);sh.querySelector('.dx-kinds').onclick=function(e){var b=e.target.closest('.dx-k');if(!b)return;kind=b.dataset.k;sync()};
 sh.querySelector('.dx-go').onclick=async function(){var go=this;if(go.disabled)return;var of=kind==='offer_letter'?{app:sh.querySelector('.dx-appsel').value,net:parseFloat(String(sh.querySelector('.dx-ofn').value).replace(/[^0-9.]/g,''))||null,until:sh.querySelector('.dx-ofd').value||null}:null;
  if(of&&of.app==='other'&&!S.pick){var qi=sh.querySelector('.dx-ofq');qi.focus();return OX.toast('Pick the programme from the list first.',true)}if(of&&of.until&&of.until<new Date().toISOString().slice(0,10))return OX.toast('That day has passed. Check “Valid until”.',true);go.disabled=true;go.classList.add('busy');
  var me=dxMe(),ext=((file.name.match(/\.([a-z0-9]{1,6})$/i)||[])[1]||(/pdf/.test(file.type)?'pdf':'bin')).toLowerCase(),path=S.sid+'/'+kind+'-'+Date.now()+'.'+ext;
  var mv=of?null:sh.querySelector('.dx-move'),appId=(sh.querySelector('.dx-appsel')||{}).value,move=mv&&mv.checked&&appId&&DXM[kind];
  function fail(m){go.disabled=false;go.classList.remove('busy');OX.toast(m,true)}
  try{var up=await sb().storage.from('documents').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(up.error)return fail('Couldn’t upload: '+(up.error.message||'try again'));
   var now=new Date().toISOString();var ins=await sb().from('documents').insert({profile_id:S.sid,kind:kind,storage_path:path,original_name:String(file.name).slice(0,200),size_bytes:file.size,uploaded_by:me||null,status:'verified',verified_by:me||null,verified_at:now}).select('id,kind,status,original_name,storage_path,uploaded_at,reject_reason,uploaded_by,size_bytes').single();
   if(ins.error){try{await sb().storage.from('documents').remove([path])}catch(e){}return fail(OX.err?OX.err(ins.error):'Couldn’t save it.')}
   var moved='';if(of){var ro=await sb().rpc('record_offer',{p_student:S.sid,p_doc:ins.data.id,p_application:of.app==='other'?null:of.app,p_programme:of.app==='other'?S.pick:null,p_net:of.net,p_until:of.until});if(ro.error){try{await sb().from('documents').delete().eq('id',ins.data.id);await sb().storage.from('documents').remove([path])}catch(e){}return fail(OX.err?OX.err(ro.error):'The offer was not saved. Try again.')}moved='Offer received';S.apps.forEach(function(a){if(a.id===of.app)a.status='offer_received'})}if(move){var u=await sb().from('applications').update({status:DXM[kind],updated_at:now}).eq('id',appId);if(!u.error){moved=DXS[DXM[kind]];S.apps.forEach(function(a){if(a.id===appId)a.status=DXM[kind]});try{var asel=document.querySelector('#ox-stack .om-page:last-child select[onchange*="'+appId+'"]');if(asel)asel.value=DXM[kind]}catch(e){}}}
   S.docs.unshift(ins.data);S.fresh=ins.data.id;go.classList.remove('busy');go.classList.add('done');
   setTimeout(function(){try{OX.closeSheet()}catch(e){}dxPaint(sec);OX.toast((DXL[kind]||'Document')+' added'+(moved?' · moved to '+moved:'')+(DXLET[kind]?'. '+(S.first||'The student')+' has been told.':'.'))},620);
  }catch(e){fail('Couldn’t upload. Check your connection and try again.')}}}
function dxMore(sec,id){var S=DX[sec.dataset.dx],d=dxFind(sec.dataset.dx,id);if(!d)return;
 OX.sheet('<div class="dx-menu"><button type="button" data-a="open">'+DXI.open+'<span>Open</span></button><button type="button" data-a="type">'+DXI.tag+'<span>Change type<small>'+E(DXL[d.kind]||'Document')+'</small></span></button><button type="button" data-a="del" class="red">'+DXI.bin+'<span>Delete</span></button></div>',{title:d.original_name||DXL[d.kind]||'Document'});
 var m=document.querySelector('#ox-sheet .dx-menu');if(!m)return;
 m.onclick=async function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
  if(a==='open'){OX.closeSheet(true);return OX.file(d.storage_path,d.original_name||DXL[d.kind])}
  if(a==='type'){var kind=d.kind;var body=m.parentNode;body.innerHTML='<div class="dx-sheet"><p class="dx-lbl">What is it?</p>'+dxKinds(kind)+'<p class="dx-tell"></p><button type="button" class="dx-go"><span class="dx-go-t">Save</span><span class="dx-go-ok">'+DXI.check+'</span></button></div>';
   var sh=body.querySelector('.dx-sheet');function tell(){sh.querySelector('.dx-tell').textContent=kind!==d.kind&&DXLET[kind]?(S.first||'The student')+' will be told about the '+DXL[kind].toLowerCase()+'.':''}tell();
   sh.querySelector('.dx-kinds').onclick=function(e){var k=e.target.closest('.dx-k');if(!k)return;kind=k.dataset.k;sh.querySelectorAll('.dx-k').forEach(function(x){x.classList.toggle('on',x.dataset.k===kind);x.setAttribute('aria-checked',x.dataset.k===kind)});tell()};
   sh.querySelector('.dx-go').onclick=async function(){var go=this;if(kind===d.kind){OX.closeSheet();return}go.disabled=true;go.classList.add('busy');var r=await sb().from('documents').update({kind:kind}).eq('id',d.id);
    if(r.error){go.disabled=false;go.classList.remove('busy');return OX.toast(OX.err?OX.err(r.error):'Couldn’t change it.',true)}d.kind=kind;S.fresh=d.id;go.classList.remove('busy');go.classList.add('done');setTimeout(function(){OX.closeSheet();dxPaint(sec);OX.toast('Changed to '+DXL[kind].toLowerCase()+'.')},520)};return}
  if(a==='del'){OX.closeSheet(true);var ok=await dxAsk('Delete this '+(DXL[d.kind]||'document').toLowerCase()+'?','It’s removed from '+(S.first?S.first+'’s':'the student’s')+' file for everyone. This can’t be undone.','Delete');if(!ok)return;
   var row=sec.querySelector('[data-id="'+d.id+'"]');if(row)row.classList.add('dx-gone');
   var r=await sb().from('documents').delete().eq('id',d.id);if(r.error){if(row)row.classList.remove('dx-gone');return OX.toast(OX.err?OX.err(r.error):'Couldn’t delete it.',true)}
   try{await sb().storage.from('documents').remove([d.storage_path])}catch(e){}S.docs=S.docs.filter(function(x){return x.id!==d.id});setTimeout(function(){dxPaint(sec)},260);OX.toast('Deleted.')}}}
/* ===== Team: one student, on one page (22 Dec 2026, owner: "how we see the students' information is too generic … dangling").
   Top to bottom it answers: who is this, what do I do next, how far are they, and then the details in tabs. Only filled-in facts are shown.
   Documents keep their own block (dxMount), the counsellor and the application status save through the same calls as before. ===== */
var SU_ST=['Signed up','File ready','Applied','Offer','Visa','Enrolled'];
var SU_AP={draft:'Draft',submitted:'Submitted',in_review:'Being reviewed',docs_needed:'Documents needed',sent_to_university:'With the university',offer_received:'Offer received',offer_accepted:'Offer accepted',deposit_paid:'Deposit paid',visa_stage:'Visa',enrolled:'Enrolled',rejected:'Not successful',withdrawn:'Withdrawn'};
var SU_AO=['draft','submitted','in_review','docs_needed','sent_to_university','offer_received','offer_accepted','deposit_paid','visa_stage','enrolled','rejected','withdrawn'];
var SU_I={file:'<path d="M13.500 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.500zM13.500 3v5.500H19M12 17.500v-5M9.500 14.500 12 12l2.500 2.500"/>',news:'<path d="M4 10v4a1.500 1.500 0 0 0 1.500 1.500H8l6 4v-15l-6 4H5.500A1.500 1.500 0 0 0 4 10zM17.500 9a4.200 4.200 0 0 1 0 6"/>',chat:'<path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.6A8.4 8.4 0 1 1 21 11.5z"/>',wa:'<path d="M3.5 20.5l1.3-4.4A8.3 8.3 0 1 1 8 19.3z"/><path d="M9 9.2c0 3.2 2.6 5.8 5.8 5.8l1-1.6-2-1-1 .8a5 5 0 0 1-2-2l.8-1-1-2z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 5.5 8-5.5"/>',ai:'<path d="M12 4l1.7 4.8L18.500 10.500l-4.800 1.700L12 17l-1.700-4.800L5.500 10.500l4.800-1.700z"/><path d="M19 15v4M17 17h4"/>',chev:'<path d="m9 6 6 6-6 6"/>',ok:'<path d="m5 12.500 4.200 4.200L19 7"/>'};
function suI(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+SU_I[k]+'</svg>'}
function suDate(d){try{return d?new Date(d).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):''}catch(e){return ''}}
function suBest(apps){var o={rejected:-1,withdrawn:-1},b=null;apps.forEach(function(a){var v=a.status in o?-1:SU_AO.indexOf(a.status);if(!b||v>b.v)b={a:a,v:v}});return b&&b.v>=0?b.a:null}
function suStage(miss,best){var s=best&&best.status;if(s==='enrolled')return 5;if(s==='visa_stage'||s==='deposit_paid')return 4;if(s==='offer_received'||s==='offer_accepted')return 3;if(best&&s!=='draft')return 2;return miss.length?0:1}
function suNext(X){var n=X.docs.filter(function(d){return d.status==='uploaded'}).length,s=X.best&&X.best.status,uni=X.best&&((X.best.programmes||{}).universities||{}).name||'the university';
 if(!X.p.counsellor_id)return ['Nobody is looking after this student','Give them a counsellor so their messages get answered.','Choose a counsellor','cou'];
 if(n){var kn=X.docs.filter(function(d){return d.status==='uploaded'}).map(function(d){return DXL[d.kind]||'Document'});return [n===1?'1 document to check':n+' documents to check',kn.slice(0,2).join(', ')+(n>2?' and '+(n-2)+' more':''),'Check','tab:docs']}
 if(X.miss.length)return ['Waiting for '+(X.miss.length===1?X.miss[0].toLowerCase():X.miss.length+' things'),X.miss.length===1?'A short message usually helps.':X.miss.join(', '),'Ask','askf'];
 if(!X.best)return ['The file is ready. No application yet','Help them pick up to three programmes.','Message them','chat'];
 if(s==='offer_received'&&!X.paid)return ['Offer from '+uni,'The service fee is not paid yet. Offer the monthly parts if the full price is hard.','See payments','tab:pay'];
 if(s==='offer_received')return ['Offer from '+uni,'Ask them to accept it before the deadline.','Message them','chat'];
 if(s==='submitted'||s==='in_review'||s==='draft')return ['Ready to send to '+uni,'The file is complete. Send it and change the status.','See applications','tab:apps'];
 if(s==='docs_needed')return [uni+' wants another document','Tell the student what is missing.','Message them','chat'];
 if(s==='sent_to_university')return ['Waiting for '+uni,'Nothing to do now. You will be told when they answer.','See applications','tab:apps'];
 if(s==='offer_accepted'||s==='deposit_paid')return ['Next: the visa file','Passport, acceptance letter and proof of funds.','See documents','tab:docs'];
 if(s==='visa_stage')return ['Visa in progress','Check the appointment date with them.','Message them','chat'];
 if(s==='enrolled')return ['Enrolled at '+uni,'Well done. Ask them for a short review.','Message them','chat'];
 return ['All up to date','','','']}
function suRows(list){var r=list.filter(function(x){return x&&x[1]!=null&&x[1]!==''&&x[1]!==false});return r.length?'<div class="su-rows">'+r.map(function(x){var a=x[2]?' data-su="'+E(x[2])+'"':'';return '<'+(x[2]?'button type="button"':'div')+' class="su-row"'+a+'><span>'+E(x[0])+'</span><b>'+E(String(x[1]))+'</b>'+(x[2]?suI('chev'):'')+'</'+(x[2]?'button':'div')+'>'}).join('')+'</div>':''}
/* Send to ASKUNI (askuni.js), loaded the first time somebody taps it */
var ASKP=null;function askLoad(){return window.ORBASK?Promise.resolve():ASKP||(ASKP=new Promise(function(ok,no){var D=document,q=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]'),u=q?q.src:'/assets/claude/x/student.js',l=D.createElement('link'),n=2,done=function(){if(!--n)window.ORBASK?ok():bad()},bad=function(){ASKP=null;no(new Error('x'))};l.rel='stylesheet';l.href=u.replace('student.js','askuni.css');l.onload=done;l.onerror=bad;D.head.appendChild(l);var s=D.createElement('script');s.src=u.replace('student.js','askuni.js');s.onload=done;s.onerror=bad;D.head.appendChild(s)}))}
async function suPage(id,into){var c=into&&into.nodeType?into:OX.push('Student',OX.skel?OX.skel(5):'');if(!c)return;c.__su=id;var g=function(q){return Promise.resolve(q).then(function(r){return r||{}},function(){return {}})};
 var q=await Promise.all([g(sb().from('profiles').select('id,first_name,last_name,email,phone,whatsapp,photo_path,counsellor_id,partner_id,created_at').eq('id',id).maybeSingle()),
  g(sb().from('applications').select('id,status,choice_rank,updated_at,programmes(course,universities(name))').eq('profile_id',id).order('choice_rank')),
  g(sb().from('documents').select('id,kind,status,original_name,storage_path,uploaded_at,reject_reason').eq('profile_id',id).order('uploaded_at',{ascending:false})),
  g(sb().from('staff_directory').select('id,first_name,last_name,job_title,photo_path')),
  g(sb().from('student_readiness').select('*').eq('profile_id',id).maybeSingle()),
  g(sb().from('student_details').select('*').eq('profile_id',id).maybeSingle()),
  g(sb().from('student_orders').select('id,status,total,currency,package_id,paid_at,created_at,notes,split_parts,next_due_at').eq('profile_id',id).neq('status','cancelled').order('created_at',{ascending:false})),
  g(sb().from('call_bookings').select('starts_at,status').eq('profile_id',id).gte('starts_at',new Date().toISOString()).order('starts_at').limit(1))]);
 var p=q[0].data;if(!p){c.innerHTML=OX.empty('Student not found',q[0].error?OX.err(q[0].error):'They may have moved to another counsellor.');return}
 var X={p:p,apps:q[1].data||[],docs:q[2].data||[],staff:q[3].data||[],R:q[4].data||{},D:q[5].data||{},orders:q[6].data||[],call:(q[7].data||[])[0]};
 X.miss=[['personal_done','Personal details'],['has_photo','Photo'],['has_passport','Passport'],['has_academics','School records'],['background_done','Background']].filter(function(k){return !X.R[k[0]]}).map(function(k){return k[1]});
 X.best=suBest(X.apps);X.paid=X.orders.some(function(o){return o.status==='paid'||o.paid_at||o.next_due_at});
 var nm=OX.name(p),ph=String(p.whatsapp||p.phone||'').replace(/\D/g,''),D=X.D,R=X.R,st=suStage(X.miss,X.best),nx=suNext(X),cou=X.staff.filter(function(s){return s.id===p.counsellor_id})[0];
 var toCheck=X.docs.filter(function(d){return d.status==='uploaded'}).length;
 var sub=[D.nationality||R.nationality||D.country,D.level_of_study||R.level_of_study].filter(Boolean).join(' · ');
 var act=function(k,l,a){return a?'<button type="button" class="su-act" data-su="'+a+'">'+suI(k)+'<span>'+l+'</span></button>':''};
 var TN={essential:'Standard',complete:'Plus',arrival:'Premier'};
 c.innerHTML='<div class="su">'
  +'<header class="su-h gp-h">'+OX.face(nm,p.photo_path,'lg',null,p.id)+'<div><h2>'+(OX.vn?OX.vn(nm,p.id):E(nm))+'</h2><p>'+E(sub)+'</p>'+(p.partner_id?'<p class="gp-for">Through <span class="su-via">a partner</span></p>':'')+'</div></header>'
  +pfActs([['chat','Message','chat'],ph?['wa','WhatsApp','wa']:0,p.email?['mail','Email','mail']:0,['ai','Ask AI','ai'],['file','Ask a file','askf'],['upd','Update','upd']])
  +(nx[0]?pfNext(nx[4]||(nx[3]==='tab:docs'?'file':nx[3]==='tab:pay'?'pay':nx[3]==='tab:apps'?'uni':nx[3]==='cou'?'claim':'chat'),nx[0],nx[1],nx[2],nx[3]):'')
  +'<ol class="gp-way" aria-label="Step '+(st+1)+' of 6: '+SU_ST[st]+'">'+SU_ST.map(function(t,i){return '<li class="'+(i<st?'ok':i===st?'on':'')+'"><i>'+(i<st?suI('ok'):'')+'</i><span>'+t+'</span></li>'}).join('')+'</ol>'
  +'<div class="fx-tabs su-tabs" role="tablist">'+[['about','About',0],['docs','Documents',toCheck],['apps','Applications',0],['pay','Payments',0]].map(function(t,i){return '<button type="button" role="tab" data-t="'+t[0]+'" class="'+(i?'':'on')+'" aria-selected="'+(i?'false':'true')+'"><span>'+t[1]+(t[2]?'<em>'+t[2]+'</em>':'')+'</span></button>'}).join('')+'</div>'
  +'<div class="su-pane" data-p="about">'
   +'<div class="su-file">'+[['personal_done','Personal details'],['has_photo','Photo'],['has_passport','Passport'],['has_academics','School records'],['background_done','Background']].map(function(k){var ok=!!R[k[0]];return '<span class="'+(ok?'ok':'')+'">'+(ok?suI('ok'):'<i></i>')+k[1]+'</span>'}).join('')+'</div>'
   +pfLines([['claim','Counsellor',cou?OX.name(cou):'Nobody yet','cou',cou?OX.face(OX.name(cou),cou.photo_path,'sm',null,cou.id):''],['meet','Next call',X.call?new Date(X.call.starts_at).toLocaleString(undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''],['tel','Phone',p.phone||p.whatsapp,ph?'tel':''],['mail','Email',p.email,'mail'],['clock','Joined',suDate(p.created_at)]])
   +(function(){var a=pfFacts([['Wants to study',D.field_of_interest],['Level',D.level_of_study||R.level_of_study],['Start',D.intake_preference],['Budget a year',D.budget_usd?'$'+Number(D.budget_usd).toLocaleString('en-US'):''],['Paid by',D.sponsor],['English',[D.english_proficiency,D.english_score].filter(Boolean).join(' · ')]]),b=pfFacts([['Last school',D.institution_attended],['Finished',D.year_completed],['Result',D.grade_or_cgpa]]),d=pfFacts([['Born',suDate(D.date_of_birth)],['Passport until',suDate(D.passport_expiry)],['Lives in',[D.city,D.country].filter(Boolean).join(', ')],['Emergency contact',[D.emergency_name,D.emergency_relation].filter(Boolean).join(' · ')],['Their phone',D.emergency_phone]]);
     return (a?'<h3>Plans</h3>'+a:'')+(b?'<h3>School</h3>'+b:'')+(d?'<h3>Personal</h3>'+d:'')+(a||b||d?'':'<p class="su-none">They have not filled in their details yet.</p>')})()+'</div>'
  +'<div class="su-pane" data-p="docs" hidden><div class="ox-sec"><h3>Documents</h3><p class="ox-p dim">Loading…</p></div></div>'
  +'<div class="su-pane" data-p="apps" hidden>'+(X.apps.length?X.apps.map(function(a){var g=a.programmes||{};return '<article class="su-app"><small>Choice '+E(a.choice_rank||1)+'</small><b>'+E(g.course||'Programme')+'</b><p>'+E((g.universities||{}).name||'')+'</p><label><span>Status</span><select onchange="OXT.appStatus(\''+E(a.id)+'\',this)">'+SU_AO.map(function(k){return '<option value="'+k+'"'+(k===a.status?' selected':'')+'>'+SU_AP[k]+'</option>'}).join('')+'</select></label>'+(/^(submitted|in_review|docs_needed)$/.test(a.status)?'<button type="button" class="su-ask" data-su="ask:'+E(a.id)+'">Check for ASKUNI</button>'/* "Send to ASKUNI" once the robot is connected (askuni_config.robot_on) */:'')+'</article>'}).join(''):'<p class="su-none">No applications yet.</p>')+'</div>'
  +'<div class="su-pane" data-p="pay" hidden>'+(X.orders.length?X.orders.map(function(o){var r=splRun(o);return '<article class="su-app"><small>'+suDate(o.created_at)+'</small><b>'+E((TN[o.package_id]||'Service')+' · '+splMoney(o.total))+'</b><p>'+(o.status==='paid'?'Paid '+suDate(o.paid_at):o.status==='refunded'?'Refunded':r?splMoney(r.got)+' of '+splMoney(r.total)+' paid'+(o.next_due_at?' · next part '+suDate(o.next_due_at):''):'Chosen, not paid yet')+'</p>'+(r?'<i class="oc-spl-bar"><u style="width:'+Math.round(r.got/r.total*100)+'%"></u></i>':'')+'</article>'}).join(''):'<p class="su-none">'+(q[6].error?'Payments are for the admissions leads.':'They have not chosen a package yet.')+'</p>')+'</div></div>';
 if(p.partner_id)sb().from('partners').select('agency_name').eq('id',p.partner_id).maybeSingle().then(function(r){var v=c.querySelector('.su-via');if(v&&r&&r.data&&r.data.agency_name)v.textContent=r.data.agency_name},function(){});
 var root=c.querySelector('.su');function tab(t){root.querySelectorAll('.su-tabs button').forEach(function(b){var on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});root.querySelectorAll('.su-pane').forEach(function(x){x.hidden=x.dataset.p!==t;if(!x.hidden){x.classList.remove('in');void x.offsetWidth;x.classList.add('in')}});var tb=root.querySelector('.su-tabs');if(tb.getBoundingClientRect().top<40)tb.scrollIntoView({block:'start'})}
 if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
 root.querySelector('.su-tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(b){c.__tab=b.dataset.t;tab(b.dataset.t)}};if(into&&into.nodeType&&c.__tab)tab(c.__tab);
 root.addEventListener('click',function(e){var b=e.target.closest('[data-su]');if(!b)return;var a=b.dataset.su;
  if(a==='chat')return OXT.studentSpace(id);if(a==='wa')return window.orbWa?orbWa(ph,nm):window.open('https://wa.me/'+ph,'_blank','noopener');if(a==='mail'){location.href='mailto:'+p.email;return}if(a==='tel'){location.href='tel:+'+ph;return}
  if(a==='ai'){OX.go('ai');setTimeout(function(){var i=document.getElementById('ox-ai-in');if(i){i.value='Give me a quick summary of '+nm+'’s file and what is missing.';i.focus()}},450);return}
  if(a.indexOf('tab:')===0){tab(a.slice(4));root.querySelector('.su-tabs').scrollIntoView({behavior:'smooth',block:'start'});return}
  if(a.indexOf('ask:')===0){return askLoad().then(function(){ORBASK(a.slice(4),{then:function(){c.__tab='apps'},docs:function(){tab('docs')}})},function(){OX.toast('That did not load. Check your internet and try again.',true)})}
  if(a==='askf')return orbAct.ask(id,{name:nm,partner:!!p.partner_id,then:function(){c.__tab='docs';setTimeout(function(){OXT.student.call(null,id,c)},900)}});if(a==='upd')return orbAct.update(id,{name:nm,counsellor:p.counsellor_id,partner:p.partner_id});
  if(a==='cou')suCou(id,p,X.staff)});
 try{dxMount(id,c)}catch(e){}/* also after a quiet refresh, or the Documents list stays empty */}
function suCou(id,p,staff){OX.sheet('<div class="su-cou">'+staff.map(function(s){var on=s.id===p.counsellor_id;return '<button type="button" data-c="'+E(s.id)+'" class="'+(on?'on':'')+'">'+OX.face(OX.name(s),s.photo_path,'sm',null,s.id)+'<span><b>'+E(OX.name(s))+'</b><small>'+E(s.job_title||'Team')+'</small></span>'+(on?suI('ok'):'')+'</button>'}).join('')+'</div>',{title:'Counsellor'});
 var L=document.querySelector('#ox-sheet .su-cou');if(L)L.onclick=async function(e){var b=e.target.closest('[data-c]');if(!b)return;await OXT.setCou(id,{value:b.dataset.c});p.counsellor_id=b.dataset.c;var s=staff.filter(function(x){return x.id===b.dataset.c})[0];document.querySelectorAll('.su-row[data-su="cou"]').forEach(function(x){x.querySelector('b').textContent=OX.name(s);var f=x.querySelector('.ox-av,.gp-i');if(f)f.outerHTML=OX.face(OX.name(s),s.photo_path,'sm',null,s.id)});try{OX.closeSheet()}catch(_){}}}
/* ===== One person, at a glance (24 Dec 2026, owner: "WhatsApp icon be green, the email should have the real email icon … it's like I'm reading an essay").
   The student page and the lead page share one look: face, name, a row of real app icons, ONE next step, then short facts. ===== */
var PFI={wa:'<path fill="#fff" d="M17.5 14.4c-.3-.2-1.800-.9-2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.100-.2.2-.4.2-.7.1-.3-.2-1.300-.5-2.400-1.500-.9-.8-1.500-1.800-1.700-2.100-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5C9.900 8.900 9.300 7.400 9 6.800c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.500s1.100 2.900 1.200 3.100c.2.2 2.100 3.200 5.100 4.500.7.3 1.300.5 1.700.6.7.2 1.400.2 1.900.1.6-.1 1.800-.7 2-1.400.2-.7.2-1.300.2-1.400-.1-.1-.3-.2-.5-.3zM12 21.800c-1.800 0-3.500-.5-5-1.400l-.4-.2-3.700 1 1-3.600-.2-.4A9.800 9.800 0 0 1 12 2.200a9.800 9.800 0 0 1 0 19.600zM20.500 3.500A11.800 11.800 0 0 0 12 0C5.500 0 .2 5.300.2 11.900c0 2.100.5 4.100 1.600 5.900L.1 24l6.300-1.700a11.900 11.900 0 0 0 5.700 1.400c6.500 0 11.800-5.300 11.800-11.900 0-3.100-1.200-6.100-3.400-8.300z"/>',
 mail:'<rect x="1.500" y="4.500" width="21" height="15" rx="3" fill="#fff"/><path d="m2.500 6.500 8 6.700a2.300 2.300 0 0 0 3 0l8-6.700M2.700 18.300l6.300-5.800M21.300 18.300 15 12.500" fill="none" stroke="#1a7ff0" stroke-width="1.300" stroke-linecap="round"/>',
 ai:'<path fill="#fff" d="M11 2.500c.9 5.400 3.100 7.600 8.500 8.500-5.400.9-7.600 3.100-8.500 8.500-.9-5.400-3.100-7.600-8.500-8.500 5.400-.9 7.600-3.100 8.500-8.500zM19 15.500c.4 2.200 1.300 3.100 3.500 3.500-2.200.4-3.100 1.300-3.500 3.500-.4-2.200-1.300-3.100-3.500-3.500 2.200-.4 3.100-1.300 3.500-3.500z"/>',
 file:'<path fill="#fff" d="M6.500 1.500h7l6 6v12a3 3 0 0 1-3 3h-10a3 3 0 0 1-3-3v-15a3 3 0 0 1 3-3z"/><path d="M12 17.500V11m-2.800 2.500L12 10.700l2.800 2.800" fill="none" stroke="#f5820b" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>',
 upd:'<path fill="#fff" d="M19 3.200v15.600c0 .8-.9 1.300-1.600.8L12.500 16H11l1.200 4.300a1.300 1.300 0 0 1-1.300 1.700H9.400c-.6 0-1.100-.4-1.300-.9L6.600 16H6a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4h6.500l4.900-3.600c.7-.5 1.600 0 1.600.8zM20.500 8.300a3 3 0 0 1 0 5.400z"/>',
 done:'<path d="m5.500 12.800 4.300 4.200 8.700-9.300" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',claim:'<path fill="#fff" d="M12 12a4.800 4.800 0 1 0 0-9.600A4.800 4.800 0 0 0 12 12zm0 2c-4.700 0-8.500 2.600-8.500 5.800 0 1 .8 1.700 1.800 1.700h13.400c1 0 1.800-.7 1.800-1.700C20.500 16.600 16.700 14 12 14z"/>',
 pay:'<rect x="2" y="4.500" width="20" height="15" rx="3" fill="#fff"/><path d="M2 9.500h20" stroke="#18a957" stroke-width="2.600"/>',x:'<path d="M6.500 6.500l11 11m0-11-11 11" stroke="#fff" stroke-width="2.700" stroke-linecap="round"/>',clock:'<circle cx="12" cy="12" r="8.700" fill="none" stroke="#fff" stroke-width="2.200"/><path d="M12 7.300V12l3.200 2" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
 uni:'<path fill="#fff" d="M12 2.500 1.500 8 12 13.500 20 9.300V15h2V8zM5.500 12v4.700c0 1.600 3 3.300 6.500 3.300s6.500-1.700 6.500-3.300V12L12 15.500z"/>',tel:'<path fill="#fff" d="M7 2.500c.6 0 1.100.3 1.300.9l1.300 3.300c.2.5.1 1.100-.3 1.500L7.700 9.700a13.500 13.500 0 0 0 6.600 6.600l1.500-1.600c.4-.4 1-.5 1.500-.3l3.300 1.300c.6.2.9.7.9 1.300v3c0 1-.8 1.700-1.800 1.600C10.500 21 3 13.500 2.400 4.300 2.300 3.300 3 2.500 4 2.500z"/>'};
function pfIc(k,sm){if(k==='chat')return '<span class="gp-i k-chat'+(sm?' sm':'')+'"><img src="'+grpPic()+'" alt=""></span>';
 if(k==='meet'){var d=new Date();return '<span class="gp-i k-meet'+(sm?' sm':'')+'"><i>'+d.toLocaleDateString('en-GB',{weekday:'short'}).toUpperCase()+'</i><b>'+d.getDate()+'</b></span>'}
 return '<span class="gp-i k-'+k+(sm?' sm':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+PFI[k]+'</svg></span>'}
function pfActs(l){l=l.filter(Boolean);return '<div class="su-acts gp-acts" style="--n:'+l.length+'">'+l.map(function(a){return '<button type="button" class="su-act gp-a" data-su="'+a[2]+'">'+pfIc(a[0])+'<span>'+E(a[1])+'</span></button>'}).join('')+'</div>'}
/* the one next step: picture, what, why in a few words, one button */
function pfNext(ic,t,s,btn,a){return '<section class="su-next gp-next">'+pfIc(ic)+'<div><small>Next step</small><b>'+E(t)+'</b>'+(s?'<p>'+E(s)+'</p>':'')+'</div>'+(btn?'<button type="button" class="su-go" data-su="'+a+'">'+E(btn)+'</button>':'')+'</section>'}
function pfFacts(l){l=l.filter(function(x){return x&&x[1]!=null&&x[1]!==''&&x[1]!==false});var nw=l.filter(function(x){return String(x[1]).length<=24&&!x[2]});if(nw.length%2)nw[nw.length-1][2]=1;/* no hole beside the last one */return l.length?'<div class="gp-facts">'+l.map(function(x){var v=String(x[1]);return '<div class="'+(v.length>24||x[2]?'w':'')+'"><span>'+E(x[0])+'</span><b>'+E(v)+'</b></div>'}).join('')+'</div>':''}
function pfLines(l){l=l.filter(function(x){return x&&x[2]});return l.length?'<div class="gp-lines">'+l.map(function(x){var t=x[3]?'button type="button" data-su="'+E(x[3])+'"':'div';return '<'+t+' class="su-row gp-line">'+(x[4]||pfIc(x[0],1))+'<span><small>'+E(x[1])+'</small><b>'+E(x[2])+'</b></span>'+(x[3]?suI('chev'):'')+'</'+t.split(' ')[0]+'>'}).join('')+'</div>':''}
/* inside a sentence: "tomorrow", but "Saturday" keeps its capital */
function pfDayL(d){var t=pfDay(d);return /^(Today|Tomorrow|Yesterday)$/.test(t)?t.toLowerCase():t}
function pfDay(d){if(!d)return '';var a=new Date(d),n=new Date();a.setHours(0,0,0,0);n.setHours(0,0,0,0);var k=Math.round((a-n)/864e5);return k===0?'Today':k===1?'Tomorrow':k===-1?'Yesterday':k<0?(-k)+' days ago':k<7?a.toLocaleDateString(undefined,{weekday:'long'}):a.toLocaleDateString(undefined,{day:'numeric',month:'short'})}
var LD_ST={new:'New',mql:'Interested',working:'Working on it',opportunity:'Very close',student:'Student',active_project:'Active project',alumni:'Alumni',lost:'Closed'},LD_C={new:'#1d9bf0',mql:'#f5a623',working:'#a78bfa',opportunity:'#22c55e',student:'#22c55e',active_project:'#22c55e',alumni:'#22c55e',lost:'#8b98a5'};
var LD_BU={under_800:'Under $800','800_1499':'$800 to $1,499','1500_2499':'$1,500 to $2,499','2500_plus':'$2,500 and more'},LD_UR={exploring:'Just looking',next_intake:'Next intake',this_intake:'This intake'},LD_SR={quiz:'Took the quiz',enquiry:'Contact page',contact_steps:'Contact page',website:'Website',webinar:'Masterclass',partner:'Partner'};
/* somebody who sells to us, not a student: at least two clear signs, and never a person who took the quiz */
function ldSells(l){if(l.quiz)return false;var t=String(l.message||'').toLowerCase(),n=0;[/not looking to buy|not interested in (buying|your services)/,/\b(seo|backlinks?|link[- ]building|do-?follow|guest posts?|domain authority)\b/,/\bi (offer|help|provide|specialis|specializ)|\bwe (offer|provide|specialis|specializ|help (companies|businesses|brands))/,/rank (higher|on google|#?1)|organic traffic|qualified leads|lead generation/,/web ?(site )?(design|development|redesign)|mobile app development|digital marketing|social media management|outsourc|crypto invest|business loan/,/companies like yours|your (business|company|website)|right person for/].forEach(function(r){if(r.test(t))n++});return n>=2}
function ldMsg(l){var m=String(l.message||'').trim(),topic='';if(/(^|·\s*)Quiz:/.test(m)||/^Waitlist:/.test(m))return {t:'',topic:/^Waitlist:/.test(m)?'On the waiting list':''};var x=/^Topic:\s*(.+?)\s*(\n|$)/.exec(m);if(x){topic=x[1];m=m.slice(x[0].length).trim()}x=/\s*—?\s*asked about:\s*(.+)$/i.exec(m);if(x){l.university_interest=l.university_interest||x[1].trim();m=m.slice(0,x.index).trim()}return {t:m,topic:/^something else$/i.test(topic)?'':topic}}
var LDU={};async function ldPage(id,into){var c=into&&into.nodeType?into:OX.push('Lead',OX.skel?OX.skel(4):'');if(!c)return;var g=function(q){return Promise.resolve(q).then(function(r){return r||{}},function(){return {}})};
 var q=await Promise.all([g(sb().from('leads').select('*').eq('id',id).maybeSingle()),g(sb().from('lead_events').select('id,kind,body,created_at,actor_id').eq('lead_id',id).order('created_at',{ascending:false}).limit(40)),g(sb().from('staff_directory').select('id,first_name,last_name,job_title,photo_path')),window.OXTA&&OXTA.loadAppts?OXTA.loadAppts('lead',id).catch(function(){return []}):[]]),l=q[0].data;
 if(!l){c.innerHTML=OX.empty('Lead not found',q[0].error?OX.err(q[0].error):'It may have been merged or removed.');return}
 if(window.OXT)OXT._leads=(OXT._leads||[]).filter(function(x){return x.id!==id}).concat([l]);
 var nm=l.name||'Someone',fn=nm.split(/\s+/)[0],ph=String(l.phone||'').replace(/\D/g,''),own=(q[2].data||[]).filter(function(s){return s.id===l.owner_id})[0],A=(l.quiz&&(l.quiz.answers||l.quiz))||{},sells=ldSells(l),M=ldMsg(l),closed=/^(lost|student|alumni|active_project)$/.test(l.stage),late=l.next_action_at&&new Date(l.next_action_at)<new Date()&&!closed,mt=(q[3]||[]).filter(function(a){return a.starts_at&&new Date(a.starts_at)>Date.now()-36e5})[0];
 var sc=l.score==null?null:Math.max(0,Math.min(100,+l.score)),heat=sc==null?'':sc<35?'Cold':sc<65?'Warm':'Hot',hc=sc==null?'':sc<35?'#4aa8ff':sc<65?'#f5a623':'#ff5a3c',say=ph?'wa':l.email?'mail':'',sayT=ph?'WhatsApp':'Email';
 var nx=sells&&l.stage!=='lost'?['x','This is a sales message',fn+' wants to sell us something. Not a student.','Close it','close']:l.stage==='lost'?['clock','This lead is closed',l.lost_reason||'','Open again','reopen']:l.student_id?['uni',fn+' is a student now','Everything is on the student page.','Open','student']:!l.owner_id?['claim','Nobody has this lead yet','Take it so '+fn+' gets an answer.','Take it','claim']
  :mt?['meet','Meeting '+pfDayL(mt.starts_at),new Date(mt.starts_at).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})+(mt.title?' · '+mt.title:''),mt.join_url?'Join':'',mt.join_url?'join':'']:!l.last_contacted_at?[say||'tel','Say hello to '+fn,'Nobody has written yet.',say?sayT:'',say]:late?[say||'clock','Follow up is late','It was planned for '+pfDayL(l.next_action_at)+'.',say?sayT:'',say]:['clock',l.next_action_at?'Follow up '+pfDayL(l.next_action_at):'Waiting for '+fn,'Last contact '+pfDayL(l.last_contacted_at)+'.',say?sayT:'',say];
 var ctd=l.last_contacted_at&&new Date(l.last_contacted_at).toDateString()===new Date().toDateString();
 var docs=String(A.documents||(Array.isArray(l.quiz&&l.quiz.docs)?l.quiz.docs.join(', '):'')||'').replace(/^none$/i,''),want=/^something else$/i.test(l.programme_interest||'')?'':l.programme_interest,strip=function(s){return String(s||'').replace(/\s*\((undergraduate|postgraduate)\)/,'').replace(/^(A|a)n? /,'').replace(/^./,function(x){return x.toUpperCase()})};
 var plan=pfFacts([['Wants to study',want],['University',l.university_interest],['Level',A.level?strip(A.level):''],['When',l.intake||A.timeline||LD_UR[l.urgency]],['Money',A.finance||LD_BU[l.budget_band]],['Scholarship',A.scholarship],['Grades',A.academic],['Papers ready',docs?docs.replace(/_/g,' ').replace(/^./,function(x){return x.toUpperCase()}):''],['How sure',A.intent],['Can decide',A.commitment]]);
 var notes=(q[1].data||[]).filter(function(n){return n.kind!=='created'&&n.kind!=='scored'}),nh=function(){return notes.length?notes.map(function(n){return '<li><b>'+E(n.body||{assigned:'Given to a counsellor',contact:'Contacted',stage:'Moved to another step'}[n.kind]||n.kind)+'</b><small>'+E(pfDay(n.created_at))+' · '+new Date(n.created_at).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})+'</small></li>'}).join(''):''};
 c.innerHTML='<div class="su gp ld" data-lead-page="'+E(id)+'"><header class="su-h gp-h">'+OX.face(nm,null,'lg',null,l.student_id)+'<div><h2>'+E(nm)+'</h2><p>'+E([l.country,LD_SR[l.source]||'',OX.ago(l.created_at)==='now'?'just now':OX.ago(l.created_at)+' ago'].filter(Boolean).join(' · '))+'</p>'+(l.quiz&&l.quiz.student_name?'<p class="gp-for">For '+E(l.quiz.student_name)+'</p>':'')+'</div></header>'
  +pfActs([ph?['wa','WhatsApp','wa']:0,l.email?['mail','Email','mail']:0,['meet','Meeting','meet'],ctd?0:['done','I contacted them','touch'],l.channel_id?['chat','Space','space']:0,['ai','Ask AI','ai']])
  +(ctd?'<p class="ld-ct">'+suI('ok')+'<span>Contacted today</span><button type="button" data-su="untouch">Undo</button></p>':'')
  +pfNext.apply(null,nx)
  +'<div class="gp-trio">'+(sc==null?'':'<div><span class="gp-ring" style="--p:'+sc+';--c:'+hc+'"><b>'+sc+'</b></span><small>'+heat+'</small></div>')+'<label class="gp-stage"><span class="gp-dot" style="--c:'+(LD_C[l.stage]||'#8b98a5')+'"></span><small>'+E(LD_ST[l.stage]||l.stage)+'</small><select aria-label="Step">'+['new','mql','working','opportunity','student','lost'].concat(LD_ST[l.stage]&&/active|alumni/.test(l.stage)?[l.stage]:[]).map(function(k){return '<option value="'+k+'"'+(k===l.stage?' selected':'')+'>'+LD_ST[k]+'</option>'}).join('')+'</select></label><div>'+(own?OX.face(OX.name(own),own.photo_path,'sm',null,own.id):pfIc('claim',1))+'<small>'+E(own?own.first_name:'Nobody')+'</small></div></div>'
  +(M.t?'<h3>'+E(fn)+' wrote</h3><div class="gp-say"><p>'+E(M.t)+'</p><button type="button" class="gp-more" data-su="more" hidden>Read all</button></div>':M.topic?'<p class="gp-chip">'+E(M.topic)+'</p>':'')
  +(plan&&!sells?'<h3>What '+E(l.quiz&&l.quiz.student_name?l.quiz.student_name:fn)+' wants</h3>'+plan:'')
  +'<h3>Contact</h3>'+pfLines([['tel','Phone',l.phone,ph?'tel':''],['mail','Email',l.email,l.email?'mail':''],['upd','Came from',[LD_SR[l.source]||String(l.source||'').replace(/_/g,' '),l.utm_source&&l.utm_source.replace(/^./,function(x){return x.toUpperCase()})].filter(Boolean).join(' · ')]])
  +'<h3>Notes</h3><ul class="gp-notes">'+nh()+'</ul><form class="gp-note"><input class="ox-in" placeholder="Write a note" aria-label="Write a note" autocomplete="off" enterkeyhint="send"><button type="submit" aria-label="Save note">'+suI('ok')+'</button></form></div>';
 var root=c.querySelector('.ld'),say_=root.querySelector('.gp-say p'),mo=root.querySelector('.gp-more');if(say_&&say_.scrollHeight>say_.clientHeight+4)mo.hidden=false;
 var again=function(t){setTimeout(function(){if(root.isConnected)ldPage(id,c)},t||0)},save=async function(patch,ok){var r=await sb().from('leads').update(patch).eq('id',id);if(r.error){OX.toast(OX.err(r.error),true);return false}try{window.orbCue&&orbCue('done')}catch(e){}if(ok)OX.toast(ok);again();return true};
 root.querySelector('.gp-stage select').onchange=function(){save({stage:this.value},'Moved to: '+LD_ST[this.value])};
 root.querySelector('.gp-note').onsubmit=async function(e){e.preventDefault();var i=this.querySelector('input'),v=i.value.trim();if(!v){i.focus();return}i.disabled=true;var r=await sb().from('lead_events').insert({lead_id:id,kind:'note',body:v,actor_id:(me()||{}).id});i.disabled=false;if(r.error)return OX.toast(OX.err(r.error),true);i.value='';notes.unshift({kind:'note',body:v,created_at:new Date().toISOString()});root.querySelector('.gp-notes').innerHTML=nh();try{window.orbCue&&orbCue('done')}catch(_){}};
 root.addEventListener('click',async function(e){var b=e.target.closest('[data-su]');if(!b)return;var a=b.dataset.su;
  if(a==='wa')return window.orbWa?orbWa(ph,nm):window.open('https://wa.me/'+ph,'_blank','noopener');if(a==='tel'){location.href='tel:+'+ph;return}if(a==='mail')return OXTA.mailPick('lead',id);if(a==='meet')return OXTA.schedule('lead',id);
  if(a==='space')return OX.go('spaces',l.channel_id);if(a==='student')return OXT.student(l.student_id);if(a==='join')return window.open(mt.join_url,'_blank','noopener');if(a==='more'){root.querySelector('.gp-say').classList.add('all');b.remove();return}
  if(a==='touch'){/* the button goes at once; the answer of the server only confirms it */var p={last_contacted_at:new Date().toISOString()};if(l.stage==='new')p.stage='working';LDU[id]={last_contacted_at:l.last_contacted_at||null,stage:l.stage};var box=b.parentNode,k=document.createElement('p');k.className='ld-ct';k.innerHTML=suI('ok')+'<span>Contacted today</span>';b.classList.add('ld-gone');box.insertAdjacentElement('afterend',k);setTimeout(function(){if(b.isConnected)b.remove();box.style.setProperty('--n',box.children.length)},240);
   var nb=root.querySelector('.gp-next b'),np=root.querySelector('.gp-next p'),st=root.querySelector('.gp-stage');if(nb&&!sells&&!mt){nb.textContent='Waiting for '+fn;if(np)np.textContent='Last contact today.'}if(p.stage&&st){st.querySelector('small').textContent=LD_ST.working;st.querySelector('.gp-dot').style.setProperty('--c',LD_C.working);st.querySelector('select').value='working'}
   var ok=await save(p);if(!ok)again();return}
  if(a==='untouch'){b.disabled=true;var u=LDU[id]||{last_contacted_at:null};b.closest('.ld-ct').classList.add('ld-gone');return void(await save(u,'Taken back.')||again())}
  if(a==='claim'){b.disabled=true;var r=await sb().rpc('claim_lead',{p_lead:id});if(r.error){b.disabled=false;return OX.toast(OX.err(r.error),true)}try{window.orbCue&&orbCue('done')}catch(_){}OX.toast('It’s yours now.');return again()}
  if(a==='close')return save({stage:'lost',lost_reason:'Not a student: a sales message'},'Closed. It is out of your way.');if(a==='reopen')return save({stage:'working',lost_reason:null},'Open again.');
  if(a==='ai'){OX.go('ai');setTimeout(function(){var i=document.getElementById('ox-ai-in');if(i){i.value='Help me with the lead '+nm+': what should I write to them now?';i.focus()}},450)}})}
/* ===== Search where you are (24 Dec 2026, owner: "I click on search on the lead page. What is this?"). On Leads it searches leads, on Students students …;
   everywhere else the glass opens the search field itself, not the news. ===== */
var CXF={leads:{t:'leads',q:'Name, phone, email, country or subject',load:async function(){var r=await sb().from('leads').select('id,name,email,phone,country,programme_interest,university_interest,source,message,stage,created_at,student_id').order('created_at',{ascending:false}).limit(1000);return (r.data||[]).map(function(l){return {id:l.id,n:l.name||'Someone',s:[l.country,/^something else$/i.test(l.programme_interest||'')?'':l.programme_interest].filter(Boolean).join(' · ')||l.email||l.phone||'',c:LD_C[l.stage],k:LD_ST[l.stage]||'',at:l.created_at,x:[l.email,l.phone,l.country,l.programme_interest,l.university_interest,l.message,LD_ST[l.stage],LD_SR[l.source]].join(' ')}})},go:function(i){OXT.lead(i)}},
 students:{t:'students',q:'Name, email, phone or partner',load:async function(){var r=await sb().from('profiles').select('id,first_name,last_name,email,phone,whatsapp,photo_path,created_at').eq('role','student').is('archived_at',null).order('created_at',{ascending:false}).limit(1000);return (r.data||[]).map(function(p){return {id:p.id,n:OX.name(p),p:p.photo_path,s:p.email||'',at:p.created_at,x:[p.email,p.phone,p.whatsapp].join(' ')}})},go:function(i){OXT.student(i)}},
 apps:{t:'applications',q:'Student, programme or university',load:async function(){var r=await sb().from('applications').select('id,status,updated_at,profile_id,programmes(course,universities(name))').order('updated_at',{ascending:false}).limit(1000),a=r.data||[],ids=a.map(function(x){return x.profile_id}).filter(function(v,i,s){return v&&s.indexOf(v)===i}),P={};if(ids.length){var q=await sb().from('profiles').select('id,first_name,last_name,photo_path,email').in('id',ids);(q.data||[]).forEach(function(p){P[p.id]=p})}return a.map(function(x){var p=P[x.profile_id]||{},g=x.programmes||{};return {id:x.profile_id,n:OX.name(p)||'Student',p:p.photo_path,s:[g.course,(g.universities||{}).name].filter(Boolean).join(' · '),k:SU_AP[x.status]||'',c:/reject|withdr/.test(x.status)?'#8b98a5':/docs_needed/.test(x.status)?'#ff5a3c':/offer|deposit|visa|enrol/.test(x.status)?'#22c55e':'#1d9bf0',at:x.updated_at,x:[p.email,SU_AP[x.status]].join(' ')}})},go:function(i){OXT.student(i)}}};
CXF.docs=CXF.students;
CXF['m/enq']={t:'enquiries',q:'Name, email, phone or a word they wrote',load:async function(){var r=await sb().from('enquiries').select('id,name,email,phone,message,source,created_at,handled_at').order('created_at',{ascending:false}).limit(1000);return (r.data||[]).map(function(e){return {id:e.id,n:e.name||'Someone',s:e.email||e.phone||'',k:e.handled_at?'Handled':'Waiting',c:e.handled_at?'#22c55e':'#f5a623',at:e.created_at,x:[e.email,e.phone,e.message].join(' ')}})},go:function(i){OXTM.enquiry(i)}};
CXF['m/partners']={t:'partners',q:'Agency, person, country or email',load:async function(){var r=await sb().from('partners').select('id,agency_name,contact_name,country,email,phone,status,created_at').order('created_at',{ascending:false}).limit(1000);return (r.data||[]).map(function(p){return {id:p.id,n:p.agency_name||p.contact_name||'Agency',s:[p.contact_name,p.country].filter(Boolean).join(' · '),k:{pending:'Waiting',approved:'Approved',rejected:'Declined'}[p.status]||p.status,c:{pending:'#f5a623',approved:'#22c55e'}[p.status]||'#8b98a5',at:p.created_at,x:[p.email,p.phone].join(' ')}})},go:function(i){OXTM.partner(i)}};
function cxKind(){var k=OX.cur==='m'?'m/'+((/#x\/m\/([a-z0-9]+)/.exec(location.hash)||[])[1]||''):OX.cur;return CXF[k]?k:''}
function cxFind(kind){var K=CXF[kind],c=OX.push('Search '+K.t,'<div class="cxf"><div class="cxf-l"></div></div>');if(!c)return;var pg=c.closest('.om-page'),h=pg.querySelector('.ox-h'),box=c.querySelector('.cxf-l'),rows=null;pg.classList.add('cxf-pg');
 h.querySelector('h1').closest('div').outerHTML='<label class="cxf-q">'+FXI.search+'<input type="search" placeholder="Search '+K.t+'" aria-label="Search '+K.t+'" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label>';var inp=h.querySelector('input');try{inp.focus({preventScroll:true})}catch(e){}
 var norm=function(s){s=String(s||'').toLowerCase();try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')}catch(e){}return s.replace(/ı/g,'i')};
 function hit(t,w){var i=norm(t).indexOf(w);return w&&i>=0&&norm(t).length===t.length?E(t.slice(0,i))+'<mark>'+E(t.slice(i,i+w.length))+'</mark>'+E(t.slice(i+w.length)):E(t)}
 function draw(){var v=norm(inp.value).trim(),w=v.split(/\s+/).filter(Boolean);if(!rows){box.innerHTML=orbSk(8);return}
  var num=v.replace(/\D/g,''),L=rows.filter(function(r){return w.every(function(x){return r.h.indexOf(x)>=0})||(num.length>4&&r.d.indexOf(num)>=0)});if(w.length)L=L.slice().sort(function(a,b){return (norm(b.n).indexOf(w[0])===0)-(norm(a.n).indexOf(w[0])===0)});
  var rw=function(r){return '<button type="button" class="cxf-r" data-id="'+E(r.id)+'">'+OX.face(r.n,r.p||null,null,null,null)+'<span><b>'+hit(r.n,w[0]||'')+'</b><small>'+(r.k?'<i style="color:'+(r.c||'inherit')+'">'+E(r.k)+'</i>'+(r.s?' · ':''):'')+hit(r.s,w[0]||'')+'</small></span><time>'+E(OX.ago(r.at))+'</time></button>'},RC=w.length?[]:orbSeen(kind).map(function(i){return rows.filter(function(r){return String(r.id)===i})[0]}).filter(Boolean).slice(0,5);
  box.innerHTML=(RC.length?'<p class="cxf-t">Opened lately<button type="button" class="cxf-cl">Clear</button></p>'+RC.map(rw).join(''):'')+(w.length||L.length&&L.length===RC.length?'':'<p class="cxf-t">Newest</p>')+(L.length?L.filter(function(r){return RC.indexOf(r)<0}).slice(0,60).map(rw).join(''):'<div class="cxf-0"><b>Nobody called “'+E(inp.value.trim())+'” in your '+K.t+'</b><span>'+E(K.q)+' all work.</span></div>')
   +(w.length?'<button type="button" class="cxf-all">'+FXI.search+'<span>Search all of myORBUNI for “'+E(inp.value.trim())+'”</span></button>':'')}
 inp.addEventListener('input',function(){draw();scrollTo(0,0);pg.scrollTop=0});inp.addEventListener('keydown',function(e){if(e.key==='Enter')inp.blur()});
 box.addEventListener('touchmove',function(){if(D_active()===inp)inp.blur()},{passive:true});function D_active(){return document.activeElement}
 box.onclick=function(e){var r=e.target.closest('.cxf-r'),a=e.target.closest('.cxf-all');if(e.target.closest('.cxf-cl')){orbSeen(kind,null);return draw()}if(r){inp.blur();orbSeen(kind,r.dataset.id);return K.go(r.dataset.id)}if(a){var v=inp.value.trim();TX.want=v;history.back();setTimeout(function(){OX.go('find')},380)}};
 draw();K.load().then(function(l){rows=l.map(function(r){r.h=norm(r.n+' '+r.s+' '+r.x);r.d=String(r.x||'').replace(/\D/g,'');return r});if(box.isConnected)draw()},function(){box.innerHTML='<div class="cxf-0"><b>That did not load</b><span>Check your connection and try again.</span></div>'})}
/* ===== People who stopped while paying (24 Dec 2026, owner: "Redesign this part so generic"): one line per person, not one box per try ===== */
var GPS={checkout_started:'Not paid',whop_checkout:'Not paid',paystack_pending:'Naira payment open',payment_failed:'Card failed',refund_or_dispute:'Money back asked'};
function gpPayLoad(){return Promise.resolve(sb().from('payment_followups').select('id,source,email,name,phone,what,amount_usd,status,started_at').in('status',['open','contacted']).order('started_at',{ascending:false}).limit(200)).then(function(r){return r||{}},function(){return {error:1}})}
function gpPay(box,r){if(r.error)return;var P=[],by={};(r.data||[]).forEach(function(f){var k=String(f.email||f.phone||f.name||f.id).trim().toLowerCase();if(!by[k]){by[k]={k:k,l:[],name:f.name||String(f.email||'Someone').split('@')[0],email:f.email,phone:f.phone};P.push(by[k])}var p=by[k];p.l.push(f);p.phone=p.phone||f.phone;p.email=p.email||f.email});
 var old=box.querySelector('.gp-pay');if(old)old.remove();if(!P.length)return;var sum=P.reduce(function(a,p){return a+(+p.l[0].amount_usd||0)},0),all=false,$m=function(n){return '$'+Math.round(n).toLocaleString('en-US')};
 var S=document.createElement('section');S.className='gp-pay';
 function draw(){S.innerHTML='<header><h3>Did not finish paying</h3><span>'+P.length+(P.length===1?' person':' people')+(sum?' · '+$m(sum):'')+'</span></header>'+P.slice(0,all?99:2).map(function(p){var f=p.l[0],bad=/failed|refund/.test(f.source);return '<div class="gp-pr" data-k="'+E(p.k)+'" role="button" tabindex="0">'+OX.face(p.name,null,null,null,null)+'<div><b>'+E(p.name.replace(/(^|\s)\S/g,function(x){return x.toUpperCase()}))+'</b><small>'+(+f.amount_usd?$m(f.amount_usd)+' · ':'')+'<i class="'+(bad?'bad':'')+'">'+(f.status==='contacted'?'Contacted':GPS[f.source]||'Not paid')+'</i>'+'</small></div>'+(p.phone?'<button type="button" data-a="wa" aria-label="WhatsApp">'+pfIc('wa')+'</button>':'')+(p.email?'<button type="button" data-a="mail" aria-label="Email">'+pfIc('mail')+'</button>':'')+'</div>'}).join('')+(P.length>2?'<button type="button" class="gp-all">'+(all?'Show less':'See all '+P.length)+'</button>':'')}
 draw();box.insertBefore(S,box.firstChild);
 async function set(p,v,t){var q=await sb().from('payment_followups').update({status:v}).in('id',p.l.map(function(f){return f.id}));if(q.error)return OX.toast(OX.err(q.error),true);try{window.orbCue&&orbCue('done')}catch(e){}OX.closeSheet();OX.toast(t);if(v==='contacted'){p.l.forEach(function(f){f.status=v});draw();return}var e=S.querySelector('[data-k="'+CSS.escape(p.k)+'"]');if(e)e.classList.add('gone');setTimeout(function(){P.splice(P.indexOf(p),1);sum-=(+p.l[0].amount_usd||0);if(P.length)draw();else S.remove()},280)}
 S.onclick=function(e){if(e.target.closest('.gp-all')){all=!all;draw();return}var w=e.target.closest('.gp-pr');if(!w)return;var p=by[w.dataset.k],b=e.target.closest('[data-a]'),ph=String(p.phone||'').replace(/\D/g,'');
  if(b&&b.dataset.a==='wa')return window.orbWa?orbWa(ph,p.name):window.open('https://wa.me/'+ph,'_blank','noopener');if(b){var L=((window.OXT&&OXT._leads)||[]).filter(function(l){return l.email&&l.email.toLowerCase()===String(p.email).toLowerCase()})[0];if(L)return OXTA.mailPick('lead',L.id);location.href='mailto:'+p.email;return}
  OX.sheet('<div class="gp-ps"><p>'+E([p.l[0].what,pfDay(p.l[0].started_at),p.l.length>1?p.l.length+' tries':'',p.email,p.phone].filter(Boolean).join(' · '))+'</p>'+(p.l[0].status==='contacted'?'<p class="ld-ct">'+suI('ok')+'<span>Contacted</span></p>':'<button type="button" data-v="contacted">'+pfIc('done',1)+'<span>I contacted them</span></button>')+'<button type="button" data-v="won">'+pfIc('pay',1)+'<span>They paid</span></button><button type="button" data-v="lost">'+pfIc('x',1)+'<span>Take off the list</span></button></div>',{title:p.name});
  var m=document.querySelector('#ox-sheet .gp-ps');if(m)m.onclick=function(ev){var x=ev.target.closest('[data-v]');if(x){x.disabled=true;set(p,x.dataset.v,{contacted:'Saved. You contacted them.',won:'Great. Marked as paid.',lost:'Taken off the list.'}[x.dataset.v])}}}}
/* ===== Leads, one line each (24 Dec 2026). The tabs carry the numbers; every row says who, what they want and the one thing to do. "By step" keeps the pipeline. ===== */
function ldDo(l){var closed=/^(lost|student|alumni|active_project)$/.test(l.stage);if(l.stage==='lost')return ['Closed','#8b98a5'];if(closed)return ['Student','#22c55e'];if(ldSells(l))return ['Sales message','#8b98a5'];if(!l.owner_id)return ['Nobody has it yet','#a78bfa'];if(l.next_action_at&&new Date(l.next_action_at)<new Date())return ['Follow up is late','#ff5a4f'];if(!l.last_contacted_at)return ['Say hello','#1d9bf0'];return [l.next_action_at?'Follow up '+pfDayL(l.next_action_at):'Contacted '+pfDayL(l.last_contacted_at),'#22c55e']}
function ldRow(l){var d=ldDo(l),ph=String(l.phone||'').replace(/\D/g,''),w=/^something else$/i.test(l.programme_interest||'')?'':l.programme_interest,sub=[w&&w.length>42?w.slice(0,40).replace(/[\s,]+\S*$/,'')+'…':w,l.country].filter(Boolean).join(' · ')||LD_SR[l.source]||l.email||'';
 /* owner, 24 Dec: the row as it was, with small icons: WhatsApp, Email, More, on one line under the words */
 return '<div class="gp-pr ld-r'+(l.stage==='lost'?' off':'')+'" data-lead="'+E(l.id)+'" data-ph="'+E(ph)+'" role="button" tabindex="0">'+OX.face(l.name||'Someone',null,null,null,l.student_id)+'<div><b><span>'+E(l.name||'Someone')+'</span><time>'+E(OX.ago(l.created_at))+'</time></b>'+(sub?'<small>'+E(sub)+'</small>':'')+'<em style="--c:'+d[1]+'">'+E(d[0])+'</em>'
  +(l.stage==='lost'?'':'<div class="ld-a">'+(ph?'<button type="button" data-a="wa">'+pfIc('wa')+'<span>WhatsApp</span></button>':'')+(l.email?'<button type="button" data-a="mail">'+pfIc('mail')+'<span>Email</span></button>':'')+'<button type="button" data-a="more" aria-label="More for '+E(l.name||'this person')+'"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg><span>More</span></button></div>')+'</div></div>'}
function ldMore(id,l){OX.sheet('<div class="gp-ps ld-m">'+(l.owner_id?'':'<button type="button" data-v="claim">'+pfIc('claim',1)+'<span>Take this person</span></button>')+'<button type="button" data-v="meet">'+pfIc('meet',1)+'<span>Schedule a meeting</span></button><button type="button" data-v="open">'+pfIc('upd',1)+'<span>See everything</span></button></div>',{title:l.name||'Lead'});
 var m=document.querySelector('#ox-sheet .ld-m');if(m)m.onclick=function(ev){var x=ev.target.closest('[data-v]');if(!x)return;var v=x.dataset.v;if(v==='claim'){OXT.claim(id,x);setTimeout(function(){OX.closeSheet()},700);return}OX.closeSheet();setTimeout(function(){v==='meet'?OXTA.schedule('lead',id):OXT.lead(id)},380)}}
/* a tap on a lead's line, wherever it stands: Leads, Home, By step */
document.addEventListener('click',async function(e){var w=e.target.closest&&e.target.closest('.ld-r[data-lead]');if(!w||!window.OXT)return;var id=w.dataset.lead,b=e.target.closest('[data-a]');if(!b)return OXT.lead(id);e.stopPropagation();var l=(OXT._leads||[]).filter(function(x){return x.id===id})[0]||{},ph=w.dataset.ph||String(l.phone||'').replace(/\D/g,'');if(b.dataset.a==='wa')return window.orbWa?orbWa(ph,l.name||''):window.open('https://wa.me/'+ph,'_blank','noopener');if(b.dataset.a==='more'){if(!l.id)try{var q=await sb().from('leads').select('id,name,owner_id').eq('id',id).maybeSingle();l=q.data||l}catch(x){}return ldMore(id,l)}OXTA.mailPick('lead',id)});
async function ldList(box){box.classList.add('ta-page','ld-page');var pay=gpPayLoad(),r=await sb().from('leads').select('id,name,email,phone,country,programme_interest,university_interest,source,stage,band,score,pathway,quiz,dims,owner_id,next_action_at,last_contacted_at,created_at,message,student_id,channel_id,utm_source,utm_campaign,intake,budget_band,urgency,duplicate_of').order('created_at',{ascending:false}).limit(400);if(r.error)throw r.error;pay=await pay;var A=(r.data||[]).filter(function(l){return !l.duplicate_of});if(window.OXT)OXT._leads=r.data||[];
 var m=(me()||{}).id,open=function(l){return !/^(lost|student|alumni|active_project)$/.test(l.stage)},O=A.filter(open),late=function(l){return l.next_action_at&&new Date(l.next_action_at)<new Date()},V={all:A,todo:O.filter(function(l){return !ldSells(l)&&(!l.owner_id||!l.last_contacted_at&&!late(l))}),late:O.filter(late),mine:O.filter(function(l){return l.owner_id===m})};
 var T=[['all','All'],['todo','New'],['late','Late'],['mine','Mine'],['step','By step']],cur=ldList.tab||'all';if(cur!=='step'&&!V[cur])cur='all';
 box.innerHTML='<div class="fx-tabs ld-tabs" role="tablist">'+T.map(function(t){var n=t[0]==='all'||!V[t[0]]?0:V[t[0]].length;return '<button type="button" role="tab" data-t="'+t[0]+'"><span>'+t[1]+(n?'<em class="'+(t[0]==='late'?'red':'')+'">'+n+'</em>':'')+'</span></button>'}).join('')+'</div><div class="ld-l"></div>';
 var L=box.querySelector('.ld-l'),tb=box.querySelector('.ld-tabs');
 function show(k){cur=ldList.tab=k;tb.querySelectorAll('button').forEach(function(b){var on=b.dataset.t===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  L.innerHTML=k==='step'?'<div class="ld-steps">'+['new','mql','working','opportunity','student','lost'].map(function(s){var l=A.filter(function(x){return x.stage===s||s==='student'&&/alumni|active/.test(x.stage)});return l.length?'<section><h3><i style="background:'+LD_C[s]+'"></i>'+LD_ST[s]+'<span>'+l.length+'</span></h3>'+l.map(ldRow).join('')+'</section>':''}).join('')+'</div>':V[k].length?V[k].map(ldRow).join(''):'<div class="cxf-0"><b>'+({all:'No leads yet',todo:'Nobody is waiting',late:'Nothing is late',mine:'Nobody is on your list'}[k])+'</b><span>'+({all:'People from the quiz and the contact page land here.',todo:'Everybody has been answered.',late:'Every follow up is on time.',mine:'Open a lead and take it.'}[k])+'</span></div>'}
 show(cur);tb.onclick=function(e){var b=e.target.closest('[data-t]');if(b)show(b.dataset.t)};
 try{gpPay(box,pay)}catch(e){}}
function gpPayHook(){if(window.OXTA&&OXTA.leadsPage&&OXTA.leadsPage!==ldList){ldList.__pf=true;OXTA.leadsPage=ldList}if(window.OXTA&&OXTA.card&&!OXTA.card.__ld){var o=OXTA.card;OXTA.card=function(k,l){return k==='lead'?ldRow(l):o.apply(this,arguments)};OXTA.card.__ld=1}}
function suHook(){gpPayHook();if(!window.OXT||!OXT.student||OXT.__su)return;OXT.__su=1;OXT.student=suPage;if(window.OXTA){OXTA.leadDetail=function(id){return ldPage(id)};OXTA.leadDetail.__r=1}}
/* lead and document cards: three plain actions on one line */
function taIcons(){document.querySelectorAll('#ox.role-team .ta-qa:not([data-pf])').forEach(function(q){q.dataset.pf='1';[].forEach.call(q.children,function(b){var t=b.textContent.trim(),k=/whatsapp/i.test(t)?'wa':/email|login/i.test(t)?'mail':/meeting/i.test(t)?'meet':/space/i.test(t)?'chat':/decline/i.test(t)?'x':/approve|handled|contact|claim/i.test(t)?'done':'upd',s=b.querySelector('svg');if(s)s.outerHTML=pfIc(k);var l=b.querySelector('span:last-child');if(l)l.textContent=/meeting/i.test(t)?'Meeting':/send email/i.test(t)?'Email':/login/i.test(t)?'Send login':/open space/i.test(t)?'Space':/mark handled/i.test(t)?'Done':t})})}
function taTidy(){taIcons();document.querySelectorAll('#ox.role-team .ta-acts .ox-btn').forEach(function(b){if(b.dataset.tt||b.textContent.trim()!=='Schedule meeting')return;b.dataset.tt='1';b.setAttribute('aria-label','Schedule a meeting');b.innerHTML='<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/></svg>Meeting'})}

/* the solid strip behind the clock, in the colour of the page that is open (see "The clock" in student.css) */
function clkStrip(){try{var on=window.OX&&document.documentElement.classList.contains('ox-on'),e=document.getElementById('orb-clk');if(!on){if(e)e.remove();var e0=document.getElementById('orb-clk2');if(e0)e0.remove();return}if(!e){e=document.createElement('div');e.id='orb-clk';e.setAttribute('aria-hidden','true');document.body.appendChild(e);/* new installs (without Apple's old black-translucent setting): the phone paints the clock strip in the colour of the first fixed, full-width thing at the top. This one is there for that and cannot be seen */var e2=document.createElement('div');e2.id='orb-clk2';e2.setAttribute('aria-hidden','true');document.body.appendChild(e2)}
 var c=getComputedStyle(document.getElementById('ox')).backgroundColor;if(!/^rgba?\(/.test(c)||/, ?0\)$/.test(c))c=document.documentElement.getAttribute('data-theme')==='light'?'#fff':'#000';if(e.__c!==c){e.__c=c;e.style.background=c;var e1=document.getElementById('orb-clk2');if(e1)e1.style.backgroundColor=c}}catch(e){}}
setInterval(clkStrip,400);
function hookDocsX(){try{suHook();taTidy()}catch(e){}try{if(!window.OX||OX.role!=='team'||!window.OXT||!OXT.student||OXT.student.__dx)return;var o=OXT.student;
 OXT.student=async function(id){var r=await o.apply(this,arguments);try{await dxMount(id)}catch(e){}return r};OXT.student.__dx=1}catch(e){}}
/* ===== Faces: never an empty or dark circle. A photo shows only once it has really loaded (until then, and if it fails, the
   initials stay). Chats about one person (lead, enquiry, a partner's student, direct) show that person's face or initials, never "#". ===== */
var AVP={};var AVN={set:null,busy:false};
function avNames(){if(AVN.set||AVN.busy||!window.OX||!OX.sb)return;AVN.busy=true;try{OX.sb().from('my_channels').select('name,kind').then(function(r){var s={};(r.data||[]).forEach(function(c){if(/lead|enquiry|partner_student|direct/.test(c.kind||'')&&c.name)s[String(c.name).trim().toLowerCase()]=1});AVN.set=s;AVN.busy=false},function(){AVN.busy=false})}catch(e){AVN.busy=false}}
/* Team: leads who are (or became) students show the student's photo (lead_faces RPC, staff only), also on rows already drawn. */
var LF={map:null,busy:false,t:0};function lfKey(n){return String(n||'').trim().replace(/\s+/g,' ').toLowerCase()}
function lfLoad(){if(LF.map||LF.busy||!window.OX||OX.role!=='team'||!OX.sb)return;LF.busy=true;OX.sb().rpc('lead_faces').then(function(r){var m={};(r.data||[]).forEach(function(x){if(x.name&&x.photo_path)m[lfKey(x.name)]=x.photo_path});LF.map=m;LF.busy=false;lfPaint()},function(){LF.busy=false})}
function lfPaint(){if(!LF.map||!window.OX||!OX.photo)return;var now=Date.now();if(now-LF.t<400)return;LF.t=now;
 document.querySelectorAll('#ox .ox-av[data-pn]:not(.pic):not([data-lf])').forEach(function(el){var p=LF.map[lfKey(el.getAttribute('data-pn'))];el.setAttribute('data-lf','1');if(!p)return;
  OX.photo(p).then(function(u){if(u){el.style.backgroundImage='url('+u+')';el.classList.add('pic')}})})}
/* Every Space group shows the myORBUNI logo (cf-overrides/img/groups/logo.png), new groups too.
   A photo the team uploads for a group (channels.photo_path) always wins. */
var GPU=/^\/assets\/claude\/x\/img\/groups\/[a-z]+\.png/;
function grpVer(){if(grpVer.v!=null)return grpVer.v;var s=document.querySelector('script[src*="/assets/claude/x/student.js"]');var m=s&&/[?&]v=([\w-]+)/.exec(s.getAttribute('src')||'');return grpVer.v=m?m[1]:''}
function orbImg(f){return '/assets/claude/x/img/'+f+(grpVer()?'?v='+grpVer():'')}
/* one logo for every group, the same as on the website (owner, 23 Dec 2026: "just put the same logo, it's fine for all of them") */
function grpPic(){return orbImg('groups/logo.png')}
function hookFaces(){try{if(!window.OX||!OX.photo||OX.photo.__av)return;
 var op=OX.photo;OX.photo=function(path){if(!path)return Promise.resolve(null);if(AVP[path])return AVP[path];
  return AVP[path]=Promise.resolve(GPU.test(path)?path:op.apply(OX,arguments)).then(function(u){if(!u)return null;return new Promise(function(res){var i=new Image();i.decoding='async';i.onload=function(){res(i.naturalWidth>1?u:null)};i.onerror=function(){delete AVP[path];res(null)};i.src=u})},function(){return null})};
 OX.photo.__av=1;var ob=OX.photoBust;OX.photoBust=function(p){if(p)delete AVP[p];return ob?ob.apply(OX,arguments):undefined};
 var of=OX.face;OX.face=function(name,path,size,grp,pid){if(!path&&!grp&&LF.map){var lk=lfKey(name);if(LF.map[lk])path=LF.map[lk]}if(grp==='hash'){avNames();var k=String(name||'').trim().toLowerCase();if(path||(AVN.set&&AVN.set[k]))grp=null}if(grp&&!path)path=grpPic(name,grp);return of.call(OX,name,path,size,grp,pid)};OX.face.__av=1}catch(e){}}

/* A pop-up that is closing lets go of the page at once. It used to swallow every tap on the page behind for almost half a second (found 23 Dec 2026).
   The first 0.14 s stay covered, so a double tap on the X does not open something underneath. */
(function hook(){if(!window.OM||!OM.sheetClose)return setTimeout(hook,300);if(OM.sheetClose.__free)return;var o=OM.sheetClose;OM.sheetClose=function(w){if(w)setTimeout(function(){if(!w.classList.contains('on'))w.style.pointerEvents='none'},140);return o.apply(this,arguments)};OM.sheetClose.__free=1})();

/* The old portal used to stamp its own address (#portal=admin:today) while the new one was starting. Someone who had already tapped something lost it,
   or was moved by "something" (found 23 Dec 2026). The new portal owns the address. */
(function(){try{var m=window.markView;if(typeof m!=='function'||m.__x)return;window.markView=function(){var H=document.documentElement;if(H.classList.contains('ox-on')||H.classList.contains('ox-restoring')||/^#x\//.test(location.hash))return;return m.apply(this,arguments)};window.markView.__x=1}catch(e){}})();
/* ===== Never fall back to the old portal. If the new one hasn't started after a few seconds (slow network, an expired sign-in),
   retry it; past 9s show a clear "Still connecting" screen with Try again / Sign in again, never the old sidebar. The stall is
   logged (no personal data) so we can see why it happened. ===== */
(function(){try{if(/[?&]classic=1/.test(location.search)||!/^\/app\/?/.test(location.pathname))return}catch(e){return}
 var t0=Date.now(),shown=null,tries=0,logged=false;
 function role(){return document.querySelector('#sh-admin.on')?'team':document.querySelector('#sh-partner.on')?'partner':document.querySelector('#sh-student.on')?'student':null}
 function diag(r){var o={role:r,ox:!!window.OX,el:!!(window.OX&&OX.el),me:false,prof:false,roles:'',flag:!!((window.ORB_X||{})[r]),online:navigator.onLine,w:innerWidth,t:Math.round((Date.now()-t0)/1000),wait:miss?Math.round((Date.now()-miss)/1000):0};
  try{o.me=!!OX.me()}catch(e){}try{o.prof=!!(window.orbX&&orbX.prof())}catch(e){}try{o.roles=Object.keys(OX.roles||{}).join('|')}catch(e){}return o}
 function log(r){if(logged)return;logged=true;try{var sb=window.orbSB||(window.OX&&OX.sb&&OX.sb());if(sb)sb.from('client_errors').insert({page:'/app/',message:'portal stall '+JSON.stringify(diag(r)),source:'student.js watchdog',line:0,ua:String(navigator.userAgent).slice(0,300)}).then(function(){},function(){})}catch(e){}}
 function hide(){if(!shown)return;shown.classList.remove('on');document.documentElement.classList.remove('orb-stall');var s=shown;shown=null;setTimeout(function(){s.remove()},300)}
 function show(r){if(document.getElementById('orb-stall'))return;var H=document.documentElement;H.classList.add('orb-stall');log(r);
  var w=document.createElement('div');w.id='orb-stall';w.setAttribute('role','alert');
  w.innerHTML='<div class="sl-c"><img src="/assets/brand/orbuni-mark-256.png" alt="" width="64" height="64" class="sl-logo"><h2>Still connecting…</h2><p>This is taking longer than usual. Check your internet, then try again. If it keeps happening, sign in again.</p><button type="button" class="sl-go">Try again</button><button type="button" class="sl-out">Sign in again</button></div>';
  document.body.appendChild(w);requestAnimationFrame(function(){w.classList.add('on')});shown=w;
  w.querySelector('.sl-go').onclick=function(){location.reload()};
  w.querySelector('.sl-out').onclick=async function(){this.disabled=true;try{var sb=window.orbSB||(OX.sb&&OX.sb());if(sb)await Promise.race([sb.auth.signOut({scope:'local'}),new Promise(function(r){setTimeout(r,2500)})])}catch(e){}
   try{Object.keys(localStorage).forEach(function(k){if(/^sb-.*-auth-token/.test(k))localStorage.removeItem(k)})}catch(e){}location.href='/app/'}}
 /* the wait is counted from the moment the portal is missing, not from when the page was opened: signing in or changing portal on a page
    that was open for a while used to flash "Still connecting" at once */
 var miss=0,last=0;
 function check(){var H=document.documentElement,now=Date.now();if(H.classList.contains('ox-on')){miss=0;tries=0;hide();return}var r=role();if(!r){miss=0;hide();return}if(!(window.ORB_X||{})[r])return;
  if(document.hidden||(last&&now-last>4000))miss=0;last=now;if(!miss)miss=now; /* the phone was asleep: that time does not count */
  var el=now-miss;
  if(el>3500&&tries<3){try{if(window.OX&&!OX.el&&OX.me&&OX.me()&&OX.mountedFor){OX.mountedFor=null;tries++}}catch(e){}}
  if(el>9000&&!shown)show(r)}
 setInterval(check,700)})();
/* ===== Team: "More" opened without a tool shows the tools list (not the old unstyled Today page); a tool's page is titled with its name. ===== */
var MT={create:'Create a student',projects:'Projects',wa:'WhatsApp inbox',chall:'Challenges',partners:'Partner requests',enq:'Enquiries',jobs:'Careers',marketing:'Marketing engine',reach:'Reach',content:'Content & ads',housing:'Housing',schol:'100% scholarship places',arts:'Guides',ops:'The stack',team:'Team & alerts',askuni:'AskUni (paused)'};
function hookMoreGo(){try{if(!window.OX||OX.role!=='team'||!OX.go||OX.go.__mg)return;var og=OX.go;
 OX.go=function(id,arg){if(id==='m'&&!arg&&OX.R&&OX.R.byId&&OX.R.byId.manage)return og.call(OX,'manage');var r=og.apply(OX,arguments);if(id==='m'&&arg&&MT[arg])setTimeout(function(){mtTitle(arg)},60);return r};OX.go.__mg=1}catch(e){}}
function mtTitle(k){try{var h=document.querySelector('#ox .ox-h');if(!h)return;var b=h.querySelector('b,h1,h2');if(b&&/^\s*More\s*$/.test(b.textContent))b.textContent=MT[k]}catch(e){}}
/* ===== File viewer: profile photos live in the "avatars" store, everything else in "documents". The viewer always asked
   "documents", so students' photos showed "Could not open this file". Route photos to the right store, and if a file is not
   where it is expected, look in the other store before giving up. ===== */
function lbStoreFor(it){var p=String(it.path||'');if((!it.bucket||it.bucket==='documents')&&/(^|\/)(profile_photo|avatar)[-_]/i.test(p))return 'avatars';return it.bucket||'documents'}
async function lbResolve(it){if(!it||it.url||!it.path)return it;var c=window.orbSB||(window.OX&&OX.sb&&OX.sb());if(!c)return it;
 var first=lbStoreFor(it),other=first==='avatars'?'documents':'avatars';
 for(var b of [first,other]){try{var r=await c.storage.from(b).createSignedUrl(it.path,900);if(r&&r.data&&r.data.signedUrl){it.bucket=b;it.url=r.data.signedUrl;return it}}catch(e){}}
 it.bucket=first;return it}
function hookLB(){try{if(typeof window.lbOpen!=='function'||window.lbOpen.__lb)return;var ol=window.lbOpen;
 window.lbOpen=async function(items,startAt){items=items||[];try{await Promise.all(items.slice(0,30).map(function(x){return lbResolve(x)}))}catch(e){}return ol.call(this,items,startAt)};window.lbOpen.__lb=1}catch(e){}}
hookLB();
/* ===== No empty boxes: when a university/community photo fails to load, its tile shows the name's initials on a calm
   gradient instead of a blank coloured box (students saw pink squares). ===== */
var IMGFB_SEL='.np-ph,.np-hero-ph,.cm-tile,.sx-th,.uni-ph,.oc-hph,.ox-cover,.px-cov';
function imgFbIni(t){t=String(t||'').replace(/\b(university|universitesi|üniversitesi|of|the|and|for)\b/ig,' ').trim();var w=t.split(/\s+/).filter(Boolean);return ((w[0]||'')[0]||'')+((w[1]||'')[0]||'')}
function imgFb(img){try{var box=img.closest(IMGFB_SEL)||img.parentElement;if(!box||box.classList.contains('img-fb'))return;var name=img.getAttribute('alt')||box.getAttribute('aria-label')||box.textContent||'';
 var ini=imgFbIni(name).toUpperCase()||'•';img.style.display='none';box.classList.add('img-fb');box.setAttribute('data-ini',ini)}catch(e){}}
document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.closest&&t.closest('#ox, .np-find'))imgFb(t)},true);
function imgFbScan(){try{document.querySelectorAll('#ox img').forEach(function(i){if(i.complete&&i.naturalWidth===0&&i.getAttribute('src')&&!/^data:/.test(i.src)&&i.offsetParent!==null)imgFb(i)})}catch(e){}}
setInterval(imgFbScan,2500);
/* Keep the active tab visible in a scrolling tab bar. */
function tabsKeepVisible(){try{document.querySelectorAll('.om-tabbar:not([data-tkv])').forEach(function(bar){bar.setAttribute('data-tkv','1');
 var fix=function(){var a=bar.querySelector('button.on');if(!a||bar.scrollWidth<=bar.clientWidth+2)return;var l=a.offsetLeft,r=l+a.offsetWidth;if(l<bar.scrollLeft+8)bar.scrollLeft=Math.max(0,l-24);else if(r>bar.scrollLeft+bar.clientWidth-8)bar.scrollLeft=r-bar.clientWidth+24};
 new MutationObserver(fix).observe(bar,{subtree:true,attributes:true,attributeFilter:['class']});setTimeout(fix,60)})}catch(e){}}
/* Team Applications: the stage bar gets a legend (it read as an empty grey bar when everything sat in Review). */
var STBAR=[['#8b98a5','Review'],['#1d9bf0','With university'],['#b9a3ff','Offers'],['#00ba7c','Visa & enrolled']];
window.ORBAPPBAR=function(){appsBarLegend()};
function appsBarLegend(){try{var t=document.getElementById('ox-apps-t');if(!t)return;var sec=t.previousElementSibling;if(!sec||sec.dataset.lg)return;var bar=sec.querySelector('div');if(!bar)return;
 var n={};[].forEach.call(bar.children,function(i){var c=(i.getAttribute('style')||'').match(/background:\s*(#[0-9a-f]{6})/i),f=(i.getAttribute('style')||'').match(/flex:\s*(\d+)/);if(c)n[c[1].toLowerCase()]=+(f?f[1]:0)});
 sec.dataset.lg='1';var lg=document.createElement('div');lg.className='ap-lg';lg.innerHTML=STBAR.map(function(x){return '<span><i style="background:'+x[0]+'"></i>'+x[1]+' <b>'+(n[x[0]]||0)+'</b></span>'}).join('');sec.appendChild(lg)}catch(e){}}
/* ===== Every notification opens what it is about. The built-in router covers most; these filled the gaps (tapping did
   nothing): WhatsApp hand-over, enquiries, payments, system alerts, "leads waiting"; students' payment receipts go to
   Payments & receipts. Students also get a bell with an unread count (top bar on phones, sidebar on laptops). ===== */
function nxRoute(n){var r=OX.role,et=n.entity_type||'',k=n.kind||'',t=String(n.title||''),p=n.payload||{};
 if(p.go==='wallet'&&r==='partner'){OX.go('wallet','wallet');return true}
 if(p.go==='team_wallet'&&r==='team'){orbWallet();return true}
 if(et==='bill'&&p.code){if(r==='partner'&&window.OXP3&&OXP3.bill){setTimeout(function(){OXP3.bill(p.code)},80);return true}if(/^[a-z0-9]{6,20}$/.test(p.code)){location.href='/pay/'+p.code;return true}}
 if(et==='pay_out'&&p.id&&r==='partner'&&window.OXP3&&OXP3.payment){setTimeout(function(){OXP3.payment(p.id)},80);return true}
 if(et==='housing_reservation'&&r==='partner'&&window.OCS&&OCS.hxMine){setTimeout(function(){OCS.hxMine()},80);return true}
 if(et==='market'){OX.go('market',p.order?'o:'+p.order:r==='partner'?'mine':'');return true}
 if(et==='team_pay'&&r==='team'){orbTeamPay();return true}
 if(et==='payouts'&&r==='team'){window.__finView='pay';OX.go('finance');return true}
 if(et==='payout_request'&&(r==='team'||r==='partner')){payoutsX();return true}
 if((r==='team'||r==='partner')&&(p.handoff||p.handoff_out)&&p.channel_id&&OX.R&&OX.R.byId&&OX.R.byId.spaces){OX.go('spaces',p.channel_id);return true}
 if(r==='team'){
  if(k==='lead_overdue'||/leads? (are|is) waiting/i.test(t)){OX.go('leads');setTimeout(function(){var b=[].filter.call(document.querySelectorAll('#ox .om-tabbar button'),function(x){return /overdue/i.test(x.textContent)})[0];if(b)b.click()},500);return true}
  if(et==='wa_chat'||k==='whatsapp_handoff'){OX.go('wa',et==='wa_chat'&&n.entity_id||'');return true}
  if(et==='enquiry'||k==='enquiry_received'){OX.go('m','enq');return true}
  if((et==='payment'||k==='payment_received')&&!n.subject_id){OX.go('finance');return true}
  if((k==='team_alert'||k==='system_alert')&&!n.entity_id&&!n.subject_id){OX.go('m','ops');return true}
  if(et==='call_booking'||et==='meeting'){OX.go('leads');return true}}
 if(r==='partner'){
  if(et==='payout_request'){payoutsX();return true}if(k==='commission_payout'||et==='payment'){if(OX.R&&OX.R.byId&&OX.R.byId.wallet){OX.go('wallet');return true}}}
 if(r==='student'){
  if(/passport details/i.test(t)&&OXS.identity){setTimeout(function(){OXS.identity()},80);return true}
  if(p.milestone==='payment_receipt'||k==='payment_received'||/payment|receipt/i.test(k)){OX.go('library','pay');return true}
  if(/housing|room|residence/i.test(t+' '+et)){if(OX.R&&OX.R.byId&&OX.R.byId.housing)OX.go('housing');else OX.go('library');return true}}
 return false}
function hookNxRoute(){try{if(!window.OXN||!OXN.open||OXN.open.__r)return;var o=OXN.open;OXN.open=async function(n){try{if(history.state&&history.state.oxn&&OXN.close){await new Promise(function(res){var done=false,h=function(){if(done)return;done=true;removeEventListener('popstate',h);res()};addEventListener('popstate',h);try{OXN.close()}catch(e){}setTimeout(h,450)})}}catch(e){}try{if(n&&nxRoute(n)){try{sb().from('notification_recipients').update({read_at:new Date().toISOString()}).eq('notification_id',n.id).eq('profile_id',(me()||{}).id).is('read_at',null).then(function(){},function(){})}catch(e){}try{OX.closeSheet(true)}catch(e){}return}}catch(e){}var pl=function(){return location.hash+(OX.depth||0)+!!document.querySelector('#ox-sheet,.oxv')},p0=pl(),rs=await o.apply(this,arguments);
  /* nothing to open for this one: it opens itself, so the tap is never empty and the whole text can be read */
  setTimeout(function(){try{if(!n||pl()!==p0||!document.documentElement.classList.contains('ox-on'))return;OX.sheet('<div class="nx-full"><p>'+E(n.body||'').replace(/\n/g,'<br>')+'</p><small>'+E(new Date(n.created_at||Date.now()).toLocaleString('en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}))+'</small></div>',{title:n.title||'Notification'})}catch(e){}},420);return rs};OXN.open.__r=1;
 if(window.OXT&&OXT.alert&&!OXT.alert.__r){var oa=OXT.alert;OXT.alert=async function(nid,subj,et,eid){if(!eid&&!subj&&!et){OX.go('m','ops');return}if(et==='wa_chat'){OX.go('wa',eid||'');return}if(et==='enquiry'){OX.go('m','enq');return}if(et==='payment'&&!subj){OX.go('finance');return}return oa.apply(this,arguments)};OXT.alert.__r=1}
 if(window.OXTA&&OXTA.leadDetail&&!OXTA.leadDetail.__r){var ol=OXTA.leadDetail;OXTA.leadDetail=async function(){var r=await ol.apply(this,arguments);try{[].forEach.call(document.querySelectorAll('#ox-stack .om-page:last-child .ox-h h1, #ox-stack .om-page:last-child .ox-h b'),function(h){if(/^\s*Application\s*$/.test(h.textContent))h.textContent='Lead'})}catch(e){}return r};OXTA.leadDetail.__r=1}}catch(e){}}
var NB={n:0,t:0};
function nbCount(){try{if(!window.OX||OX.role!=='student'||!sb)return;var m=me();if(!m)return;sb().from('notification_recipients').select('notification_id',{count:'exact',head:true}).eq('profile_id',m.id).is('read_at',null).then(function(r){NB.n=r&&r.count||0;nbPaint()},function(){})}catch(e){}}
function nbPaint(){document.querySelectorAll('.nx-bell-n').forEach(function(b){b.textContent=NB.n>9?'9+':String(NB.n);b.hidden=!NB.n})}
var NBI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8 2.5 8h-17S6 15 6 8.5"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>';
function hookStudentBell(){try{if(!window.OX||OX.role!=='student'||!window.OXS||!OXS.alerts)return;
 var top=document.querySelector('#ox .ox-top'),s=top&&top.querySelector('.ox-top-s');if(top&&s&&!top.querySelector('.nx-bell')){var b=document.createElement('button');b.type='button';b.className='ox-ib nx-bell';b.setAttribute('aria-label','Notifications');b.innerHTML=NBI+'<em class="nx-bell-n" hidden></em>';b.onclick=function(){OXS.alerts();setTimeout(nbCount,3200)};s.parentNode.insertBefore(b,s);nbPaint()}
 var nav=document.querySelector('#ox .ox-nav');if(nav&&!nav.querySelector('.nx-nav')){var a=document.createElement('a');a.className='ox-nav-i nx-nav';a.href='#';a.setAttribute('role','button');a.innerHTML='<span class="ox-nav-ic">'+NBI+'<em class="ox-nb nx-bell-n" hidden></em></span><span class="ox-nav-l">Notifications</span>';a.onclick=function(e){e.preventDefault();OXS.alerts();setTimeout(nbCount,3200)};var sp=nav.querySelector('[data-id="space"]');nav.insertBefore(a,sp?sp.nextSibling:null);nbPaint()}
 var now=Date.now();if(now-NB.t>60000){NB.t=now;nbCount()}}catch(e){}}
/* Swipe back from anywhere on an opened page or post (iPhone / X style). The back arrow stays; the edge swipe in OM still
   works. The page follows the finger, the page underneath slides in from -30% and brightens; let go past a third of the
   width (or flick) to go back, otherwise it springs back. Horizontal scrollers, tabs, media, inputs and sheets keep their own touch. */
function swipeBack(){if(swipeBack.on||!('ontouchstart' in window))return;swipeBack.on=1;var S=null;
 function rtl(){try{return !!(window.OM&&OM.rtl&&OM.rtl())}catch(e){return false}}
 function hscroll(el,top){for(;el&&el!==top&&el.nodeType===1;el=el.parentElement){if(el.scrollWidth>el.clientWidth+4){var o=getComputedStyle(el).overflowX;if(o==='auto'||o==='scroll')return true}}return false}
 function reset(s){[s.pg,s.under].forEach(function(el){if(el){el.style.transition='';el.style.transform='';el.style.filter=''}})}
 document.addEventListener('touchstart',function(e){S=null;if(e.touches.length!==1)return;var st=document.querySelector('#ox #ox-stack');if(!st||st.children.length<2)return;var pg=st.lastElementChild;
  var strip=e.target.id==='ox-edge';if(!pg||!strip&&!pg.contains(e.target)||pg.classList.contains('om-leave'))return;if(document.querySelector('#ox-sheet,#om-menu-ov,.lb-ov,#orb-lb,#orb-ask,.oxv.on'))return;
  var t=e.touches[0],r=rtl(),edge=r?innerWidth-t.clientX:t.clientX;if(edge<=24&&!strip)e.stopPropagation(); /* one swipe, one owner: the older edge swipe also went back, and stayed armed when the phone took the finger over */
  if(edge>24)if(e.target.closest('input,textarea,select,[contenteditable],video,audio,canvas,.om-tabbar,.om-panes,.fx-media,.vx,.ox-rec,[data-noswipe]')||hscroll(e.target,pg))return;
  S={pg:pg,under:pg.previousElementSibling,x:t.clientX,y:t.clientY,dx:0,lock:0,w:pg.offsetWidth||innerWidth,r:r,pt:Date.now(),px:0,v:0}},{capture:true,passive:true});
 document.addEventListener('touchmove',function(e){if(!S)return;var t=e.touches[0],dx=(t.clientX-S.x)*(S.r?-1:1),dy=t.clientY-S.y;
  if(!S.lock){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;if(dx>0&&Math.abs(dx)>Math.abs(dy)*1.3){S.lock=1;S.pg.style.transition='none';if(S.under)S.under.style.transition='none';document.documentElement.classList.add('sb-drag')}else{S=null;return}}
  if(e.cancelable)e.preventDefault();var now=Date.now();dx=Math.max(0,dx);S.v=(dx-S.px)/Math.max(1,now-S.pt);S.px=dx;S.pt=now;S.dx=dx;var k=Math.min(1,dx/S.w);
  S.pg.style.transform='translateX('+(S.r?-dx:dx)+'px)';if(S.under){S.under.style.transform='translateX('+((S.r?30:-30)*(1-k))+'%)';S.under.style.filter='brightness('+(.7+.3*k)+')'}},{capture:true,passive:false});
 function end(e){if(!S)return;var s=S;S=null;if(!s.lock)return;setTimeout(function(){document.documentElement.classList.remove('sb-drag')},620);
  /* the phone took the finger over (its own back swipe): it goes back by itself, going back here too would be two steps */
  var go=e.type!=='touchcancel'&&s.v>-.25&&(s.dx>s.w*.36||(s.v>.4&&s.dx>30)),ease='transform .26s cubic-bezier(.2,.8,.2,1),filter .26s cubic-bezier(.2,.8,.2,1)';s.pg.style.transition=ease;if(s.under)s.under.style.transition=ease;
  if(go){s.pg.style.transform='translateX('+(s.r?-100:100)+'%)';if(s.under){s.under.style.transform='translateX(0)';s.under.style.filter='brightness(1)'}
   setTimeout(function(){history.back();setTimeout(function(){reset(s)},380)},240)}
  else{s.pg.style.transform='translateX(0)';if(s.under){s.under.style.transform='';s.under.style.filter=''}setTimeout(function(){reset(s)},280)}}
 document.addEventListener('touchend',end,{capture:true,passive:true});document.addEventListener('touchcancel',end,{capture:true,passive:true})}
/* Opening transition when the app opens already signed in (cold open; a fresh sign-in has its own welcome).
   Student + team, Apple-style: the orbit mark draws itself, then the app zooms up from the centre like an iPhone app opening.
   Partner, Threads-style: the mark sits centred, gives a small press and pops away as the feed rises in.
   Once per visit, never with reduced motion, and never blocks: it lets go after 4s whatever happens. */
/* 18 Dec (owner): also right after Sign in, the logo opening plays (window.__ofxPlay(true)), never a check mark */
window.__ofxPlay=function openFx(force){try{var H=document.documentElement;var pre=H.classList.contains('ofx-pre');if(document.getElementById('ofx'))return;
 /* 9 Dec: every app open (consent.js decides it in the head, so it covers the first frame), not once per session */
 if(!force&&!pre&&(H.classList.contains('ox-on')||!H.classList.contains('ox-restoring')))return;
 if(!force&&!pre){try{if(Date.now()-(+localStorage.getItem('orb-ofx-t')||0)<90000)return}catch(e){}}
 if(/[?&]classic=1/.test(location.search)){H.classList.remove('ofx-pre');return}try{if(matchMedia('(prefers-reduced-motion: reduce)').matches){H.classList.remove('ofx-pre');return}localStorage.setItem('orb-ofx-t',String(Date.now()))}catch(e){}
 var dark=H.getAttribute('data-theme')!=='light';var w=document.createElement('div');w.id='ofx';w.setAttribute('aria-hidden','true');if(!dark)w.className='lt';
 w.innerHTML='<img class="ofx-logo" src="/assets/brand/orbuni-mark-256.png" alt="" width="84" height="84" decoding="async">';
 if(pre&&!force)w.classList.add('draw');(document.body||H).appendChild(w);H.classList.remove('ofx-pre','ofx-r-st','ofx-r-pt','ofx-r-tm');var t0=Date.now(),done=false;requestAnimationFrame(function(){w.classList.add('draw')});
 function bye(){if(done)return;done=true;mo.disconnect();clearInterval(iv);if(w.parentNode)w.remove();['ofx-st','ofx-pt','ofx-tm'].forEach(function(c){H.classList.remove(c)})}
 function go(){if(done||w.classList.contains('go'))return;var role=(window.OX&&OX.role)||'student',k=role==='partner'?'pt':(role==='team'||role==='admin'||role==='staff')?'tm':'st';try{localStorage.setItem('orb-ofx-role',k)}catch(e){}
  var wait=Math.max(0,240-(Date.now()-t0));setTimeout(function(){if(done)return;w.classList.add('go',k);H.classList.add('ofx-'+k);setTimeout(bye,620)},wait)}
 var mo=new MutationObserver(function(){if(H.classList.contains('ox-on'))go();else if(!force&&!H.classList.contains('ox-restoring')){var a=document.getElementById('acard');if(a&&a.hasAttribute('data-screen'))bye()}});
 mo.observe(H,{attributes:true,attributeFilter:['class']});var iv=setInterval(function(){if(H.classList.contains('ox-on'))go()},200);setTimeout(bye,force?10000:4000);
 if(H.classList.contains('ox-on'))go()}catch(e){}};window.__ofxPlay(false);
/* ===== Withdrawals. Partners and the team ask for what ORBUNI owes them (the whole available balance); finance approves;
   ORBUNI pays through Whop (edge function payout-whop) or by bank / mobile money and marks it paid. Every rule lives in the
   database functions (payout_balance, request_payout, cancel_payout, decide_payout, mark_payout_paid); this is only the screen. */
var PAY_M={get whop(){return (window.OX&&OX.role==='partner')?'myORBUNI wallet':'Whop'},bank:'Bank transfer',mobile:'Mobile money'},PAY_S={pending:'Waiting for approval',approved:'Approved, being paid',paid:'Paid',rejected:'Not approved',cancelled:'Cancelled'};
/* what the person really receives: the commission minus our 1% processing (the database sets the fee) */
function payNet(r){return Math.round((Number(r&&r.amount||0)-Number(r&&r.fee||0))*100)/100}
function payMoney(a,c){a=Math.round(Number(a||0)*100)/100;var d=a%1?2:0;try{return new Intl.NumberFormat('en-US',{style:'currency',currency:c||'USD',currencyDisplay:'narrowSymbol',minimumFractionDigits:d,maximumFractionDigits:2}).format(a)}catch(e){return (c||'USD')+' '+a.toFixed(2)}}
function payWhen(d){try{return OX.date(d)}catch(e){return String(d||'').slice(0,10)}}
function payoutsX(){var c=OX.push('Withdrawals',OX.skel?OX.skel(4):'');if(c)payDraw(c)}
window.payoutsX=payoutsX;
async function payDraw(c){var s=sb(),uid=(me()||{}).id;var b=await s.rpc('payout_balance');if(b.error){c.innerHTML=OX.empty('Withdrawals didn’t load',OX.err(b.error),'');return}var B=b.data||{};
 var mine=await s.from('payout_requests').select('id,amount,fee,currency,method,destination,status,created_at,paid_at,paid_ref,decision_note,commission_tx,transfer_status').eq('requester_id',uid).order('created_at',{ascending:false}).limit(20);
 var todo=B.finance?await s.from('payout_requests').select('id,requester_id,amount,fee,currency,method,destination,note,status,created_at,error,commission_tx,transfer_status,who:profiles!payout_requests_requester_id_fkey(first_name,last_name,photo_path,role)').in('status',['pending','approved']).order('created_at'):{data:[]};
 var AP={};if(B.finance&&(todo.data||[]).length){try{var ap=await s.from('payout_approvals').select('request_id,approver_id,who:profiles!payout_approvals_approver_id_fkey(first_name)').in('request_id',todo.data.map(function(x){return x.id}));(ap.data||[]).forEach(function(a){(AP[a.request_id]=AP[a.request_id]||[]).push(a)})}catch(e){}}
 if(mine.error||todo.error){c.innerHTML=OX.empty('Withdrawals didn’t load',OX.err(mine.error||todo.error),'');return}
 var o=B.open,avail=Number(B.available||0),h='';
 h+='<section class="pw-card"><small>Available to withdraw</small><b class="pw-n">'+E(payMoney(avail,B.currency))+'</b>'
  +'<p>'+(avail>0?'What myORBUNI owes you and has not paid yet ('+E(String(B.items))+' item'+(B.items==1?'':'s')+').':'Nothing to withdraw yet. Commission and money owed to you show here.')+'</p>'
  +(o?'<div class="pw-open"><span class="pw-st '+E(o.status)+'">'+E(PAY_S[o.status]||o.status)+'</span><b>'+E(payMoney(payNet(o),o.currency))+'</b> by '+E(PAY_M[o.method]||o.method)+(o.status==='pending'?'<button type="button" class="ox-btn ghost pw-cancel">Cancel</button>':'')+'</div>'
     :'<button type="button" class="ox-btn wide pw-go"'+(avail>0?'':' disabled')+'>Withdraw</button>')+'</section>';
 var T=todo.data||[],CM=B.finance?await cmLoad(T):null;if(CM){var own=h;h=cmHead(CM,B)}if(B.finance)h+='<h2 class="pw-h">To approve and pay</h2>'+(T.length?T.map(function(r){var w=r.who||{},nm=((w.first_name||'')+' '+(w.last_name||'')).trim()||'Someone';
   return '<div class="pw-row" data-id="'+E(r.id)+'">'+OX.face(nm,w.photo_path,null,null,r.requester_id)+'<div class="pw-b"><b>'+E(nm)+'</b> <span class="pw-dim">'+E(w.role==='partner'?'Partner':'Team')+'</span><div><b>'+E(payMoney(payNet(r),r.currency))+'</b> '+(r.method==='whop'?'to their wallet':'to send by '+E(PAY_M[r.method]||r.method))+(r.destination?' · '+E(r.destination):'')+'</div>'
    +(Number(r.fee)>0?'<p class="pw-dim">Commission '+E(payMoney(r.amount,r.currency))+', we keep '+cmPct(r)+'% ('+E(payMoney(r.fee,r.currency))+')</p>':'')+(r.note?'<p class="pw-dim">'+E(r.note)+'</p>':'')+(r.error?'<p class="pw-err">'+E(r.error)+'</p>':'')+'<div class="pw-acts">'
    +(function(){var A=AP[r.id]||[],n=A.length,mineA=A.some(function(a){return a.approver_id===uid});return '<div class="pw-two" aria-label="'+n+' of 2 approvals"><i class="'+(n>0?'on':'')+'"></i><i class="'+(n>1||r.status!=='pending'?'on':'')+'"></i><span>'+(r.status!=='pending'?'Approved by two people':n?'1 of 2 approvals · '+E(A.map(function(a){return (a.who||{}).first_name||'Finance'}).join(', '))+(mineA?' (you)':''):'Needs two approvals')+'</span></div>'})()
    +(r.status==='pending'?(r.requester_id===uid?'<span class="pw-dim">Two other people in finance approve your own request.</span>':(AP[r.id]||[]).some(function(a){return a.approver_id===uid})?'<span class="pw-dim">You approved. A second, different person in finance must approve too.</span>':'<button type="button" class="ox-btn" data-a="ok">Approve</button><button type="button" class="ox-btn ghost" data-a="no">Not approve</button>')
      :(r.method==='whop'?(r.transfer_status==='processing'?'<span class="pw-way"><i></i>On its way to the wallet</span>':'<button type="button" class="ox-btn" data-a="whop">'+(r.transfer_status==='failed'||r.error?'Try again':'Send to the wallet')+'</button>'):'<button type="button" class="ox-btn" data-a="paid">Mark paid</button>'))
    +'</div></div></div>'}).join(''):'<p class="ox-p dim pw-pad">Nothing waiting.</p>');
 var M=mine.data||[];h+='<h2 class="pw-h">Your withdrawals</h2>'+(M.length?M.map(function(r){return '<div class="pw-row"><span class="pw-st '+E(r.status)+'">'+E(PAY_S[r.status]||r.status)+'</span><div class="pw-b"><b>'+E(payMoney(payNet(r),r.currency))+'</b> by '+E(PAY_M[r.method]||r.method)+'<div class="pw-dim">'+E(payWhen(r.paid_at||r.created_at))+(Number(r.fee)>0?' · '+E(payMoney(r.amount,r.currency))+' minus '+cmPct(r)+'% processing':'')+(r.paid_ref?' · ref '+E(r.paid_ref):'')+(r.decision_note?' · '+E(r.decision_note):'')+'</div></div>'+(r.status==='paid'?'<button type="button" class="ox-btn ghost pw-rc" data-rc="'+E(r.id)+'">Receipt</button>':'')+'</div>'}).join(''):'<p class="ox-p dim pw-pad">No withdrawals yet.</p>');
 if(CM)h+=cmDone(CM)+own;
 h+='<p class="pw-fine">'+(B.finance?'Two different people approve every payment, never the person who asked. A partner’s commission then goes to their wallet by itself. For a bank transfer or mobile money, send it and tap Mark paid. ':'Finance sends it to your bank or mobile money and you are told when it is paid. ')+'</p>';
 c.innerHTML='<div class="pw">'+h+'</div>';if(CM)cmWire(c,CM,B);
 var go=c.querySelector('.pw-go');if(go)go.onclick=function(){payAsk(c,B)};
 var cx=c.querySelector('.pw-cancel');if(cx)cx.onclick=async function(){if(!(await dxAsk('Cancel this withdrawal?','You can ask again any time.','Cancel it')))return;var r=await sb().rpc('cancel_payout',{p_id:o.id});if(r.error)OX.toast(OX.err(r.error),true);payDraw(c)};
 c.querySelectorAll('[data-rc]').forEach(function(b){b.onclick=function(){var r=M.filter(function(x){return x.id===b.dataset.rc})[0];if(!r)return;var p={};try{p=OX.prof()||{}}catch(e){}
  slip({status:'Paid',amount:payMoney(payNet(r),r.currency),sub:'Paid on '+fdate(r.paid_at),lines:Number(r.fee)>0?[['Commission',payMoney(r.amount,r.currency)],['Processing fee, '+cmPct(r)+'%','−'+payMoney(r.fee,r.currency)]]:[['Withdrawal',payMoney(r.amount,r.currency)]],total:['Received',payMoney(payNet(r),r.currency)],facts:[['Paid by','myORBUNI · myorbuni.com'],['Paid to',((p.first_name||'')+' '+(p.last_name||'')).trim()],['How',PAY_M[r.method]||r.method],['Bank reference',r.paid_ref]],ref:String(r.id).slice(0,8).toUpperCase()})}});
 c.querySelectorAll('.pw-row[data-id] [data-a]').forEach(function(btn){btn.onclick=async function(){var id=btn.closest('.pw-row').dataset.id,a=btn.dataset.a,r;btn.disabled=true;
  var q=T.filter(function(x){return x.id===id})[0]||{},wal=q.method==='whop',last=(AP[id]||[]).length>0,sum=payMoney(payNet(q),q.currency),nm=(((q.who||{}).first_name||'')+' '+((q.who||{}).last_name||'')).trim()||'the partner';
  if(a==='no'&&!(await dxAsk('Don’t approve this?',q.commission_tx?'The student goes back to the list, so you can type the right amount.':nm+' is told that it was not approved.','Don’t approve'))){btn.disabled=false;return}
  if(wal&&(a==='whop'||a==='ok'&&last)&&!(await dxAsk('Send '+sum+' now?','It goes from the company account to '+nm+'’s wallet. This can’t be taken back.','Send '+sum,true))){btn.disabled=false;return}
  if(a==='ok'||a==='no')r=await sb().rpc('decide_payout',{p_id:id,p_approve:a==='ok',p_note:null});
  if(wal&&(a==='whop'||a==='ok'&&r&&!r.error&&r.data==='approved')){btn.textContent='Sending';r=await sb().functions.invoke('payout-whop',{body:{id:id}});if(!r.error&&r.data&&r.data.error)r={error:{message:r.data.error}};if(!r.error){a='whop';try{orbTap('success')}catch(e){}}}
  else if(a==='paid'){OX.ask('Mark as paid','Payment reference (optional)',async function(v){var x=await sb().rpc('mark_payout_paid',{p_id:id,p_ref:v||null});try{OX.closeSheet()}catch(e){}if(x.error)OX.toast(OX.err(x.error),true);else OX.toast('Marked paid');payDraw(c)},{optional:true,btn:'Mark paid'});btn.disabled=false;return}
  if(r&&r.error){var m=r.error.message||'';try{if(r.error.context&&r.error.context.json){var j=await r.error.context.json();m=j.error||m}}catch(e){}OX.toast(m||'That didn’t work',true)}else OX.toast(a==='no'?'Not approved':a==='whop'?(r.data&&r.data.state==='succeeded'?sum+' is in their wallet':sum+' is on its way'):(r&&r.data==='awaiting_second')?'Approved. Waiting for a second person in finance':'Approved by two people. Ready to pay');payDraw(c)}})}
/* ===== Partner commissions (24 Dec 2026, owner: "the university will pay me ... transfer that money ... and then pay them"): finance says which university paid,
   two people approve, and the money goes to that partner's wallet. The percentage we keep comes from the database for each partner (orb_commission_pct), never from here. */
function cmPct(r){var a=Number(r.amount),f=Number(r.fee);return a>0?String(Math.round(f/a*1000)/10):'0'}
async function cmLoad(T){var s=sb(),q=await Promise.all([s.rpc('commissions_due'),s.from('payout_requests').select('id,amount,fee,currency,paid_at,note,who:profiles!payout_requests_requester_id_fkey(first_name,last_name,photo_path)').eq('method','whop').eq('status','paid').order('paid_at',{ascending:false}).limit(10),s.from('pay_requests').select('id,account_id,answers,at,who:profiles!pay_requests_profile_id_fkey(first_name,last_name,photo_path)').eq('status','waiting').order('at')]);
 if(q[0].error)return null;return {ask:(q[2]&&q[2].data)||[],due:q[0].data||[],done:q[1].data||[],way:T.filter(function(r){return r.method==='whop'})}}
function cmHead(M,B){var L=M.due,h='<section class="pw-cm"><div class="pw-cb"><small>In the company account</small><b class="pw-n" data-cb>…</b><p data-cw>Put the university’s money in here first. Partners are paid from it.</p></div>'
  +'<ol class="pw-st3"><li><b>University pays you</b><span>To your bank account</span></li><li><b>You add it here</b><span>My wallet, then Deposit</span></li><li><b>Two people approve</b><span>We keep our part, the rest goes to the partner</span></li></ol></section>';
 if(M.ask.length)h+='<h2 class="pw-h">Applies for PayPal</h2>'+M.ask.map(function(r){var w=r.who||{},n=((w.first_name||'')+' '+(w.last_name||'')).trim()||'Partner',a=r.answers||{};return '<div class="pw-row" data-ask="'+E(r.id)+'">'+OX.face(n,w.photo_path)+'<div class="pw-b"><b>'+E(n)+'</b><div class="pw-dim">'+E(a.site||'')+'</div><p>'+E(a.what||'')+'</p>'+(a.sales?'<p class="pw-dim">Sales: '+E(a.sales)+'</p>':'')+'<p class="pw-dim">On whop.com, open this account ('+E(r.account_id)+'), then Settings, Payments, Add PayPal.</p><div class="pw-acts"><button type="button" class="ox-btn" data-ay="1">PayPal is on</button><button type="button" class="ox-btn ghost" data-ay="0">Not approved</button></div></div></div>'}).join('');
 h+='<h2 class="pw-h">Which university has paid?</h2>'+(L.length>6?'<label class="pw-q"><input type="search" class="ox-in" placeholder="Search student, university or agency" aria-label="Search"></label>':'');
 h+=L.length?'<div class="pw-due">'+L.map(function(d,i){var no=!d.wallet?'No wallet yet':!d.login?'No login yet':'';return '<div class="pw-row" data-due="'+i+'">'+OX.face(d.name||'Student',d.photo,null,null,d.student)+'<div class="pw-b"><b>'+E(d.name||'Student')+'</b><div class="pw-dim">'+E(d.course)+' · '+E(d.uni)+'</div><div class="pw-dim">'+E(d.agency||'Partner')+(d.amount?' · usual commission '+E(payMoney(d.amount,'USD')):'')+'</div></div>'+(no?'<span class="pw-st rejected">'+no+'</span>':'<button type="button" class="ox-btn" data-cm="'+i+'">It paid</button>')+'</div>'}).join('')+'<p class="ox-p dim pw-pad pw-none" hidden>Nobody found.</p></div>'
  :'<div class="pw-empty"><b>No commission to record yet</b><p>A partner’s student shows here as soon as they have accepted an offer. When the university has paid you, tap “It paid”.</p></div>';return h}
function cmDone(M){return M.done.length?'<h2 class="pw-h">Paid to partners</h2>'+M.done.map(function(r){var w=r.who||{},n=((w.first_name||'')+' '+(w.last_name||'')).trim()||'Partner';return '<div class="pw-row">'+OX.face(n,w.photo_path)+'<div class="pw-b"><b>'+E(n)+'</b><div class="pw-dim">'+E(r.note||'')+'</div><div class="pw-dim">'+E(payWhen(r.paid_at))+(Number(r.fee)>0?' · we kept '+E(payMoney(r.fee,r.currency)):'')+'</div></div><b class="pw-amt">'+E(payMoney(payNet(r),r.currency))+'</b></div>'}).join(''):''}
function cmWire(c,M,B){var bal=null;sb().functions.invoke('payout-whop',{body:{action:'balance'}}).then(function(r){var b=c.querySelector('[data-cb]');if(!b)return;if(r.error||!r.data||!r.data.ok){b.textContent='–';return}bal=r.data.usd;M.bal=bal;b.textContent=payMoney(bal,'USD');
  var need=M.way.filter(function(x){return x.transfer_status!=='processing'}).reduce(function(n,x){return n+payNet(x)},0),w=c.querySelector('[data-cw]');if(need>bal&&w){w.textContent='You need '+payMoney(need-bal,'USD')+' more to pay everyone who is waiting below.';w.className='pw-low'}});
 var q=c.querySelector('.pw-q input');if(q)q.oninput=function(){var v=q.value.trim().toLowerCase(),n=0;c.querySelectorAll('[data-due]').forEach(function(x){var on=!v||x.textContent.toLowerCase().indexOf(v)>=0;x.hidden=!on;if(on)n++});c.querySelector('.pw-none').hidden=n>0};
 c.querySelectorAll('[data-ay]').forEach(function(b){b.onclick=function(){var id=b.closest('[data-ask]').dataset.ask,yes=b.dataset.ay==='1';function go(v){return sb().rpc('pay_request_done',{p_id:id,p_ok:yes,p_note:v||null}).then(function(r){try{OX.closeSheet()}catch(e){}OX.toast(r.error?OX.err(r.error):yes?'They are told that PayPal is on':'They are told',!!r.error);payDraw(c)})}if(yes)return dxAsk('Is PayPal really on?','They get a message that buyers can pay with PayPal now.','Yes, it is on',true).then(function(y){if(y)go()});OX.ask('Not approved','The reason they read (optional)',go,{optional:true,btn:'Tell them'})}});
 c.querySelectorAll('[data-cm]').forEach(function(b){b.onclick=function(){cmAsk(c,M.due[+b.dataset.cm],B,M)}});
 /* a payment on its way: look again by itself until it has arrived */
 if(M.way.some(function(r){return r.transfer_status==='processing'}))setTimeout(function(){if(c.isConnected&&!document.hidden&&!document.querySelector('.ox-sheet.on,#orb-ask'))payDraw(c)},6000)}
function cmAsk(c,d,B,M){var p=Number(d.pct!=null?d.pct:B.fee_pct||0),b=OX.sheet('<div class="pw-form"><div class="pw-who">'+OX.face(d.name||'Student',d.photo,null,null,d.student)+'<div class="pw-b"><b>'+E(d.name)+'</b><div class="pw-dim">'+E(d.uni)+'</div></div></div>'
  +'<label class="pw-l"><span>What did the university pay for this student?</span><span class="pw-in"><i>$</i><input class="ox-in" inputmode="decimal" autocomplete="off" value="'+E(d.amount?String(Number(d.amount)):'')+'" placeholder="0" aria-label="Commission in dollars"></span></label>'
  +'<dl class="pw-sum"><div><dt>University paid</dt><dd data-v="a"></dd></div><div><dt>myORBUNI keeps '+E(String(p))+'%</dt><dd data-v="f"></dd></div><div class="t"><dt>'+E(d.agency||'The partner')+' receives</dt><dd data-v="n"></dd></div></dl>'
  +'<label class="pw-l"><span>Bank reference (optional)</span><input class="ox-in" maxlength="80" data-ref autocomplete="off"></label><p class="pw-err" role="alert" hidden></p>'
  +'<button type="button" class="ox-btn wide pw-send">Ask for two approvals</button><p class="pw-fine c">Nothing is sent yet.</p></div>',{title:'The university paid'});if(!b)return;
 var i=b.querySelector('.pw-in input'),go=b.querySelector('.pw-send'),er=b.querySelector('.pw-err');function val(){var t=i.value.replace(/[$\s]/g,'');if(/,\d{1,2}$/.test(t)&&t.indexOf('.')<0)t=t.replace(',','.');t=t.replace(/,/g,'');return /^\d+(\.\d{1,2})?$/.test(t)?Number(t):NaN}
 function sum(){var a=val(),ok=a>=1&&a<=20000,f=ok?Math.round(a*p)/100:0;b.querySelector('[data-v=a]').textContent=ok?payMoney(a,'USD'):'–';b.querySelector('[data-v=f]').textContent=ok?'−'+payMoney(f,'USD'):'–';b.querySelector('[data-v=n]').textContent=ok?payMoney(a-f,'USD'):'–';go.disabled=!ok;er.hidden=true}
 i.oninput=sum;sum();if(!d.amount&&matchMedia('(pointer:fine)').matches)setTimeout(function(){i.focus()},350);
 go.onclick=async function(){go.disabled=true;var t=go.textContent;go.textContent='One moment';var r=await sb().rpc('university_paid',{p_app:d.app,p_amount:val(),p_ref:b.querySelector('[data-ref]').value.trim()||null});go.textContent=t;if(r.error){go.disabled=false;er.textContent=OX.err(r.error);er.hidden=false;return}
  try{OX.closeSheet()}catch(e){}OX.toast('Recorded. Two people approve it now.');payDraw(c)}}
function payAsk(c,B){var role=OX.role,b=OX.sheet('<div class="pw-form">'+(Number(B.fee)>0?'<dl class="pw-sum"><div><dt>Commission</dt><dd>'+E(payMoney(B.available,B.currency))+'</dd></div><div><dt>Processing, '+E(String(B.fee_pct||1))+'%</dt><dd>−'+E(payMoney(B.fee,B.currency))+'</dd></div><div class="t"><dt>You receive</dt><dd>'+E(payMoney(B.net,B.currency))+'</dd></div></dl>':'<p class="ox-p">You are asking for <b>'+E(payMoney(B.available,B.currency))+'</b>.</p>')
  +'<div class="pw-ms" role="radiogroup">'+['bank','mobile'].map(function(k,i){return '<button type="button" role="radio" class="pw-m'+(i?'':' on')+'" data-k="'+k+'" aria-checked="'+(i?'false':'true')+'">'+E(PAY_M[k])+'</button>'}).join('')+'</div>'
  +'<label class="pw-l"><span class="pw-nl"></span><textarea class="ox-in" rows="3" maxlength="500"></textarea></label>'
  +'<button type="button" class="ox-btn wide pw-send">Ask to withdraw</button></div>',{title:'Withdraw'});if(!b)return;
 var m='bank',nl=b.querySelector('.pw-nl');function lab(){nl.textContent=role==='partner'?'Anything finance should know (optional). We use the payout details saved in your profile.':(m==='bank'?'Account name, bank and account number':'Mobile money provider and number')}lab();
 b.querySelectorAll('.pw-m').forEach(function(x){x.onclick=function(){m=x.dataset.k;b.querySelectorAll('.pw-m').forEach(function(y){var on=y===x;y.classList.toggle('on',on);y.setAttribute('aria-checked',on)});lab()}});
 b.querySelector('.pw-send').onclick=async function(){var btn=this,n=b.querySelector('textarea').value.trim();
  if(role!=='partner'&&n.length<6){b.querySelector('textarea').focus();OX.toast('Say where to send it',true);return}
  btn.disabled=true;var r=await sb().rpc('request_payout',{p_method:m,p_destination:null,p_note:n||null});btn.disabled=false;
  if(r.error){OX.toast(OX.err(r.error),true);return}try{OX.closeSheet()}catch(e){}OX.toast('Sent to finance');payDraw(c)}}
/* entry points: a "Withdraw" button on the partner Earnings card, and "Withdrawals" in the team's More menu */
function payEntry(){try{if(!window.OX)return;if(OX.role==='partner'){document.querySelectorAll('#ox .pnr-earn:not([data-pw]) header').forEach(function(hd){var sec=hd.parentNode;sec.dataset.pw='1';var x=document.createElement('button');x.type='button';x.className='pnr-lnk pw-lnk';x.textContent='Withdraw';x.onclick=function(e){e.stopPropagation();payoutsX()};hd.appendChild(x)})}
 if(OX.role==='team'){var c=document.querySelector('#ox .ox-c[data-ocm]');if(c&&!c.querySelector('.pw-more')){var sup=[].filter.call(c.querySelectorAll('.oc-more-g'),function(h){return h.textContent==='Support'})[0];if(!sup)return;
  var h=document.createElement('h2');h.className='oc-more-g';h.textContent='Money';var d=document.createElement('div');d.className='ox-li oc-more-row pw-more';d.setAttribute('role','button');d.setAttribute('tabindex','0');d.onclick=orbWallet;
  d.innerHTML='<span class="ox-ib"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 15h2"/></svg></span><div><b>My wallet</b><small>Your balance, send, withdraw and what you are owed</small></div>'+(IC.chev||'');
  c.insertBefore(h,sup);c.insertBefore(d,sup)}}}catch(e){}}
function hookBye(){try{if(!window.OX||!OX.signOut||OX.signOut.__bye)return;
 var os=OX.signOut;OX.signOut=async function(){if(!(await orbLogoutAsk()))return;await orbBye();var sp=window.orbSplash;window.orbSplash=function(){};try{return await os.apply(this,arguments)}finally{setTimeout(function(){window.orbSplash=sp},4000)}};OX.signOut.__bye=1;
 if(typeof window.logout==='function'&&!window.logout.__bye){var ol=window.logout;window.logout=async function(){if(!BYE.on){if(!(await orbLogoutAsk()))return;await orbBye();var sp2=window.orbSplash;window.orbSplash=function(){};setTimeout(function(){window.orbSplash=sp2},4000)}return ol.apply(this,arguments)};window.logout.__bye=1}
 if(typeof window.orbSignOutEverywhere==='function'&&!window.orbSignOutEverywhere.__bye){var oe=window.orbSignOutEverywhere;window.orbSignOutEverywhere=async function(){if(!(await orbLogoutAsk(true)))return;return oe.apply(this,arguments)};window.orbSignOutEverywhere.__bye=1}}catch(e){}}
/* ===== Notifications as their own page, like X: All · Unread, a coloured icon per kind, the person's face, unread dot ===== */
var NXK=[[/offer|accept|enrol|visa_ok|admit/,'star','#a855f7'],[/pay|receipt|invoice|refund/,'money','#00ba7c'],[/doc|upload|passport|file/,'doc','#1d9bf0'],[/message|chat|reply|comment|mention/,'chat','#1d9bf0'],[/meet|call|webinar/,'cal','#f59e0b'],[/lead|enquir|signup|student/,'user','#f97316'],[/app|status|stage/,'cap','#f97316'],[/like|repost|feed|post/,'heart','#f91880']];
var NXI={star:'<svg viewBox="0 0 24 24"><path d="M12 2.5l2.5 6.3 6.8.4-5.2 4.4 1.7 6.6L12 16.6l-5.8 3.6 1.7-6.6-5.2-4.4 6.8-.4z" fill="currentColor"/></svg>',
 money:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="currentColor"/><path d="M14.8 9.2c-.4-1-1.5-1.6-2.8-1.6-1.7 0-2.9.9-2.9 2.2 0 3 5.8 1.6 5.8 4.4 0 1.3-1.2 2.2-2.9 2.2-1.4 0-2.5-.6-2.9-1.7M12 6v1.6M12 16.4V18" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
 doc:'<svg viewBox="0 0 24 24"><path d="M14 2.5H7A2.5 2.5 0 0 0 4.5 5v14A2.5 2.5 0 0 0 7 21.5h10a2.5 2.5 0 0 0 2.5-2.5V8z" fill="currentColor"/><path d="M14 2.5V8h5.5M8.5 13h7M8.5 16.5h5" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
 chat:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 8-8h.5a7.5 7.5 0 0 1 7.5 7.5c0 4.1-3.4 7.5-7.5 7.5H9.5L4.5 22v-4.6A7.9 7.9 0 0 1 4 12z" fill="currentColor"/></svg>',
 cal:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="16" rx="3" fill="currentColor"/><path d="M8 3v4M16 3v4M3.5 10h17" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
 user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.5" fill="currentColor"/><path d="M3.5 21c.8-4.3 4.2-7 8.5-7s7.7 2.7 8.5 7z" fill="currentColor"/></svg>',
 cap:'<svg viewBox="0 0 24 24"><path d="M12 4 1.5 9.5 12 15l10.5-5.5z" fill="currentColor"/><path d="M6 12v4.5c1.7 1.6 3.8 2.5 6 2.5s4.3-.9 6-2.5V12" fill="currentColor"/></svg>',
 heart:'<svg viewBox="0 0 24 24"><path d="M12 20.3s-7.6-4.5-9.3-9.3C1.5 7.6 3.7 4.3 7.1 4.3c2 0 3.4 1.1 4.9 3 1.5-1.9 2.9-3 4.9-3 3.4 0 5.6 3.3 4.4 6.7-1.7 4.8-9.3 9.3-9.3 9.3z" fill="currentColor"/></svg>',
 bell:'<svg viewBox="0 0 24 24"><path d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5v4.2L3.5 17h17l-2-3.8V9A6.5 6.5 0 0 0 12 2.5zM9.5 19a2.5 2.5 0 0 0 5 0z" fill="currentColor"/></svg>'};
function nxKind(n){var k=String((n.kind||'')+' '+(n.entity_type||'')+' '+(n.title||'')).toLowerCase();for(var i=0;i<NXK.length;i++)if(NXK[i][0].test(k))return NXK[i];return [null,'bell','#1d9bf0']}
var NXW=[/^(.{2,60}?) (sent (?:you )?a (?:message|photo|file|voice note).*)$/i,/^(WhatsApp reply from|New message from|Message from|New lead:?|New student:?) (.{2,60})$/i];
function nxRow(n){var k=nxKind(n);var p=n.payload||{};var who=p.actor_name||p.from_name||p.student_name||p.name||'',t=String(n.title||'Update'),h='<b>'+E(t)+'</b>',m;
 if(m=t.match(NXW[0])){who=who||m[1];h='<b>'+E(m[1])+'</b> '+E(m[2])}else if(m=t.match(NXW[1])){who=who||m[2];h=E(m[1])+' <b>'+E(m[2])+'</b>'}
 return '<article class="nx-row'+(n.read_at?'':' unread')+'" data-n="'+E(n.id)+'" role="button" tabindex="0"><span class="nx-ic" style="color:'+k[2]+'">'+NXI[k[1]]+'</span><div class="nx-b">'
  +(who?'<div class="nx-avs">'+(function(){try{return OX.face(who,p.actor_photo||p.photo_path||'',32)}catch(e){return fxAv({author_name:who,author_photo_path:null})}})()+'</div>':'')
  +'<p class="nx-t">'+h+'<time> · '+E(fxAgo(n.created_at))+'</time></p>'+(n.body?'<p class="nx-s">'+E(n.body)+'</p>':'')+'</div></article>'}
/* like X: while notifications are off, one quiet card with a switch on top of this page. It never jumps over other screens. */
function nxOff(c){var st='';try{st=window.pushState?pushState():''}catch(e){}if(st==='granted'||st==='unsupported'||!st)return;var u=0;try{u=+localStorage.getItem('nx-off-x')||0}catch(e){}if(Date.now()-u<14*864e5)return;
 var h=c.querySelector('.nx-l'),el=document.createElement('div');el.className='nx-off';var say=st==='needs-install'?'Tap Share in Safari, then Add to Home Screen, and open myORBUNI from there.':st==='denied'?'They are blocked for this site. Allow them in your browser settings.':OX.role==='student'?'Get notified about your offer, payments and messages.':OX.role==='partner'?'Get notified about your students, payments and messages.':'Get notified about messages, new students and payments.';
 el.innerHTML='<div><b>Notifications are off</b><p>'+say+'</p></div><button type="button" class="nx-x" aria-label="Hide"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+(st==='default'?'<button type="button" class="nx-sw" role="switch" aria-checked="false" aria-label="Turn on notifications"><i></i></button>':'');h.parentNode.insertBefore(el,h);
 function bye(){el.style.height=el.offsetHeight+'px';el.offsetHeight;el.classList.add('out');setTimeout(function(){el.remove()},340)}
 el.querySelector('.nx-x').onclick=function(){try{localStorage.setItem('nx-off-x',String(Date.now()))}catch(e){}bye()};
 var sw=el.querySelector('.nx-sw');if(sw)sw.onclick=async function(){if(sw.getAttribute('aria-checked')==='true')return;sw.setAttribute('aria-checked','true');var ok=false;try{ok=await window.enablePush()}catch(e){}if(ok||window.pushState&&pushState()==='granted'){el.querySelector('b').textContent='Notifications are on';setTimeout(bye,1100)}else{sw.setAttribute('aria-checked','false');if(window.pushState&&pushState()==='denied'){el.querySelector('p').textContent='They are blocked for this site. Allow them in your browser settings.';sw.remove()}}}}
async function notifX(c){var tab='all';c.innerHTML='<div class="nx"><div class="fx-tabs nx-tabs" role="tablist"><button type="button" role="tab" data-t="all" class="on"><span>'+'<svg class="nx-bl" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.500V10.500a6 6 0 0 1 12 0v6l1.500 1.500h-15z"/><path d="M10 21h4"/></svg>'+'All</span></button><button type="button" role="tab" data-t="unread"><span>Unread</span></button></div><div class="nx-l">'+orbSk(8)+'</div></div>';
 var L=c.querySelector('.nx-l'),list=[];nxOff(c);
 try{list=window.OXN?await OXN.fetch(80):[]}catch(e){}
 function draw(){var v=tab==='unread'?list.filter(function(n){return !n.read_at}):list;
  L.innerHTML=v.length?v.map(nxRow).join(''):'<div class="nx-empty">'+NXI.bell+'<b>'+(tab==='unread'?'You’re all caught up':'Nothing to see here yet')+'</b><span>'+(OX.role==='student'?'Offers, documents, payments and messages about your application land here.':'Leads, documents, payments and replies land here as they happen.')+'</span></div>';}
 draw();
 c.querySelector('.nx-tabs').onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;tab=b.dataset.t;c.querySelectorAll('.nx-tabs button').forEach(function(x){x.classList.toggle('on',x===b)});draw()};
 L.onclick=function(e){var r=e.target.closest('[data-n]');if(!r||e.target.closest('a'))return;var id=r.dataset.n;var n=list.filter(function(x){return String(x.id)===id})[0];if(n)n.read_at=n.read_at||new Date().toISOString();try{if(n&&OXN.open)OXN.open(n);else OXN.openId(id)}catch(_){}nbCount()};
 setTimeout(function(){try{sb().from('notification_recipients').update({read_at:new Date().toISOString()}).eq('profile_id',(me()||{}).id).is('read_at',null).then(function(){},function(){})}catch(e){}},2500);}
function hookNotifX(){try{if(!window.OX||!OX.role)return;
 if(OX.role==='student'&&window.OXS&&!OXS.__nx){OXS.__nx=1;OXS.alerts=async function(){try{OX.closeSheet(true)}catch(e){}var c=OX.push('Notifications','');if(c)notifX(c)};}
 if((OX.role==='team'||OX.role==='partner')&&OX.R&&OX.R.byId&&OX.R.byId.alerts&&!OX.R.byId.alerts.__nx){var s=OX.R.byId.alerts;s.__nx=1;s.render=function(c){return notifX(c)};if(OX.cur==='alerts')OX.refresh();}}catch(e){}}
function hookFeedX(){try{if(window.OX&&(OX.cur!=='home'||FX.tab==='today'))document.documentElement.classList.remove('fx-feed');if(!window.OX||(OX.role!=='team'&&OX.role!=='partner')||!OX.R||!OX.R.byId||!OX.R.byId.home)return;var s=OX.R.byId.home;if(s.__fx)return;s.__fx=1;var orig=s.render;s.render=function(c,arg,col){return feedHome(c,arg,col,orig)};if(OX.cur==='home'||!/#x\//.test(location.hash))OX.refresh();}catch(e){}}

/* ===== Signing the Student Service Agreement (checkout step 1 for a package) and the signed copy.
   The old checkout (inside the portal's closed code) still records the signature through accept_agreement()
   with whop_config.agreement_version; this only gives it a clear signing screen and the new text (agreement.js). */
var SG={o:null};var TIERN={standard:'Standard',plus:'Plus',premier:'Premier'};
function sgFont(){if(document.getElementById('oc-sg-font'))return;var l=document.createElement('link');l.id='oc-sg-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Caveat:wght@500&display=swap';document.head.appendChild(l);}
function hookSign(){var f=window.orbCheckout;if(typeof f!=='function'||f.__sg)return;var w=function(opts){opts=opts||{};if(opts.kind==='service'&&opts.order&&!opts.next&&SPL.n[opts.order.id])opts=Object.assign({},opts,{parts:SPL.n[opts.order.id]});SG.o=opts;splHookInvoke();return f.call(this,opts)};w.__sg=1;window.orbCheckout=w;}
/* ===== Pay in parts (21 Dec 2026, owner: "a student should be able to split the service fee"). The pay sheet asks how to pay; the server
   (whop-checkout v23) checks the choice again. Each part is its own Whop payment, so any method works every time. Same total, no extra
   charge. A running plan shows what is paid, what is next and when, with "Pay the next part" and "Pay the rest now". */
function splMoney(n){n=Number(n)||0;return '$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function splParts(amt,n){var c=Math.round(Number(amt)*100),e=Math.floor(c/n);return {first:(e+c-e*n)/100,each:e/100}}
function splSay(amt,n){if(n<2)return splMoney(amt)+' today';var p=splParts(amt,n);return splMoney(p.first)+' today, then '+(n===2?splMoney(p.each)+' in 30 days':splMoney(p.each)+' a month for '+(n-1)+' months')}
function splHookInvoke(){var s=window.orbSB;if(!s||!s.functions)return;var P=Object.getPrototypeOf(s.functions);if(!P||P.__spl||typeof P.invoke!=='function')return;var f=P.invoke;
 P.invoke=function(name,opt){try{var b=opt&&opt.body;if(name==='whop-checkout'&&b&&b.order_id&&SG.o&&SG.o.next){if(SPL.rest)opt=Object.assign({},opt,{body:Object.assign({},b,{rest:true})})}
  else if(name==='whop-checkout'&&b&&b.order_id&&SPL.n[b.order_id]>1&&!b.parts)opt=Object.assign({},opt,{body:Object.assign({},b,{parts:SPL.n[b.order_id]})})}catch(e){}return f.call(this,name,opt)};P.__spl=1}
function splHook(){var S=window.OXS;if(!S||typeof S.pay!=='function'||S.pay.__spl)return;var f=S.pay;var w=function(){var r=f.apply(this,arguments);splPaint();return r};w.__spl=1;w.__cx=f.__cx;S.pay=w}
function splPaint(){var S=window.OXS||{},o=S._od,box=document.querySelector('.cx-pre');if(!o||!box||box.querySelector('.oc-spl'))return;var amt=Number(o.total),by=(SPL.by[o.package_id]||[]).slice();if(!(amt>=400)||!by.length)return;
 if(amt<=SPL.max)by.unshift(1);var cur=SPL.n[o.id];if(by.indexOf(cur)<0)cur=by[0];SPL.n[o.id]=cur;
 var d=document.createElement('div');d.className='oc-spl';d.setAttribute('role','radiogroup');d.setAttribute('aria-label','How would you like to pay?');
 d.innerHTML='<b class="oc-spl-h">How would you like to pay?</b>'+by.map(function(n){return '<button type="button" role="radio" class="oc-spl-o" data-n="'+n+'"><i aria-hidden="true"></i><span><b>'+(n===1?'Pay in full':n+' monthly parts')+'</b><small>'+E(splSay(amt,n))+'</small></span></button>'}).join('')+'<p class="oc-spl-f"></p>';
 var set=function(n){SPL.n[o.id]=n;[].forEach.call(d.querySelectorAll('.oc-spl-o'),function(b){var on=Number(b.dataset.n)===n;b.setAttribute('aria-checked',on?'true':'false');b.classList.toggle('on',on)});
  d.querySelector('.oc-spl-f').textContent=n>1?'Same total, no extra charge. Pay each part with any method: card, bank transfer, OPay, M-Pesa or crypto. Your offer letter opens as soon as the first part is paid.':'One payment. Your offer letter opens straight away.';
  var a=box.querySelector('.cx-pre-amt');if(a)a.innerHTML=n>1?E(splMoney(splParts(amt,n).first))+'<small> today</small>':E(splMoney(amt))};
 [].forEach.call(d.querySelectorAll('.oc-spl-o'),function(b){b.onclick=function(){try{swBuzz('tick')}catch(e){}set(Number(b.dataset.n))}});
 var ul=box.querySelector('.cx-pre-list'),go=box.querySelector('.ox-btn');box.insertBefore(d,ul&&ul.parentNode===box?ul:go);box.classList.add('oc-spl-on');set(cur)}
function splCover(){var o=SG.o,pr=document.querySelector('#wsx .wsx-price');if(!pr||!o||o.kind!=='service'||!(o.parts>2)||!o.amount||pr.dataset.spl)return;pr.dataset.spl='1';var p=splParts(o.amount,o.parts);pr.innerHTML=E(splMoney(p.first))+'<small> now</small><span>then '+E(splMoney(p.each))+' a month for '+(o.parts-1)+' months</span>'}
function splDue(o){return o.parts>1?splParts(o.amount,o.parts).first:o.amount}
function sgWhen(d){try{return d.toLocaleString(undefined,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){return d.toISOString().slice(0,16).replace('T',' ')}}
function agrTick(){var b=document.getElementById('wsx-body');if(!b||!SG.o||SG.o.kind!=='service'||!window.ORB_AGR)return;var ok=document.getElementById('wsx-ok');if(!ok||b.querySelector('.oc-sg'))return;
 var A=window.ORB_AGR,o=SG.o,name=b.querySelector('#wsx-name'),em=b.querySelector('#wsx-email'),go=b.querySelector('#wsx-go'),err=b.querySelector('#wsx-err');if(!name||!go)return;sgFont();
 var pkg=TIERN[o.tier]||o.title||'Your package';var amt=o.amount?splSay(o.amount,o.parts||1):'';
 var w=document.createElement('div');w.className='oc-sg';
 w.innerHTML='<div class="oc-sg-top"><h2>Sign your service agreement</h2><p>'+E(pkg)+(amt?' · '+E(amt):'')+' · version '+E(A.versionLabel)+'</p></div>'
  +'<div class="oc-sg-lbl">Three things to know</div><div class="oc-sg-keys">'+A.keys.map(function(k,i){return '<div class="oc-sg-p"><i aria-hidden="true">'+(i+1)+'</i><span><b>'+E(k[0])+'</b><small>'+E(k[1])+'</small></span></div>'}).join('')+'</div><button type="button" class="oc-sg-k oc-sg-all" aria-pressed="false"><span class="oc-sg-kt"><b>I have read this and I agree</b><small>One tap confirms all three</small></span><i class="oc-sg-c" aria-hidden="true">'+IC.check+'</i></button>'
  +'<details class="oc-sg-doc"><summary><span><b>Read the full agreement</b><small>'+A.sections.length+' short sections · '+E(A.versionLabel)+'</small></span><i aria-hidden="true">›</i></summary><div class="oc-sg-txt">'+A.sections.map(function(x){return '<h4>'+E(x.h)+'</h4>'+x.b}).join('')+'<a class="oc-sg-pdf" href="/docs/Orbuni-Student-Service-Agreement.pdf?v='+E(A.version)+'" target="_blank" rel="noopener">Download the PDF</a></div></details>'
  +'<div class="oc-sg-lbl">Your signature</div><div class="oc-sg-card"><div class="oc-sg-in"></div><div class="oc-sg-hand" aria-hidden="true"></div><div class="oc-sg-line"><span>Signed electronically</span><span>'+E(sgWhen(new Date()))+'</span></div></div>'
  +'<div class="oc-sg-go"></div><p class="oc-sg-fine">Your signed copy is kept in Services → Your signed agreement. Secure checkout by Whop.</p>';
 var keep=[name.closest('label')||name];if(em)keep.push(em.closest('label')||em);
 var hid=document.createElement('div');hid.hidden=true;hid.appendChild(ok.closest('label')||ok);
 b.innerHTML='';b.appendChild(w);var slot=w.querySelector('.oc-sg-in');keep.forEach(function(k){slot.appendChild(k)});
 var lb=slot.querySelector('.lb');if(lb)lb.innerHTML='Type your full name';name.setAttribute('placeholder','First and last name');name.setAttribute('autocapitalize','words');
 var g=w.querySelector('.oc-sg-go');if(err)g.appendChild(err);g.appendChild(go);w.appendChild(hid);
 go.innerHTML='Sign and continue'+(o.amount?' · '+E(splMoney(splDue(o))):'')+' <span aria-hidden="true">→</span>';
 var hand=w.querySelector('.oc-sg-hand');var paint=function(){var v=(name.value||'').trim();hand.textContent=v;hand.classList.toggle('on',!!v);ready()};
 var keys=[].slice.call(w.querySelectorAll('.oc-sg-k'));
 function ready(){var all=keys.every(function(k){return k.getAttribute('aria-pressed')==='true'});var nm=(name.value||'').trim().length>=2;ok.checked=all;go.classList.toggle('oc-sg-dim',!(all&&nm));return all&&nm}
 keys.forEach(function(k){k.onclick=function(){var on=k.getAttribute('aria-pressed')!=='true';k.setAttribute('aria-pressed',on?'true':'false');try{swBuzz(on?'lock':'tick')}catch(e){}if(err)err.textContent='';ready()}});
 name.addEventListener('input',paint);paint();
 go.addEventListener('click',function(e){var all=keys.every(function(k){return k.getAttribute('aria-pressed')==='true'});if(!all){e.stopImmediatePropagation();e.preventDefault();if(err)err.textContent='Tap “I have read this and I agree” first.';var f=keys.filter(function(k){return k.getAttribute('aria-pressed')!=='true'})[0];if(f){f.classList.remove('oc-sg-shake');void f.offsetWidth;f.classList.add('oc-sg-shake')}}},true);}
/* ===== Swipe to pay / swipe to sign (9 Dec 2026, owner: "I should not tap to confirm payment ... it's supposed to swipe").
   Every checkout's confirm button (#wsx-go, including the agreement signing step) becomes a slider: drag the gold knob
   to the end to confirm. A tap only nudges the knob to show which way to go. Light haptic ticks while dragging, a firm
   one when it locks (Android: vibrate; iPhone: the system switch haptic), and a short "bling" when it is done.
   The real button stays in the page (hidden) and is clicked once the swipe completes, so every existing check
   (three points confirmed, name typed, agreement version, amount) still runs exactly as before. */
var SW={ctx:null,hap:null};
function swHapticIOS(){try{if(!SW.hap){var l=document.createElement('label');l.setAttribute('aria-hidden','true');l.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0';var i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;l.appendChild(i);document.body.appendChild(l);SW.hap=l}SW.hap.click()}catch(e){}}
function swBuzz(kind){try{if(window.orbTap)return orbTap(kind==='lock'?'strong':kind==='bad'?'error':'tick')}catch(e){}}
function swBling(k){try{if(window.orbSound)orbSound(k||'success')}catch(e){}}
function swLabel(btn){if(btn.dataset&&btn.dataset.swl)return btn.dataset.swl;var t=(btn.textContent||'').replace(/[→›»]/g,'').replace(/\s+/g,' ').trim();var amt=(t.match(/[$€£₦]\s?[\d,.]+(\s*\/\s*\w+)?/)||[''])[0];
 if(/sign/i.test(t))return 'Swipe to sign and pay'+(amt?' · '+amt:'');if(/book|reserve/i.test(t))return 'Swipe to reserve'+(amt?' · '+amt:'');return 'Swipe to pay'+(amt?' · '+amt:'')}
function swMake(btn){if(btn.dataset.sw)return;btn.dataset.sw='1';
 var w=document.createElement('div');w.className='oc-sw';w.setAttribute('data-noswipe','');w.setAttribute('role','slider');w.setAttribute('tabindex','0');w.setAttribute('aria-valuemin','0');w.setAttribute('aria-valuemax','100');w.setAttribute('aria-valuenow','0');
 w.innerHTML='<div class="oc-sw-fill"></div><span class="oc-sw-t"></span><span class="oc-sw-k" aria-hidden="true"><svg class="a" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><svg class="c" viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><i class="s"></i></span>';
 btn.parentNode.insertBefore(w,btn);btn.classList.add('oc-sw-hid');btn.setAttribute('tabindex','-1');btn.setAttribute('aria-hidden','true');
 var tx=w.querySelector('.oc-sw-t'),k=w.querySelector('.oc-sw-k'),fill=w.querySelector('.oc-sw-fill');
 function lab(){var l=swLabel(btn);if(!w.classList.contains('done'))tx.textContent=l;w.setAttribute('aria-label',l+'. Drag to the right, or press Enter.')}lab();
 new MutationObserver(lab).observe(btn,{childList:true,characterData:true,subtree:true});
 var max=0,x=0,start=null,last=0,moved=false;
 function measure(){max=Math.max(0,w.clientWidth-k.offsetWidth-8)}
 function set(v,anim){x=Math.max(0,Math.min(max,v));k.style.transition=fill.style.transition=tx.style.transition=anim?'':'none';k.style.transform='translateX('+x+'px)';fill.style.width=(x+k.offsetWidth/2+4)+'px';var p=max?x/max:0;tx.style.opacity=String(Math.max(0,1-p*1.6));w.setAttribute('aria-valuenow',String(Math.round(p*100)))}
 function reset(){w.classList.remove('done','busy');set(0,true);lab()}btn.__swReset=function(){swBuzz('bad');w.classList.add('shake');setTimeout(function(){w.classList.remove('shake')},500);reset()};
 function done(){if(w.classList.contains('done'))return;measure();set(max,true);w.classList.add('done');swBuzz('lock');swBling('send');tx.style.opacity='1';tx.textContent=btn.dataset.swdone||(/send/i.test(swLabel(btn))?'Sending…':/reserve/i.test(swLabel(btn))&&!/\$/.test(swLabel(btn))?'Reserving…':/sign/i.test(swLabel(btn))?'Signed · opening secure checkout':'Opening secure checkout');
  setTimeout(function(){btn.click();setTimeout(function(){if(document.body.contains(w)&&document.body.contains(btn)&&!btn.disabled){var e=btn.closest('.wsx-body,#wsx-body');var er=e&&e.querySelector('#wsx-err');if(er&&(er.textContent||'').trim()){swBuzz('bad');w.classList.add('shake');setTimeout(function(){w.classList.remove('shake')},500);reset()}}},700);setTimeout(function(){if(document.body.contains(w)&&w.classList.contains('done')&&btn.offsetParent===null&&!document.querySelector('#wsx.on iframe'))reset()},6000)},260)}
 function nudge(){if(w.classList.contains('done'))return;measure();k.style.transition='transform .22s cubic-bezier(.3,.7,.4,1)';k.style.transform='translateX('+Math.min(46,max)+'px)';swBuzz('tick');w.classList.add('hint');setTimeout(function(){k.style.transform='translateX(0)';},230);setTimeout(function(){w.classList.remove('hint')},1200)}
 w.addEventListener('pointerdown',function(e){if(w.classList.contains('done'))return;measure();start={x:e.clientX,y:e.clientY,base:e.target.closest('.oc-sw-k')?x:null,t:Date.now()};moved=false;last=0;try{w.setPointerCapture(e.pointerId)}catch(_){}});
 w.addEventListener('pointermove',function(e){if(!start||start.base===null)return;var dx=e.clientX-start.x;if(Math.abs(dx)>4)moved=true;set(start.base+dx,false);var step=Math.floor((max?x/max:0)*5);if(step>last){last=step;swBuzz('tick')}e.preventDefault()});
 function up(e){if(!start)return;var s=start;start=null;if(s.base===null||!moved){nudge();return}if(max&&x>=max*.9)done();else{set(0,true)}}
 w.addEventListener('pointerup',up);w.addEventListener('pointercancel',function(){start=null;set(0,true)});
 w.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();done()}else if(e.key==='ArrowRight'){measure();set(x+max/4,true);if(x>=max*.9)done()}else if(e.key==='ArrowLeft'){set(x-max/4,true)}});
 window.addEventListener('resize',function(){if(!w.classList.contains('done')){measure();set(0,false)}});}
/* partners have no counsellor: the payment sheet speaks of the team (22 Dec) */
function payTeam(){try{if(OX.role!=='partner')return;var n=document.querySelector('#wsx-embed .wsx-note:not([data-tm])');if(!n)return;n.setAttribute('data-tm','1');if(!/counsellor/i.test(n.textContent))return;n.textContent='We could not open the payment form just now. Nothing was charged. Please try again in a moment, or write to us.';var b=document.querySelector('#wsx-embed .wsx-go');if(b){b.textContent='Message the myORBUNI team';b.onclick=function(){try{orbCheckoutClose()}catch(e){}if(window.OXP3&&OXP3.coun)OXP3.coun();else OX.go('spaces')}}}catch(e){}}
function swipePay(){try{payTeam();/* only the button that pays: "OK", "Try again" or "Message my counsellor" stay plain buttons */document.querySelectorAll('#wsx-go:not([data-sw])').forEach(function(b){if(b.closest('.oc-sw')||!/pay|sign|confirm|book|reserve/i.test(b.textContent||''))return;swMake(b)})}catch(e){}}
/* the signed copy: a full document with the signature block, to read or save as PDF */
function sgCopy(a){var A=window.ORB_AGR;if(!A)return;var ctx=a.context||{};var html=A.docHtml({name:a.full_name,email:a.email||((me()||{}).email)||'',when:a.created_at,pkg:TIERN[ctx.tier]||ctx.tier||'',amount:ctx.amount,order:ctx.order_id,version:a.version});
 OX.sheet('<div class="oc-sgc"><iframe title="Your signed agreement" class="oc-sgc-f"></iframe><div class="oc-sgc-a"><button type="button" class="oc-btn gold" data-sgp>Save as PDF</button></div><p class="oc-rec-n">Signed as “'+E(a.full_name)+'” · version '+E(a.version)+'</p></div>',{title:'Your signed agreement'});
 var f=document.querySelector('#ox-sheet .oc-sgc-f');if(!f)return;f.srcdoc=html;
 var bt=document.querySelector('#ox-sheet [data-sgp]');if(bt)bt.onclick=function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){var u=URL.createObjectURL(new Blob([html],{type:'text/html'}));window.open(u,'_blank')}};}
async function servicesX(){try{OX.closeSheet(true)}catch(e){}var c=OX.push('Services',OX.skel?OX.skel(4):'');if(!c)return;SVC.box=c;try{await svcLoad()}catch(e){c.innerHTML='<p class="ox-p">Could not load the packages. Pull to refresh or try again.</p>';return;}svcPaint();}
function hookServices(){if(!window.OXS||OX.role!=='student'||OXS.__oc)return;OXS.__oc=1;OXS.packages=servicesX;OXS.services=servicesX;}
function watch(){var root=document.getElementById('ox');if(!root)return setTimeout(watch,300);patchHome();new MutationObserver(function(){if(document.documentElement.classList.contains('ox-on')){patchHome();/* the new top and the marketplace door go in together with the page, before it is drawn: they used to come up to 0.7 s later and push everything down */if(window.ORBTOP)ORBTOP();if(window.ORBMKDOOR)ORBMKDOOR();if(window.ORBAPPBAR)ORBAPPBAR();patchStage();fixLabels();patchPay();patchChoices();patchJourneyLinks();patchStories();hookOXN();}}).observe(root,{childList:true,subtree:true});}
window.addEventListener('hashchange',function(){setTimeout(fixLabels,250);setTimeout(fixLabels,900);tipRoute()});setTimeout(tipRoute,2500);setTimeout(paidReturn,1500);var _hk=setInterval(function(){if(window.OXN){hookOXN();clearInterval(_hk)}},300);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();

/* ===== 9 Dec 2026, owner's feedback =====
   1. No "press and hold" anywhere: payment is a normal tap to continue, then the swipe to pay. orb-ux8.js wires
      OFEEL.hold on pay buttons; it becomes a no-op and any caption already drawn is removed.
   2. The sign-in robot check (Cloudflare Turnstile) never pops raw codes ("Security check problem (600010)…",
      "Security check timed out"): sign-in carries on without it anyway, and a real failure shows its own plain message.
   3. "Done" moments (saved, uploaded, sent, added, confirmed, reserved, copied) get one calm island at the top:
      a dark pill grows, a green tick draws itself, the words slide in, a light haptic, then it folds away.
      Errors keep the normal red toast. Reduced motion: a simple fade. */
function noHold(){try{var F=window.OFEEL;if(F&&!F.__noHold){F.hold=function(){};F.__noHold=1}
 document.querySelectorAll('.of-hold-cap').forEach(function(c){c.remove()});document.querySelectorAll('.of-holdable').forEach(function(b){b.classList.remove('of-holdable','of-holding');b.style.removeProperty('--of-p')})}catch(e){}}
/* also silences the 'this computer's clock is N minutes ahead' warning (owner, 9 Dec): the sign-in timing is still corrected quietly */
function quietTs(){try{var te=document.getElementById('toast');if(te&&/clock is about \d+ minutes/i.test(te.textContent||'')){te.className='toast';te.textContent=''}}catch(e){}try{var t=window.toast;if(typeof t!=='function'||t.__q)return;var w=function(m){if(/^\s*Security check (problem|timed out)|computer's clock is about|clock is about \d+ minutes/i.test(String(m||'')))return;/* the old portal's own pop-up; the banner on top already says what happened (23 Dec 2026) */if(/^New activity on the website/i.test(String(m||''))&&document.documentElement.classList.contains('ox-on'))return;return t.apply(this,arguments)};w.__q=1;window.toast=w;if(window.orbToast===t)window.orbToast=w}catch(e){}}
var DONE_RE=/^(saved|verified|checked|claimed|logged|uploaded|sent|added|done|updated|confirmed|reserved|copied|changed|deleted|removed|cancelled|renamed|posted|published|submitted|paid|booked|approved|created|invited|shared|marked|signed|moved|restored|archived)\b|\b(saved|uploaded|sent|added|confirmed|reserved|has been told)\.?$/i,NOTDONE_RE=/\b(not|no|nothing|couldn|can't|cannot|failed|error|wrong|try again|unable)\b/i;
function island(msg){try{if(PEAK_RE.test(String(msg||'')))setTimeout(function(){ocConfetti(document.getElementById('oc-isl'))},180)}catch(e){}return island0(msg)}
function island0(msg){try{var red=OX.reduced&&OX.reduced();var o=document.getElementById('oc-isl');if(o)o.remove();o=document.createElement('div');o.id='oc-isl';o.setAttribute('role','status');o.setAttribute('aria-live','polite');
 o.innerHTML='<span class="oc-isl-ck"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.4l3.3 3.3L17.2 8.6"/></svg></span><span class="oc-isl-t"></span>';
 o.querySelector('.oc-isl-t').textContent=String(msg).replace(/\s+/g,' ').trim().slice(0,90);if(red)o.classList.add('red');document.body.appendChild(o);
 requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add('on')})});try{window.orbTap&&orbTap('success');if(!/cop(y|ied)/i.test(String(msg)))window.orbSound&&orbSound('success')}catch(e){}
 clearTimeout(island.t);island.t=setTimeout(function(){o.classList.add('off');setTimeout(function(){if(o.parentNode)o.remove()},520)},2300)}catch(e){}}
function doneToast(){try{if(!window.OX||typeof OX.toast!=='function'||OX.toast.__isl)return;var t=OX.toast;var w=function(msg,bad){if(!bad&&typeof msg==='string'&&msg.length<=90&&DONE_RE.test(msg.trim())&&!NOTDONE_RE.test(msg)){island(msg);return}return t.apply(this,arguments)};w.__isl=1;
 /* keep marks other layers use to know they already wrapped this */Object.keys(t).forEach(function(k){try{w[k]=t[k]}catch(e){}});w.__isl=1;OX.toast=w}catch(e){}}
noHold();quietTs();doneToast();setInterval(function(){noHold();quietTs();doneToast()},700);
/* Spinner, then a check (the owner's "11 app buttons" reference, no. 1): the button you pressed shrinks to a circle
   with a spinner while it works; on success it turns green and a tick draws itself, then it opens back to its label.
   On an error it simply opens back (the red toast and shake say why). Wraps OX.busy; nothing else changes. */
var BM={last:0,pend:null};
function bmOn(b){try{if(!b||b.__bm||!b.isConnected||b.closest('.oc-sw')||(OX.reduced&&OX.reduced()))return;var r=b.getBoundingClientRect();if(r.width<60||r.height<28||r.width>520)return;
 b.__bm={w:r.width,st:b.getAttribute('style')||''};b.style.width=r.width+'px';b.style.minWidth='0';b.classList.add('oc-bm');void b.offsetWidth;
 b.style.width=Math.max(r.height,40)+'px';b.classList.add('oc-bm-busy')}catch(e){}}
function bmOff(b,ok){try{var s=b&&b.__bm;if(!s)return;b.__bm=null;
 function back(){b.classList.remove('oc-bm-ok');b.style.width=s.w+'px';setTimeout(function(){b.classList.remove('oc-bm','oc-bm-busy');if(s.st)b.setAttribute('style',s.st);else b.removeAttribute('style')},420)}
 if(ok){b.classList.remove('oc-bm-busy');b.classList.add('oc-bm-ok');setTimeout(back,950)}else{b.classList.remove('oc-bm-busy');back()}}catch(e){}}
function bmHook(){try{if(!window.OX||typeof OX.busy!=='function'||OX.busy.__bm)return;var o=OX.busy;var w=function(btn,on){var r=o.apply(this,arguments);
  if(btn&&btn.nodeType===1){if(on)bmOn(btn);else{BM.pend=btn;var t0=Date.now();setTimeout(function(){if(BM.pend!==btn)return;BM.pend=null;bmOff(btn,BM.last>=t0-1500)},380)}}return r};
 Object.keys(o).forEach(function(k){try{w[k]=o[k]}catch(e){}});w.__bm=1;OX.busy=w}catch(e){}}
(function(){var isl0=island;island=function(m){BM.last=Date.now();if(BM.pend){var b=BM.pend;BM.pend=null;bmOff(b,true)}return isl0.apply(this,arguments)}})();
bmHook();setInterval(bmHook,700);
/* ===== Contact, one tap at a time (9 Dec 2026, owner: "not a form… four options, you click one, then your name").
   Replaces the "Ask a counsellor" form (window.ask) and /app/#contact. Same back end as before: an enquiry row
   (insert only) plus a scored lead (budget unknown, urgency from step 2), so routing and the 30-minute clock work as before.
   Steps: topic (4 big cards, tap = next) → when (study/scholarship only) → name → WhatsApp or email → optional note →
   done (a tick draws itself, haptic, bling). Progress bar, back arrow, slide between steps, Enter moves on, Esc closes. */
var CT_TOP=[['study','I want to study abroad','Find the right university and apply',"M3 9.5 12 5l9 4.5-9 4.5z M7 11.5v4.2c2.8 2 7.2 2 10 0v-4.2"],
 ['fees','Scholarships and fees','What it costs and how much you can save',"M12 3.5v17 M16.5 7.2c-.6-1.4-2.3-2.2-4.5-2.2-2.6 0-4.4 1.3-4.4 3.3 0 4.6 9 2.5 9 7 0 2-1.9 3.4-4.6 3.4-2.3 0-4.1-.9-4.7-2.5"],
 ['visa','Visa, housing and arrival','From your visa to your first night',"M4 20h16 M6 20V9l6-4 6 4v11 M10 20v-5h4v5"],
 ['refund','A refund or a payment','Something went wrong with a payment',"M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5"],
 ['other','Something else','Agencies, media, anything at all',"M5 12h.01 M12 12h.01 M19 12h.01"]];
var CT_WHEN=[['this_intake','This intake'],['next_intake','The next intake'],['exploring','Just exploring']];
window.orbCC=function(){return ctCC()};
function ctCC(){try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';var M={'Africa/Lagos':'+234','Africa/Accra':'+233','Africa/Nairobi':'+254','Africa/Douala':'+237','Africa/Kampala':'+256','Africa/Dar_es_Salaam':'+255','Africa/Addis_Ababa':'+251','Africa/Johannesburg':'+27','Africa/Cairo':'+20','Africa/Casablanca':'+212','Asia/Karachi':'+92','Europe/Istanbul':'+90','Asia/Dubai':'+971','Europe/London':'+44','America/New_York':'+1'};return M[z]||''}catch(e){return ''}}
/* Signed in, the four-choice contact is not needed: students and partners already have a person to talk to in Space. */
function ctInPortal(){try{return !!(window.OX&&OX.role&&document.documentElement.classList.contains('ox-on'))}catch(e){return false}}
function ctToSpace(ctx){try{if(OX.role==='team')return;if(/refund/i.test(String(ctx||''))&&OX.role==='student'){orbRefundAsk();return}OX.go('space');setTimeout(function(){try{OX.toast(OX.role==='partner'?'Your ORBUNI contact is here in Space':'Your counsellor is here in Space. Ask them anything.')}catch(e){}
  if(ctx){var box=document.querySelector('#ox textarea, #ox [contenteditable=true]');if(box&&!box.value){if('value' in box)box.value='About '+ctx+': ';try{box.focus()}catch(e){}}}},450)}catch(e){}}
function orbContact(ctx,opts){opts=opts||{};if(ctInPortal()&&!opts.force){ctToSpace(ctx);return}var old=document.getElementById('oc-ct');if(old)old.remove();var pf={};try{pf=(window.OX&&OX.prof&&OX.prof())||{}}catch(e){}
 var S={i:0,topic:ctx?'study':'',when:'',name:((pf.first_name||'')+' '+(pf.last_name||'')).trim(),reach:'wa',phone:pf.whatsapp||pf.phone||'',email:pf.email||'',note:'',ctx:ctx||null,opts:opts};
 var o=document.createElement('div');o.id='oc-ct';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Contact ORBUNI');
 o.innerHTML='<div class="ct-dim"></div><div class="ct-card"><div class="ct-grab" aria-hidden="true"></div><div class="ct-top"><button type="button" class="ct-back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="ct-prog"><i></i></div><button type="button" class="ct-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="ct-vp"><div class="ct-step"></div></div></div>';
 document.body.appendChild(o);document.documentElement.classList.add('ct-open');var st=o.querySelector('.ct-step'),bar=o.querySelector('.ct-prog i'),back=o.querySelector('.ct-back');
 function steps(){var a=['topic'];if(S.topic==='study'||S.topic==='fees')a.push('when');a.push('name','reach','note');return a}
 function close(){o.classList.remove('on');o.classList.add('off');document.documentElement.classList.remove('ct-open');document.removeEventListener('keydown',key,true);setTimeout(function(){o.remove()},380);try{if(/#contact$/.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}setTimeout(function(){try{oldOut()}catch(e){}},400)}
 function key(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}
 document.addEventListener('keydown',key,true);o.querySelector('.ct-x').onclick=close;o.querySelector('.ct-dim').onclick=close;back.onclick=function(){if(S.i>0){S.i--;draw(-1)}};
 function go(d){var L=steps();if(d>0&&S.i<L.length-1){S.i++;draw(1)}else if(d>0)send()}
 function draw(dir){var L=steps(),k=L[S.i];bar.style.width=Math.round((S.i+1)/(L.length+1)*100)+'%';back.style.visibility=S.i?'visible':'hidden';
  var h='';
  if(k==='topic')h='<h2>What can we help you with?</h2><p class="ct-sub">'+(S.ctx?'About <b>'+E(S.ctx)+'</b>. ':'')+'Tap one. A real counsellor replies.</p><div class="ct-opts">'+CT_TOP.map(function(x,i){return '<button type="button" class="ct-opt'+(S.topic===x[0]?' on':'')+'" data-v="'+x[0]+'" style="--i:'+i+'"><span class="ct-oi"><svg viewBox="0 0 24 24"><path d="'+x[3]+'"/></svg></span><span class="ct-ot"><b>'+x[1]+'</b><small>'+x[2]+'</small></span><span class="ct-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>'}).join('')+'</div>';
  else if(k==='when')h='<h2>When do you want to start?</h2><p class="ct-sub">So we know how quickly to move.</p><div class="ct-opts ct-pills">'+CT_WHEN.map(function(x,i){return '<button type="button" class="ct-opt'+(S.when===x[0]?' on':'')+'" data-v="'+x[0]+'" style="--i:'+i+'"><span class="ct-ot"><b>'+x[1]+'</b></span><span class="ct-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>'}).join('')+'</div>';
  else if(k==='name')h='<h2>What’s your name?</h2><p class="ct-sub">So we know who we’re talking to.</p><input class="ct-in" id="ct-name" autocomplete="name" autocapitalize="words" enterkeyhint="next" placeholder="Your full name" value="'+E(S.name)+'"><p class="ct-err" role="alert"></p><button type="button" class="ct-go">Continue</button>';
  else if(k==='reach')h='<h2>Where should we reply'+(S.name?', '+E(S.name.split(' ')[0]):'')+'?</h2><p class="ct-sub">'+(S.reach==='wa'?'Most students hear back on WhatsApp the same day.':'We reply from hello@myorbuni.com.')+'</p><div class="ct-seg" role="tablist"><button type="button" role="tab" data-r="wa" aria-selected="'+(S.reach==='wa')+'">WhatsApp</button><button type="button" role="tab" data-r="em" aria-selected="'+(S.reach==='em')+'">Email</button><i></i></div>'
   +(S.reach==='wa'?'<input class="ct-in" id="ct-reach" type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" placeholder="'+(ctCC()||'+')+' your number" value="'+E(S.phone||ctCC())+'">':'<input class="ct-in" id="ct-reach" type="email" inputmode="email" autocomplete="email" enterkeyhint="next" placeholder="you@example.com" value="'+E(S.email)+'">')+'<p class="ct-err" role="alert"></p><button type="button" class="ct-go">Continue</button>';
  else h=(S.topic==='refund'?'<h2>What happened with the payment?</h2><p class="ct-sub">Which payment, roughly when, and what went wrong. If you have a student account, sign in and use Refunds to follow it.</p>':'<h2>Anything you want to add?</h2><p class="ct-sub">Optional. Your grades, a university you like, a question.</p>')+'<textarea class="ct-in ct-ta" id="ct-note" rows="3" placeholder="Type here, or just send">'+E(S.note)+'</textarea><p class="ct-err" role="alert"></p><button type="button" class="ct-go ct-send">Send to a counsellor</button><p class="ct-fine">Free. We never sell your data.</p>';
  var nx=document.createElement('div');nx.className='ct-step '+(dir>0?'in-r':dir<0?'in-l':'in-0');nx.innerHTML=h;var cur=o.querySelector('.ct-step');
  if(dir&&cur){cur.classList.add(dir>0?'out-l':'out-r');setTimeout(function(){cur.remove()},360)}else if(cur)cur.remove();o.querySelector('.ct-vp').appendChild(nx);
  nx.querySelectorAll('.ct-opt').forEach(function(b){b.onclick=function(){nx.querySelectorAll('.ct-opt').forEach(function(x){x.classList.toggle('on',x===b)});swBuzz('tick');if(k==='topic'){S.topic=b.dataset.v;if(S.topic!=='study'&&S.topic!=='fees')S.when=''}else S.when=b.dataset.v;setTimeout(function(){go(1)},260)}});
  nx.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){var inp=nx.querySelector('#ct-reach');if(inp){if(S.reach==='wa')S.phone=inp.value;else S.email=inp.value}S.reach=b.dataset.r;swBuzz('tick');draw(0);setTimeout(function(){var i=o.querySelector('#ct-reach');if(i)i.focus()},50)}});
  var err=nx.querySelector('.ct-err'),inp=nx.querySelector('.ct-in'),btn=nx.querySelector('.ct-go');
  function bad(m){if(err)err.textContent=m;if(inp){inp.classList.remove('shake');void inp.offsetWidth;inp.classList.add('shake')}swBuzz('bad')}
  function next(){if(k==='name'){var v=inp.value.trim();if(v.length<2)return bad('Your name, please.');S.name=v}
   if(k==='reach'){var v2=inp.value.trim();if(S.reach==='wa'){if(v2.replace(/[^0-9]/g,'').length<7)return bad('A WhatsApp number with the country code, please.');S.phone=v2}else{if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v2))return bad('That email doesn’t look right.');S.email=v2}}
   if(k==='note')S.note=inp.value.trim();swBuzz('tick');go(1)}
  if(inp)inp.addEventListener('input',function(){if(err&&err.textContent)err.textContent=''});if(btn)btn.onclick=next;if(inp&&k!=='note')inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();next()}});
  if(inp)setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},dir?380:120)}
 async function send(){var btn=o.querySelector('.ct-send'),err=o.querySelector('.ct-err');if(btn){btn.disabled=true;btn.classList.add('busy')}
  var topic=(CT_TOP.filter(function(x){return x[0]===S.topic})[0]||['','General'])[1],when=(CT_WHEN.filter(function(x){return x[0]===S.when})[0]||['',''])[1];
  var msg=['Topic: '+topic,when?'Start: '+when:null,S.note||null,S.ctx?'— asked about: '+S.ctx:null].filter(Boolean).join('\n');
  var phone=S.reach==='wa'?S.phone:null,email=S.reach==='em'?S.email:(pf.email||null),src=S.topic==='refund'?'refund':(S.opts&&S.opts.source)||'contact_steps';
  var c=window.orbSB||window.sb;try{if(!c&&window.orbWaitSB)await window.orbWaitSB(12000);c=window.orbSB||window.sb}catch(e){}
  if(!c){if(btn){btn.disabled=false;btn.classList.remove('busy')}if(err)err.textContent='We couldn’t connect. Message us on WhatsApp: +1 (443) 702-5942.';return}
  var row={name:S.name,email:email||null,phone:phone||null,message:msg,source:src};if(S.opts&&S.opts.programme_id!=null)row.programme_id=Number(S.opts.programme_id);
  var r=await c.from('enquiries').insert(row);
  if(r.error){if(btn){btn.disabled=false;btn.classList.remove('busy')}if(err)err.textContent='That didn’t send. Please try again, or message us on WhatsApp: +1 (443) 702-5942.';swBuzz('bad');return}
  if(S.topic!=='refund')try{var utm=window.orbUTM?window.orbUTM():{},fromUni=S.opts&&S.opts.source==='university_page';
   await c.from('leads').insert({name:S.name,email:email||null,phone:phone||null,region:window.regionFromPhone?window.regionFromPhone(phone||''):null,
    programme_interest:(!fromUni&&S.ctx)||(S.topic==='study'?null:topic),university_interest:(fromUni&&S.ctx)||null,budget_band:'unknown',urgency:S.when||'exploring',decision_maker:false,
    message:msg,source:utm.utm_medium==='cpc'?'ad':src,utm_source:utm.utm_source||null,utm_medium:utm.utm_medium||null,utm_campaign:utm.utm_campaign||null,utm_content:utm.utm_content||null,landing_page:utm.landing_page||null,enquiry_id:null})}catch(e){}
  done()}
 function done(){bar.style.width='100%';back.style.visibility='hidden';var first=(S.name||'').split(' ')[0];var cur=o.querySelector('.ct-step');
  var nx=document.createElement('div');nx.className='ct-step ct-done in-r';nx.innerHTML='<div class="ct-tick"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/><path d="M19 33.5l9 9L46 23"/></svg></div><h2>We have it'+(first?', '+E(first):'')+'</h2><p class="ct-sub">A counsellor replies '+(S.reach==='wa'?'on WhatsApp':'by email')+' within one working day, usually much sooner.</p><button type="button" class="ct-go ct-apply">Start my application</button><button type="button" class="ct-ghost">Done</button>';
  if(cur){cur.classList.add('out-l');setTimeout(function(){cur.remove()},360)}o.querySelector('.ct-vp').appendChild(nx);swBuzz('lock');setTimeout(swBling,260);
  nx.querySelector('.ct-ghost').onclick=close;nx.querySelector('.ct-apply').onclick=function(){close();setTimeout(function(){try{if(typeof window.orbApply==='function')window.orbApply(S.opts&&S.opts.programme_id!=null?S.opts.programme_id:null,S.ctx||null);else location.href='/app/#start'}catch(e){location.href='/app/#start'}},300)}}
 requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add('on')})});swBuzz('tick');draw(0)}
window.orbContact=orbContact;
function ctHook(){try{if(typeof window.ask==='function'&&!window.ask.__ct){var a0=window.ask;window.ask=function(ctx,opts){/* signed-in portals keep Space for counsellor chat; the public ask becomes the steps */return orbContact(ctx,opts)};window.ask.__ct=1;window.ask.__orig=a0}}catch(e){}}
function ctRoute(){try{if(/^#contact$/.test(location.hash)&&!document.getElementById('oc-ct'))setTimeout(function(){orbContact()},120)}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href$="#contact"],[data-contact]');if(!a)return;e.preventDefault();orbContact()},true);
/* a job's own page (/app/#apply-0, /app/#role-…): careers.js is fetched only then */
function jbRoute(){if(!/^#(apply|job|role)-/.test(location.hash))return;if(window.ORBJOB)return ORBJOB.route();if(jbRoute.on)return;jbRoute.on=1;var me=[].filter.call(document.scripts,function(x){return /claude\/(x\/)?student\.js/.test(x.src)})[0],s=document.createElement('script');s.src=(me?me.src:'/assets/claude/x/student.js').replace('student.js','careers.js');s.onload=function(){ORBJOB.route()};s.onerror=function(){jbRoute.on=0;location.replace('/careers/')};document.head.appendChild(s)}
window.addEventListener('hashchange',jbRoute);jbRoute();
window.addEventListener('hashchange',ctRoute);ctHook();ctRoute();setTimeout(function(){ctHook();ctRoute()},1500);setInterval(ctHook,2000);
/* ===== Refunds (9 Dec 2026, owner: "make contact for refunds… so they can contact us easily").
   Student: Payments & receipts / Journey → Refunds. Ask: which payment → swipe through the cases (what comes back is
   written on each card, from the Student Service Agreement §6) → a few words → swipe to send → the request flies off →
   tracker (Sent → Reviewing → Decision). Team: More → Money → Refund requests: open, take it, review, approve or decline
   with a note (the student is told in their portal). Back end: Grok's refund_* RPCs (orb_048). Public visitors pick
   "A refund or a payment" in Contact. */
var RF_CASES=[['cannot_complete','ORBUNI couldn’t complete my service','The share of your service fee in your agreement comes back: Standard 10%, Plus 20%, Premier 30–40%.','M12 8v5 M12 16.5h.01 M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0z'],
 ['visa_refused','My visa was refused','Take the refund share in your agreement, or keep your file open and we carry your service to the next intake at no extra fee.','M4 7h16v12H4z M8 7V5h8v2 M9.5 11.5l5 5 M14.5 11.5l-5 5'],
 ['stopped','I decided to stop','If your service isn’t finished yet, the same share as your agreement comes back.','M7 5h3v14H7z M14 5h3v14h-3z'],
 ['extra_service','Cancel an extra service','Airport pickup and similar: a full refund if you cancel at least 48 hours before the booked time.','M3 16l5-1 9-9a2.1 2.1 0 0 0-3-3l-9 9-1 5z M14 6l3 3'],
 ['mistake_duplicate','I was charged twice or by mistake','A duplicate or wrong charge comes back in full once we confirm it with Whop.','M8 8h11v11H8z M5 16V5h11'],
 ['housing_deposit','My housing deposit','Your $50 reservation deposit. We check with the residence and tell you what comes back.','M4 20h16 M6 20V9l6-4 6 4v11 M10 20v-5h4v5']];
var RF_ST={sent:['Sent','wait'],reviewing:['Being reviewed','act'],approved:['Approved','ok'],declined:['Not approved','bad']};
function rfCase(k){return RF_CASES.filter(function(c){return c[0]===k})[0]||[k,k,'','']}
function rfTrack(r){var s=r.status,steps=[['Sent',true],['Being reviewed',s!=='sent'],[s==='declined'?'Not approved':s==='approved'?'Approved':'Decision',s==='approved'||s==='declined']];
 return '<ol class="th-steps rf-steps'+(s==='declined'?' no':'')+'">'+steps.map(function(x,i){return '<li class="'+(x[1]?'on':'')+'" style="--i:'+i+'"><i>'+(x[1]?IC.check:'')+'</i><span>'+x[0]+'</span></li>'}).join('')+'</ol>'}
async function orbRefunds(){var c=OX.push('Refunds',OX.skel?OX.skel(3):'');if(!c)return;var m=me()||{};
 var r=await sb().from('refund_requests').select('*').eq('student_id',m.id).order('created_at',{ascending:false});var L=r.data||[];
 c.innerHTML='<div class="rf hx-in"><div class="rf-hero"><span class="rf-hi"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5"/></svg></span><h2>Refunds</h2><p>Ask in a minute. A real person reviews it and you can follow every step here.</p><button type="button" class="ox-btn wide gold rf-new">Ask for a refund</button></div>'
  +(L.length?'<h3 class="rf-h">Your requests</h3>'+L.map(function(x,i){var cs=rfCase(x.case_key),st=RF_ST[x.status]||[x.status,''];return '<div class="rf-card" style="--i:'+i+'"><div class="rf-top"><span><b>'+E(cs[1])+'</b><small>'+E(x.ref||'')+(x.payment_label?' · '+E(x.payment_label):'')+(x.amount?' · '+E(hxMoney(x.amount,x.currency))+'':'')+'</small></span><em class="th-st '+st[1]+'">'+E(st[0])+'</em></div>'+rfTrack(x)+(x.decision_note?'<p class="rf-dn"><b>From the team:</b> '+E(x.decision_note)+'</p>':'')+'</div>'}).join('')
   :'<p class="ox-p dim rf-none">No refund requests. We hope it stays that way.</p>')
  +'<p class="rf-fine">The rules are in your Student Service Agreement, section 6. Tuition paid to a university follows that university’s own terms; we help you claim it.</p></div>';
 c.querySelector('.rf-new').onclick=function(){orbRefundAsk()}}
async function orbRefundAsk(pre){var old=document.getElementById('oc-ct');if(old)old.remove();var P=[];try{var q=await sb().rpc('refund_my_payments');P=q.data||[]}catch(e){}
 var S={i:0,pay:null,cs:pre||'',note:''};var o=document.createElement('div');o.id='oc-ct';o.className='ct-rf';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Ask for a refund');
 o.innerHTML='<div class="ct-dim"></div><div class="ct-card"><div class="ct-grab" aria-hidden="true"></div><div class="ct-top"><button type="button" class="ct-back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="ct-prog"><i></i></div><button type="button" class="ct-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="ct-vp"></div></div>';
 document.body.appendChild(o);document.documentElement.classList.add('ct-open');var bar=o.querySelector('.ct-prog i'),back=o.querySelector('.ct-back'),vp=o.querySelector('.ct-vp');
 function close(){o.classList.remove('on');o.classList.add('off');document.documentElement.classList.remove('ct-open');document.removeEventListener('keydown',key,true);setTimeout(function(){o.remove()},380)}
 function key(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}document.addEventListener('keydown',key,true);
 o.querySelector('.ct-x').onclick=close;o.querySelector('.ct-dim').onclick=close;back.onclick=function(){if(S.i>0){S.i--;draw(-1)}};
 var K=['pay','case','note'];
 function swap(h,dir,extra){var nx=document.createElement('div');nx.className='ct-step '+(extra||'')+' '+(dir>0?'in-r':dir<0?'in-l':'in-0');nx.innerHTML=h;var cur=vp.querySelector('.ct-step:last-child');if(cur){if(dir){cur.classList.add(dir>0?'out-l':'out-r');setTimeout(function(){cur.remove()},360)}else cur.remove()}vp.appendChild(nx);return nx}
 function draw(dir){var k=K[S.i];bar.style.width=Math.round((S.i+1)/(K.length+1)*100)+'%';back.style.visibility=S.i?'visible':'hidden';var nx;
  if(k==='pay'){nx=swap('<h2>Which payment is this about?</h2><p class="ct-sub">Pick the one you want money back from.</p><div class="ct-opts">'+P.map(function(x,i){return '<button type="button" class="ct-opt'+(S.pay&&S.pay.payment_id===x.payment_id?' on':'')+'" data-i="'+i+'" style="--i:'+i+'"><span class="ct-oi"><svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/></svg></span><span class="ct-ot"><b>'+E(x.label)+'</b><small>'+E(hxMoney(x.amount,x.currency))+' · '+E(hxDate(String(x.paid_at||'').slice(0,10)))+'</small></span><span class="ct-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>'}).join('')
    +'<button type="button" class="ct-opt'+(S.pay===0?' on':'')+'" data-i="-1" style="--i:'+P.length+'"><span class="ct-oi"><svg viewBox="0 0 24 24"><path d="M5 12h.01 M12 12h.01 M19 12h.01"/></svg></span><span class="ct-ot"><b>'+(P.length?'It’s not about one payment':'I can’t see my payment here')+'</b><small>We’ll find it with you</small></span><span class="ct-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button></div>',dir);
   nx.querySelectorAll('.ct-opt').forEach(function(b){b.onclick=function(){nx.querySelectorAll('.ct-opt').forEach(function(x){x.classList.toggle('on',x===b)});swBuzz('tick');var i=Number(b.dataset.i);S.pay=i>=0?P[i]:0;
    if(S.pay&&/housing/i.test(S.pay.source)&&!S.cs)S.cs='housing_deposit';setTimeout(function(){S.i++;draw(1)},260)}})}
  else if(k==='case'){var start=Math.max(0,RF_CASES.map(function(c){return c[0]}).indexOf(S.cs));
   nx=swap('<h2>What happened?</h2><p class="ct-sub">Swipe through and pick your case. Each one says what comes back.</p><div class="rf-cards" tabindex="0">'+RF_CASES.map(function(c,i){return '<div class="rf-cd" data-k="'+c[0]+'"><span class="rf-ci"><svg viewBox="0 0 24 24"><path d="'+c[3]+'"/></svg></span><b>'+c[1]+'</b><p>'+c[2]+'</p><button type="button" class="rf-pick">This is my case</button></div>'}).join('')+'</div><div class="rf-dots">'+RF_CASES.map(function(c,i){return '<i class="'+(i===start?'on':'')+'"></i>'}).join('')+'</div>',dir);
   var tr=nx.querySelector('.rf-cards'),dots=nx.querySelectorAll('.rf-dots i'),last=start;
   setTimeout(function(){var cd=tr.children[start];if(cd)tr.scrollLeft=cd.offsetLeft-(tr.clientWidth-cd.offsetWidth)/2},30);
   tr.addEventListener('scroll',function(){var best=0,bd=1e9;[].forEach.call(tr.children,function(cd,i){var d=Math.abs(cd.offsetLeft+cd.offsetWidth/2-tr.scrollLeft-tr.clientWidth/2);if(d<bd){bd=d;best=i}});if(best!==last){last=best;swBuzz('tick');dots.forEach(function(d,i){d.classList.toggle('on',i===best)})}},{passive:true});
   tr.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var n=Math.max(0,Math.min(RF_CASES.length-1,last+(e.key==='ArrowRight'?1:-1)));var cd=tr.children[n];tr.scrollTo({left:cd.offsetLeft-(tr.clientWidth-cd.offsetWidth)/2,behavior:'smooth'})}});
   nx.querySelectorAll('.rf-pick').forEach(function(b){b.onclick=function(){var cd=b.closest('.rf-cd');S.cs=cd.dataset.k;nx.querySelectorAll('.rf-cd').forEach(function(x){x.classList.toggle('on',x===cd)});swBuzz('lock');setTimeout(function(){S.i++;draw(1)},320)}})}
  else{var cs=rfCase(S.cs);nx=swap('<h2>Tell us in a few words</h2><p class="ct-sub">'+E(cs[1])+(S.pay?' · '+E(S.pay.label):'')+'</p><textarea class="ct-in ct-ta" id="rf-note" rows="4" maxlength="1500" placeholder="What happened, and anything that helps us move faster">'+E(S.note)+'</textarea><p class="ct-err" role="alert"></p><button type="button" class="ct-go rf-send" data-swl="Swipe to send">Send my request</button><p class="ct-fine">A real person reviews it. You can follow it in Refunds.</p>',dir);
   var go=nx.querySelector('.rf-send'),ta=nx.querySelector('#rf-note'),err=nx.querySelector('.ct-err');ta.oninput=function(){S.note=ta.value;if(err.textContent)err.textContent=''};
   go.onclick=async function(){if((ta.value||'').trim().length<5){err.textContent='A few words, please, so the team knows what happened.';ta.classList.remove('shake');void ta.offsetWidth;ta.classList.add('shake');swBuzz('bad');if(go.__swReset)go.__swReset();return}
    go.disabled=true;var r=await sb().rpc('refund_request_submit',{p_case:S.cs,p_note:ta.value.trim(),p_source:S.pay?S.pay.source:null,p_payment:S.pay?S.pay.payment_id:null});go.disabled=false;
    if(r.error){err.textContent=OX.err(r.error);swBuzz('bad');if(go.__swReset)go.__swReset();return}sent(r.data||{})};
   setTimeout(function(){try{swMake(go)}catch(e){}},60)}}
 function sent(row){bar.style.width='100%';back.style.visibility='hidden';var nx=swap('<div class="rf-fly"><svg viewBox="0 0 64 64"><path d="M58 6 6 28l20 7 7 21z M26 35 58 6"/></svg></div><h2>Request sent</h2><p class="ct-sub">'+E(row.ref||'')+' · we reply within 2 working days, here and by notification.</p>'+rfTrack({status:'sent'})+'<button type="button" class="ct-go rf-see">See my refunds</button><button type="button" class="ct-ghost">Done</button>',1,'ct-done rf-done');
  swBuzz('lock');setTimeout(swBling,420);nx.querySelector('.ct-ghost').onclick=close;nx.querySelector('.rf-see').onclick=function(){close();setTimeout(orbRefunds,300)}}
 requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add('on')})});draw(0)}
window.orbRefunds=orbRefunds;window.orbRefundAsk=orbRefundAsk;
/* entry points: Payments & receipts, Journey links, and Contact "refund" while signed in */
function rfEntries(){try{if(!window.OX||OX.role!=='student')return;var l=document.querySelector('#ox .np-links');if(l&&!l.querySelector('.rf-lnk')){var b=document.createElement('button');b.className='rf-lnk';b.onclick=function(){orbRefunds()};b.innerHTML='<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5"/></svg><span>Refunds</span>'+(IC.chev||'');l.appendChild(b)}
 var hs=[].filter.call(document.querySelectorAll('#ox h1,#ox h2,#ox h3,#ox .ox-sec'),function(h){return /^\s*Payments( & receipts| and receipts)?\s*$/i.test(h.textContent)})[0];
 if(hs&&!(hs.parentNode&&hs.parentNode.querySelector('.rf-pay'))){var a=document.createElement('button');a.type='button';a.className='rf-pay';a.innerHTML='<span>Need money back?</span><b>Ask for a refund</b>'+(IC.chev||'');a.onclick=function(){orbRefundAsk()};hs.insertAdjacentElement('afterend',a)}}catch(e){}}
setInterval(rfEntries,1200);

/* team: More → Money → Refund requests */
var RFT={f:'open',L:[]};
async function teamRefunds(box){box.innerHTML='<div class="th">'+(OX.skel?OX.skel(3):'')+'</div>';var r=await sb().rpc('refund_team_list');if(r.error){box.innerHTML=OX.empty('Refunds did not load',OX.err(r.error),'');return}RFT.L=r.data||[];RFT.box=box;rftPaint()}
function rftPaint(){var box=RFT.box;if(!box||!box.isConnected)return;var L=RFT.L,open=L.filter(function(x){return x.status==='sent'||x.status==='reviewing'});
 var V=RFT.f==='open'?open:RFT.f==='done'?L.filter(function(x){return x.status==='approved'||x.status==='declined'}):L;
 box.innerHTML='<div class="th"><div class="th-stats">'+[[L.filter(function(x){return x.status==='sent'}).length,'New','act'],[L.filter(function(x){return x.status==='reviewing'}).length,'Being reviewed','wait'],[L.filter(function(x){return x.status==='approved'}).length,'Approved','ok'],[L.filter(function(x){return x.status==='declined'}).length,'Not approved','']].map(function(s,i){return '<div class="th-stat '+s[2]+'" style="--i:'+i+'"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>'}).join('')+'</div>'
  +'<div class="hx-chips">'+[['open','Open',open.length],['done','Decided',L.length-open.length],['all','All',L.length]].map(function(c){return '<button type="button" aria-selected="'+(RFT.f===c[0])+'" data-f="'+c[0]+'">'+c[1]+(c[2]?' <i>'+c[2]+'</i>':'')+'</button>'}).join('')+'</div>'
  +(V.length?'<div class="th-list">'+V.map(function(x,i){var st=RF_ST[x.status]||[x.status,''];return '<button type="button" class="th-row" style="--i:'+i+'" data-id="'+x.id+'"><span class="th-t"><b>'+E(x.student_name||x.student_email||'Student')+' · '+E(x.ref||'')+'</b><small>'+E(rfCase(x.case_key)[1])+'</small><small>'+(x.payment_label?E(x.payment_label)+' · ':'')+(x.amount?E(hxMoney(x.amount,x.currency))+' · ':'')+E(OX.ago?OX.ago(x.created_at):'')+(x.owner_name?' · '+E(x.owner_name):'')+'</small></span><em class="th-st '+st[1]+'">'+E(st[0])+'</em></button>'}).join('')+'</div>':OX.empty(RFT.f==='open'?'No open refund requests':'Nothing here','Requests students send from their portal land here.',''))+'</div>';
 box.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){RFT.f=b.dataset.f;rftPaint()}});box.querySelectorAll('.th-row').forEach(function(b){b.onclick=function(){rftOpen(b.dataset.id)}})}
function rftOpen(id){var x=RFT.L.filter(function(y){return y.id===id})[0];if(!x)return;var c=OX.push('Refund '+(x.ref||''),'');if(!c)return;var mid=(me()||{}).id;
 function draw(){x=RFT.L.filter(function(y){return y.id===id})[0]||x;var cs=rfCase(x.case_key),st=RF_ST[x.status]||[x.status,''],dec=x.status==='approved'||x.status==='declined';
  c.innerHTML='<div class="hx-my th-res hx-in"><h2>'+E(x.student_name||'Student')+'</h2><p class="hx-sub">'+E(x.student_email||'')+'</p>'+rfTrack(x)
  +'<div class="hx-my-rows"><div><span>Case</span><b>'+E(cs[1])+'</b></div><div><span>Payment</span><b>'+E(x.payment_label||'Not linked')+'</b></div>'+(x.amount?'<div><span>Amount paid</span><b>'+E(hxMoney(x.amount,x.currency))+'</b></div>':'')+'<div><span>Status</span><b>'+E(st[0])+'</b></div><div><span>Owner</span><b>'+E(x.owner_name||'Nobody yet')+'</b></div><div><span>Asked</span><b>'+E(hxDate(String(x.created_at).slice(0,10)))+'</b></div></div>'
  +(x.note?'<section><h3>What the student wrote</h3><p class="ox-p">'+E(x.note)+'</p></section>':'')
  +'<section><h3>The rule</h3><p class="ox-p dim">'+E(cs[2])+'</p></section>'
  +'<section><h3>Team note</h3><textarea class="ox-in th-ta" data-k="sn" rows="2" placeholder="Only the team sees this">'+E(x.staff_note||'')+'</textarea>'
  +'<h3 class="th-h3b">Decision for the student</h3><textarea class="ox-in th-ta" data-k="dn" rows="3" placeholder="What comes back and why. The student sees this.">'+E(x.decision_note||'')+'</textarea>'
  +(x.owner_id!==mid?'<button type="button" class="ox-btn wide ghost" data-a="take">Take this one</button>':'')
  +(x.status==='sent'?'<button type="button" class="ox-btn wide" data-a="review">Start reviewing</button>':'')
  +(!dec?'<div class="rf-dec"><button type="button" class="ox-btn ghost bad" data-a="declined">Not approved</button><button type="button" class="ox-btn gold" data-a="approved">Approve</button></div>':'<button type="button" class="ox-btn wide ghost" data-a="reopen">Reopen</button>')
  +'<button type="button" class="ox-btn wide ghost" data-a="save">Save notes</button></section>'
  +'<p class="ox-p dim th-hint">Approving records the decision and tells the student. Send the money itself from Whop (Payments → Refund), then note it here.</p></div>';
  c.querySelectorAll('[data-a]').forEach(function(b){b.onclick=async function(){var a=b.dataset.a,arg={p_id:id,p_staff_note:c.querySelector('[data-k=sn]').value,p_decision_note:c.querySelector('[data-k=dn]').value};
   if(a==='take')arg.p_owner=mid;if(a==='review')arg.p_status='reviewing';if(a==='reopen')arg.p_status='reviewing';
   if(a==='approved'||a==='declined'){if(arg.p_decision_note.trim().length<5){OX.toast('Write the decision for the student first',true);c.querySelector('[data-k=dn]').focus();return}
    if(!(await dxAsk(a==='approved'?'Approve this refund?':'Decline this refund?','The student is told straight away and sees your note.',a==='approved'?'Approve':'Not approved')))return;arg.p_status=a}
   OX.busy&&OX.busy(b,true);var r=await sb().rpc('refund_team_update',arg);OX.busy&&OX.busy(b,false);if(r.error){OX.toast(OX.err(r.error),true);return}
   OX.toast(a==='approved'?'Approved. The student has been told.':a==='declined'?'Decision sent to the student':a==='take'?'It’s yours now':a==='save'?'Saved':'Updated');
   var q=await sb().rpc('refund_team_list');RFT.L=q.data||RFT.L;draw();rftPaint()}})}
 draw()}
function rftHook(){try{if(!window.OX||OX.role!=='team'||!window.OXTM||!OXTM.add)return;if(!OXTM.__rf){OXTM.add('refunds',teamRefunds,'Refund requests');OXTM.__rf=1}
 var c=document.querySelector('#ox .ox-c[data-ocm]');var pw=c&&c.querySelector('.pw-more');if(pw&&!c.querySelector('.rf-more')){var d=document.createElement('div');d.className='ox-li oc-more-row rf-more';d.setAttribute('role','button');d.setAttribute('tabindex','0');d.onclick=function(){OX.go('m','refunds')};
  d.innerHTML='<span class="ox-ib"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5"/></svg></span><div><b>Refund requests</b><small>Review, decide and tell the student</small></div>'+(IC.chev||'');pw.insertAdjacentElement('afterend',d)}}catch(e){}}
setInterval(rftHook,900);




/* ===== Sign-in (9 Dec, v2 from the owner's reference video): faces float in soap-bubble rims. Each door has its own crowd:
   Student = mostly students (2 team members, 3 campuses), Partner = professionals in suits and in casual wear, Team = the ORBUNI team.
   Phone: the bubble screen shows only "Swipe up". The swipe is followed by the finger: a liquid-glass layer frosts the bubbles
   and the form rises with it; swipe down (or the handle) goes back. Laptop: faces around the card. ===== */
var UQ='?auto=format&fit=facearea&facepad=2.8&w=320&h=320&q=72';
function bS(id,pos,k){return ['https://images.unsplash.com/photo-'+id+UQ,pos||'50% 45%',k||'s']}
var TM={nu:['/assets/v3/founder-nurudeen-800.webp','50% 20%','t'],go:['/assets/v3/founder-godfrey-desk-800.webp','50% 16%','t'],le:['/assets/v3/lenns-1-800.webp','52% 12%','t'],ib:['/assets/claude/x/img/team/ibrahim-kadeer.webp','50% 20%','t'],ha:['/assets/claude/x/img/team/hafsat-aliyu-abdulkareem.webp','50% 24%','t']};
var CP={ist:['/assets/img/hd/c-istanbul-800.webp','50% 50%','c'],ank:['/assets/img/hd/c-ankara-800.webp','50% 50%','c'],h3:['/photos/home/hero-3-m.webp','28% 70%','c'],h5:['/photos/home/hero-5-m.webp','30% 62%','c']};
var BUS={
 student:[bS('1759852692971-a2abc6799cbd'),bS('1617073201318-06ce39e6a224'),bS('1765650113773-0752556dcea0'),bS('1770235622269-bf3124d85032'),bS('1746122084662-bab537a73872'),TM.nu,bS('1763256377355-41eeb5e05590'),bS('1704305635819-d736512df011'),bS('1784569337709-61a33442110a'),CP.ist,bS('1612299273045-362a39972259'),bS('1671029773094-faae1c044b40'),TM.go,bS('1758874385197-07d99c183a6f'),CP.ank,CP.h3],
 partner:[bS('1665495005618-6f55e5f77a07',0,'p'),bS('1611432579402-7037e3e2c1e4',0,'p'),bS('1783012039560-5690190a9b9b',0,'p'),bS('1666867540898-aaa1993ffabc',0,'p'),bS('1630494692744-815ca085732d',0,'p'),bS('1764169689207-e23fb66e1fcf',0,'p'),bS('1573497019418-b400bb3ab074',0,'p'),bS('1668752432076-3ba91a994219',0,'p'),bS('1563132337-f159f484226c',0,'p'),bS('1723221907187-3e88c1d74b99',0,'p'),bS('1573497491306-c8a68afac6f2',0,'p'),bS('1765648684630-ac9c15ac98d5',0,'p'),CP.ist,CP.ank],
 team:[TM.nu,TM.go,TM.le,TM.ib,TM.ha,bS('1671029773094-faae1c044b40'),bS('1704305635819-d736512df011'),bS('1746122084662-bab537a73872'),bS('1617073201318-06ce39e6a224'),bS('1758874385197-07d99c183a6f'),bS('1612299273045-362a39972259'),bS('1763256377355-41eeb5e05590'),CP.ist,CP.ank,CP.h3,CP.h5]};
var BU=BUS.team;
var EYE='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var EYEX='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1"/><path d="M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
try{window.tog=function(id,btn){var el=document.getElementById(id);if(!el)return;var show=el.type==='password';el.type=show?'text':'password';
 if(btn){btn.innerHTML=show?EYEX:EYE;btn.classList.add('oc-eye');btn.setAttribute('aria-pressed',show?'true':'false');btn.setAttribute('aria-label',show?'Hide the password':'Show the password');btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop')}
 try{swBuzz()}catch(e){}try{el.focus({preventScroll:true});var n=el.value.length;el.setSelectionRange(n,n)}catch(e){}}}catch(e){}
var SI={scr:null,door:{'student-in':'Student','partner-in':'Partner','team-in':'ORBUNI team'}};
function siPhone(){return window.matchMedia&&matchMedia('(max-width:759px)').matches}
function siSet(scr){return /^student/.test(scr)?'student':/^partner/.test(scr)?'partner':/^team/.test(scr)?'team':null}
var CHEV='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
function siBub(au,set){var d=au.querySelector('#oc-bub');set=set||(d&&d.dataset.set)||'student';if(d&&d.dataset.set===set)return d;
 if(!d){d=document.createElement('div');d.id='oc-bub';d.setAttribute('aria-hidden','true');au.insertBefore(d,au.firstChild);
  var g=document.createElement('div');g.id='oc-lg';g.setAttribute('aria-hidden','true');g.innerHTML='<i class="oc-lg-arc"></i><i class="oc-lg-orb"></i>';d.insertAdjacentElement('afterend',g);
  if(!siPhone()&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)){var raf=0;au.addEventListener('mousemove',function(e){if(raf)return;raf=requestAnimationFrame(function(){raf=0;var r=au.getBoundingClientRect(),q=document.getElementById('oc-bub');if(!q)return;q.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));q.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3))})})}}
 d.dataset.set=set;
 d.innerHTML=(BUS[set]||BU).map(function(b,i){return '<i class="b'+i+' k-'+b[2]+' z-'+(i<5?'n':i<11?'m':'f')+'" style="--p:'+(.04+i*.05).toFixed(2)+'s"><b><span><img src="'+b[0]+'" alt="" decoding="async" style="object-position:'+b[1]+'" onerror="this.closest(\'i\').remove()"></span></b></i>'}).join('')
  +[0,1,2,3,4,5].map(function(i){return '<i class="e e'+i+' z-f" style="--p:'+(.3+i*.07).toFixed(2)+'s"><b><span></span></b></i>'}).join('');
 return d}
var SI_TX={'student-in':['Real people.<br>Your whole <em>journey</em>.','Your counsellor, your application, documents and offers, in one place.'],
 'partner-in':['Your network.<br>Their <em>future</em>.','Your students, referrals and commission, in one place.'],
 'team-in':['One team.<br>Every <em>student</em>.','Leads, students and your team, in one place.']};
function siIntro(au,scr){var H=document.documentElement;var w=au.querySelector('#oc-bw');var tx=SI_TX[scr]||SI_TX['student-in'];
 if(!w){w=document.createElement('div');w.id='oc-bw';w.className='pre';au.appendChild(w);requestAnimationFrame(function(){requestAnimationFrame(function(){w.classList.remove('pre')})})}
 w.innerHTML='<div class="oc-bw-top"><span class="oc-bw-k">'+E(SI.door[scr]||'ORBUNI')+'</span><h1>'+tx[0]+'</h1><p>'+tx[1]+'</p></div>'
  +'<button type="button" class="oc-bw-up" aria-label="Swipe up to sign in"><i class="oc-orb">'+CHEV+'</i><span>Swipe up to sign in</span></button>';
 H.classList.add('oc-bi');
 w.querySelector('.oc-bw-up').onclick=biForm;
 siGest(au)}
/* swipe up (rewritten 22 Dec 2026, owner: "the motion behind swiping it up is bad"). The card's top edge sticks to the finger one to one
   (it used to run 2.4 times faster), letting go hands the finger's own speed to a spring, and the card can be caught again at any moment.
   y = how far the card is below its resting place. Only transform and opacity change, once per frame. */
var BI={y:null,v:0,raf:0,to:0,R:0,T:0,want:0};
function biEls(){return {w:document.getElementById('oc-bw'),a:document.getElementById('acard'),b:document.getElementById('oc-bub'),g:document.getElementById('oc-lg')}}
function biMeasure(){var a=document.getElementById('acard');if(!a)return false;var m=getComputedStyle(a).transform,ty=0;try{ty=new DOMMatrixReadOnly(m).m42}catch(e){}BI.T=a.getBoundingClientRect().top-ty;BI.R=Math.max(200,window.innerHeight-BI.T+10);
 if(BI.y===null)BI.y=document.documentElement.classList.contains('oc-bi')?BI.R:0;return true}
function biPaint(){var e=biEls(),y=BI.y,p=Math.max(0,Math.min(1,1-y/BI.R));
 [e.a,e.w,e.b,e.g].forEach(function(x){if(x&&!x.__bi){x.__bi=1;x.style.transition='none'}});
 if(e.a){e.a.style.opacity='1';e.a.style.transform='translate3d(0,'+y.toFixed(1)+'px,0)'}
 if(e.w){e.w.style.opacity=Math.max(0,1-p*3).toFixed(3);e.w.style.transform='translate3d(0,'+(-Math.max(0,BI.R-y)*.2).toFixed(1)+'px,0)'}
 if(e.b)e.b.style.transform='translate3d(0,'+(-p*6).toFixed(2)+'%,0) scale('+(1+p*.08).toFixed(4)+')';
 if(e.g)e.g.style.opacity=Math.min(1,p*1.15).toFixed(3)}
function biDone(){cancelAnimationFrame(BI.raf);BI.raf=0;BI.y=null;BI.v=0;var e=biEls();[e.a,e.w,e.b,e.g].forEach(function(x){if(!x||!x.__bi)return;x.style.transform='';x.style.opacity='';void x.offsetWidth;x.style.transition='';x.__bi=0})}
/* a spring with the feel of an iPhone sheet: about 0.4 s, a breath of overshoot only when it was thrown */
function biSpring(open,v){var H=document.documentElement;if(!biMeasure())return;BI.want=open?1:0;H.classList.toggle('oc-bi',!open);BI.v=v||0;var to=open?0:BI.R,z=Math.abs(BI.v)>900?.84:.98,k=270,d=2*z*Math.sqrt(k),last=0;cancelAnimationFrame(BI.raf);
 try{if(matchMedia('(prefers-reduced-motion:reduce)').matches){biDone();return}}catch(e){}
 biPaint();BI.raf=requestAnimationFrame(function step(n){var dt=last?Math.min(.034,(n-last)/1000):.016;last=n;for(var s=0;s<4;s++){var h=dt/4;BI.v+=(-k*(BI.y-to)-d*BI.v)*h;BI.y+=BI.v*h}
  if(Math.abs(BI.y-to)<.4&&Math.abs(BI.v)<12){BI.y=to;biPaint();biDone();return}biPaint();BI.raf=requestAnimationFrame(step)})}
function biForm(){if(!document.documentElement.classList.contains('oc-bi'))return;try{swBuzz()}catch(e){}biSpring(true,BI.v||-700)}
function biBack(){var H=document.documentElement;if(H.classList.contains('oc-bi')||!document.getElementById('oc-bw'))return;try{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()}catch(e){}try{swBuzz()}catch(e){}biSpring(false,BI.v||500)}
function siGest(au){if(au.__ocg)return;au.__ocg=1;var H=document.documentElement,g=null,fr=0;
 /* nothing here is meant to slide sideways; dragging a text selection on an iPhone could push the whole card off to the left */
 au.addEventListener('scroll',function(){if(au.scrollLeft)au.scrollLeft=0;H.classList.toggle('oc-scr',au.scrollTop>14)},{passive:true});
 function ask(){if(!fr)fr=requestAnimationFrame(function(){fr=0;if(g&&g.lock)biPaint()})}
 au.addEventListener('touchstart',function(e){if(!siPhone()||!document.getElementById('oc-bw')||e.touches.length>1){g=null;return}var t=e.touches[0],closed=H.classList.contains('oc-bi'),fly=!!BI.raf,a=document.getElementById('acard'),el=e.target.closest?e.target:null;if(!a)return;
  var ctl=el&&el.closest('input,select,textarea');
  if(!fly&&!closed){if((au.scrollTop||0)>0||ctl){g=null;return}}
  g={x:t.clientX,y:t.clientY,t:e.timeStamp,closed:closed,fly:fly,lock:0,s:[[e.timeStamp,t.clientY]],to:BI.want};if(fly){cancelAnimationFrame(BI.raf);BI.raf=0;g.base=BI.y}},{passive:true});
 au.addEventListener('touchmove',function(e){if(!g)return;var t=e.touches[0],dy=t.clientY-g.y,dx=t.clientX-g.x;
  if(!g.lock){if((g.closed?dy<0:dy>0)&&Math.abs(dy)>=Math.abs(dx)&&e.cancelable)e.preventDefault();if(Math.abs(dy)<6&&Math.abs(dx)<6)return;if(!g.fly&&(Math.abs(dx)>Math.abs(dy)||(g.closed&&dy>0)||(!g.closed&&dy<0))){g=null;return}
   if(!biMeasure()){g=null;return}g.lock=1;g.y=t.clientY;g.base=BI.y;g.gap=!g.fly&&g.closed?Math.max(0,window.innerHeight-t.clientY):0;g.run=Math.max(110,Math.min(g.y*.55,g.gap*1.5));dy=0;try{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()}catch(_){}}
  var y;if(g.gap){var q=Math.min(1,Math.max(0,-dy)/g.run);q=q*q*(3-2*q);y=t.clientY+g.gap*(1-q)-20*q-BI.T}else y=g.base+dy;
  if(y<0)y=-Math.pow(-y,.72);BI.y=Math.min(BI.R,y);g.s.push([e.timeStamp,BI.y]);if(g.s.length>8)g.s.shift();ask();if(e.cancelable)e.preventDefault()},{passive:false});
 function end(e){var q=g;g=null;if(!q)return;if(!q.lock){if(q.fly)biSpring(!!q.to,BI.v);return}
  var s=q.s.filter(function(x){return e.timeStamp-x[0]<110}),v=0;if(s.length>1){var a=s[0],b=s[s.length-1];v=(b[1]-a[1])/Math.max(8,b[0]-a[0])*1000}if(e.type==='touchcancel')v=0;v=Math.max(-3200,Math.min(3200,v));
  var land=BI.y+v*.2,open=v<-450?true:v>450?false:land<BI.R*(q.closed?.74:.24);if(open===q.closed)try{swBuzz()}catch(_){}biSpring(open,v)}
 au.addEventListener('touchend',end,{passive:true});au.addEventListener('touchcancel',end,{passive:true})}
function siGuide(inp){var M=/^(fp1|rp1|np1)$/.test(inp.id)||/10 char/i.test(inp.placeholder||'')?10:8;var g=document.createElement('div');g.className='oc-sg';g.setAttribute('aria-live','polite');g.innerHTML='<span class="oc-sg-b"><i></i><i></i><i></i><i></i></span><small>Use at least '+M+' characters</small>';
 var host=inp.closest('.pw')||inp;host.insertAdjacentElement('afterend',g);
 var up=function(){var v=inp.value||'',n=0;if(v.length>=M)n++;if(/\d/.test(v))n++;if(/[a-z]/.test(v)&&/[A-Z]/.test(v))n++;if(/[^A-Za-z0-9]/.test(v)||v.length>=12)n++;if(v.length<M)n=Math.min(n,1);
  g.dataset.s=v?n:'';g.querySelector('small').textContent=!v?'Use at least '+M+' characters':v.length<M?(M-v.length)+' more character'+(M-v.length===1?'':'s'):n<=1?'Weak: add a number and a capital letter':n===2?'Okay: add a capital letter or a symbol':n===3?'Good':'Strong password'};
 inp.addEventListener('input',up);up()}
/* The sign-in without the slop (owner, 24 Dec 2026: "signing in still feels super sloppy"). Somebody who signed in on this phone before goes straight to "Welcome back" with only the
   password left: no welcome screen, no swipe, no email to type. Everything is said once, "Forgot it?" sits next to the password, the Google button is there from the first moment (the form
   used to jump when it came), and the other doors never break over two lines. Only the name and email stay on this phone; "Not you?" forgets them. */
var SIW={'student-in':['Student sign-in','Your application, documents and offers.'],'partner-in':['Partner sign-in','Your students, commission and wallet.'],'team-in':['Team sign-in','Your leads, students and chats.']};
/* each door is remembered by itself: the same person can be a student, a partner and on the team, with three emails */
function siAll(){try{var x=JSON.parse(localStorage.getItem('orb-si')||'{}');return x&&typeof x==='object'&&!x.e?x:{}}catch(e){return {}}}function siPut(d,v){try{var x=siAll();if(v)x[d]=v;else delete x[d];var j=JSON.stringify(x);if(localStorage.getItem('orb-si')!==j)localStorage.setItem('orb-si',j)}catch(e){}}
function siLast(d){var x=siAll()[d];return x&&x.e&&siPhone()?x:null}
function siKeep(){try{if(!siPhone()||!window.OX||!OX.role||!OX.prof)return;var q=OX.prof()||{};if(!q.email)return;var f='';try{f=q.photo_path&&OX.photo?OX.photo(q.photo_path):''}catch(e){}var d={student:'student-in',partner:'partner-in',team:'team-in'}[OX.role];if(d)siPut(d,{e:q.email,n:q.first_name||'',l:q.last_name||'',f:typeof f==='string'&&/^https:\/\/[^?]+$/.test(f)?f:''})}catch(e){}}
function siMask(e){var p=String(e).split('@');return p.length<2?e:p[0].slice(0,2)+'•••'+(p[0].length>4?p[0].slice(-1):'')+'@'+p[1]}
function siClean(){var a=document.getElementById('acard'),scr=a&&a.getAttribute('data-screen'),W=SIW[scr];if(!W||a.querySelector('.si-ok'))return;var hd=a.querySelector('.v2-head'),h=hd&&hd.querySelector('h2'),em=a.querySelector('input[type=email]'),pw=a.querySelector('input[data-pw],.pw input');if(!h||!em||!pw)return;
 var k=document.createElement('i');k.className='si-ok';k.hidden=true;a.appendChild(k);var kk=hd.querySelector('.v2-kick');if(kk)kk.remove();h.textContent=W[0];var sb=hd.querySelector('.sub');if(sb)sb.textContent=W[1];em.setAttribute('autocomplete','username');
 var ar=a.querySelector('.arow'),fg=ar&&ar.querySelector('a'),lb=a.querySelector('label[for="'+pw.id+'"]');if(fg&&lb){var r=document.createElement('div');r.className='si-lb';lb.parentNode.insertBefore(r,lb);r.appendChild(lb);fg.textContent='Forgot it?';fg.setAttribute('aria-label','Forgot your password?');r.appendChild(fg);ar.remove()}
 var ft=a.querySelector('.v2-foot');if(ft)ft.innerHTML=Object.keys(SIW).filter(function(d){return d!==scr}).map(function(d){return '<a role="button" tabindex="0" onclick="setAuth(\''+d+'\')">'+SIW[d][0]+'</a>'}).join('');
 try{if(localStorage.getItem('orb-gq')==='1')GQ.on=true;gTick()}catch(e){}
 var L=siLast(scr);a.classList.toggle('si-back',!!L);if(L){em.value=L.e;var fl=em.closest('.fld');fl.classList.add('si-em');var w=document.createElement('div');w.className='si-me';var ini=((L.n||'').charAt(0)+(L.l||'').charAt(0)).toUpperCase()||L.e.charAt(0).toUpperCase();
  w.innerHTML='<span class="si-fc">'+E(ini)+(L.f?'<img src="'+E(L.f)+'" alt="" onerror="this.remove()">':'')+'</span>';hd.insertBefore(w,h);h.textContent='Welcome back'+(L.n?', '+L.n.split(' ')[0]:'');if(sb){sb.innerHTML='<span>'+E(siMask(L.e))+'</span><button type="button" class="si-no">Not you?</button>';sb.querySelector('.si-no').onclick=function(){siPut(scr,null);a.classList.remove('si-back');w.remove();fl.classList.remove('si-em');em.value='';h.textContent=W[0];sb.textContent=W[1];try{em.focus()}catch(e){}}}}
 setTimeout(function(){try{var ae=document.activeElement;if(ae&&ae.matches&&ae.matches('#portal>.exit')){ae.blur();if(!siPhone()&&em.offsetWidth)em.focus({preventScroll:true})}}catch(e){}},60)}
(function siWatch(){var a=document.getElementById('acard');if(!a)return setTimeout(siWatch,120);new MutationObserver(siClean).observe(a,{childList:true,attributes:true,attributeFilter:['data-screen']});siClean()})();
function signTick(){var H=document.documentElement;if(H.classList.contains('ox-on')){if(H.classList.contains('oc-bub-on'))H.classList.remove('oc-bub-on','oc-bi','oc-bi-go','oc-bub-f');siKeep();return}
 var a=document.getElementById('acard'),au=document.getElementById('auth');if(!a||!au||!a.hasAttribute('data-screen')){H.classList.remove('oc-bub-on');return}
 var pt=document.getElementById('portal');if(pt&&getComputedStyle(pt).display==='none'){H.classList.remove('oc-bub-on');return}
 var scr=a.getAttribute('data-screen');H.classList.add('oc-bub-on');siBub(au,siSet(scr));
 if(scr!==SI.scr){var first=SI.scr===null;SI.scr=scr;a.classList.remove('oc-rise');void a.offsetWidth;a.classList.add('oc-rise');
  var wasDoor=!first&&!!SI.door[SI.prev];
  if(SI.door[scr]&&siPhone()&&!siLast(scr)){if(!wasDoor)siIntro(au,scr);else if(au.querySelector('#oc-bw'))siIntro(au,scr)}else if(!SI.door[scr]){var w=au.querySelector('#oc-bw');if(w){w.remove();H.classList.remove('oc-bi')}}}
 SI.prev=scr;
 if(SI.door[scr]&&siPhone()&&au.querySelector('#oc-bw')&&!a.querySelector('.oc-bh')){var hb=document.createElement('button');hb.type='button';hb.className='oc-bh';hb.setAttribute('aria-label','Back to the welcome screen');hb.innerHTML='<i></i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';hb.onclick=biBack;a.insertBefore(hb,a.firstChild)}
 a.querySelectorAll('button[onclick^="tog("]:not(.oc-eye)').forEach(function(b){b.innerHTML=EYE;b.classList.add('oc-eye');b.setAttribute('aria-label','Show the password')});
 var er=a.querySelector('.err:not([data-sh])');if(er){er.setAttribute('data-sh','1');var t=er.textContent||'';
  var bad=/password/i.test(t)&&!/email/i.test(t)?a.querySelector('[data-pw],.pw input'):/email|account|user/i.test(t)?a.querySelector('input[type=email]'):null;
  var tgt=a.querySelector('.fld')?a:a;a.classList.remove('oc-shake');void a.offsetWidth;a.classList.add('oc-shake');setTimeout(function(){a.classList.remove('oc-shake')},520);
  er.classList.add('oc-err');try{swBuzz('bad')}catch(e){}
  if(bad){var box=bad.closest('.pw')||bad;box.classList.add('oc-bad');bad.addEventListener('input',function f(){box.classList.remove('oc-bad');bad.removeEventListener('input',f)})}}
 if(!/-in$|^roles$|^team-link$/.test(scr)){var pw=a.querySelector('input[autocomplete="new-password"]:not([data-sg]),#np1:not([data-sg]),#fp1:not([data-sg])')||(/-up$/.test(scr)?a.querySelector('input[type=password]:not([data-sg])'):null);
  if(pw&&!a.querySelector('.oc-sg')){pw.setAttribute('data-sg','1');siGuide(pw)}}}
/* "Back to ORBUNI" always goes to the new homepage, never to an old in-app page (owner, 9 Dec) */
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#portal > button.exit');if(!b||document.documentElement.classList.contains('ox-on'))return;e.preventDefault();e.stopImmediatePropagation();location.href='/'},true);
/* Old in-app pages never show (owner, 9 Dec): the /app/ file still holds the old site's pages (home, programmes, universities ...).
   Whatever opens one (a button calling go(), the back gesture, a link, a typed URL, closing the portal), the visitor goes to the
   same page on the new site instead. The funnels (start, webinar, arts) and the portal itself stay. Payment / sign-in returns are left alone. */
var OLDPG={home:'/',progs:'/study/',unis:'/universities/',schol:'/scholarships/',about:'/about/',team:'/team/',careers:'/careers/',fairs:'/fairs/',privacy:'/privacy/',terms:'/terms/',legal:'/privacy/',agreement:'/agreement/'};
var OLDSKIP=/[?&](classic|payment|payment_id|receipt_id|whop|paystack|reference|trxref|reset|token_hash|code|error|error_description)=/;
if(OLDSKIP.test(location.search))document.documentElement.classList.add('oc-classic');
function oldSigned(){try{for(var i=0;i<localStorage.length;i++){if(/^sb-.*-auth-token$/.test(localStorage.key(i)))return true}}catch(e){}return false}
function oldTarget(){var H=document.documentElement;if(H.classList.contains('ox-on')||H.classList.contains('ox-restoring'))return null;
 /* the contact window (/app/#contact, opened from every page's Contact link) is not an old page: let it open (owner, 10 Dec) */
 if(/^#contact\b/.test(location.hash)||H.classList.contains('ct-open')||document.getElementById('oc-ct'))return null;
 if(/^#(apply|job|role)-/.test(location.hash))return null;
 var pt=document.getElementById('portal');if(pt&&pt.classList.contains('on')&&getComputedStyle(pt).display!=='none')return null;
 var pg=document.querySelector('.page.on');var id=pg?pg.id.replace(/^pg-/,''):'home';return OLDPG[id]||null}
/* signed-in people pass through the old home page for a moment while their portal starts: wait, and only act if they are really left there */
function oldOut(){try{if(OLDSKIP.test(location.search)||window.__ocOldGone)return;var u=oldTarget();if(!u)return;
 if(oldSigned()){clearTimeout(window.__ocOldT);window.__ocOldT=setTimeout(function(){var v=oldTarget();if(v&&!window.__ocOldGone){window.__ocOldGone=1;location.replace(oldBack(v))}},4000);return}
 /* an address nobody knows (/app/#anything) opens the assessment, not the homepage; a job opens its own page */
 if(u==='/'&&/^#[\w-]/.test(location.hash)&&!/^#(home|login|signup|roles|(student|partner|team)(-|$)|contact|x\/|access_token|error|(apply|job|role)-)/i.test(location.hash)&&typeof window.go==='function'){try{history.replaceState(null,'',location.pathname+location.search+'#start');window.go('start');return}catch(e){}}
 window.__ocOldGone=1;location.replace(oldBack(u))}catch(e){}}
function oldBack(u){try{if(u!=='/')return u;var r=document.referrer?new URL(document.referrer):null;if(r&&r.origin===location.origin&&!/^\/app\//.test(r.pathname))return r.pathname+r.search}catch(e){}return u}
(function wrapGo(){if(typeof window.go!=='function')return setTimeout(wrapGo,40);if(window.go.__oc)return;var g=window.go;
 /* a tap on a link to an old page (the logo in the quiz, for one) goes straight to the new page, also for someone who is signed in: the old
    page is never opened first (owner, 23 Dec) */
 /* the router itself passes through 'home' (second argument true) on its way to sign-in, sign-up or a portal link: that is not a tap on an old page.
    Before 23 Dec somebody who went from the start page to #login/student was thrown out to the homepage */
 var w=function(p,quiet){var H=document.documentElement,u=typeof p==='string'&&!(quiet===true&&/^#(login|signup|partner|join|roles|student|team)\b/.test(location.hash))&&OLDPG[p];
  if(u&&!OLDSKIP.test(location.search)&&!H.classList.contains('ox-on')&&!H.classList.contains('ox-restoring')&&document.querySelector('.page.on')&&!document.querySelector('#portal.on')&&!/^#x\//.test(location.hash)&&Date.now()-w.t0>1500){if(!window.__ocOldGone){window.__ocOldGone=1;setTimeout(function(){window.__ocOldGone=0},3000);location.href=u}return}
  var r=g.apply(this,arguments);setTimeout(oldOut,0);return r};w.t0=Date.now();w.__oc=1;window.go=w})();
(function watchPages(){var ps=document.querySelectorAll('.page');if(!ps.length)return setTimeout(watchPages,60);
 var mo=new MutationObserver(function(){setTimeout(oldOut,0)});ps.forEach(function(x){mo.observe(x,{attributes:true,attributeFilter:['class']})});
 var pt=document.getElementById('portal');if(pt)mo.observe(pt,{attributes:true,attributeFilter:['class','style']});
 window.addEventListener('popstate',function(){setTimeout(oldOut,50)});window.addEventListener('hashchange',function(){setTimeout(oldOut,50)});
 setTimeout(oldOut,0)})();

document.addEventListener('focusin',function(e){if(e.target&&e.target.closest&&e.target.closest('#acard'))document.documentElement.classList.add('oc-bub-f')},true);
document.addEventListener('focusout',function(e){if(e.target&&e.target.closest&&e.target.closest('#acard'))setTimeout(function(){var f=document.activeElement;if(!f||!f.closest||!f.closest('#acard'))document.documentElement.classList.remove('oc-bub-f')},60)},true);
setInterval(signTick,250);signTick();setInterval(function(){try{splHook();splPaint();splCover();agrTick();wsxDress()}catch(e){}},200);
/* One tap (24 Dec 2026, owner: "Show it on our payment page"): a student who paid before sees one button above the form and pays without typing again.
   Its own handle, and no own colours or radius, or the button always asks for the details again. No button for this person: no empty space.
   Not for partners: they never see the payment company's name. */
window.orbFast=function(box,o){var old=document.getElementById('wsx-1t');if(old)old.remove();if(window.__orbFastH){try{window.__orbFastH.destroy()}catch(e){}window.__orbFastH=null}
 var so=SG.o||{};if(so.kind==='partner'||(window.OX&&OX.role==='partner')||!box||!box.parentNode||!window.WhopElements)return;
 var b=document.createElement('div');b.id='wsx-1t';b.className='wsx-1t';b.innerHTML='<div><div id="wsx-1tb"></div></div>';box.parentNode.insertBefore(b,box);function off(){b.remove()}
 try{var ap={theme:{appearance:document.documentElement.getAttribute('data-theme')==='light'?'light':'dark'}},c=Object.assign({},o,{appearance:ap});delete c.onLoadingChange;
  var h=window.__orbFastH=window.WhopElements({appearance:ap}).checkout.create(c);
  h.create('expressCheckout',{wallets:{applePay:'never',googlePay:'never',payPal:'never'},onReady:function(){var n=0;(function look(){if(!b.isConnected)return;var e=b.querySelector('iframe,button');if(e&&e.getBoundingClientRect().height>30)b.classList.add('on');else if(++n<40)setTimeout(look,150);else off()})()},onError:off}).mount('#wsx-1tb');
  setTimeout(function(){if(!b.classList.contains('on'))off()},15000)}catch(e){off()}};
/* the plain checkout: say "a month" where it repeats, never name the payment company to partners, and give the payment form our theme */
function wsxDress(){var w=document.getElementById('wsx');if(!w)return;var o=SG.o||{},pt=o.kind==='partner'||!!(window.OX&&OX.role==='partner');
 if(o.kind==='partner'){var pr=w.querySelector('.wsx-price');if(pr&&!pr.querySelector('small')&&/\d/.test(pr.textContent))pr.insertAdjacentHTML('beforeend','<small>'+E(o.per||'a month')+'</small>');[].forEach.call(w.querySelectorAll('.cx-note span,.wsx-trust span'),function(e){var t=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),n;while((n=t.nextNode()))if(/7-day refund/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/7-day refund/,'Stop any month')});}
 if(pt)[].forEach.call(w.querySelectorAll('.cx-note span,.wsx-fine,.wsx-done p,.wsx-done h3,.wsx-note'),function(e){if(!/Whop/.test(e.textContent))return;var t=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),n;while((n=t.nextNode()))n.nodeValue=n.nodeValue.replace(/Secure checkout by Whop, on this page\. Whop shows/,'Secure checkout on this page. You see').replace(/ by Whop/g,'').replace(/Whop is still/g,'Your bank is still').replace(/Whop confirms/g,'it is confirmed').replace(/Whop/g,'myORBUNI')});
 var W=window.WhopElements;if(typeof W==='function'&&!W.__th){var f=W,g=function(a){a=Object.assign({},a||{});if(!a.appearance&&document.getElementById('wsx'))a.appearance={theme:{appearance:document.documentElement.getAttribute('data-theme')==='light'?'light':'dark',accentColor:'blue',grayColor:'gray'},variables:{'--radius':'12px'}};return f.call(this,a)};Object.keys(f).forEach(function(k){try{g[k]=f[k]}catch(e){}});g.__th=1;window.WhopElements=g}}


/* Team portal wording (9 Dec, owner): locked tools say "Admin only" / "Ask an admin", not "Owner only". */
var OWN_RW=[[/\bOwner only\b/g,'Admin only'],[/\bAsk an owner\b/g,'Ask an admin'],[/\ban owner can open it\b/g,'an admin can open it'],[/\bOnly the owner can change these\b/g,'Only an admin can change these'],[/\bThe owner can change these too\b/g,'An admin can change these too']];
function ownFix(root){try{if(!root)return;if(root.nodeType===3){var t=root.nodeValue;if(!/wner/.test(t))return;var n=t;OWN_RW.forEach(function(r){n=n.replace(r[0],r[1])});if(n!==t)root.nodeValue=n;return}
 if(root.nodeType!==1||!/wner/.test(root.textContent||''))return;var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),x;while((x=w.nextNode()))ownFix(x)}catch(e){}}
try{new MutationObserver(function(ms){if(!document.documentElement.classList.contains('ox-on'))return;ms.forEach(function(m){if(m.type==='characterData')ownFix(m.target);else m.addedNodes.forEach(ownFix)})}).observe(document.documentElement,{childList:true,subtree:true,characterData:true})}catch(e){}


/* Continue with Google, on every sign-in door (22 Dec 2026, owner; it was students only). Above the normal email form, which stays.
   Partners and the team: the Google email must already be a partner or team account (or an open invite). Who someone is still comes from
   the server. A Google email nobody knows would become a new student by default, so at those two doors that empty account is taken back
   at once and the person is told which email to use. The button shows by itself while Google is switched on in Supabase Auth. */
var GG='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
var GQ={on:null,busy:false};
function gCli(){return window.sb||window.orbSB||(window.OX&&OX.sb&&OX.sb())||null}
function gCheck(){if(GQ.on!==null||GQ.busy)return;try{var c=sessionStorage.getItem('oc-gg');if(c){GQ.on=c==='1';return}}catch(e){}
 var k=gCli();if(!k||!k.supabaseUrl||!k.supabaseKey)return;GQ.busy=true;
 fetch(k.supabaseUrl+'/auth/v1/settings',{headers:{apikey:k.supabaseKey}}).then(function(r){return r.json()}).then(function(j){GQ.on=!!(j&&j.external&&j.external.google);try{sessionStorage.setItem('oc-gg',GQ.on?'1':'0')}catch(e){}}).catch(function(){GQ.on=false}).then(function(){GQ.busy=false})}
async function gGo(btn){var k=gCli();if(!k)return;try{swBuzz()}catch(e){}btn.classList.add('busy');btn.disabled=true;
 var door=(document.getElementById('acard')||btn).getAttribute('data-screen')||'student-in';if(door==='student-up')door='student-in';try{localStorage.setItem('orb-door',door);localStorage.setItem('oc-gdoor',door+'|'+Date.now())}catch(e){}
 try{localStorage.setItem('orb-last-active',String(Date.now()))}catch(e){} /* the 30-minute team clock starts now, not at the last visit */
 var r=await k.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/app/',queryParams:{prompt:'select_account'}}});
 if(r&&r.error){btn.classList.remove('busy');btn.disabled=false;gErr('Google sign-in did not open. Try again, or use your email below.')}}
function gTick(){var a=document.getElementById('acard');if(!a)return;var scr=a.getAttribute('data-screen');if(!/^(student-in|student-up|partner-in|team-in)$/.test(scr||''))return;gCheck();if(!GQ.on||a.querySelector('.oc-g'))return;
 var first=a.querySelector('.fld');if(!first)return;var w=document.createElement('div');w.className='oc-g';
 w.innerHTML='<button type="button" class="oc-g-b">'+GG+'<span>Continue with Google</span></button><div class="oc-g-or"><span>or use your email</span></div>';
 first.parentNode.insertBefore(w,first);w.querySelector('.oc-g-b').onclick=function(){gGo(this)}}
setInterval(gTick,300);
/* back from Google: the door has to match the account, exactly like the password form. The page may already be opening the portal by
   the time this file arrives, so it watches for the account instead of wrapping the opening. */
function gDoor(d,r){var ok={'student-in':/^student$/,'partner-in':/^(partner|admin|staff)$/,'team-in':/^(admin|staff)$/}[d];if(!ok||ok.test(r))return null;return r==='partner'?'That is a partner account. Use Partner sign-in, at the bottom of this screen.':r==='student'?'That is a student account. Use Student sign-in, at the bottom of this screen.':'That is a myORBUNI team account. Use Team sign-in, at the bottom of this screen.'}
function gErr(m){var a=document.getElementById('acard');if(!a)return;var o=a.querySelector('.err');if(o)o.remove();var d=document.createElement('div');d.className='err';d.setAttribute('role','alert');d.textContent=m;var b=a.querySelector('.oc-g');if(b)b.insertBefore(d,b.querySelector('.oc-g-or'));else{b=a.querySelector('.btn-w');if(b)b.parentNode.insertBefore(d,b.nextSibling);else a.appendChild(d)}}
function gBack(){var d=null;try{var m=(localStorage.getItem('oc-gdoor')||'').split('|');if(m[1]&&Date.now()-m[1]<15*60e3)d=m[0];else if(m[0])localStorage.removeItem('oc-gdoor')}catch(e){}if(!d)return;var n=0,iv=setInterval(async function(){
  var pr=null;try{pr=(typeof PROF!=='undefined'&&PROF)||(window.OX&&OX.prof&&OX.prof())||null}catch(e){}if(!pr||!pr.role){if(++n>400)clearInterval(iv);return}
  clearInterval(iv);try{localStorage.removeItem('oc-gdoor')}catch(e){}var bad=gDoor(d,pr.role);if(!bad)return;
  var H=document.documentElement,k=gCli(),em=pr.email||'this Google account';H.classList.add('oc-gwait');
  if(pr.role==='student'){var fresh=false;try{var q=await k.rpc('google_wrong_door');fresh=!!(q&&!q.error&&q.data===true)}catch(e){}
   if(fresh)bad=d==='team-in'?'There is no team account for '+em+'. Use the Google account your invite was sent to.':'There is no partner account for '+em+' yet. Use the email you applied with, or apply to become a partner.'}
  try{sessionStorage.setItem('oc-gsay',JSON.stringify([d,bad.replace(/\bOrbuni\b/g,'myORBUNI')]))}catch(e){}
  try{await k.auth.signOut({scope:'local'})}catch(e){}try{Object.keys(localStorage).filter(function(x){return /^sb-.*-auth-token/.test(x)}).forEach(function(x){localStorage.removeItem(x)})}catch(e){}
  history.replaceState(null,'','/app/#'+d);location.reload()},120)}
function gSay(){var s=null;try{s=JSON.parse(sessionStorage.getItem('oc-gsay')||'null')}catch(e){}if(!s)return;var n=0,iv=setInterval(function(){var a=document.getElementById('acard');if(!a||a.getAttribute('data-screen')!==s[0]||!document.documentElement.classList.contains('oc-bub-on')){if(++n>150)clearInterval(iv);return}
  clearInterval(iv);try{sessionStorage.removeItem('oc-gsay')}catch(e){}setTimeout(function(){biForm();setTimeout(function(){gErr(s[1])},520)},650)},100)}
gBack();gSay();


/* Peak-end rule (9 Dec, owner's reels): the big moments end on a high: a short confetti burst from the green check.
   Only for payments, signing, submitting an application and reserving a room; never for small saves. */
var PEAK_RE=/\b(paid|payment (received|done|confirmed)|you'?re paid|signed|agreement (signed|done)|application (sent|submitted)|submitted to|reserved|room (is )?(yours|reserved)|offer accepted)\b/i;
function ocConfetti(from){try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;var r=from&&from.getBoundingClientRect?from.getBoundingClientRect():null;
 var cx=r?r.left+r.width/2:innerWidth/2,cy=r?r.top+r.height/2:innerHeight*.28;var C=['#f5b83d','#ffd27a','#34c759','#5ac8fa','#ffffff','#1f3a6e','#ff7a59'];
 var box=document.createElement('div');box.className='oc-cf';document.body.appendChild(box);
 for(var i=0;i<34;i++){var d=document.createElement('i');var w=4+Math.random()*5,h=w*(Math.random()<.5?1:2.2);d.style.cssText='left:'+cx+'px;top:'+cy+'px;width:'+w+'px;height:'+h+'px;background:'+C[i%C.length]+';border-radius:'+(Math.random()<.35?'50%':'2px');box.appendChild(d);
  var a=Math.random()*Math.PI*2,v=90+Math.random()*170,dx=Math.cos(a)*v,dy=Math.sin(a)*v*.7-60,rot=(Math.random()*720-360);
  d.animate([{transform:'translate(-50%,-50%) scale(.4) rotate(0deg)',opacity:1},{transform:'translate(calc(-50% + '+dx*.75+'px),calc(-50% + '+dy*.75+'px)) scale(1) rotate('+rot*.6+'deg)',opacity:1,offset:.45},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+(dy+170)+'px)) scale(.9) rotate('+rot+'deg)',opacity:0}],{duration:1100+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'})}
 setTimeout(function(){box.remove()},1800)}catch(e){}}
window.ocConfetti=ocConfetti;

})();
/* ---------- Sign-in that you feel (18 Dec 2026, owner: "no one feels they have signed in", "forgot password still shows the password",
   "security check problem sometimes"). Layered on the existing sign-in; no auth rules change.
   1) The anti-bot check (Turnstile) loads as soon as a sign-in screen opens, and if it fails it quietly tries once more instead of
      showing "Security check problem ... send this to Orbuni".
   2) The moment the password is accepted, a full-screen "You're in" plays (ring, tick, haptic, name) and hands over to the portal.
   3) "Forgot password?" opens its own screen (no password box): email, Send reset link, then "Check your inbox" with Open Gmail,
      Resend after 30 s and Back to sign in. */
(function(){if(window.__ocSign2)return;window.__ocSign2=1;var D=document,H=D.documentElement;
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function buzz(k){try{swBuzz(k)}catch(e){try{navigator.vibrate&&navigator.vibrate(k==='ok'?[12,50,20]:10)}catch(_){}}}
 function card(){return D.getElementById('acard')}
 function cli(){return window.sb||window.orbSB||(window.OX&&OX.sb&&OX.sb())||null}
 function scr(){var a=card();return a?a.getAttribute('data-screen')||'':''}
 function door(){var s=scr()||String(window.AUTH||'');return /^partner/.test(s)?'partner':/^team/.test(s)?'team':'student'}
 /* 1) Turnstile: the page's own check lives inside its script, so: load Cloudflare's script early (the page then finds it ready),
    keep a small checker of our own for the reset screen, and turn the scary toast into a calm line */
 var TSK='0x4AAAAAAFNbmzAXnqscu6Df',TSP=null;
 function tsReady(){if(window.turnstile){tsTake();return Promise.resolve(window.turnstile)}if(TSP)return TSP;
  TSP=new Promise(function(ok,no){var s=D.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;
   s.onload=function(){var n=0,t=setInterval(function(){if(window.turnstile){clearInterval(t);tsTake();ok(window.turnstile)}else if(++n>60){clearInterval(t);no(new Error('ts'))}},50)};s.onerror=function(){TSP=null;no(new Error('ts'))};D.head.appendChild(s)});return TSP}
 var warm=0;setInterval(function(){if(warm||!/-in$|-up$|^forgot$/.test(scr()))return;warm=1;tsReady().catch(function(){warm=0})},400);
 /* 22 Dec 2026: the check could ask for a tap while it was drawn off the screen, so it never finished, the request left without it and the
    server refused it: people could not sign up, sign in or reset. Now: the box is always inside the form, with a line that says what to do
    and no hurry; a hiccup is retried; a check finished late still counts; and if a phone really cannot do it, the screen says so and points at Google. */
 var TK={tok:'',at:0,used:'',open:0};
 function tsNote(on,el){var a=card(),n=D.getElementById('oc-tsn');TK.open=on?Date.now():0;if(!on){if(n)n.remove();return}if(n)return;
  n=D.createElement('p');n.id='oc-tsn';n.setAttribute('role','status');n.textContent='One quick check: tick the box below.';if(el&&el.parentNode){el.parentNode.insertBefore(n,el);buzz('bad');setTimeout(function(){try{n.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}},60)}}
 function tsWrap(T){if(!T||T.__oc||typeof T.render!=='function')return T;var R=T.render.bind(T),W=function(el,o){if(!o||o.sitekey!==TSK)return R(el,o);var n=Object.assign({},o),bad=0,got=0,live=0,big=o.appearance==='always',id,id2=null,tm=0,host=function(){return typeof el==='string'?D.querySelector(el):el};
   /* the quiet check fails or says nothing for 7 seconds: put a box in the same place that you can see and tick */
   function grow(){if(big||got||live)return;var h=host();if(!h||!h.isConnected)return;big=1;clearTimeout(tm);try{T0.remove(id)}catch(e){}h.classList.add('oc-tsg');tsNote(1,h);try{id2=R(h,Object.assign({},n,{appearance:'always',execution:'render',size:'flexible',theme:'auto'}))}catch(e){tsNote(0)}}
   n.retry='auto';n['retry-interval']=1500;n['refresh-expired']='auto';
   n.callback=function(t){got=1;clearTimeout(tm);TK.tok=t;TK.at=Date.now();tsNote(0);o.callback&&o.callback(t)};
   n['before-interactive-callback']=function(){live=1;tsNote(1,host())};
   n['error-callback']=function(c){TK.err=String(c||'');if(!big){setTimeout(grow,0);return true}if(bad++<3)return true;tsNote(0);return o['error-callback']?o['error-callback'](c):true};id=R(el,n);if(!big)tm=setTimeout(grow,7000);return id},T0=T;
  try{T.render=W;T.__oc=1;if(T.render===W)return T}catch(e){}var P=Object.create(T);P.render=W;P.__oc=1;return P}
 /* never define window.turnstile ourselves: Cloudflare's script asks '"turnstile" in window' first and, if the name is there, thinks it is already
    loaded and never starts (22 Dec, 15:16-16:10: nobody could sign in with a password). So the real one is wrapped the moment it has arrived. */
 function tsTake(){var T=window.turnstile;if(!T||T.__oc)return;var w=tsWrap(T);if(w!==T)try{window.turnstile=w}catch(e){}}
 D.addEventListener('load',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&/challenges\.cloudflare\.com/.test(t.src||''))tsTake()},true);
 (function look(n){tsTake();if(n<2400&&!(window.turnstile&&window.turnstile.__oc))setTimeout(look,n<100?50:250,n+1)})(0);
 function tsFresh(){return TK.tok&&TK.tok!==TK.used&&Date.now()-TK.at<240000?TK.tok:''}
 async function capOnce(show){var T=await Promise.race([tsReady(),new Promise(function(ok,no){setTimeout(function(){no(new Error('ts'))},9000)})]);return await new Promise(function(ok){var a=card(),b=a&&a.offsetParent!==null&&a.querySelector('.btn-p,.oc-fp-go'),box=D.createElement('div');box.className='oc-ts';if(b)b.parentNode.insertBefore(box,b.nextSibling);else{box.classList.add('fl');D.body.appendChild(box)}
  var id,t0=Date.now(),fin=0,done=function(v){if(fin)return;fin=1;clearInterval(iv);tsNote(0);setTimeout(function(){try{T.remove(id)}catch(e){}box.remove()},v?500:0);ok(v||'')},iv=setInterval(function(){var d=Date.now()-t0;if(!box.isConnected||d>(TK.open||show?120000:14000))done('')},400),er=0;if(show){box.classList.add('sh');tsNote(1,box)}
  try{id=T.render(box,{sitekey:TSK,appearance:show?'always':'interaction-only',theme:'auto',size:'flexible',callback:done,'error-callback':function(){if(!show||++er>3)done('');return true},'unsupported-callback':function(){done('')}})}catch(e){done('')}})}
 async function cap(){var t=tsFresh();if(t)return t;
  for(var w=0;TK.open&&w<240&&D.getElementById('oc-tsn');w++){await new Promise(function(r){setTimeout(r,500)});if((t=tsFresh()))return t}   /* the page's own box is still waiting for a tick */
  for(var k=0;k<2;k++){try{t=await capOnce(k===1);if(t)return t}catch(e){TSP=null}}return ''}
 /* a sign-in page left open (or an app on the home screen) can be hours old and miss a fix. It asks which release is live and, if it is behind,
    loads the new one by itself: when it opens, when you come back to it, and before it ever says that the check failed. What you typed as your
    email is kept, never the password. */
 var REL=(function(){try{var x=D.querySelector('script[src*="/assets/claude/x/student.js"]');return (/[?&]v=([0-9a-f]{8}r)/.exec(x&&x.src||'')||[])[1]||''}catch(e){return ''}})(),RL=0;
 async function stale(){if(!REL||!/^https?:/.test(location.protocol))return false;try{var c=new AbortController(),t=setTimeout(function(){c.abort()},4000),r=await fetch('/version.txt?t='+Date.now(),{cache:'no-store',signal:c.signal});clearTimeout(t);var v=(await r.text()).trim();return r.ok&&/^[0-9a-f]{8}r$/.test(v)&&v!==REL}catch(e){return false}}
 async function renew(){if(H.classList.contains('ox-on')||Date.now()-RL<20000)return false;RL=Date.now();if(!await stale())return false;try{if(sessionStorage.getItem('orb-renew')===REL)return false;sessionStorage.setItem('orb-renew',REL);var e=D.querySelector('#acard input[type=email]');if(e&&e.value)sessionStorage.setItem('orb-renew-em',e.value)}catch(x){}var u=new URL(location.href);u.searchParams.set('fresh',Date.now().toString(36));location.replace(u.pathname+u.search+u.hash);return true}
 setTimeout(renew,1500);D.addEventListener('visibilitychange',function(){if(!D.hidden)renew()});addEventListener('pageshow',function(e){if(e.persisted)renew()});
 (function back(n){var em='';try{em=sessionStorage.getItem('orb-renew-em')||''}catch(e){}if(!em||n>60)return;var i=D.querySelector('#acard input[type=email]');if(!i)return setTimeout(function(){back(n+1)},250);if(!i.value)i.value=em;try{sessionStorage.removeItem('orb-renew-em')}catch(e){}})(0);
 /* the check really cannot finish here (an in-app browser, a blocked network): say so, and point at the ways that work */
 function noCheck(){RL=0;renew();try{cli().from('client_errors').insert({page:'/app/',message:'robot check did not finish '+JSON.stringify({code:TK.err||'none',door:door(),script:!!window.turnstile,open:!!TK.open,rel:REL,wv:/(; wv\)|FBAN|FBAV|Instagram|WhatsApp)/.test(navigator.userAgent)}),source:'student.js robot check',line:0,ua:String(navigator.userAgent).slice(0,300)}).then(function(){},function(){})}catch(e){}var g=D.querySelector('#acard .oc-g-b'),m=g&&g.offsetParent?'The quick check did not finish on this phone. Tap Continue with Google above, or open myorbuni.com/app in Chrome or Safari and try again.':'The quick check did not finish on this phone. Open myorbuni.com/app in Chrome or Safari and try again, or message us on WhatsApp.';
  if(g&&g.offsetParent){g.classList.add('oc-pulse');setTimeout(function(){g.classList.remove('oc-pulse');try{g.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}},80);setTimeout(function(){g.classList.add('oc-pulse')},200);setTimeout(function(){g.classList.remove('oc-pulse')},5000)}
  return {data:{user:null,session:null},error:plain(m)}}
 (function hookCap(){var c=cli();if(!c||!c.auth||!c.auth.signInWithPassword)return setTimeout(hookCap,120);if(c.auth.__ocCap)return;c.auth.__ocCap=1;
  var bad=function(r){return !!(r&&r.error&&/captcha/i.test((r.error.code||'')+' '+(r.error.message||'')))};
  function wrap(name,read){var o=c.auth[name].bind(c.auth);c.auth[name]=async function(x,y){var q=read(x,y),opt=q[0],args=q[1];if(!opt.captchaToken)opt.captchaToken=await cap();
    if(!opt.captchaToken)delete opt.captchaToken;TK.used=opt.captchaToken||'';var r=await o.apply(null,args);if(bad(r)&&!opt.captchaToken)return noCheck();
    if(bad(r)){TK.tok='';opt.captchaToken=await cap();if(!opt.captchaToken)return noCheck();TK.used=opt.captchaToken;r=await o.apply(null,args);if(bad(r))return noCheck()}
    if(name==='signInWithPassword'&&r&&r.error&&/invalid login|invalid_credentials/i.test((r.error.code||'')+' '+(r.error.message||'')))offerReset(x&&x.email);return r}}
  var one=function(x){x=x||{};x.options=x.options||{};return [x.options,[x]]};
  wrap('signInWithPassword',one);wrap('signUp',one);wrap('resetPasswordForEmail',function(e,opt){opt=opt||{};return [opt,[e,opt]]});
 })();
 /* wrong password: the way out is right under the message, with the email already filled in */
 function offerReset(em){var n=0,iv=setInterval(function(){var a=card(),e=a&&a.querySelector('.err');if(++n>60)return clearInterval(iv);if(!e||!/-in$/.test(scr()))return;clearInterval(iv);if(a.querySelector('.oc-lnk'))return;
  var b=D.createElement('button');b.type='button';b.className='oc-lnk';b.textContent='Send me a link to set a new password';b.onclick=function(){buzz();FP.prev=scr();fpForm(em||'');setTimeout(function(){var g=D.querySelector('#acard .oc-fp-go');g&&g.click()},120)};e.parentNode.insertBefore(b,e.nextSibling)},80)}
 (function calmToast(){var t=D.getElementById('toast');if(!t)return setTimeout(calmToast,300);new MutationObserver(function(){var x=t.textContent||'';if(/security check (problem|timed out)/i.test(x)){t.className='toast';t.textContent=''}}).observe(t,{childList:true,characterData:true,subtree:true})})();
 /* 2) "You're in" */
 var OK={on:0};
 function welcome(name){if(OK.on||H.classList.contains('ox-on'))return;OK.on=1;var t0=Date.now(),who=door();
  var o=D.createElement('div');o.id='oc-in';o.setAttribute('role','status');o.setAttribute('aria-live','polite');
  o.innerHTML='<div class="oc-in-c"><div class="oc-in-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="t" cx="60" cy="60" r="52"/><circle class="r" cx="60" cy="60" r="52"/><path class="k" d="M40 61.5l13.5 13.5L81 47"/></svg></div>'
   +'<b class="oc-in-h">You\u2019re in</b><span class="oc-in-n">'+(name?'Welcome back, '+esc(name):'Welcome back')+'</span>'
   +'<small class="oc-in-s">Opening your '+(who==='partner'?'partner portal':who==='team'?'team workspace':'portal')+'\u2026</small><i class="oc-in-bar"><i></i></i></div>';
  H.classList.add('oc-in-on');D.body.appendChild(o);requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add('on')})});setTimeout(function(){buzz('ok')},420);
  var done=function(){if(!o.parentNode)return;o.classList.add('out');setTimeout(function(){o.remove();OK.on=0;H.classList.remove('oc-in-on')},600)};
  var nmEl=o.querySelector('.oc-in-n');var iv=setInterval(function(){if(!name){var n2=nameNow();if(n2){name=n2;nmEl.textContent='Welcome back, '+n2}}var ready=H.classList.contains('ox-on')&&!H.classList.contains('ox-restoring'),dt=Date.now()-t0;if((ready&&dt>1500)||dt>9000){clearInterval(iv);done()}},120)}
 function nameNow(){try{var p=(window.OX&&OX.prof&&OX.prof())||window.PROFILE||{};return p.first_name||''}catch(e){return ''}}
 (function hookAuth(){var c=cli();if(!c||!c.auth||!c.auth.onAuthStateChange)return setTimeout(hookAuth,120);
  c.auth.onAuthStateChange(function(ev,s){if(ev!=='SIGNED_IN'||!/-in$/.test(scr())||Date.now()-(OK.tap||0)>45000)return;try{window.__ofxPlay&&window.__ofxPlay(true)}catch(e){}buzz('ok');soon()})})();
 /* an older greeting made everybody wait before the portal could even start to load; our own opening already plays. Only a brand-new account still gets it */
 (function greet(){var g=window.orbGreet;if(typeof g!=='function')return setTimeout(greet,60);if(g.__q)return;window.orbGreet=function(p,fresh){return fresh||!document.getElementById('ofx')?g.apply(this,arguments):Promise.resolve()};window.orbGreet.__q=1})();
 /* the new portal looked only every 0.3 s whether somebody had signed in (23 Dec 2026, owner: sign-in is super slow): now it opens the moment the account is known */
 function soon(){var t0=Date.now(),iv=setInterval(function(){if(H.classList.contains('ox-on')||Date.now()-t0>9000)return clearInterval(iv);try{var r=D.querySelector('#sh-admin.on')?'team':D.querySelector('#sh-partner.on')?'partner':D.querySelector('#sh-student.on')?'student':null,m=window.OX&&OX.me&&OX.me();
  if(r&&m&&!OX.el&&(window.ORB_X||{})[r]&&OX.roles&&OX.roles[r]&&OX.mountedFor!==m.id+r&&(!OX.prof||OX.prof())){clearInterval(iv);OX.mountedFor=m.id+r;OX.mount(r)}}catch(e){clearInterval(iv)}},25)}
 /* 18 Dec: the 'You're in' overlay is switched off (owner prefers the original openings: X for the team, Threads for partners, the student one) */
 /* the Sign in button shows it is working, and shakes on a wrong password (the existing code already writes the reason) */
 D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#acard button');if(!b||!/^sign in$/i.test((b.textContent||'').trim()))return;OK.tap=Date.now();b.classList.add('oc-going');setTimeout(function(){b.classList.remove('oc-going')},12000)},true);
 setInterval(function(){var a=card();if(!a)return;var b=a.querySelector('button.oc-going');if(b&&(a.querySelector('.err')||!b.disabled&&!/…|\.\.\./.test(b.textContent)))b.classList.remove('oc-going')},300);
 /* 4) Changing a password (21 Dec 2026). The server only accepts a new password together with the current one, and no screen asked
    for it, so every save failed with "try again in a moment" and people with a temporary password were stuck. Now, on every
    screen: when the server wants the current password we ask for it in one small window and finish the save. After a new password
    is saved the "temporary password" mark is cleared too, also when it was set from an emailed link. */
 function needCur(e){return !!e&&(/current_password/.test(e.code||e.error_code||'')||/current password/i.test(e.message||''))}
 function askCur(err){return new Promise(function(done){var o=D.getElementById('oc-cur');if(o)o.remove();
  o=D.createElement('div');o.id='oc-cur';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','oc-cur-t');
  o.innerHTML='<div class="oc-cur-bg"></div><form class="oc-cur-c" novalidate><h2 id="oc-cur-t">Your current password</h2><p>To keep your account safe, type the password you signed in with. If we gave you a temporary one, use that.</p>'
   +'<div class="oc-cur-f"><input type="password" autocomplete="current-password" aria-label="Current password" placeholder="Current password"><button type="button" class="oc-cur-eye">Show</button></div>'
   +'<div class="oc-cur-e" role="alert">'+esc(err||'')+'</div><button type="submit" class="oc-cur-go">Save new password</button>'
   +'<div class="oc-cur-l"><button type="button" class="oc-cur-mail">I don\u2019t remember it</button><button type="button" class="oc-cur-x">Cancel</button></div></form>';
  D.body.appendChild(o);var i=o.querySelector('input'),f=o.querySelector('form');requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add('on')})});setTimeout(function(){i.focus()},120);
  if(err){f.classList.add('oc-shake');buzz('bad')}
  function end(v){D.removeEventListener('keydown',key,true);if(v&&v.pw){o.querySelector('.oc-cur-go').textContent='Saving\u2026';o.querySelector('.oc-cur-go').disabled=true}else{o.classList.remove('on');setTimeout(function(){o.remove()},240)}done(v)}
  function key(e){if(e.key==='Escape'){e.preventDefault();end(null)}}D.addEventListener('keydown',key,true);
  o.querySelector('.oc-cur-eye').onclick=function(){var h=i.type==='password';i.type=h?'text':'password';this.textContent=h?'Hide':'Show';i.focus()};
  o.querySelector('.oc-cur-x').onclick=o.querySelector('.oc-cur-bg').onclick=function(){end(null)};
  o.querySelector('.oc-cur-mail').onclick=function(){end({mail:1})};
  f.onsubmit=function(e){e.preventDefault();if(!i.value){f.classList.remove('oc-shake');void f.offsetWidth;f.classList.add('oc-shake');i.focus();return}end({pw:i.value})}})}
 function curGone(){var o=D.getElementById('oc-cur');if(o){o.classList.remove('on');setTimeout(function(){o.remove()},240)}}
 function plain(m){say(m);return {message:m,__plain:1}}
 (function hookPw(){var c=cli();if(!c||!c.auth||!c.auth.updateUser)return setTimeout(hookPw,150);if(c.auth.__ocPw)return;c.auth.__ocPw=1;
  var orig=c.auth.updateUser.bind(c.auth);
  c.auth.updateUser=async function(a,opt){var r=await orig(a,opt);if(!a||!a.password)return r;var tries=0,err='';
   while(r&&needCur(r.error)&&tries++<5){var v=await askCur(err);
    if(!v)return {data:{user:null},error:plain('Your password has not been changed.')};
    if(v.mail){var em='';try{em=(await c.auth.getUser()).data.user.email}catch(e){}
     try{var m=await c.auth.resetPasswordForEmail(em,{redirectTo:location.origin+'/app/?reset=1'});if(m&&m.error)throw m.error;return {data:{user:null},error:plain('We sent a link to '+em+'. Open it to choose your new password.')}}
     catch(e){return {data:{user:null},error:plain('We couldn\u2019t send the link just now. Please try again in a minute.')}}}
    r=await orig(Object.assign({},a,{current_password:v.pw}),opt);err='That isn\u2019t your current password. Try again.';
    if(r&&r.error&&!needCur(r.error)&&/invalid|incorrect|mismatch|does not match/i.test((r.error.code||'')+' '+(r.error.message||'')))r={data:r.data,error:{code:'current_password_required',message:'current password'}}}
   curGone();
   if(r&&r.error){if(needCur(r.error))r.error=plain('That was not your current password. Please try again.');
    else if(/same_password|different from the old/i.test((r.error.code||'')+' '+(r.error.message||'')))r.error=plain('That is the password you already have. Choose a new one.')}
   else{try{await c.rpc('clear_password_flag')}catch(e){}}
   return r}})();
 /* the page's own code turns any sentence it does not know into "try again in a moment": put ours back when that happens */
 function say(m){var t0=Date.now(),iv=setInterval(function(){var a=card(),e=a&&a.querySelector('.err');if(e&&/could not finish that/i.test(e.textContent)){e.textContent=m;clearInterval(iv)}else if(Date.now()-t0>4000)clearInterval(iv)},30)}
 /* the first-password screen: plain words, nothing over the title, and a way out */
 setInterval(function(){var a=card(),on=!!(a&&D.getElementById('fp1'));if(!on){if(H.classList.contains('oc-fpw'))H.classList.remove('oc-fpw');return}
  H.classList.add('oc-fpw');if(a.querySelector('.oc-fpw-out'))return;a.setAttribute('data-screen','first-pw');
  var sub=a.querySelector('.sub');if(sub)sub.textContent='You signed in with a temporary password. Choose one only you know, then you\u2019re in.';
  [].forEach.call(a.querySelectorAll('p'),function(p){if(/two-factor/i.test(p.textContent))p.textContent='Use a password you don\u2019t use anywhere else.'});
  var b=D.createElement('button');b.type='button';b.className='oc-fpw-out';b.textContent='Sign out';b.onclick=async function(){try{await cli().auth.signOut()}catch(e){}location.href='/'};a.appendChild(b);
  try{D.getElementById('auth').scrollTop=0;scrollTo(0,0)}catch(e){}},120);
 /* 3) Forgot password: its own screen */
 var FP={prev:'student-in',t:null};
 var IC={lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
  mail:'<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect class="m1" x="6" y="11" width="36" height="26" rx="5"/><path class="m2" d="M8 14l16 12 16-12"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'};
 function fpForm(addr,err){var a=card();if(!a)return;a.setAttribute('data-screen','forgot');
  a.innerHTML='<button type="button" class="oc-fp-back">'+IC.back+'<span>Back to sign in</span></button>'
   +'<div class="oc-fp"><span class="oc-fp-ic">'+IC.lock+'</span><h2>Reset your password</h2><p>Type the email you sign in with. We\u2019ll email you a link to choose a new password.</p>'
   +'<div class="fld"><label for="oc-fp-e">Email</label><input id="oc-fp-e" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="you@email.com" value="'+esc(addr||'')+'"></div>'
   +(err?'<div class="err oc-err">'+esc(err)+'</div>':'')
   +'<button type="button" class="btn btn-p btn-w oc-fp-go">Send reset link</button><p class="oc-fp-note">The link works once and expires after an hour.</p></div>';
  a.querySelector('.oc-fp-back').onclick=function(){buzz();try{setAuth(FP.prev)}catch(e){}};
  var inp=a.querySelector('#oc-fp-e'),go=a.querySelector('.oc-fp-go');setTimeout(function(){if(!addr)inp.focus()},350);
  inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go.click()}};
  go.onclick=async function(){var v=inp.value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){a.classList.remove('oc-shake');void a.offsetWidth;a.classList.add('oc-shake');buzz('bad');inp.focus();return}
   go.disabled=true;go.classList.add('oc-going');go.textContent='Sending\u2026';
   try{var r=await cli().auth.resetPasswordForEmail(v,{redirectTo:location.origin+'/app/?reset=1'});if(r&&r.error)throw r.error;buzz('ok');fpSent(v)}
   catch(e){var m='';if(e&&e.__plain)return fpForm(v,e.message);try{m=typeof authFriendly==='function'?authFriendly(e):(e&&e.message)}catch(_){m=(e&&e.message)||''}fpForm(v,m||'That didn\u2019t send. Try again in a minute.')}}}
 function fpSent(v){var a=card();if(!a)return;var gm=/@(gmail|googlemail)\./i.test(v),ol=/@(outlook|hotmail|live|msn)\./i.test(v),ya=/@yahoo\./i.test(v);
  a.innerHTML='<div class="oc-fp oc-fp-done"><span class="oc-fp-mail">'+IC.mail+'</span><h2>Check your inbox</h2><p>We sent a reset link to <b>'+esc(v)+'</b>. Open it on this phone and choose your new password.</p>'
   +(gm||ol||ya?'<a class="btn btn-p btn-w" href="'+(gm?'https://mail.google.com/':ol?'https://outlook.live.com/mail/':'https://mail.yahoo.com/')+'" target="_blank" rel="noopener">Open '+(gm?'Gmail':ol?'Outlook':'Yahoo Mail')+'</a>':'')
   +'<button type="button" class="btn btn-w oc-fp-again" disabled>Resend in 30s</button><button type="button" class="oc-fp-link">Back to sign in</button>'
   +'<p class="oc-fp-note">Not there? Check Spam or Promotions. The email comes from myORBUNI.</p></div>';
  a.querySelector('.oc-fp-link').onclick=function(){buzz();try{setAuth(FP.prev)}catch(e){}};
  var ag=a.querySelector('.oc-fp-again'),n=30;clearInterval(FP.t);FP.t=setInterval(function(){n--;if(!ag.isConnected)return clearInterval(FP.t);if(n<=0){clearInterval(FP.t);ag.disabled=false;ag.textContent='Resend the link'}else ag.textContent='Resend in '+n+'s'},1000);
  ag.onclick=function(){fpForm(v)}}
 (function wrapForgot(){if(typeof window.orbForgot!=='function')return setTimeout(wrapForgot,80);if(window.orbForgot.__s2)return;
  var w=function(ev){try{ev&&ev.preventDefault&&ev.preventDefault()}catch(e){}var a=card(),em=a&&a.querySelector('input[type=email]');var s=scr();FP.prev=/-in$/.test(s)?s:'student-in';buzz();fpForm(em?em.value.trim():'')};w.__s2=1;window.orbForgot=w})();
})();

/* ---------- Get the app (18 Dec 2026, owner): everyone signed in is shown, once every few days until they do it, how to add
   myORBUNI to their home screen: iPhone (Safari Share > Add to Home Screen), Android / laptop Chrome (one-tap Install when the
   browser offers it, otherwise the menu). Never shown inside the installed app. Replay from the You page or OXAPP.open(). */
(function(){if(window.__ocApp)return;window.__ocApp=1;var D=document,H=D.documentElement,PROMPT=null;
 addEventListener('beforeinstallprompt',function(e){e.preventDefault();PROMPT=e});
 function standalone(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}}
 function ua(){return navigator.userAgent||''}
 function ios(){return /iphone|ipad|ipod/i.test(ua())||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
 function iosOther(){return ios()&&/CriOS|FxiOS|EdgiOS|OPiOS|GSA|Instagram|FBAN|FBAV/i.test(ua())}
 function android(){return /android/i.test(ua())}
 function prompt(){return PROMPT||(window.OLP&&window.OLP.prompt)||null}
 var SH='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  PL='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  DOTS='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  DL='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';
  /* 22 Dec (owner: "show them the process of downloading, to be easier"): a small phone on the screen does it first, step by step; the lines
     below follow along, and a tap on a line shows that step again. */
 function steps(){
  if(iosOther())return [['Copy the link','This app cannot add myORBUNI to your home screen. Safari can.','copy'],['Open <b>Safari</b> and paste it','Then sign in and come back to this guide.','safari'],['Tap <b>Share</b>, then <b>Add to Home Screen</b>','myORBUNI appears on your home screen like any app.','add']];
  if(ios())return [['Tap <b>Share</b>','The square with an arrow, at the bottom of Safari. On newer iPhones tap <b>\u2022\u2022\u2022</b> first.','share'],['Tap <b>Add to Home Screen</b>','Scroll down a little to find it, then tap <b>Add</b>.','add'],['Open <b>myORBUNI</b> from your home screen','Sign in there once. After that it stays signed in.','home']];
  if(android())return [['Tap the <b>three dots</b>','At the top right of Chrome.','dots'],['Tap <b>Install app</b>','Or <b>Add to Home screen</b> on some phones, then <b>Install</b>.','menu'],['Open <b>myORBUNI</b> from your home screen','It opens like any other app.','home']];
  return null}
 function lap(){return [['Click the <b>install icon</b>','At the right of the address bar in Chrome or Edge.',DL],['Or open the <b>menu</b>','Then <b>Cast, save and share</b> \u203a <b>Install page as app</b>.',DOTS],['Pin it','Pin myORBUNI to your taskbar or dock so it is one click away.',PL]]}
 function phone(and){var ap='<i></i><i></i><i></i><i></i><i></i><i class="me"><img src="/apple-touch-icon.png?v=3" alt=""><u>myORBUNI</u></i><i></i><i></i>';
  return '<div class="gd'+(and?' and':'')+'" aria-hidden="true"><div class="gd-ph"><div class="gd-pg"><b></b><span></span><span></span><em></em><em></em></div>'
   +(and?'<div class="gd-top"><q></q><s class="gd-hot">'+DOTS+'</s></div><div class="gd-mn"><span></span><span></span><span class="gd-row">'+DL+'Install app</span><span></span></div>'
        :'<div class="gd-bar"><q></q><q></q><s class="gd-hot">'+SH+'</s><q></q><q></q></div><div class="gd-sh"><span></span><span></span><span class="gd-row">'+PL+'Add to Home Screen</span><span></span></div>')
   +'<div class="gd-hm">'+ap+'</div><span class="gd-tap"></span></div></div>'}
 function done(){try{localStorage.setItem('oc-app-done','1')}catch(e){}mark()}
 addEventListener('appinstalled',function(){done();var o=D.getElementById('oc-app');if(o)o.remove()});
 function open(){if(D.getElementById('oc-app'))return;var p=prompt(),st=p?null:steps(),lp=!p&&!st?lap():null,cp=!p&&iosOther(),SC={share:1,dots:1,add:2,menu:2,home:3,copy:1,safari:1};
  var o=D.createElement('div');o.id='oc-app';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Get the myORBUNI app');
  o.innerHTML='<div class="oc-app-bg"></div><div class="oc-app-c"><span class="oc-app-grab"></span><div class="oc-app-h"><img src="/apple-touch-icon.png?v=3" alt="" width="64" height="64"><div><b>Put myORBUNI on your '+(ios()||android()?'phone':'computer')+'</b><small>'+(st&&!cp?'20 seconds, no store needed. Watch, then do the same.':'Updates, messages and payments reach you straight away. Free, no store needed.')+'</small></div></div>'
   +(st&&!cp?phone(android()):'')
   +(p?'<button class="oc-app-go">'+DL+'<span>Install the app</span></button>'
     :st?'<ol class="oc-app-st">'+st.map(function(x,i){return '<li style="--i:'+i+'"><button type="button" data-s="'+SC[x[2]]+'"><span class="oc-app-n">'+(i+1)+'</span><span><b>'+x[0]+'</b><small>'+x[1]+'</small></span></button></li>'}).join('')+'</ol>'+(cp?'<button class="oc-app-go oc-app-cp"><span>Copy myorbuni.com/app</span></button>':'')
     :'<ol class="oc-app-st">'+lp.map(function(x,i){return '<li style="--i:'+i+'"><span class="oc-app-n">'+(i+1)+'</span><span><b>'+x[0]+'</b><small>'+x[1]+'</small></span><i class="oc-app-ic">'+x[2]+'</i></li>'}).join('')+'</ol>')
   +'<button class="oc-app-later">Not now</button></div>';
  D.body.appendChild(o);requestAnimationFrame(function(){o.classList.add('on')});var t=0,n=0,hold=0;
  function show(k){n=k;var g=o.querySelector('.gd');if(g)g.setAttribute('data-s',k);o.querySelectorAll('.oc-app-st button').forEach(function(b){b.classList.toggle('on',+b.dataset.s===k)})}
  if(st&&!cp){show(1);t=setInterval(function(){if(D.hidden||hold-->0)return;show(n%3+1)},2800);o.querySelectorAll('.oc-app-st button').forEach(function(b){b.onclick=function(){hold=2;show(+b.dataset.s)}})}
  function close(){clearInterval(t);try{localStorage.setItem('oc-app-later',String(Date.now()));localStorage.setItem('oc-app-n',String((+localStorage.getItem('oc-app-n')||0)+1))}catch(e){}o.classList.remove('on');setTimeout(function(){o.remove()},420)}
  o.querySelector('.oc-app-bg').onclick=close;o.querySelector('.oc-app-later').onclick=close;
  var g=o.querySelector('.oc-app-go');if(g&&g.classList.contains('oc-app-cp'))g.onclick=function(){try{navigator.clipboard.writeText('https://myorbuni.com/app/')}catch(e){}g.innerHTML='<span>Copied. Now open Safari</span>'};
  else if(g)g.onclick=async function(){try{var pr=prompt();pr.prompt();var r=await pr.userChoice;PROMPT=null;if(window.OLP)OLP.prompt=null;if(r&&r.outcome==='accepted'){done();g.innerHTML='<span>Installed. Open it from your home screen</span>';setTimeout(close,1600)}}catch(e){close()}}}
 window.OXAPP={open:open,standalone:standalone};
 /* once signed in: right after the welcome tour the first time, then once a day for five visits, then every three days, until the app is there.
    Installed on any phone (the account knows) means never again. */
  /* installed: tell the server once, so the WhatsApp reminders stop */
 function mark(){try{if(localStorage.getItem('oc-app-mk'))return}catch(e){}var c=window.orbSB||window.sb;if(c&&c.rpc)c.rpc('mark_app_installed').then(function(r){if(r&&!r.error)try{localStorage.setItem('oc-app-mk','1')}catch(e){}})}
 function tour(){if(D.getElementById('p3-tour'))return true;if(!window.OX||OX.role!=='partner'||n>25)return false;try{return !localStorage.getItem('p3-tour-v1')}catch(e){return false}}
 var n=0,asked=0,had=false,iv=setInterval(function(){n++;if(n>400)return clearInterval(iv);if(standalone()){if(H.classList.contains('ox-on')){clearInterval(iv);mark()}return}
  if(D.getElementById('p3-tour'))had=true;
  if(!H.classList.contains('ox-on')||tour()||D.getElementById('oc-in')||D.getElementById('orb-welcome')||D.getElementById('oc-cur')||D.querySelector('.ox-sheet.on,.ox-sheet-wrap.on,.ox-sheetwrap.on,#oc-tip'))return;
  var last=0,k=0;try{if(localStorage.getItem('oc-app-done'))return clearInterval(iv);last=Number(localStorage.getItem('oc-app-later')||0);k=Number(localStorage.getItem('oc-app-n')||0)}catch(e){}
  if(Date.now()-last<(k<5?20*36e5:72*36e5))return clearInterval(iv);
  if(asked)return;asked=1;var c=window.orbSB||window.sb,id=null;try{id=OX.me().id}catch(e){}
  if(!c||!id){asked=0;return}
  c.from('profiles').select('app_installed_at').eq('id',id).maybeSingle().then(function(r){clearInterval(iv);if(r&&r.data&&r.data.app_installed_at){try{localStorage.setItem('oc-app-done','1')}catch(e){}return}setTimeout(function(){if(!payOpen()&&!D.getElementById('p3-tour'))open()},had?700:2500)},function(){asked=0})},1000);
 /* never on top of a payment (21 Dec: it covered the checkout) */
 function payOpen(){return !!D.querySelector('#wsx.on,.cx-pre,.oc-svcs,.ox-sheet.on,.ox-sheet-wrap.on')}
})();
/* 18 Dec: the assessment start page said "eight questions"; the quiz asks ten */
(function(){if(window.__ocTen)return;window.__ocTen=1;
 function fix(){var p=document.getElementById('pg-start');if(!p)return;var w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){if(/\beight(\s+)honest/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/\beight(\s+)honest/i,'ten$1honest')}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();setTimeout(fix,1500);window.addEventListener('hashchange',function(){setTimeout(fix,100)});})();

/* ===== Team portal, bars like X's app (22 Dec 2026, owner's recording). Going down, the bottom bar slides off with the finger and the round
   button drops into its place (the top bar already leaves). The first move up brings them back. If the finger stops half way it settles
   to the nearer state. At the very top and the very end of a page they are there. ===== */
(function(){var p=0,last=0,t=null,D=document;
 function team(){return window.OX&&OX.role==='team'&&window.innerWidth<700}
 function put(v,ease){p=Math.max(0,Math.min(1,v));var o=D.getElementById('ox');if(!o)return;o.style.setProperty('--xb',p.toFixed(3));o.classList.toggle('xb-ease',!!ease)}
 function on(){if(!team())return;var y=window.scrollY||0,d=y-last;last=y;if(y<24)return put(0,true);var end=D.documentElement.scrollHeight-innerHeight;if(y>=end-1)return put(0,true);
  if(Math.abs(d)>260)return; /* a jump, not a finger */
  put(p+d/64,false);clearTimeout(t);t=setTimeout(function(){put(p>.45?1:0,true)},130)}
 window.addEventListener('scroll',on,{passive:true});
 window.addEventListener('hashchange',function(){last=window.scrollY||0;put(0,true)});
 D.addEventListener('focusin',function(){if(team())put(0,true)});
 setInterval(function(){try{var o=D.getElementById('ox');if(o&&window.OX&&OX.role==='team'&&o.dataset.xs!==OX.cur)o.dataset.xs=OX.cur||''}catch(e){}},200);
})();

/* Tap feel, the part only the portals have: every message at the bottom plays success or error; "Tap feel" is a real switch in the menu. */
(function(){function hook(){try{if(window.OX&&OX.toast&&!OX.toast.__tap){var f=OX.toast,w=function(m,bad){try{if(bad)window.orbCue&&orbCue('error');else if(/cop(y|ied)|on this page|link/i.test(String(m||''))||!window.orbCue)window.orbTap&&orbTap('success');else orbCue('success')}catch(e){}return f.apply(this,arguments)};w.__tap=1;OX.toast=w}
  if(!document.__sendCue){document.__sendCue=1;document.addEventListener('submit',function(e){try{if(e.target.querySelector&&e.target.querySelector('.oxm-send')&&window.orbCue)orbCue('send')}catch(_){}},true)}
  /* something new arrived: money has its own sound, everything else the soft three notes; at most one every few seconds */
  if(window.OXN&&OXN.show&&!OXN.show.__cue){var g=OXN.show,at=0,g2=function(n){try{var fresh=n&&Date.now()-Date.parse(n.created_at||0)<12e4;if(fresh&&Date.now()-at>4000&&window.orbCue){at=Date.now();orbCue(n.kind==='payment_received'||/^you were paid/i.test(n.title||'')?'money':'notify')}}catch(e){}return g.apply(this,arguments)};g2.__cue=1;OXN.show=g2}
  var seg=document.querySelector('#ox-theme:not([data-tapf]),.p3-pg .p3-seg.p3-th:not([data-tapf]),#p3-th:not([data-tapf])');if(seg&&'ontouchstart' in window){seg.dataset.tapf='1';var on=true;try{on=localStorage.getItem('orb-haptics')!=='off'}catch(e){}
   var l=document.createElement('label');l.className='oc-tapf';l.innerHTML='<span><b>Tap feel</b><small>A small tap in your hand when you press something</small></span><input type="checkbox" switch role="switch"'+(on?' checked':'')+'>';seg.parentNode.insertBefore(l,seg.nextSibling);
   l.querySelector('input').onchange=function(){try{localStorage.setItem('orb-haptics',this.checked?'on':'off')}catch(e){}if(this.checked&&window.orbTap)orbTap('success')};
   var ip=/iP(hone|ad|od)/.test(navigator.userAgent),t=document.createElement('div');t.className='oc-tapt';t.innerHTML=(ip?'<button type="button">Try it</button><div class="oc-snds">'+['send:Sent','success:Done','error:Problem','notify:New','money:Paid'].map(function(x){var k=x.split(':');return '<button type="button" data-f="'+k[0]+'">'+k[1]+'</button>'}).join('')+'</div><p>Apple gives websites one kind of tap, so on iPhone the sound tells you what happened. If you feel nothing, check Settings, Sounds &amp; Haptics, System Haptics.</p>':['tick:Choose','tap:Press','strong:Confirm','send:Sent','success:Done','error:Problem','notify:New','money:Paid'].map(function(x){var k=x.split(':');return '<button type="button" data-no-tap data-f="'+k[0]+'">'+k[1]+'</button>'}).join('')+'<p>Press each one. The first three you only feel; the others have a sound too.</p>');t.onclick=function(e){var b=e.target.closest('[data-f]');if(b&&window.orbCue)orbCue(b.dataset.f)};l.parentNode.insertBefore(t,l.nextSibling)}
  /* Sounds: their own switch, on computers too */
  var sg=document.querySelector('#ox-theme:not([data-sndf]),.p3-pg .p3-seg.p3-th:not([data-sndf]),#p3-th:not([data-sndf])');if(sg){sg.dataset.sndf='1';var so=true;try{so=localStorage.getItem('orb-sounds')!=='off'}catch(e){}
   var s=document.createElement('label');s.className='oc-tapf oc-sndf';s.innerHTML='<span><b>Sounds</b><small>A soft sound when something is sent, paid, new or wrong</small></span><input type="checkbox" switch role="switch"'+(so?' checked':'')+'>';var af=sg.nextSibling;while(af&&af.classList&&/oc-tap[ft]/.test(af.className))af=af.nextSibling;sg.parentNode.insertBefore(s,af);
   s.querySelector('input').onchange=function(){try{localStorage.setItem('orb-sounds',this.checked?'on':'off')}catch(e){}if(this.checked&&window.orbSound)orbSound('success')}}}catch(e){}}
 setInterval(hook,600);hook()})();

/* the old cream assistant never opens inside a portal: every "Ask" goes to the one AI screen (22 Dec walk-through) */
(function(){var iv=setInterval(function(){var f=window.askOpen;if(typeof f!=='function')return;if(f.__one)return;var w=function(sec){if(window.OX&&OX.go&&document.documentElement.classList.contains('ox-on')){try{OX.closeSheet(true)}catch(e){}OX.go('ai');return}return f.apply(this,arguments)};w.__one=1;window.askOpen=w},700);})();

/* Seen once means seen (22 Dec 2026): the welcome tour is noted the moment it opens, not only when someone presses Skip; and the small
   "seen" marks kept in the browser are kept on the account too, because iPhones empty browser storage after a week and people change phones. */
(function(){var KEEP=/^(oc-tip|oc-app-later|oc-app-done|oc-app-n|p3-tour|orb-push-asked|oc-push)/,done=0,sent='',got=false;
 function who(){try{return OX.me&&OX.me()}catch(e){return null}}
 function ls(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(KEEP.test(k)){var v=String(localStorage.getItem(k));if(v.length<=600)o[k]=v}}}catch(e){}return o}
 async function tick(){var m=who();if(!m||!m.id||!window.orbSB||!document.documentElement.classList.contains('ox-on'))return;
  if(!got){got=true;var r=await orbSB.from('profiles').select('ui_seen').eq('id',m.id).maybeSingle();var u=(r.data&&r.data.ui_seen)||{},l=u.ls||{};try{Object.keys(l).forEach(function(k){if(KEEP.test(k)&&localStorage.getItem(k)===null)localStorage.setItem(k,l[k])});if(u.p3tour&&!localStorage.getItem('p3-tour-v1'))localStorage.setItem('p3-tour-v1','1')}catch(e){}sent=JSON.stringify(ls());if(sent!==JSON.stringify(l)&&sent!=='{}')orbSB.from('profiles').update({ui_seen:{ls:ls()}}).eq('id',m.id).then(function(){},function(){});return}
  if(document.getElementById('p3-tour')){try{if(!localStorage.getItem('p3-tour-v1'))localStorage.setItem('p3-tour-v1',String(Date.now()))}catch(e){}}
  var now=JSON.stringify(ls());if(now!==sent){sent=now;orbSB.from('profiles').update({ui_seen:{ls:ls()}}).eq('id',m.id).then(function(){},function(){})}
  if(!done&&document.getElementById('pp-onb')){done=1;var role=OX.role==='team'?'team':OX.role==='partner'?'partner':'student',on={};on[role]=(window.ORB_GUIDES||{}).version||'1';orbSB.from('profiles').update({ui_seen:{onboard:on},onboarded_at:new Date().toISOString()}).eq('id',m.id).then(function(){},function(){})}}
 setInterval(function(){tick().catch(function(){})},1500)})();

/* ===== The chat, calm like X's (22 Dec 2026, from the owner's recording). No blue, no drawn background, and nothing moves while anyone types:
   messages are updated one by one instead of redrawing the whole list, the text box grows without shaking the page, and only the text box rises
   with the keyboard. ===== */
(function(){var E=function(s){return ORBX.esc(s)},pinAll=function(r){ORBX.pin(r)};var D=document,H=D.documentElement,VV=window.visualViewport,IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 var IH=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 try{if(localStorage.getItem('oxm_wp')===null)localStorage.setItem('oxm_wp','0')}catch(e){}
 function mins(t){var m=/(\d{1,2}):(\d{2})\s*([AP])?/i.exec(t||'');if(!m)return null;var h=+m[1];if(m[3])h=h%12+(/p/i.test(m[3])?12:0);return h*60+ +m[2]}
 function rowTime(r){var t=r.querySelector('.oxm-tm');t=t?t.textContent.trim():'';return /[ap]m/i.test(t)?t.replace(/^0(\d)/,'$1'):t}
 function sep(txt,key){var d=D.createElement('div');d.className='oxm-day';d.dataset.k=key;var s=D.createElement('span');s.textContent=txt;d.appendChild(s);return d}
 function intro(root){var id=root.querySelector('.oxm-id');if(!id)return null;var d=D.createElement('div');d.className='cx-intro';d.dataset.k='intro';var f=id.querySelector('.ox-av,.oxm-g'),b=id.querySelector('.oxm-idt b'),s=root.querySelector('#oxm-sub');
  if(f){var c=f.cloneNode(true);c.classList.remove('lg');c.classList.add('xl');d.appendChild(c)}if(b){var n=D.createElement('strong');IH.set.call(n,IH.get.call(b));d.appendChild(n)}
  if(s&&s.textContent&&!/typing/.test(s.textContent)){var p=D.createElement('p');p.textContent=root.__sub=root.__sub||s.textContent;d.appendChild(p)}else if(root.__sub){var p2=D.createElement('p');p2.textContent=root.__sub;d.appendChild(p2)}
  var bt=D.createElement('button');bt.type='button';bt.textContent=/member/.test(root.__sub||'')?'Group info':'View profile';bt.onclick=function(){id.click()};d.appendChild(bt);return d}
 function strip(el){var c=el.cloneNode(true);c.querySelectorAll('.oxm-tm,.oxm-rx').forEach(function(x){x.remove()});c.removeAttribute('data-mid');c.className='';var b=c.querySelector('.oxm-b');if(b)b.className='';return IH.get.call(c)}
 /* turn the wanted list into what is on screen, touching only what changed */
 function apply(list,h,root){list.__raw=h;var t=D.createElement('template');t.innerHTML=h;var kids=[].slice.call(t.content.children),out=[],lab='',last=null,rows=0;
  kids.forEach(function(k,i){if(k.classList.contains('oxm-day')){lab=k.textContent.trim();for(var j=i+1,tm='';j<kids.length&&!tm;j++){if(kids[j].classList.contains('oxm-day'))break;if(kids[j].dataset.mid)tm=rowTime(kids[j])}out.push(sep(lab+(tm?' '+tm:''),'d'+lab));last=tm?mins(tm):null;return}
   if(k.classList.contains('oxm-r')&&k.dataset.mid){rows++;var m=mins(rowTime(k));if(m!==null){if(last!==null&&m-last>=60){var who=out.length&&out[out.length-1].classList.contains('oxm-who')?out.pop():null;out.push(sep((lab?lab+' ':'')+rowTime(k),'t'+k.dataset.mid));if(who)out.push(who)}last=m}k.dataset.k='m'+k.dataset.mid}
   else if(k.classList.contains('oxm-r'))k.dataset.k='typing';else if(k.classList.contains('oxm-st'))k.dataset.k='st';else if(k.classList.contains('oxm-who')){var nx=kids[i+1];k.dataset.k='w'+((nx&&nx.dataset.mid)||i)}else k.dataset.k='x'+k.outerHTML;
   out.push(k)});
  if(rows&&rows<190){var it=intro(root);if(it)out.unshift(it)}
  var old={},firstPaint=!list.__painted;[].forEach.call(list.children,function(c){if(c.dataset&&c.dataset.k)old[c.dataset.k]=c});var want={};out.forEach(function(n){want[n.dataset.k]=1});
  var loose=Object.keys(old).filter(function(k){return /^mk/.test(k)&&!want[k]}).map(function(k){return old[k]}),added=false;
  var fin=out.map(function(n,i){var k=n.dataset.k,o=old[k];n.__h=n.outerHTML;
   if(!o&&k.charAt(0)==='m'&&loose.length){var s=strip(n);for(var j=0;j<loose.length;j++)if(loose[j].__s===s){o=loose.splice(j,1)[0];break}}
   if(!o){if(k.charAt(0)==='m'){n.__s=strip(n);if(!firstPaint&&i>out.length-6){n.classList.add('cx-in');added=true}}else if(k==='typing'&&!firstPaint)n.classList.add('cx-in');return n}
   if(o.__h===n.__h)return o;
   if(k.charAt(0)==='m'){var ns=strip(n);if(o.__s===ns){var keep=o.classList.contains('cx-in'),tmo=o.classList.contains('cxt');o.className=n.className;if(keep)o.classList.add('cx-in');if(tmo)o.classList.add('cxt');o.dataset.mid=n.dataset.mid;o.dataset.k=k;
     var ob=o.querySelector('.oxm-b'),nb=n.querySelector('.oxm-b');if(ob&&nb){ob.className=nb.className;var ot=ob.querySelector('.oxm-tm'),nt=nb.querySelector('.oxm-tm');if(ot&&nt)ot.replaceWith(nt)}
     var or=o.querySelector('.oxm-rx'),nr=n.querySelector('.oxm-rx');if(or)or.remove();if(nr)o.appendChild(nr);o.__h=n.__h;return o}n.__s=ns;return n}
   if(k==='intro'||k==='typing')return o;if(k==='st'){IH.set.call(o,IH.get.call(n));o.__h=n.__h;return o}return n});
  var set=new Set(fin);[].slice.call(list.childNodes).forEach(function(c){if(!set.has(c))c.remove()});var cur=list.firstChild;fin.forEach(function(e){if(e===cur)cur=cur.nextSibling;else list.insertBefore(e,cur)});
  if(rows)list.__painted=1;if(added&&list.scrollHeight-list.scrollTop-list.clientHeight<260){list.style.scrollBehavior='smooth';clearTimeout(list.__sb);list.__sb=setTimeout(function(){list.style.scrollBehavior=''},450)}}
 function dress(root){root.__cx=1;var list=root.querySelector('#oxm-list'),ta=root.querySelector('#oxm-t'),f=root.querySelector('#oxm-f');if(!list||!ta||!f)return;
  Object.defineProperty(list,'innerHTML',{configurable:true,get:function(){return IH.get.call(list)},set:function(h){try{apply(list,String(h),root)}catch(e){console.warn('chat',e);IH.set.call(list,h)}jump()}});
  /* the text box: measured on a hidden twin, so the page is never laid out twice for one letter */
  var twin=D.createElement('div');twin.className='cx-twin';twin.setAttribute('aria-hidden','true');ta.parentNode.appendChild(twin);var th=0;
  function size(){twin.style.width=ta.clientWidth+'px';twin.textContent=(ta.value||'')+'\u200b';var h=Math.min(132,Math.max(22,twin.offsetHeight));if(h!==th){var near=list.scrollHeight-list.scrollTop-list.clientHeight<60;th=h;ta.style.setProperty('--tah',h+'px');ta.classList.toggle('max',h>=132);if(near)list.scrollTop=list.scrollHeight}}
  ta.addEventListener('input',size);f.addEventListener('submit',function(){setTimeout(size,0)});root.addEventListener('click',function(){setTimeout(size,0)});size();
  /* what your hand should feel here: sent, recording started, recording stopped, cancelled */
  f.addEventListener('submit',function(){if(ta.value.trim())try{orbTap('success')}catch(e){}},true);var wasR=false,wasC=false;new MutationObserver(function(){var r=f.classList.contains('rec'),c=f.classList.contains('cancel');try{if(r&&!wasR)orbTap('tap');else if(!r&&wasR)orbTap(wasC?'error':'success');else if(r&&c&&!wasC)orbTap('tick')}catch(e){}wasR=r;wasC=c}).observe(f,{attributes:true,attributeFilter:['class']});
  /* go to the newest message */
  var dn=D.createElement('button');dn.type='button';dn.className='cx-dn';dn.hidden=true;dn.setAttribute('aria-label','Go to the newest message');IH.set.call(dn,'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>');f.appendChild(dn);
  var sb=f.querySelector('.oxm-send');if(sb)IH.set.call(sb,'<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19.5V5M5.5 11.5L12 5l6.5 6.5"/></svg>');
  function jump(){dn.hidden=!(list.scrollHeight-list.scrollTop-list.clientHeight>320)}list.addEventListener('scroll',jump,{passive:true});dn.onclick=function(){list.scrollTo({top:list.scrollHeight,behavior:'smooth'})};
  /* tap a message to see its time, like X */
  list.addEventListener('click',function(e){if(e.target.closest('a,button,video,[data-open],.oxm-voice'))return;var r=e.target.closest('.oxm-r[data-mid]');if(r){r.classList.toggle('cxt')}});
  /* iPhone: open the keyboard without Safari pushing the page up */
  var ty=0,tx=0;ta.addEventListener('touchstart',function(e){ty=e.touches[0].clientY;tx=e.touches[0].clientX},{passive:true});
  if(IOS)ta.addEventListener('touchend',function(e){if(D.activeElement===ta)return;var c=e.changedTouches[0];if(Math.abs(c.clientY-ty)>10||Math.abs(c.clientX-tx)>10)return;e.preventDefault();ta.style.transform='translateY(-9999px)';try{ta.focus({preventScroll:true})}catch(x){ta.focus()}setTimeout(function(){ta.style.transform=''},0)});
  /* the page behind never slides when you drag the header or the text box */
  root.addEventListener('touchmove',function(e){if(innerWidth>=900||e.touches.length>1)return;var l=e.target.closest('.oxm-list');if(l?l.scrollHeight<=l.clientHeight+1:!(e.target.closest('.oxm-emoji')||(e.target===ta&&ta.classList.contains('max'))))if(e.cancelable)e.preventDefault()},{passive:false});
  var ph=0;function vp(){if(!D.body.contains(root)){VV.removeEventListener('resize',vp);VV.removeEventListener('scroll',vp);H.classList.remove('oxm-kb');return}
   if(innerWidth>=900)return;var h=Math.round(VV.height),kb=innerHeight-h>120;if(VV.offsetTop>0||window.scrollY>0)window.scrollTo(0,0);if(h===ph)return;var near=list.scrollHeight-list.scrollTop-list.clientHeight<80,y0=f.getBoundingClientRect().top;H.style.setProperty('--xvh',h+'px');H.classList.toggle('oxm-kb',kb);var dy=y0-f.getBoundingClientRect().top;
   if(near)list.scrollTop=list.scrollHeight;if(ph&&Math.abs(dy)>100&&f.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)f.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});ph=h}
  if(VV){VV.addEventListener('resize',vp);VV.addEventListener('scroll',vp);vp()}}
 /* the chat list on the team's phone: photo, title, "All"; a round button starts a chat; people you have not written to yet */
 function pageDress(pg){pg.__cx=1;if(OX.role==='partner'&&window.OXP3&&OXP3.spacePage)return OXP3.spacePage(pg);if(pg.classList.contains('two')||OX.role!=='team')return;var h=pg.querySelector('.oxm-lh'),nav=pg.querySelector('.oxm-filt'),side=pg.querySelector('.oxm-side');if(!h||!nav||pg.classList.contains('has-thread'))return;pg.classList.add('cx-page');
  var me=D.querySelector('#ox .ox-top .ox-top-me'),b=D.createElement('button');b.type='button';b.className='cx-me';b.setAttribute('aria-label','Menu');if(me)IH.set.call(b,IH.get.call(me));b.onclick=function(){OX.drawer()};h.insertBefore(b,h.firstChild);
  var all=D.createElement('button');all.type='button';all.className='cx-all';function lab(){var on=nav.querySelector('.on');IH.set.call(all,'<span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg>');all.firstChild.textContent=on?on.textContent:'All'}lab();h.appendChild(all);
  all.onclick=function(){var it=[].map.call(nav.querySelectorAll('[data-f]'),function(x){return{label:x.textContent,icon:OX.i(x.classList.contains('on')?'check':{all:'chat',unread:'bell',direct:'user',groups:'users'}[x.dataset.f]||'chat'),go:function(){x.click();lab();sug()}}});var mt=h.querySelector('[data-x="meet"]');if(mt)it.push({label:'Schedule a meeting',icon:OX.i('clock'),go:function(){mt.click()}});OM.menu(all,it)};
  var nb=h.querySelector('[data-x="new"]');if(nb){var fb=D.createElement('button');fb.type='button';fb.className='cx-new';fb.setAttribute('aria-label','New chat');IH.set.call(fb,'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.2A8 8 0 1 0 12 19.4H4.6l1.9-2.4"/><path d="M18.5 14.6v6.8M15.1 18h6.8"/></svg>');fb.onclick=function(){nb.click()};pg.appendChild(fb)}
  var q=pg.querySelector('#oxm-q');q.placeholder='Search';q.addEventListener('input',function(){sug()});var sg=D.createElement('section');sg.className='cx-sug';sg.hidden=true;side.appendChild(sg);var P=null;
  function off(){try{return +localStorage.getItem('cx-sug')>Date.now()}catch(e){return false}}
  function sug(){sg.hidden=!P||!P.length||off()||!!q.value.trim()||!nav.querySelector('[data-f=all].on')}
  (async function(){if(off())return;try{var uid=OX.me().id,r=await Promise.all([OX.sb().from('profiles').select('id,first_name,last_name,photo_path,job_title').in('role',['admin','staff']).neq('id',uid).order('first_name').limit(60),OX.sb().from('my_channels').select('*')]);
    var names=(r[1].data||[]).map(function(c){return String(c.other_name||c.name||c.title||'').toLowerCase()}).join('|'),ids=JSON.stringify(r[1].data||[]);P=(r[0].data||[]).filter(function(p){var n=OX.name(p);return n&&ids.indexOf(p.id)<0&&names.indexOf(n.toLowerCase())<0}).slice(0,6);if(!P.length)return;
    IH.set.call(sg,'<header><b>Suggested</b><button type="button" data-z>Hide</button></header>'+P.map(function(p){return '<div class="cx-sr" data-p="'+p.id+'">'+OX.face(OX.name(p),p.photo_path,'lg',null,p.id)+'<div><b>'+OX.vn(OX.name(p),p.id)+'</b><small>'+E(p.job_title||'myORBUNI team')+'</small></div><button type="button">Chat</button></div>'}).join(''));try{pinAll(sg)}catch(e){}sug()}catch(e){}})();
  sg.onclick=async function(e){if(e.target.closest('[data-z]')){try{localStorage.setItem('cx-sug',String(Date.now()+14*864e5))}catch(x){}sug();return}var r=e.target.closest('[data-p]');if(!r)return;var b=r.querySelector('button');b.disabled=true;var o=await OX.sb().rpc('open_dm',{p_other:r.dataset.p});b.disabled=false;if(o.error)return OX.toast(OX.err(o.error),true);OX.go('spaces',typeof o.data==='string'?o.data:(o.data&&o.data.id)||o.data)}}
 /* the screen height that is really free, with or without the keyboard */
 function free(){if(!VV)return;var h=Math.round(VV.height);H.style.setProperty('--xvh',h+'px');H.classList.toggle('cx-kb',innerHeight-h>120);if(D.querySelector('#ox .aix')&&innerWidth<700&&(VV.offsetTop>0||window.scrollY>0))window.scrollTo(0,0)}if(VV){VV.addEventListener('resize',free);VV.addEventListener('scroll',free);free()}
 /* the AI text box grows the same calm way */
 function calm(ta,max){ta.__cx=1;var s=getComputedStyle(ta),t=D.createElement('div');t.setAttribute('aria-hidden','true');t.style.cssText='position:absolute;visibility:hidden;pointer-events:none;left:-9999px;top:0;white-space:pre-wrap;overflow-wrap:break-word;box-sizing:border-box;padding:'+s.padding+';font:'+s.font;ta.parentNode.appendChild(t);var o=0;function z(){t.style.width=ta.clientWidth+'px';t.textContent=ta.value+'\u200b';var h=Math.min(max,t.offsetHeight);if(h&&h!==o){o=h;ta.style.setProperty('--tah',h+'px')}}ta.addEventListener('input',z);ta.form&&ta.form.addEventListener('submit',function(){setTimeout(z,0)});z()}
 function look(){var a=D.querySelector('#ox .aix-bar textarea');if(a&&!a.__cx)calm(a,150);var r=D.getElementById('oxm');if(r&&!r.__cx)dress(r);var p=D.querySelector('#ox .oxm-page');if(p&&!p.__cx)pageDress(p);H.classList.toggle('cx-list',!!(p&&p.classList.contains('cx-page')&&!p.classList.contains('has-thread')))}
 new MutationObserver(look).observe(D.body,{childList:true,subtree:true});look()})();

/* ===== Team settings as one quiet list, like X (22 Dec 2026). Every line opens its own page; nothing was removed. ===== */
(function(){var E=function(s){return ORBX.esc(s)},pinAll=function(r){ORBX.pin(r)},fxProfile=function(id){return ORBX.profile(id)};var D=document;function build(fn){var hero=D.querySelector('#ox .ox-hero'),box=hero&&hero.parentNode;if(!box||!box.contains(fn)||box.__cs)return;box.__cs=1;var form=fn.closest('.ox-sec'),I=OX.i,p=OX.prof()||{};var old=[].slice.call(box.children);
 var R=[['Account','user',function(){sub('Account','acc')},p.email||'','name phone whatsapp photo details'],['Your profile','star',function(){fxProfile(OX.me().id)},'','bio page posts'],['Payment settings','wallet',function(){orbTeamSet()},'','verification verify identity payments checkout branding logo card statement risk refund tax legal policy invoice'],['Verification','shield',function(){orbTeamSet('verify')},'','identity passport id card kyc withdraw'],['Notifications','bell',function(){OX.classic('settings','Settings')},'','email push alerts'],['Security and password','lock',function(){OX.classic('settings','Settings')},'','two step code password'],['Appearance and language','sun',function(){OX.meMenu()},'','dark light tap feel french arabic haptic'],['Help and support','help',function(){orbHelp()},'','contact question'],['Replay the welcome tour','play',function(){orbOnboarding()},'','guide'],0,['Sign out','out',function(){OX.signOut()},'','log out leave',1],['Sign out on every device','out',function(){orbSignOutEverywhere()},'','lost phone',1]];
 var w=D.createElement('div');w.className='cset';var s=D.createElement('label');s.className='cset-s';s.innerHTML=I('search')+'<input type="search" placeholder="Search settings" aria-label="Search settings">';var l=D.createElement('div');l.className='cset-l';w.appendChild(s);w.appendChild(l);var q=s.querySelector('input');
 function draw(){var v=q.value.trim().toLowerCase();l.innerHTML='';var n=0;R.forEach(function(r){if(!r){if(!v)l.appendChild(D.createElement('hr'));return}if(v&&(r[0]+' '+r[4]).toLowerCase().indexOf(v)<0)return;n++;var b=D.createElement('button');b.type='button';if(r[5])b.className='bad';b.innerHTML=I(r[1])+'<b>'+E(r[0])+'</b>'+(r[3]?'<em>'+E(r[3])+'</em>':'')+(r[5]?'':I('chev','ox-chev'));b.onclick=r[2];l.appendChild(b)});if(!n)l.innerHTML='<div class="cset-n">Nothing found for “'+E(q.value)+'”.</div>'}q.addEventListener('input',draw);draw();old.forEach(function(x){x.remove()});box.appendChild(w);
 function sub(t){var d=D.createElement('div');d.className='cset-sub';var b=D.createElement('button');b.type='button';b.className='cset-back';b.innerHTML=I('back','ox-flip')+'<span>'+E(t)+'</span>';b.onclick=function(){d.remove();w.hidden=false};d.appendChild(b);var ph=D.createElement('div');ph.className='cset-ph';ph.innerHTML=OX.face(OX.name(p),p.photo_path,'lg',null,p.id)+'<div><b>'+OX.vn(OX.name(p),p.id)+'</b><div style="color:var(--ox-dim)">'+E(p.job_title||(p.is_owner?'Owner':'Team'))+'</div></div>';d.appendChild(ph);d.appendChild(form);w.hidden=true;box.appendChild(d);try{pinAll(d)}catch(e){}window.scrollTo(0,0)}}
 new MutationObserver(function(){if(!window.OX||OX.role!=='team')return;var f=D.getElementById('ox-s-fn');if(f)try{build(f)}catch(e){console.warn('settings',e)}}).observe(D.body,{childList:true,subtree:true})})();

/* ===== Change it once, see it everywhere, at once (22 Dec 2026). Every save in the portal goes through here:
   - your own name, photo or details: every place on the screen that shows them changes the moment it is saved;
   - anything else (a student, an application, a document, a lead, a partner): the open page and the list behind it are read again quietly,
     without a flash and without losing your place;
   - when you come back to the app after a while, it reads everything again, so nobody has to sign out or refresh. ===== */
(function(){var D=document,dirty=0,busy=false,away=0,SKIP=/^(messages|message_|feed_|notification|channel_members$|search_|page_|push_|ui_|client_|error_|wa_|ai_|story|user_events|analytics|events$|visits?$|leads_public)/,QUIET=/^(ui_seen|last_seen|last_active|onboarded_at|onboarding_step|updated_at|push_token|lang|theme|must_change_password)$/,RW=/^(set|save|update|add|remove|approve|accept|reject|assign|move|claim|delete|create|cancel|invite|revoke|archive|restore|request|decide|pay|confirm|reserve|change|grant|partner_(approve|accept|set|add|remove)|admin)_/;
 function myId(){try{return (OX.me()||{}).id}catch(e){return null}}
 function full(p){return ((p.first_name||'')+' '+(p.last_name||'')).trim()}
 /* your own details, on the screen now */
 function mine(v){var p=OX.prof();if(!p)return;var a={n:full(p),f:p.first_name||'',ph:p.photo_path||null};if(!mine.was)mine.was=a;var o=mine.was;Object.assign(p,v);var n={n:full(p),f:p.first_name||'',ph:p.photo_path||null};mine.was=null;if(o.n===n.n&&o.ph===n.ph)return;var id=myId();
  if(o.n&&n.n&&o.n!==n.n){var w=D.createTreeWalker(D.body,NodeFilter.SHOW_TEXT),t,L=[];while(t=w.nextNode()){if(t.nodeValue.indexOf(o.n)>-1&&!t.parentNode.closest('script,style,textarea,.oxm-list,.fx-body'))L.push(t)}L.forEach(function(t){t.nodeValue=t.nodeValue.split(o.n).join(n.n)});
   if(o.f&&n.f&&o.f!==n.f)D.querySelectorAll('.p3-greet,.p3-ai-hi h1,.aix-empty h2,.oc-hi,.ox-hi,.tv-hi').forEach(function(h){var w=D.createTreeWalker(h,NodeFilter.SHOW_TEXT),t;while(t=w.nextNode())if(t.nodeValue.indexOf(o.f)>-1)t.nodeValue=t.nodeValue.split(o.f).join(n.f)})}
  var seen=new Set();function sw(el){if(!el||seen.has(el)||el.classList.contains('grp'))return;seen.add(el);var h=D.createElement('div'),sz=['xs','sm','md','lg','xl'].filter(function(k){return el.classList.contains(k)})[0]||'';h.innerHTML=OX.face(n.n,n.ph,sz,null,el.dataset.pid||'');var nw=h.firstChild;el.classList.forEach(function(k){if(!/^(p\d|pic|dz|xs|sm|md|lg|xl)$/.test(k))nw.classList.add(k)});el.replaceWith(nw)}
  D.querySelectorAll('.ox-top-me .ox-av,.ox-me .ox-av,.cx-me .ox-av,.p3-top .ox-av,.p3-hme-ph .ox-av,.pf-ph .ox-av,.cset-ph .ox-av,.ox-me-card .ox-av,.ox-hero .ox-av[data-pid="'+id+'"],.ox-av[data-pid="'+id+'"]'+(o.ph?',.ox-av[data-pp="'+CSS.escape(o.ph)+'"]':'')).forEach(sw);try{ORBX.pin(D)}catch(e){}
  try{D.dispatchEvent(new CustomEvent('orb:me',{detail:p}))}catch(e){}}
 function note(table,kind,url,vals){if(SKIP.test(table))return;var rows=[].concat(vals||[]),keys=rows.length?Object.keys(rows[0]||{}):[];if(table==='profiles'&&kind==='update'){if(keys.length&&keys.every(function(k){return QUIET.test(k)}))return;var m=/[?&]id=eq\.([0-9a-f-]{36})/.exec(decodeURIComponent(String(url||''))),id=m&&m[1];if(id){if(id===myId())mine(rows[0]||{});try{window.OXL&&OXL.ping(id)}catch(e){}}}
  dirty=Date.now()}
 function hook(){var s=window.orbSB;if(!s||s.__live)return;s.__live=1;var from=s.from,rpc=s.rpc;
  function wrap(b,cb){var th=b.then;b.then=function(ok,bad){return th.call(b,function(r){try{if(r&&!r.error)cb(b)}catch(e){}return ok?ok(r):r},bad)};return b}
  s.from=function(t){var q=from.apply(s,arguments);['insert','update','upsert','delete'].forEach(function(k){var f=q[k];if(typeof f!=='function')return;q[k]=function(v){return wrap(f.apply(q,arguments),function(b){note(t,k,b.url,k==='delete'?null:v)})}});return q};
  s.rpc=function(n){var b=rpc.apply(s,arguments);return RW.test(n)&&!/^(request_otp|claim_referral|set_seen|mark_)/.test(n)?wrap(b,function(){dirty=Date.now()}):b}}
 function top(){var s=D.getElementById('ox-stack');return s&&s.children.length>1?s.lastElementChild:null}
 function typing(root){var a=D.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='checkbox'&&a.type!=='search')return true;return [].some.call(root.querySelectorAll('input:not([type=search]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]),textarea'),function(i){return i.getClientRects().length&&i.value!==i.defaultValue})}
 function calm(){return !!(window.OX&&OX.el)&&!D.hidden&&!D.getElementById('ox-sheet')&&!D.querySelector('#om-menu-ov,.ox-drawer.on,dialog[open],#wsx,.oc-story,.fx-cpx,.vx.on')&&!D.documentElement.classList.contains('ox-hosting')&&!D.documentElement.classList.contains('oxm-on')}
 function fresh(){var pg=top();if(pg){var c=pg.querySelector('.ox-c');if(c&&c.__su&&!typing(pg)){dirty=0;fresh.under=true;var y=pg.scrollTop,box=c;cover(box,pg,function(){return ORBX.student(c.__su,c)},function(){pg.scrollTo({top:y,behavior:'instant'})})}else{dirty=0;fresh.under=true}return}
  /* WhatsApp keeps itself up to date: drawing it again under the person's fingers closed chats and lost words (22 Dec 2026) */
  if(OX.cur==='wa'){dirty=0;try{window.OXWA&&OXWA.again&&OXWA.again()}catch(e){}return}
  if(OX.cur==='docs'&&!OX.depth&&window.OXD&&D.querySelector('#ox .dv')){dirty=0;OXD.again();return}
  if(D.querySelector('#ox .dv-go,#ox .dv-s.draw')&&!fresh.wt){fresh.wt=setTimeout(function(){fresh.wt=0;D.querySelectorAll('#ox .dv-s.draw').forEach(function(x){x.classList.remove('draw')});fresh()},1600);return}
  fresh.under=false;var col=D.getElementById('ox-col');if(!col||/^(ai|spaces|space|settings|messages|c)$/.test(OX.cur||'')||typing(col)||(window.scrollY||0)>2400){if(col&&!typing(col))dirty=0;return}
  dirty=0;var sy=window.scrollY||0;cover(col,col.parentNode.parentNode,function(){OX.refresh()},function(){window.scrollTo({top:sy,left:0,behavior:'instant'})})}
 /* keep the old picture on the screen until the new one is ready */
 function cover(box,host,run,done){if(busy)return;busy=true;var r=box.getBoundingClientRect(),h=host.getBoundingClientRect(),k=box.cloneNode(true);k.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id')});k.removeAttribute('id');k.setAttribute('aria-hidden','true');k.inert=true;k.classList.add('orb-cover');if(getComputedStyle(host).position==='static')host.style.position='relative';k.style.cssText='position:absolute;pointer-events:none;margin:0;z-index:6;background:var(--ox-bg);top:'+(r.top-h.top+(host.scrollTop||0))+'px;left:'+(r.left-h.left)+'px;width:'+r.width+'px;min-height:'+r.height+'px';
  box.style.minHeight=r.height+'px';box.classList.add('orb-under');host.appendChild(k);try{run()}catch(e){}var n=0,ok=0;(function w(){n++;var ld=[].some.call(box.querySelectorAll('.ox-skel,.ox-ld,.orb-loader,.p3-skel,.fx-spin'),function(e){var q=e.getBoundingClientRect();return q.width>0&&q.right>4&&q.left<innerWidth-4});ok=ld?0:ok+1;if(ok>2||n>40){done();var af=ORBLIVE.after;ORBLIVE.after=null;if(af)try{af()}catch(e){}k.remove();box.style.minHeight='';box.classList.remove('orb-under');done();busy=false;return}setTimeout(w,90)})()}
 var was=0;setInterval(function(){hook();if(!window.OX||!OX.el)return;var t=!!top();if(was&&!t&&fresh.under){dirty=dirty||Date.now()-600}was=t;if(dirty&&!busy&&Date.now()-dirty>450&&calm())fresh()},300);
 D.addEventListener('visibilitychange',function(){if(D.hidden){away=Date.now();return}if(away&&Date.now()-away>45000&&window.OX&&OX.el){try{window.OXL&&OXL.ping(myId())}catch(e){}dirty=Date.now()-300}away=0});
 window.addEventListener('pageshow',function(e){if(e.persisted&&window.OX&&OX.el){try{OXL.ping(myId())}catch(x){}dirty=Date.now()}});
 window.ORBLIVE={mine:mine,fresh:function(){dirty=Date.now()-1000},state:function(){return{dirty:dirty,busy:busy,calm:calm()}}}})();

/* ===== Team: draw the page down to refresh it, like the Whop app (23 Dec 2026, owner: "the feel is parallel to you drawing it ... you release it, you go back").
   The bar and the tabs stay; the page opens under them, the spokes appear one by one, and every step of the way is one tick (orbDraw in brand.js). Only the team. */
(function(){var D=document,H=D.documentElement,g=null,run=false,STEP=5,FULL=56,HOLD=50,SP='';for(var s=0;s<8;s++)SP+='<i style="--a:'+s*45+'deg;--n:'+s+'"></i>';
 function here(){return window.OX&&OX.role==='team'&&OX.el&&innerWidth<1000&&!run&&(!OX.depth||!!purse())&&!/^(ai|wa|settings)$/.test(OX.cur||'')&&window.ORBLIVE&&ORBLIVE.state().calm&&!ORBLIVE.state().busy&&!H.classList.contains('aix-on')&&!D.querySelector('.has-thread,.oxv.on,.lb-ov,#orb-lb,#orb-ask')}
 /* My wallet is a page on top of the others: it reads its own balance again */
 function purse(){var s=D.getElementById('ox-stack'),p=s&&s.children.length>1?s.lastElementChild:null;return p&&p.querySelector('.mw-g')&&window.ORBW&&ORBW.fresh?p:null}
 function bar(){var L=D.querySelectorAll('#ox .ox-top,#ox .ox-h,#ox .oxm-lh'),i,r;for(i=0;i<L.length;i++){r=L[i].getBoundingClientRect();if(r.width>200&&r.height>30&&r.top<20&&r.bottom>30)return L[i]}return null}
 function scroller(el,c){for(;el&&el!==c&&el.nodeType===1;el=el.parentElement){if(el.scrollHeight>el.clientHeight+2&&/auto|scroll/.test(getComputedStyle(el).overflowY))return el}return null}
 /* where the page opens: under the tabs when they stand right under the bar, else at the very top */
 function spot(c,sc){var rw=OX.cur==='spaces'&&D.querySelector('#ox .oxm-side .oxm-row');if(rw)return [rw.parentElement,rw];var b=sc&&c.contains(sc)?sc:c,t=[].filter.call(b.querySelectorAll('.fx-tabs,.ox-tabs,[role=tablist]'),function(x){return x.getClientRects().length&&!x.closest('[hidden]')})[0],r=b.getBoundingClientRect();
  if(t){var q=t.getBoundingClientRect(),p=t.parentElement,d=getComputedStyle(p),ph=getComputedStyle(t).position;if(q.top-r.top<70&&t.nextElementSibling&&(d.display==='block'||d.display==='flow-root'||d.display==='flex'&&d.flexDirection==='column')&&ph!=='fixed'&&ph!=='absolute')return [p,t.nextElementSibling]}return [b,b.firstChild]}
 function gap(c,sc,h){var w=spot(c,sc),e=D.createElement('div');e.className='ptr';e.setAttribute('aria-hidden','true');e.innerHTML='<b>'+SP+'</b>';e.style.height=(h||0)+'px';w[0].insertBefore(e,w[1]);return e}
 function draw(px){var k=Math.min(1,px/FULL),b=g.el.firstChild;g.el.style.height=px+'px';b.style.setProperty('--k',(k*8.4).toFixed(2));b.style.transform='scale('+(.72+.28*k).toFixed(3)+')';
  var n=Math.floor(px/STEP),far=px>=FULL;if(far!==g.far){g.far=far;g.n=n;if(far){try{orbDraw(true)}catch(e){}}else try{orbDraw()}catch(e){}}else if(n!==g.n){g.n=n;try{orbDraw()}catch(e){}}}
 function shut(e,then){if(!e||!e.isConnected)return then&&then();e.classList.remove('ptr-s');e.classList.add('ptr-m');void e.offsetHeight;e.style.height='0px';setTimeout(function(){e.remove();then&&then()},330)}
 D.addEventListener('touchstart',function(e){g=null;if(e.touches.length!==1||!here())return;var pw=purse(),c=pw?pw.querySelector('.ox-c'):D.getElementById('ox-c'),t=e.target,z=t.nodeName==='ORB-DRAW';if(!c||!z&&!c.contains(t)&&!(t.closest&&t.closest('.ox-top,.ox-h,.oxm-lh')))return;
  if(!z&&t.closest('input,textarea,select,[contenteditable],video,canvas,.ox-fab,.fx-fab,.osv-fab,.leaflet-container,[data-noptr]'))return;var sc=pw||(c.contains(t)?scroller(t,c):null);if((sc?sc.scrollTop:0)>0||!pw&&(window.scrollY||0)>0)return;g={pw:pw,x:e.touches[0].clientX,y:e.touches[0].clientY,c:c,sc:sc,z:z,n:0}},{capture:true,passive:true});
 D.addEventListener('touchmove',function(e){if(!g)return;if(e.touches.length>1){end();return}var t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
  if(!g.el){if(dy<=0&&Math.abs(dy)>3||Math.abs(dx)>6&&Math.abs(dx)>=dy){g=null;return}if(dy<=0)return;if(!g.z&&e.cancelable)e.preventDefault();if(dy<7)return;if(H.classList.contains('sb-drag')){g=null;return}g.el=gap(g.c,g.sc);H.classList.add('ptr-on');g.y+=6;dy-=6}
  /* never cancelled on the switch: the phone would stop ticking */
  if(!g.z&&e.cancelable)e.preventDefault();dy=Math.max(0,dy);draw(150*(1-1/(dy*.7/150+1)))},{capture:true,passive:false});
 function end(e){if(!g)return;var q=g;g=null;if(!q.el)return;H.classList.remove('ptr-on');if(!q.far||e&&e.type==='touchcancel')return shut(q.el);go(q)}
 D.addEventListener('touchend',end,{capture:true,passive:true});D.addEventListener('touchcancel',end,{capture:true,passive:true});
 function go(q){run=true;var el=q.el,t0=Date.now(),over=false;el.classList.add('ptr-m','ptr-s');el.firstChild.style.transform='';void el.offsetHeight;el.style.height=HOLD+'px';
  function fin(x){if(over)return;over=true;ORBLIVE.after=null;setTimeout(function(){shut(x&&x.isConnected?x:el,function(){run=false})},Math.max(0,950-(Date.now()-t0)))}
  setTimeout(function(){if(q.pw){try{ORBW.fresh()}catch(e){}return fin()}if(OX.cur==='spaces'){try{OX.refresh()}catch(e){}var n=0;(function w(){var c=D.getElementById('ox-c');if(++n>30||c&&c.querySelector('.oxm-row'))return fin();setTimeout(w,90)})();return}
   /* the new page arrives under the old picture; the opening is put into it before the picture goes, so nothing jumps */
   ORBLIVE.after=function(){var c=D.getElementById('ox-c');if(!c)return fin();var x=el.isConnected?el:gap(c,null,HOLD);x.classList.add('ptr-s');fin(x)};ORBLIVE.fresh();var m=0;(function w(){if(over)return;var s=ORBLIVE.state();if(++m>70||m>12&&!s.dirty&&!s.busy)return fin();setTimeout(w,90)})()},360)}
 setInterval(function(){if(window.orbDrawBar&&window.OX&&OX.role==='team'&&innerWidth<1000&&!D.hidden)orbDrawBar(bar())},700);
 window.ORBPTR={gap:function(){return D.querySelector('.ptr')},busy:function(){return run}}})();

/* ===== The owner and the admins see everybody first (22 Dec 2026): Leads, Applications and Students open on "All"; everyone else on their own. ===== */
(function(){function hook(){if(!window.OX||!OX.tabs||OX.tabs.__all)return;var f=OX.tabs;OX.tabs=function(box,tabs,def){var a=[].slice.call(arguments);try{var p=OX.prof()||{};if(OX.role==='team'&&(p.is_owner||p.role==='admin')&&/^(leads|apps|students)$/.test(OX.cur||'')){var i=tabs.findIndex(function(t){return t[0]==='all'});if(i>-1){a[1]=[tabs[i]].concat(tabs.filter(function(t){return t[0]!=='all'}));a[2]='all'}}}catch(e){}return f.apply(OX,a)};OX.tabs.__all=1}
 var n=0,t=setInterval(function(){hook();if(++n>100)clearInterval(t)},100);hook()})();

/* ===== Marketplace (22 Dec 2026): one door in every portal; the code itself is only downloaded when someone opens it ===== */
(function(){var D=document,P=null;function base(){var s=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]');var u=s?s.src:'/assets/claude/x/student.js';return function(f){return u.replace('student.js',f)}}
 function load(){return P||(P=new Promise(function(ok,no){var b=base(),l=D.createElement('link');l.rel='stylesheet';l.href=b('market.css');D.head.appendChild(l);var s=D.createElement('script');s.src=b('market.js');s.onload=function(){window.OXMK?ok():no(new Error('x'))};s.onerror=function(){P=null;no(new Error('The marketplace did not load. Check your internet and try again.'))};D.head.appendChild(s);l.onload=l.onerror=function(){l.__ok=1}}))}
 async function page(box,arg){box.innerHTML='<div style="padding:28px;display:grid;place-items:center"><span class="orb-loader"></span></div>';try{await load();await OXMK.page(box,arg)}catch(e){box.innerHTML='<p style="padding:24px">'+(e&&e.message&&e.message!=='x'?e.message:'The marketplace did not load. Please try again.')+'</p>'}}
 function hook(){if(!window.OX||!OX.roles)return;['student','partner','team'].forEach(function(k){var R=OX.roles[k];if(!R||!R.byId||!R.sections||R.byId.market)return;var s={id:'market',label:'Marketplace',title:'Marketplace',icon:'grid',nav:false,hidden:true,noHead:true,wide:k==='partner',render:page};R.sections.push(s);R.byId.market=s});
  if(window.OCS&&!OCS.market)OCS.market=function(){OX.go('market')};
  /* the doors: the team's tools, the student's own menu */
  tdoor();
  door()}
 function door(){if(OX.role==='student'){var h=D.getElementById('oc-house');if(h&&!D.getElementById('oc-mk')){var c=D.createElement('section');c.id='oc-mk';c.className='np-rail oc-mk';c.innerHTML='<button type="button" class="oc-mk-c"><span>'+OX.i('grid')+'</span><div><b>Help with life in Türkiye <em class="orb-beta">Beta</em></b><small>Bank account, translation, airport and more, from checked partners</small></div>'+OX.i('chev','ox-chev')+'</button>';c.firstChild.onclick=function(){OX.go('market')};h.parentNode.insertBefore(c,h.nextSibling)}}}
 function tdoor(){if(OX.role==='team'){var g=D.querySelector('#ox.role-team .oc-more-g:not(.mw-door)');if(g&&!D.querySelector('.oc-mk-row')&&/manage/.test(location.hash)){var r=D.createElement('div');r.className='ox-li oc-more-row oc-mk-row';r.setAttribute('role','button');r.tabIndex=0;r.onclick=function(){OX.go('market')};var cd=g.nextElementSibling,inn=cd&&cd.classList.contains('tmm-card');if(inn)r.className='tmm-row oc-more-row oc-mk-row';r.innerHTML=(inn?'<span class="tmm-ic">':'<span class="ox-ib">')+OX.i('grid')+'</span>'+(inn?'<span class="tmm-t">':'<div>')+'<b>Marketplace <em class="orb-beta">Beta</em></b><small>Check and follow what partners sell</small>'+(inn?'</span>':'</div>')+OX.i('chev','ox-chev');if(inn)cd.insertBefore(r,cd.firstChild);else g.parentNode.insertBefore(r,g.nextSibling)}}}
 window.ORBMKDOOR=function(){door();/* only once the page has its final cards */if(D.querySelector('#ox.role-team .oc-more-g:not(.mw-door)+.tmm-card'))tdoor()};setInterval(hook,700);window.addEventListener('hashchange',function(){setTimeout(hook,60)})})();

/* ===== The student's road (24 Dec 2026, design v3, road.js): Home, Journey and Documents. Loaded for students only; if it cannot be loaded, the older pages show. ===== */
(function(){if(window.__orbRoad)return;var D=document,P=null;function base(f){var s=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]');return (s?s.src:'/assets/claude/x/student.js').replace('student.js',f)}
 function load(){return P||(P=new Promise(function(ok,no){var n=2,bad=0,t=setTimeout(function(){no(new Error('slow'))},9000),done=function(){if(--n)return;clearTimeout(t);window.ORBROAD&&!bad?ok():no(new Error('x'))},l=D.createElement('link');l.rel='stylesheet';l.href=base('road.css');l.onload=done;l.onerror=function(){bad=1;done()};D.head.appendChild(l);var s=D.createElement('script');s.src=base('road.js');s.onload=done;s.onerror=function(){bad=1;done()};D.head.appendChild(s)}))}
 window.__orbRoad=function(R){if(R.__road)return;R.__road=1;load().catch(function(){P=null});['home','journey','library'].forEach(function(k){var s=R.byId[k];if(!s)return;var old=s.render;s.render=async function(b,a){if(OX.el)OX.el.classList.remove('tv-onhero');if(!window.ORBROAD){b.innerHTML='<div style="padding:60px;display:grid;place-items:center"><span class="orb-loader"></span></div>';try{await load()}catch(e){P=null;return old.apply(this,[b,a])}}if(!b.isConnected)return;return ORBROAD[k](b,a)}});
  var L=R.byId.library;if(L){L.label=L.tab=L.title='Documents'}R.byId.journey.noHead=true;
  if(!R.byId.details){var ds={id:'details',label:'Passport details',tab:'Details',icon:'user',title:'Passport details',noHead:true,nav:false,hidden:true,render:function(b){history.replaceState(null,'',location.pathname+location.search+'#x/home');dispatchEvent(new HashChangeEvent('hashchange'));setTimeout(function(){OXS.identity()},650)}};R.sections.push(ds);R.byId.details=ds}
  if(window.OXS&&!OXS.identity){var IP=null;OXS.identity=function(o){if(window.ORBIDENT)return ORBIDENT(o);IP=IP||new Promise(function(ok,no){var n=2,d=function(){if(!--n)ok()},l=D.createElement('link'),s=D.createElement('script');l.rel='stylesheet';l.href=base('ident.css');l.onload=l.onerror=d;s.src=base('ident.js');s.onload=d;s.onerror=function(){IP=null;no()};D.head.appendChild(l);D.head.appendChild(s)});return IP.then(function(){ORBIDENT(o)},function(){OX.toast('That did not load. Check your internet and try again.',true)})}}
  if(window.OXS){var up=OXS.upload;OXS.upload=function(k){load().then(function(){ORBROAD.upload(k)},function(){up(k)})}}};
 /* our logo and name at the top left of the phone */
 setInterval(function(){try{if(!window.OX||OX.role!=='student'||!OX.el)return;var a=OX.el.querySelector('.ox-top .ox-top-logo');if(a&&!a.classList.contains('r3-lg')){a.classList.add('r3-lg');a.setAttribute('aria-label','myORBUNI, Home');a.innerHTML='<img src="/assets/claude/x/img/brand/badge.png" alt="" width="32" height="32"><b><i>my</i>ORBUNI</b>'}}catch(e){}},400)})();

/* ===== Student: a calmer Home and a real More (22 Dec 2026, owner).
   Home: the picture that filled half the screen is gone. A greeting, one compact card with their application (or the first step), four round
   shortcuts, then the page as before. More: the last tab, a full screen that slides in, with every tool; back arrow, swipe or Back closes it.
   Universities moved there from the bar (and is one of the shortcuts on Home). ===== */
(function(){if(window.__orbSM)return;window.__orbSM=1;var D=document,H=D.documentElement,E=function(s){return ORBX.esc(s)},I=function(n,c){return OX.i(n,c)},hq=function(k,e){return ORBX.hq(k,e)};
 var STEPS=['Submitted','Being reviewed','With the university','Offer received','Offer accepted','Deposit paid','Visa','Enrolled'];
 function phone(){return innerWidth<900}
 function hello(){var h=new Date().getHours();return h<5?'Good evening':h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
 function q(go,ic,t){return '<button type="button" class="sm-q" onclick="'+go+'"><i>'+I(ic)+'</i><span>'+t+'</span></button>'}
 /* the first thing a student sees: a slow, never-ending strip of students arriving, studying and graduating. Photos from Unsplash, free to use */
 var RL=[['photo-1541339907198-e08756dedf3f',1.5],['photo-1741528803192-5cb5412faa19',1],['photo-1594750852517-f37738fa2384',1.3],['photo-1726808260756-ec1d4eceaf71',.86],['photo-1627556704283-452301a45fd0',1.5],['photo-1532968899863-5b52ef155913',1.1],['photo-1612214495858-4f32b96155a7',.95],['photo-1627556704290-2b1f5853ff78',1.5]];
 function reel(){var one=RL.map(function(r,i){return '<i style="--r:'+r[1]+';--d:'+(-i*1.7)+'s"><img src="https://images.unsplash.com/'+r[0]+'?auto=format&fit=crop&w=420&q=74" alt="" decoding="async"'+(i<4?' fetchpriority="high"':'')+' onerror="this.parentNode.remove()"></i>'}).join('');return '<div class="sm-reel" aria-hidden="true"><div>'+one+one+'</div></div>'}
 function top(){var box=D.querySelector('#ox.role-student .np'),h=box&&box.querySelector('#np-hero');if(!h||box.querySelector('.sm-top'))return;
  if(window.ORBHOME)try{ORBHOME()}catch(e){}var s=h.querySelector('.np-slide');if(!s)return;var k=(s.querySelector('.np-k')||{}).textContent||'',t=(s.querySelector('h2')||{}).textContent||'',m=[].map.call(s.querySelectorAll('.np-meta span'),function(x){return x.textContent}),b=s.querySelector('.np-pill'),go=b?b.getAttribute('onclick'):"OX.go('journey')",bt=b?b.textContent.trim():'See your journey',st=k==='Documents needed'?1:STEPS.indexOf(k);
  var first=((OX.prof()||{}).first_name||'').trim(),app=st>-1||!/^Welcome/.test(k),card0=[].filter.call(box.querySelectorAll('.np-card'),function(x){var u=x.querySelector('.np-cap small'),n=x.querySelector('.np-cap b');return u&&n&&u.textContent===m[0]&&n.textContent===t})[0],pic=app&&card0&&card0.querySelector('.np-ph')?card0.querySelector('.np-ph').innerHTML:hq('campus',true);
  var d=D.createElement('section');d.className='sm-top';d.innerHTML=reel()+'<h1>'+hello()+(first?', '+E(first):'')+'</h1><div class="sm-card" role="link" tabindex="0" aria-label="'+E(app?t+', '+k:t)+'"><div class="sm-r"><div class="sm-tx">'+(app?'<em class="sm-st'+(/Offer|Deposit|Visa|Enrolled/.test(k)?' ok':/needed|Not successful/.test(k)?' bad':'')+'">'+E(k)+'</em>':'')+'<h2>'+E(app?t:'Study abroad, step by step')+'</h2><p>'+E(app?m.slice(0,2).join(' · '):'Pick up to three programmes. We apply for you.')+'</p></div><div class="sm-ph">'+pic+'</div></div>'
   +(st>-1?'<div class="sm-bar" role="img" aria-label="Step '+(st+1)+' of '+STEPS.length+'">'+STEPS.map(function(x,i){return '<i'+(i<st?' class="d"':i===st?' class="n"':'')+'></i>'}).join('')+'</div><p class="sm-nx">Step '+(st+1)+' of '+STEPS.length+(k==='Documents needed'?' · we need a document from you':STEPS[st+1]?' · next: '+STEPS[st+1].charAt(0).toLowerCase()+STEPS[st+1].slice(1):'')+'</p>':'')+'<button type="button" class="sm-go">'+E(bt)+'</button></div>'
   +'<div class="sm-qs">'+q("OX.go('unis')",'cap','Universities')+q("OCS.housing()",'home','Housing')+q("OCS.sch()",'star','Scholarships')+q("OX.go('market')",'globe','Help')+'</div>';
  var c=d.querySelector('.sm-card'),f=function(){if(b)b.click();else OX.go('journey')};c.onclick=function(){f()};c.onkeydown=function(e){if(e.key==='Enter'&&e.target===c)f()};h.parentNode.insertBefore(d,h);h.remove();var hk=D.getElementById('oc-mk');}
 /* ---- More ---- */
 function tile(go,ph,t,s,w){return '<button type="button" class="sm-t'+(w?' w':'')+'" data-go="'+go+'">'+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+({unis:'M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3.500 10 12 4l8.500 6z',house:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',sch:'M3 9.500 12 5l9 4.500-9 4.500zM7 11.700V16c1.500 1.300 3.200 2 5 2s3.500-.7 5-2v-4.300M21 9.500V15'}[go]||'M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.400 4.200 4.200 0 0 1 19.500 10C19.500 15.400 12 20 12 20z')+'"/></svg>'+'<span><b>'+t+'</b><small>'+s+'</small></span></button>'}
 function row(go,ic,t,s,x){return '<button type="button" class="sm-l'+(x?' '+x:'')+'" data-go="'+go+'"><i>'+I(ic)+'</i><span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span>'+(x==='bad'?'':I('chev','ox-chev'))+'</button>'}
 /* opened from More: the page shows a back arrow, and Back opens More again. Choosing another tab ends that */
 var SF='';function sf(){if(OX.el)OX.el.classList.toggle('sm-from',!!SF&&location.hash===SF)}window.addEventListener('hashchange',function(){if(SF&&location.hash!==SF)SF='';sf()});
 function go(a,b){window.__ocPush=1;setTimeout(function(){window.__ocPush=0},300);OX.go(a,b);SF=location.hash;sf();setTimeout(function(){scrollTo(0,0);sf()},60)}
 var GO={unis:function(){go('unis')},house:function(){OCS.housing()},sch:function(){OCS.sch()},life:function(){go('market')},news:function(){OCS.all()},comm:function(){if(window.OCF)OCF('communities')},find:function(){OXS.find('')},me:function(){OXS.profile()},docs:function(){go('library')},pay:function(){go('library','pay')},svc:function(){OXS.packages()},ref:function(){ORBX.refund()},couns:function(){go('space')},call:function(){OXS.reqCall()},help:function(){orbHelp()},guide:function(){orbOnboarding()},wnew:function(){window.open('/whats-new/','_blank','noopener')},bell:function(){OXS.alerts()},lock:function(){OXS.privacy()},look:function(){OX.account()},app:function(){OXAPP.open()},out:function(){OX.signOut()}};
 function back(f){var n=0;if(!D.querySelector('.sm-more'))return f();history.back();(function w(){if(D.querySelector('.sm-more')&&n++<30)return setTimeout(w,40);setTimeout(f,60)})()}
 function html(){var p=OX.prof()||{},nm=OX.name(p)||'You',app=window.OXAPP&&!(OXAPP.standalone&&OXAPP.standalone());
  return '<div class="sm-more"><button type="button" class="sm-me" data-go="me">'+OX.face(nm,p.photo_path,'lg',null,p.id)+'<span><b>'+E(nm)+'</b><small>'+E(p.email||'Your profile')+'</small></span>'+I('chev','ox-chev')+'</button>'
   +'<label class="sm-s">'+I('search')+'<input type="search" placeholder="Search everything here" aria-label="Search the tools" autocomplete="off"></label>'
   +'<div class="sm-ts">'+tile('unis','campus','Universities','Compare programmes and fees',1)+tile('house','bosphorus','Student housing','Rooms you can reserve')+tile('sch','grad','Scholarships','Up to 75% off tuition')+tile('life','galata','Help with life in Türkiye <em class="orb-beta">Beta</em>','Bank, translation, airport and more',1)+'</div>'
   +'<h3>Yours</h3>'+row('docs','doc','Documents','What you sent and what is missing')+row('pay','wallet','Payments and receipts','')+row('svc','star','Services','Your package and add-ons')+row('ref','clock','Ask for a refund','')
   +'<h3>Discover</h3>'+row('find','search','Find a programme','By subject, city or university')+row('news','globe','News from myORBUNI','')+(window.OCF?row('comm','users','Communities','Students at the same university'):'')
   +'<h3>Help</h3>'+row('couns','chat','Message your counsellor','')+row('call','phone','Ask for a call','')+row('help','help','Help and support','')+row('wnew','star','What\u2019s new','')+row('guide','play','Replay the welcome tour','')
   +'<h3>Settings</h3>'+row('look','gear','Appearance, tap feel and language','')+row('bell','bell','Notifications','')+row('lock','lock','Privacy and access','')+(app?row('app','phone','Get the app','On your home screen'):'')+row('out','out','Sign out','','bad')+'</div>'}
 var busy=0;
 function more(again){if(busy||!OX.el||D.querySelector('.sm-more'))return;busy=1;setTimeout(function(){busy=0},380);var ps=history.pushState;if(again)history.pushState=function(){};var c;try{c=OX.push('More',html())}finally{if(again)history.pushState=ps}
  if(!c)return;if(!again)try{history.replaceState(Object.assign({},history.state,{sm:1}),'')}catch(e){}if(OX.bub)OX.bub();rail();var w=c.querySelector('.sm-more');
  w.onclick=function(e){var b=e.target.closest('[data-go]');if(!b)return;var f=GO[b.dataset.go];try{f&&f()}catch(x){OX.toast('That did not open. Please try again.',true)}};
  var i=w.querySelector('input');i.oninput=function(){var v=i.value.trim().toLowerCase();w.classList.toggle('f',!!v);[].forEach.call(w.querySelectorAll('.sm-l,.sm-t'),function(r){r.hidden=!!v&&r.textContent.toLowerCase().indexOf(v)<0});[].forEach.call(w.querySelectorAll('h3'),function(h){var n=h.nextElementSibling,any=false;while(n&&n.tagName!=='H3'){if(!n.hidden)any=true;n=n.nextElementSibling}h.hidden=!any});w.querySelector('.sm-ts').hidden=![].some.call(w.querySelectorAll('.sm-t'),function(r){return !r.hidden})}}
 window.ORBMORE=more;
 /* laptop and tablet: while More is open, the side menu lights up More, not the page underneath */
 function rail(){var on=OX.role==='student'&&!!D.querySelector('.sm-more');if(!on&&!rail.w)return;rail.w=on;[].forEach.call(OX.el.querySelectorAll('.ox-rail a[data-id]'),function(a){a.classList.toggle('on',a.dataset.id===(on?'more':OX.cur))})}
 /* Back from Universities (or another page opened there) returns to More, then to where they were */
 window.addEventListener('popstate',function(){setTimeout(function(){if(history.state&&history.state.sm&&OX.el&&OX.role==='student'&&!D.querySelector('.sm-more'))more(true)},30)});
 D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#ox.role-student a[href="#x/more"]');if(!t)return;e.preventDefault();e.stopPropagation();more()},true);
 function hook(){if(!window.OX||!OX.roles||!window.ORBX)return;
  /* the old portal code writes its own address (#portal=…) over the new one; Back then had nowhere to go */
  if(OX.el&&OX.cur&&/^#portal=/.test(location.hash)&&H.classList.contains('ox-on')&&!(OX.R&&OX.R.byId[OX.cur]||{}).host)try{history.replaceState(history.state,'',location.pathname+location.search+'#x/'+OX.cur)}catch(e){}
  var R=OX.roles.student;if(!R||!R.byId||!R.sections)return;
  if(!R.byId.more){var s={id:'more',label:'More',tab:'More',icon:'grid',title:'More',noHead:true,render:function(b){history.replaceState(null,'',location.pathname+location.search+'#x/home');dispatchEvent(new HashChangeEvent('hashchange'));setTimeout(more,450)}};R.sections.push(s);R.byId.more=s;R.tabs=['home','journey','space','library','more'];if(window.__orbRoad)__orbRoad(R);
   var hm=R.byId.home,f=hm.render;hm.render=function(){var r=f.apply(this,arguments);if(OX.el)OX.el.classList.remove('tv-onhero');return r};
   var g=OX.go;OX.go=function(id,a){if(id==='more'&&!a&&OX.role==='student'&&OX.el)return more();return g.apply(this,arguments)};Object.keys(g).forEach(function(k){try{OX.go[k]=g[k]}catch(e){}});
   if(OX.el&&OX.role==='student'){OX.mountedFor=null;OX.unmount();try{if(window.OXBOOT)OXBOOT()}catch(e){}}}
  if(OX.role!=='student'||!OX.el)return;rail();if(OX.cur==='home'&&OX.el.classList.contains('tv-onhero'))OX.el.classList.remove('tv-onhero');top();
  var mt=OX.el.querySelector('.ox-tabs a[data-id="more"]');if(mt){if(!mt.dataset.hb){mt.dataset.hb='1';var ic=mt.querySelector('svg');if(ic)ic.outerHTML='<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'}
   var on=!/^(home|journey|space|library)$/.test(OX.cur||'');if(mt.classList.contains('on')!==on){mt.classList.toggle('on',on);if(OX.bub)OX.bub()}}
  /* a page that is not on the bar gets a back arrow at the top left */
  var tp=OX.el.querySelector('.ox-top');if(tp&&!tp.querySelector('.sm-bk')){var b=D.createElement('button');b.type='button';b.className='ox-ib sm-bk';b.setAttribute('aria-label','Back');b.innerHTML=I('back','ox-flip');b.onclick=function(){if(OX.cameFrom||OX.el.classList.contains('sm-from')||(history.state&&history.length>1))history.back();else OX.go('home')};tp.insertBefore(b,tp.firstChild)}}
 window.ORBTOP=function(){if(OX.role==='student'&&window.ORBX)try{top()}catch(e){}};hook();setInterval(hook,250);
})();

/* ===== Sliding never throws anyone out of their portal (22 Dec 2026, owner: "you slide and go back to the home page, or even sign out") =====
   1. A floor under the portal: the phone's own back swipe (iPhone, and both edges on Android) stops at the portal. It can close a page, a sheet or
      the menu, never leave to the website or the sign-in screen.
   2. Tabs are places, not steps, like X: going from tab to tab does not pile up in the history, so a back swipe does not replay old tabs.
   3. iPhone: the outer 14px on the left belong to the portal: they go back one page, or open the menu on a main page. A tap there still presses
      what is under it. If the phone still takes the finger, our page snaps to its place without a second slide.
   4. Students and partners stay signed in for 7 days (a second, older clock signed them out after 30 quiet minutes: corrected in the worker, __app). The team keeps its short clock. */
(function(){if(window.__ocFloor)return;window.__ocFloor=1;var D=document,H=D.documentElement,armed=false,top_='',N=0;
 function ready(){return !!(window.OX&&OX.el&&H.classList.contains('ox-on'))}
 function menu(){return !!D.querySelector('.ox-drawer.on')||H.classList.contains('pth-feeds-on')||!!(OX.el&&OX.el.classList.contains('p3-md'))}
 function quiet(){var s=history.state;return !OX.depth&&!D.getElementById('ox-sheet')&&!menu()&&!D.getElementById('om-menu-ov')&&!(s&&(s.ox||s.pth||s.sm||s.oxn))&&/^#x\//.test(location.hash)}
 function keep(){var s=history.state;if(ready()&&!(s&&s.orbBase)&&/^#x\//.test(location.hash))top_=location.pathname+location.search+location.hash}
 function arm(){if(!ready()){armed=false;return}if(armed||!quiet()||!tab(OX.cur)||/* a page opened from More has a way back: no floor under it, or Back would stop there (found 23 Dec 2026) */OX.el.classList.contains('p3-from')||OX.el.classList.contains('sm-from')||H.classList.contains('bk-in'))return;armed=true;keep();try{history.replaceState({orbBase:1},'',top_);history.pushState({orbTop:1},'',top_)}catch(e){armed=false}}
 D.addEventListener('click',arm,true);window.addEventListener('hashchange',keep);
 window.addEventListener('popstate',function(e){keep();if(!(e.state&&e.state.orbBase)||!ready()||!top_)return;N++;var el=OX.el,same=location.pathname+location.search+location.hash===top_;
  if(!same){OX.el=null;var back=function(){removeEventListener('hashchange',back);clearTimeout(t);if(!OX.el)OX.el=el},t=setTimeout(back,80);addEventListener('hashchange',back);try{history.replaceState({orbBase:1},'',top_)}catch(x){}}
  history.forward()});
 window.__ocFloorN=function(){return N};
 /* tabs replace each other */
 function tab(id){var R=window.OX&&OX.R;return !!(R&&(R.tabs&&R.tabs.indexOf(id)>-1||D.querySelector('#ox .ox-tabs a[data-id="'+id+'"]')))}
 function swap(h){if(window.__ocPush)return false;/* opened from More: Back has to find its way there */var m=/^#x\/([^\/?]+)$/.exec(h||'');if(!m||!ready()||!quiet()||location.hash===h||!tab(m[1])||!tab(OX.cur)||!armed)return false;window.__plSwap=1;location.replace(location.href.replace(/#.*$/,'')+h);return true}
 var P=null;window.addEventListener('pointerdown',function(e){P=null;var a=e.target&&e.target.closest&&e.target.closest('#ox .ox-tabs a[data-id]');if(a&&!e.button)P={a:a,x:e.clientX,y:e.clientY}},true);
 window.addEventListener('pointerup',function(e){var p=P;P=null;if(!p||Math.abs(e.clientX-p.x)>9||Math.abs(e.clientY-p.y)>9)return;swap(p.a.getAttribute('href'))},true);
 function hook(){if(!window.OX||!OX.go||OX.go.__tb)return;var g=OX.go,w=function(id,arg){if(!arg&&id!=='more'&&P&&swap('#x/'+id))return;return g.apply(this,arguments)};Object.keys(g).forEach(function(k){try{w[k]=g[k]}catch(e){}});w.__tb=1;OX.go=w}
 setInterval(hook,900);hook();
 /* iPhone's own back swipe: the finger is taken away from us */
 var ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1||!!window.__edgeForce,sys=0,x0=99;
 if(!('ontouchstart' in window))return;
 D.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{capture:true,passive:true});
 D.addEventListener('touchcancel',function(){if(x0<44||x0>innerWidth-44)sys=Date.now()},{capture:true,passive:true});
 window.addEventListener('popstate',function(){if(Date.now()-sys<1500){H.classList.add('sys-back');setTimeout(function(){H.classList.remove('sys-back')},700)}},true);
 if(!ios)return;
 var ed=null,g=null;
 function strip(){var on=ready()&&!D.querySelector('#wsx.on,.oc-story,.vx.on');if(on&&!ed){ed=D.createElement('div');ed.id='ox-edge';ed.setAttribute('aria-hidden','true');ed.setAttribute('data-no-tap','');
   ed.addEventListener('touchstart',function(e){if(e.cancelable)e.preventDefault();e.stopPropagation();/* the first, older menu of the partner portal listened too: two menus moved at once (found 23 Dec 2026) */var t=e.touches[0];g={x:t.clientX,y:t.clientY,m:0,on:0}},{passive:false});
   ed.addEventListener('touchmove',function(e){if(e.cancelable)e.preventDefault();e.stopPropagation();if(!g)return;var t=e.touches[0],dx=Math.abs(t.clientX-g.x),dy=Math.abs(t.clientY-g.y);if(dx>8||dy>8)g.m=1;
    if(!g.on&&dx>26&&dx>dy*1.3){g.on=1;var st=D.querySelector('#ox #ox-stack');if(st&&st.children.length<2&&!D.getElementById('ox-sheet')&&!menu()&&OX.role==='team'&&innerWidth<700&&OX.drawer&&!(window.ORBBACK&&ORBBACK.inner()))OX.drawer()}
    else if(!g.on&&dy>10){window.scrollBy(0,(g.ly||g.y)-t.clientY)}g.ly=t.clientY},{passive:false});
   ed.addEventListener('touchend',function(e){e.stopPropagation();var k=g;g=null;if(!k||k.m)return;ed.style.display='none';var t=D.elementFromPoint(k.x,k.y);ed.style.display='';if(t)t.click&&t.click()},{passive:true});D.body.appendChild(ed)}
  if(ed)ed.style.display=on?'':'none'}
 setInterval(strip,800);strip()})();

/* ===== Colour where it means something (22 Dec 2026, owner: "I'm not saying you should make everything black and white") =====
   Status words carry their colour: blue = new, amber = waiting for someone, green = good news, red = a problem. */
(function(){if(window.__ocTone)return;window.__ocTone=1;
 var T=[['red',/reject|refus|declin|withdrawn|cancel|overdue|expired|failed|lost|missing|dispute|not approved|blocked/i],['green',/offer|accepted|enrol|admitted|approved|verified|paid|active|complete|arrived|done|won|converted|live|granted/i],['amber',/review|wait|pending|need|document|draft|follow|contacted|progress|hold|unpaid|due|soon|quot/i],['blue',/submitted|new|open|sent|applied|application|assigned|qualified|interested/i]];
 function paint(){if(!window.OX||!OX.el||OX.role!=='team'||document.hidden)return;document.querySelectorAll('#ox .ox-pill:not([data-tn]),.ox-sheetwrap .ox-pill:not([data-tn]),#ox .pf-tag:not([data-tn])').forEach(function(e){var t=e.textContent,k='';for(var i=0;i<T.length;i++)if(T[i][1].test(t)){k=T[i][0];break}e.dataset.tn=k||'none'})}
 setInterval(paint,300)})();

/* ===== One small hint the first time a main place is opened (22 Dec 2026, owner). Once per person, kept on the account, never repeated. ===== */
(function(){if(window.__ocHint)return;window.__ocHint=1;var D=document,cur='',since=0;
 var H={partner:{students:['users','Your students live here','Tap one to see every step: documents, application, offer, visa. The + adds a new student in 30 seconds.'],spaces:['chat','Write to the myORBUNI team','One chat for students, documents and payments. We answer here first.'],wallet:['wallet','Your money in one place','Balances is what you have now, Analytics is how you grow. Swipe sideways to change.'],market:['grid','Sell your own services','Airport pickup, rooms, translation: add it once, and students can order it.']},
  team:{leads:['users','Newest first','Tap a name to call, write or move them to the next step. The coloured word shows where they are.'],manage:['grid','Every tool in one list','Type in the box at the top to jump straight to a tool.']}};
 function ls(){try{return JSON.parse(localStorage.getItem('oc-tips')||'{}')||{}}catch(e){return {}}}
 /* never on top of the round button, also when that button arrives later */
 function clear(e){var up=0;[].forEach.call(D.querySelectorAll('.ox-fab,.osv-fab'),function(b){var q=b.getBoundingClientRect(),z=e.getBoundingClientRect();if(q.width&&q.right>z.left&&q.left<z.right&&q.top<innerHeight&&q.top>innerHeight/2)up=Math.max(up,Math.round(innerHeight-q.top+12))});if(up)e.style.bottom=up+'px'}
 setInterval(function(){try{if(!window.OX||!OX.el||!H[OX.role]||D.hidden)return;var t=D.getElementById('oc-tip');if(t&&t.dataset.h){if(OX.depth||D.getElementById('ox-sheet')||OX.el.classList.contains('p3-md')){t.classList.remove('on');setTimeout(function(){t.remove()},260);return}clear(t)}if(OX.cur!==cur){cur=OX.cur;since=Date.now();if(t&&t.dataset.h)t.remove();return}
  var x=H[OX.role][cur],s=ls(),k=OX.role+'-'+cur;if(!x||s[k]||t||Date.now()-since<1400||OX.depth||D.querySelector('.ox-sheetwrap,#ox-sheet,.pp-wrap,#oc-app,#p3-tour,#oc-push,#wsx.on,.ox-drawer.on,.oxn-pop')||D.documentElement.classList.contains('pth-feeds-on')||OX.el.classList.contains('p3-md'))return;
  try{if(OX.role==='partner'&&!localStorage.getItem('p3-tour-v1'))return}catch(e){}
  s[k]=Date.now();localStorage.setItem('oc-tips',JSON.stringify(s));var e=D.createElement('div');e.id='oc-tip';e.className='oc-tip';e.dataset.h='1';e.setAttribute('role','status');e.innerHTML='<span class="oc-tip-ic">'+OX.i(x[0])+'</span><div><b>'+x[1]+'</b><p>'+x[2]+'</p></div><button type="button">Got it</button>';D.body.appendChild(e);clear(e);requestAnimationFrame(function(){e.classList.add('on')});e.querySelector('button').onclick=function(){e.classList.remove('on');setTimeout(function(){e.remove()},300)}}catch(e){}},500)})();

/* The end of every checkout in the portal (22 Dec 2026, like the owner's recording): a big green tick that draws itself, with its own feel and sound.
   Only on the face the server has confirmed; a declined payment gets the "problem" feel. */
(function(){setInterval(function(){try{var ok=document.querySelector('#wsx .wsx-done .ok:not([data-ck]),#pay-ov .paychk .ok:not([data-ck])');if(!ok||ok.classList.contains('wait'))return;ok.setAttribute('data-ck','1');
 if(ok.classList.contains('bad')){window.orbCue&&orbCue('error');return}
 ok.classList.add('oc-ck');ok.innerHTML='<svg viewBox="0 0 96 96" aria-hidden="true"><circle class="rg" cx="48" cy="48" r="44"/><circle cx="48" cy="48" r="44"/><path d="m30 49.5 12.5 12.5L67 36"/></svg>';setTimeout(function(){window.orbCue&&orbCue('money')},260)}catch(e){}},200)})();

/* A waiting offer letter (22 Dec 2026): on Home and in Library the student sees that it is there, who it is from and until when, with one button to open it.
   The file itself is locked in the database until the service fee, or its first part, is paid; then the card goes and the letter is in Library. */
(function(){var WL=null,at=0,busy=0;function due(d){if(!d)return'';var n=Math.round((new Date(d+'T12:00:00')-new Date())/864e5);return 'Valid until '+new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+(n>0&&n<45?' · '+n+' day'+(n===1?'':'s')+' left':'')}
 async function load(){if(busy)return;busy=1;try{var r=await orbSB.rpc('my_waiting_letters');if(!r.error){WL=r.data||[];at=Date.now()}else at=Date.now()-3e4}catch(e){at=Date.now()-3e4}busy=0}
 function card(l){var d=document.createElement('section');d.className='oc-wl';d.dataset.l=l.id;d.innerHTML='<span class="oc-wl-i" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="17" height="12.5" rx="2.8"/><path d="m4.5 8 7.5 5.6L19.5 8"/></svg></span><div><b>Your offer letter is ready</b><p>'+OX.esc([l.university,l.course].filter(Boolean).join(' · ')||'From your university')+'</p>'+(l.until?'<small>'+OX.esc(due(l.until))+'</small>':'')+'</div><button type="button" class="oc-wl-b">Open my letter</button>';d.querySelector('button').onclick=function(){sheet(l)};return d}
 async function sheet(l){var b=OX.sheet('<div class="oc-wls"><h2>'+OX.esc(l.university||'Your offer')+'</h2><p>'+OX.esc([l.course,due(l.until)].filter(Boolean).join(' · '))+'</p><div class="oc-wls-p"><i></i><i></i><i></i></div><p class="oc-wls-n">Pay the myORBUNI service fee and the letter opens straight away. In parts, it opens with the first one. Tuition is separate and goes to the university.</p><button type="button" class="ox-btn wide oc-wls-g">See the services</button><button type="button" class="ox-btn wide ghost oc-wls-c">Ask my counsellor</button></div>',{title:'Open your offer letter'});
  b.querySelector('.oc-wls-g').onclick=function(){OXS.packages()};b.querySelector('.oc-wls-c').onclick=function(){OX.closeSheet(true);OX.go('space')};
  try{var q=await Promise.all([orbSB.from('service_packages').select('id,name,price').eq('active',true).order('sort'),orbSB.rpc('service_fee_words')]),w=String(q[1].data||'').split('\n');b.querySelector('.oc-wls-p').innerHTML=(q[0].data||[]).map(function(p){var x=(w.filter(function(s){return s.indexOf(p.name+':')===0})[0]||'').split(', or ').pop();return '<button type="button"><span><b>'+OX.esc(p.name)+'</b><small>'+OX.esc(/part/.test(x)?'or '+x:'')+'</small></span><em>'+OX.esc(OX.money(p.price))+'</em></button>'}).join('');b.querySelectorAll('.oc-wls-p button').forEach(function(x){x.onclick=function(){OXS.packages()}})}catch(e){b.querySelector('.oc-wls-p').remove()}}
 setInterval(function(){try{if(!window.OX||OX.role!=='student'||!OX.el||!window.orbSB||!window.OXS)return;if(!at||Date.now()-at>6e4&&document.visibilityState==='visible')load();if(!WL)return;
  var have=document.querySelectorAll('#ox .oc-wl');have.forEach(function(e){if(!WL.some(function(l){return l.id===e.dataset.l}))e.remove()});if(!WL.length)return;
  var pg=document.querySelector('#ox-stack .om-page:last-child');if(!pg||pg.querySelector('.oc-wl')||document.querySelectorAll('#ox-stack .om-page').length>1)return;
  if(OX.cur==='home'){var h=pg.querySelector('.np>.sm-top')||pg.querySelector('#tv-hero');if(h)WL.forEach(function(l){h.parentNode.insertBefore(card(l),h.nextSibling)})}
  else if(OX.cur==='library'){var g=pg.querySelector('.tv-docs');if(g)WL.forEach(function(l){g.parentNode.insertBefore(card(l),g)})}}catch(e){}},500);
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')at=0});window.__ocWL=function(){at=0}})();

/* ---------- Choosing programmes (22 Dec 2026, owner: students tapped Apply and only then read, in red at the bottom, that a programme is
   closed; one tried fifteen). Every programme now says on itself whether it is open ("Open for Spring 2027") or closed ("Closed until
   Fall 2027"). Open ones come first, a closed one cannot be chosen by mistake and offers "Tell me when it opens". The same chooser is used
   in the application steps (#lu-card, step 5), on "Your choices" and from every Apply button. The database still has the last word. */
(function(){if(window.__ocPk)return;window.__ocPk=1;var D=document,H=D.documentElement;
 var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 function db(){return window.orbSB||window.sb||(window.OX&&OX.sb&&OX.sb())}
 function uid(){try{var m=window.OX&&OX.me&&OX.me();if(m&&m.id)return m.id}catch(e){}return UID}var UID=null;
 async function who(){if(uid())return uid();try{var r=await db().auth.getSession();UID=r.data.session.user.id}catch(e){}return UID}
 function cue(k){try{window.orbCue&&orbCue(k)}catch(e){}}
 var MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 function day(d){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(d||'');return m?(+m[3])+' '+MO[+m[2]-1]+(+m[1]!==new Date().getFullYear()?' '+m[1]:''):''}
 /* the next Fall (September): this year's until August, then next year's */
 function fall(){var n=new Date();return n.getMonth()<8?n.getFullYear():n.getFullYear()+1}
 function av(p){if(p.availability==='closed')return {k:'closed',t:'Closed until Fall '+fall()};if(!p.availability)return {k:'ask',t:'Ask us if it is open'};
  var s=String(p.intake||''),y=(/^(\d{4})/.exec(p.deadline||'')||[])[1]||'';if(y&&/spring/i.test(s)&&+String(p.deadline).slice(5,7)>8)y=String(+y+1);/* applying in November is for the spring after New Year */if(/spring/i.test(s))return {k:'open',t:'Open for Spring'+(y?' '+y:'')};var f=/(\d{4})\s*Fall/i.exec(s);if(f&&+f[1]>=fall())return {k:'open',t:'Open for Fall '+f[1]};return {k:'open',t:'Open now'}}
 window.__orbAv=av;
 function pill(p){var a=av(p);return '<span class="pk-s '+a.k+'">'+(a.k==='closed'?'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>':'<i></i>')+E(a.t)+'</span>'}
 var COL='id,course,university,university_id,city,country,degree_level,language,duration,net_fee,published_fee,discount_pct,is_yearly,deadline,availability,intake';
 /* one small list of what is open, so every card anywhere can say it */
 var MAP=null,MP=null;function map(){if(MAP)return Promise.resolve(MAP);if(MP)return MP;MP=db().from('programme_search').select('id,availability,intake,deadline').or('availability.is.null,availability.neq.closed').limit(1000).then(function(r){MP=null;if(r.error||!r.data||!r.data.length)return null;MAP={};r.data.forEach(function(p){MAP[p.id]=p});setTimeout(function(){MAP=null},6e5);return MAP},function(){MP=null;return null});return MP}
 function photo(n){try{var f=window.__ocXpPhoto&&window.__ocXpPhoto(n);if(f)return f}catch(e){}return ''}
 function money(n){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n)}catch(e){return '$'+Math.round(n)}}
 function ini(n){return String(n||'').replace(/university|üniversitesi/ig,'').trim().split(/\s+/).slice(0,2).map(function(w){return w[0]||''}).join('').toUpperCase()}
 function pic(n){var f=photo(n);return '<span class="pk-ph"><em>'+E(ini(n))+'</em>'+(f?'<img src="'+E(f)+'" alt="" loading="lazy" decoding="async" onerror="this.remove()">':'')+'</span>'}
 /* "tell me when it opens" */
 var WL=null;async function watchList(){if(WL)return WL;WL={};try{var r=await db().from('programme_watch').select('programme_id');(r.data||[]).forEach(function(x){WL[x.programme_id]=1})}catch(e){}return WL}
 async function watch(id,on){var me=await who();await watchList();var r=on?await db().from('programme_watch').upsert({profile_id:me,programme_id:+id},{onConflict:'profile_id,programme_id',ignoreDuplicates:true}):await db().from('programme_watch').delete().eq('profile_id',me).eq('programme_id',+id);if(r.error)return false;if(on)WL[id]=1;else delete WL[id];return true}
 var LV=[['Bachelor','Bachelor','Bachelor'],['Master','Master’s','Master'],['PhD','PhD','PhD'],['Associate','Associate','Associate']];
 function lvOf(s){s=String(s||'').toLowerCase();return /master|msc|mba|postgrad/.test(s)?'Master':/phd|doctor/.test(s)?'PhD':/associate|2.year|önlisans/.test(s)?'Associate':/bachelor|degree|undergrad|licen/.test(s)?'Bachelor':''}
 /* a subject also means its close neighbours: "civil" finds construction and structure too */
 var NEAR=[[/civil/i,['civil','construction','structur']],[/construction/i,['construction','civil']],[/comput|software/i,['comput','software','artificial intel','data sci']],[/business|manag/i,['business','management']],[/nurs/i,['nursing']],[/account|financ/i,['account','financ','econom']],[/psycholog/i,['psycholog']],[/law/i,['law']],[/pharm/i,['pharm']],[/dent/i,['dent']],[/architect/i,['architect']],[/international rel|politic/i,['international rel','politic']]];
 function words(q){return String(q||'').replace(/[%_,()*'"\\]/g,' ').split(/\s+/).filter(function(w){return w.length>1&&!/^(in|of|and|the|degree|programme|program|course|study|studies|masters?|bachelors?|phd|msc|bsc|ma|ba|engineering)$/i.test(w)}).slice(0,5)}
 var WT=[];
 function mount(host,o){o=o||{};var S={q:o.q||'',lv:'',lang:'',all:!!o.all,picks:(o.picks||[]).slice(),have:[],rows:[],more:false,det:{},seq:0,n:30,field:''};
  host.classList.add('opk');host.innerHTML='<div class="pk-sl"></div><div class="pk-find"><label class="pk-q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg><input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Course, university or city" aria-label="Find a programme"></label>'
   +'<div class="pk-rc" hidden></div><div class="pk-chips" data-r="lv" role="group" aria-label="Level"></div><div class="pk-chips" data-r="x" role="group" aria-label="More choices"></div></div><p class="pk-h" role="status"></p><div class="pk-l"></div><button type="button" class="pk-more" hidden>Show more</button>'+(o.wizard?'':'<div class="pk-bar" hidden><button type="button" class="pk-go"></button></div>');
  var $=function(q){return host.querySelector(q)},inp=$('input'),L=$('.pk-l'),HD=$('.pk-h');inp.value=S.q;
  function total(){return S.have.length+S.picks.length}
  function isPick(id){return S.picks.some(function(p){return String(p.id)===String(id)})}function isHave(id){return S.have.some(function(a){return String(a.p.id)===String(id)})}
  function slots(){var n=0,h='<div class="pk-top"><b>'+(total()?total()+' of 3 chosen':'Choose up to 3 programmes')+'</b><small>'+(total()?'Number 1 is your favourite.':o.wizard?'Green means you can apply today.':'Your counsellor checks everything before it goes to the university.')+'</small></div><ol>';
   S.have.forEach(function(a){n++;h+='<li class="sent"><i>'+n+'</i>'+pic(a.p.university)+'<span><b>'+E(a.p.course||'Programme')+'</b><small>'+E(a.p.university||'')+'</small><em>'+(a.status==='submitted'?'Sent to your counsellor':E(String(a.status||'').replace(/_/g,' ')))+'</em></span>'+(a.status==='submitted'||a.status==='draft'?'<button type="button" class="pk-x" data-un="'+E(a.id)+'" aria-label="Change '+E(a.p.course)+'">Change</button>':'')+'</li>'});
   S.picks.forEach(function(p){n++;var c=p.availability==='closed';h+='<li class="'+(c?'bad':'new')+'"><i>'+n+'</i>'+pic(p.university)+'<span><b>'+E(p.course)+'</b><small>'+E(p.university)+'</small>'+(c?'<em>'+E(av(p).t)+'. Please choose another.</em>':'')+'</span><button type="button" class="pk-x" data-rm="'+E(p.id)+'" aria-label="Remove '+E(p.course)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></li>'});
   $('.pk-sl').innerHTML=total()?h+'</ol>':h.replace(/<ol>$/,'');
   var b=$('.pk-bar');if(b){var ok=S.picks.filter(function(p){return p.availability!=='closed'}).length,bad=S.picks.length-ok;b.hidden=!S.picks.length;var g=$('.pk-go');g.disabled=!!bad;g.textContent=bad?'Remove the closed one first':'Send '+(ok===1?'this choice':ok+' choices')+' to '+(o.coun||'my counsellor')}}
  function card(p){var a=av(p),ch=isPick(p.id),hv=isHave(p.id),full=total()>=3&&!ch&&!hv,tr=/turk/i.test(p.language||'')&&!/english/i.test(p.language||'');
   return '<article class="pk-c '+a.k+(ch||hv?' on':'')+'" data-id="'+E(p.id)+'"><div class="pk-a">'+pic(p.university)+'<div class="pk-t"><h3>'+E(p.course)+'</h3><p>'+E([p.university,p.city].filter(Boolean).join(' · '))+'</p></div></div>'
    +'<div class="pk-m">'+pill(p)+(a.k==='open'&&p.deadline?'<span>Apply by '+E(day(p.deadline))+'</span>':'')+'</div><div class="pk-d"><span>'+E(String(p.degree_level||'').replace('Master Non-Thesis','Master’s, no thesis').replace('Master With Thesis','Master’s with thesis').replace(' degree',''))+'</span><span'+(tr?' class="tr"':'')+'>'+E(tr?'Taught in Turkish':p.language||'')+'</span><span>'+E(p.duration||'')+'</span></div>'
    +'<div class="pk-f"><div>'+(p.discount_pct&&Number(p.published_fee)>Number(p.net_fee)?'<s>'+money(p.published_fee)+'</s>':'')+'<b>'+(p.net_fee!=null?money(p.net_fee):'Ask us')+'</b>'+(p.net_fee!=null?'<small>'+(p.is_yearly===false?'in total':'a year')+'</small>':'')+'</div>'
    +(a.k==='closed'?'<button type="button" class="pk-w'+(WL&&WL[p.id]?' on':'')+'" data-w="'+E(p.id)+'" aria-pressed="'+!!(WL&&WL[p.id])+'">'+(WL&&WL[p.id]?'We will tell you':'Tell me when it opens')+'</button>':hv?'<button type="button" class="pk-b on" disabled>Sent</button>':'<button type="button" class="pk-b'+(ch?' on':'')+'" data-p="'+E(p.id)+'" aria-pressed="'+ch+'"'+(full?' data-full="1"':'')+'>'+(ch?'Chosen':'Choose')+'</button>')+'</div></article>'}
  function chips(){$('[data-r=lv]').innerHTML=LV.map(function(l){return '<button type="button" data-lv="'+l[0]+'" aria-pressed="'+(S.lv===l[0])+'">'+l[1]+'</button>'}).join('');
   $('[data-r=x]').innerHTML='<button type="button" data-all="0" aria-pressed="'+!S.all+'">Open now</button><button type="button" data-all="1" aria-pressed="'+S.all+'">Open and closed</button><span></span>'+['English','Turkish'].map(function(l){return '<button type="button" data-lang="'+l+'" aria-pressed="'+(S.lang===l)+'">'+l+'</button>'}).join('')}
  function base(openOnly){var q=db().from('programme_search').select(COL);if(S.lv)q=q.ilike('degree_level','%'+S.lv+'%');if(S.lang)q=q.ilike('language','%'+S.lang+'%');if(openOnly)q=q.or('availability.is.null,availability.neq.closed');return q.order('availability',{ascending:false,nullsFirst:false}).order('net_fee',{ascending:true,nullsFirst:false}).order('id').limit(S.n+1)}
  function by(q,ws){ws.forEach(function(w){w=w.replace(/[^\x00-\x7f]/g,'_');q=q.or('course.ilike.%'+w+'%,university.ilike.%'+w+'%,city.ilike.%'+w+'%')});return q}
  async function find(){var my=++S.seq,v=inp.value.trim(),src=v||S.field,ws=words(src);L.classList.add('dim');if(!L.children.length)L.innerHTML='<div class="pk-sk"></div><div class="pk-sk"></div><div class="pk-sk"></div>';HD.innerHTML='<span class="orb-lk">Checking fees, dates and '+(S.all?'every programme':'what is open now')+(src?' for “'+E(src)+'”':'')+'</span>';
   var r=await by(base(!S.all),ws),rows=(r&&r.data)||[],near=false,err=r&&r.error;
   if(!err&&rows.length<6&&src){var nn=NEAR.filter(function(x){return x[0].test(src)})[0];if(nn){var z=await base(!S.all).or(nn[1].map(function(w){return 'course.ilike.%'+w+'%'}).join(','));((z&&z.data)||[]).forEach(function(p){if(!rows.some(function(x){return x.id===p.id})){rows.push(p);near=true}})}}
   if(my!==S.seq||!host.isConnected)return;await watchList();if(my!==S.seq)return;L.classList.remove('dim');S.more=rows.length>S.n;S.rows=rows.slice(0,S.n);
   if(S.lv==='Master'||!S.lv)S.rows.sort(function(a,b){var x=av(a).k==='closed',y=av(b).k==='closed';return x-y||(/english/i.test(b.language||'')-/english/i.test(a.language||''))||0});
   var l=(LV.filter(function(x){return x[0]===S.lv})[0]||[])[1]||'',what=[l,v||S.field].filter(Boolean).join(' · ');
   if(err)HD.textContent='';else HD.textContent=rows.length?(v?'':'For you: ')+(what||'All programmes')+(S.all?'':', open now'):'';
   L.innerHTML=err?'<div class="pk-e"><b>We could not load the programmes</b><p>Check your connection and try again.</p><button type="button" data-again="1">Try again</button></div>':S.rows.length?S.rows.map(card).join(''):none(v,l);$('.pk-more').hidden=!S.more||!S.rows.length;MEM()}
  function none(v,l){var c=!S.all;return '<div class="pk-e"><b>'+(c?'Nothing is open'+(l?' at '+E(l)+' level':'')+(v?' for “'+E(v)+'”':'')+' right now':'No match for “'+E(v||S.field)+'”')+'</b><p>'+(c?'Most '+(l==='Master’s'||l==='PhD'?'programmes':'Bachelor and Associate programmes')+' open again for Fall '+fall()+'. You can see them now and we will tell you the day they open.':'Try a shorter word, another level, or ask your counsellor.')+'</p>'+(c?'<button type="button" data-all="1">See closed ones too</button>':'')+(S.lang?'<button type="button" data-lang="'+S.lang+'">Any language</button>':'')+(S.lv&&!c?'<button type="button" data-lv="'+S.lv+'">Any level</button>':'')+'</div>'}
  function MEM(){WT.forEach(function(f){f()})}
  function mark(){L.querySelectorAll('.pk-c').forEach(function(c){var p=S.rows.filter(function(x){return String(x.id)===c.dataset.id})[0];if(p){var d=D.createElement('div');d.innerHTML=card(p);c.replaceWith(d.firstChild)}})}
  function full(){cue('error');var t=$('.pk-sl');t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');var s=$('.pk-top small');s.textContent='You already have three. Remove one to add another.';try{t.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){}}
  async function add(p){if(isPick(p.id)||isHave(p.id))return;if(p.availability==='closed')return;if(total()>=3)return full();S.picks.push(p);cue('strong');slots();mark();o.onAdd&&o.onAdd(p,S)}
  function rm(id){var p=S.picks.filter(function(x){return String(x.id)===String(id)})[0];S.picks=S.picks.filter(function(x){return String(x.id)!==String(id)});cue('tick');slots();mark();o.onDrop&&p&&o.onDrop(p,S)}
  host.addEventListener('click',async function(e){var b=e.target.closest('button');if(!b||!host.contains(b))return;var d=b.dataset;
   if(d.p!=null){e.preventDefault();if(isPick(d.p))return rm(d.p);var p=S.rows.filter(function(x){return String(x.id)===d.p})[0];return p&&add(p)}
   if(d.rm!=null)return rm(d.rm);
   if(d.w!=null){var on=!(WL&&WL[d.w]);b.disabled=true;var ok=await watch(d.w,on);b.disabled=false;if(!ok){cue('error');b.textContent='Try again';return}cue(on?'success':'tick');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'We will tell you':'Tell me when it opens';return}
   if(d.lv){S.lv=S.lv===d.lv?'':d.lv;S.n=30;cue('tick');chips();return find()}
   if(d.lang){S.lang=S.lang===d.lang?'':d.lang;S.n=30;cue('tick');chips();return find()}
   if(d.all!=null){S.all=d.all==='1';S.n=30;cue('tick');chips();return find()}
   if(d.again)return find();if(b.classList.contains('pk-more')){S.n+=30;return find()}
   if(d.un){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Remove it?';cue('tick');setTimeout(function(){if(b.isConnected){b.dataset.sure='';b.textContent='Change'}},4000);return}b.disabled=true;var r=await db().from('applications').update({status:'withdrawn'}).eq('id',d.un).select('id');if(r.error||!r.data||!r.data.length){b.disabled=false;b.textContent='Ask your counsellor';cue('error');return}S.have=S.have.filter(function(a){return a.id!==d.un});cue('success');slots();mark();return}
   if(b.classList.contains('pk-go')&&o.send){b.disabled=true;b.textContent='Sending…';var er=await o.send(S);if(er==='wait'){b.disabled=false;slots();return}if(er){cue('error');if(/not available|closed/i.test(er)){MAP=null;var ids=S.picks.map(function(p){return p.id}),q=await db().from('programme_search').select(COL).in('id',ids);if(q.data&&q.data.length)S.picks=q.data}slots();var g=$('.pk-go');g.disabled=false;var n=D.createElement('p');n.className='pk-er';n.setAttribute('role','alert');n.textContent=er;var o0=$('.pk-bar .pk-er');o0&&o0.remove();g.parentNode.insertBefore(n,g);setTimeout(function(){n.remove()},7000)}}});
  var t;inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){S.n=30;find()},260);rcs()});inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();inp.blur()}});
  /* the last searches come back when the field is empty: tapping is easier than remembering */
  function rcs(){var R=$('.pk-rc'),a=window.orbRecent?orbRecent().slice(0,4):[],on=document.activeElement===inp&&!inp.value.trim()&&a.length;R.hidden=!on;if(on)R.innerHTML='<small>Recent</small>'+a.map(function(x){return '<button type="button" data-rq="'+E(x)+'">'+E(x)+'</button>'}).join('')}
  inp.addEventListener('focus',rcs);inp.addEventListener('blur',function(){if(inp.value.trim().length>2&&window.orbRemember)orbRemember(inp.value);setTimeout(rcs,250)});
  $('.pk-rc').addEventListener('click',function(e){var b=e.target.closest('[data-rq]');if(!b)return;e.stopPropagation();cue('tick');inp.value=b.dataset.rq;$('.pk-rc').hidden=true;S.n=30;find()});
  slots();chips();
  (async function(){var me=await who();var q=await Promise.all([db().from('student_details').select('level_of_study,field_of_interest').eq('profile_id',me).maybeSingle(),o.wizard?Promise.resolve({data:[]}):db().from('applications').select('id,status,choice_rank,programme_id').eq('profile_id',me).neq('status','withdrawn').order('choice_rank')]);
   S.det=(q[0]&&q[0].data)||{};S.lv=o.q?'':lvOf(S.det.level_of_study);S.field=o.q?'':String(S.det.field_of_interest||'').trim().slice(0,60);
   var ap=(q[1]&&q[1].data)||[];if(ap.length){var r=await db().from('programme_search').select(COL).in('id',ap.map(function(a){return a.programme_id})),m={};(r.data||[]).forEach(function(p){m[p.id]=p});S.have=ap.map(function(a){return {id:a.id,status:a.status,p:m[a.programme_id]||{id:a.programme_id,course:'Programme'}}})}
   S.picks=S.picks.filter(function(p){return !isHave(p.id)});
   var nd=S.picks.filter(function(p){return !('availability' in p)}).map(function(p){return p.id});if(nd.length){var z=await db().from('programme_search').select(COL).in('id',nd);S.picks=S.picks.map(function(p){return ((z.data||[]).filter(function(x){return x.id===p.id})[0])||p})}
   if(total()>3)S.picks=S.picks.slice(0,Math.max(0,3-S.have.length));slots();chips();find();o.ready&&o.ready(S)})();
  return {S:S,find:find,redraw:function(){slots();mark()}}}

 /* ---- the student portal: Your choices ---- */
 function hook(){if(!window.OXS||!window.OX||!OXS.choices)return setTimeout(hook,150);if(OXS.choices.__pk)return;
  var f=async function(pre){try{OX.closeSheet(true)}catch(e){}var c=OX.push('Choose programmes','<div class="pk-w"></div>');if(!c)return;var u=window.__ocUni;window.__ocUni=null;var un=u&&Date.now()-u.t<8000?u.n:'';
   var cn='';try{cn=(window.__ocCname&&__ocCname())||''}catch(e){}if(/^your /i.test(cn))cn='';
   mount(c.querySelector('.pk-w'),{q:un||'',all:!!un,picks:pre&&pre.id!=null&&(!MAP||MAP[pre.id])?[pre]:[],coun:cn,send:async function(S){/* what the passport says comes first; when it is all there it is sent in the same tap */if(!S.idok&&OXS.identity){var idj=null;try{idj=(await db().rpc('my_details')).data}catch(e){}if(idj&&idj.missing>0){OXS.identity({cta:S.picks.length===1?'Send my application':'Send my '+S.picks.length+' applications',then:async function(){S.idok=1;var m=await put(S);if(m)return m;OX.popTop();return ''}});return 'wait'}}return put(S)}});
   async function put(S){var me=await who(),rows=S.picks.map(function(p,i){return {profile_id:me,programme_id:p.id,choice_rank:S.have.length+i+1,status:'submitted',submitted_at:new Date().toISOString()}});
     var r=await db().from('applications').insert(rows);if(r.error){var m=r.error.message||'';return /at most 3/.test(m)?'You can have three programmes at a time.':/not available/i.test(m)?'One of these has just closed. Remove it and send the rest.':'That did not send. Check your connection and try again.'}
     cue('success');done(c,S,cn);return ''}};f.__pk=1;OXS.choices=f}
 hook();
 var NEED={passport:'Your passport',certificate:'Your last certificate',transcript:'Your transcript',profile_photo:'Your photo'};
 async function done(c,S,cn){var k=S.picks.length;c.innerHTML='<div class="pk-w opk pk-ok"><svg class="pk-tick" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><path d="M25 41.5 36 52l20-23"/></svg><h2>'+(k===1?'Your choice is':'Your '+k+' choices are')+' with '+E(cn||'your counsellor')+'</h2><ul class="pk-dl">'+S.picks.map(function(p){return '<li>'+pic(p.university)+'<span><b>'+E(p.course)+'</b><small>'+E(p.university)+'</small></span></li>'}).join('')+'</ul><h3>What happens next</h3><ol class="pk-n"><li>Your counsellor checks your file and messages you in Space.</li><li>We send it to the university.</li><li>The answer shows in Journey, and we alert you.</li></ol><div class="pk-md"></div><button type="button" class="pk-go">See my journey</button></div>';
  c.querySelector('.pk-go').onclick=function(){try{OX.go('journey')}catch(e){}};try{for(var z0=c;z0;z0=z0.parentElement)if(z0.scrollTop)z0.scrollTop=0;scrollTo(0,0)}catch(e){}
  try{var r=await db().from('documents').select('kind,status').eq('profile_id',await who()),h={};(r.data||[]).forEach(function(d){if(d.status!=='rejected')h[d.kind]=1});var ms=Object.keys(NEED).filter(function(x){return !h[x]});var b=c.querySelector('.pk-md');if(ms.length&&b){b.innerHTML='<h3>Still needed from you</h3>'+ms.map(function(x){return '<button type="button" class="pk-doc" data-k="'+x+'"><span>'+NEED[x]+'</span><em>Upload</em></button>'}).join('');b.onclick=function(e){var z=e.target.closest('[data-k]');if(z)try{OXS.upload(z.dataset.k)}catch(_){OX.go('library')}}}}catch(e){}}

 /* ---- the first-time application steps: step 5 keeps its own Back and Submit, the chooser does the choosing ---- */
 function wizard(){var res=D.getElementById('lu-res');if(!res||res.dataset.pk)return;res.dataset.pk='1';var cardEl=D.getElementById('lu-card'),pk=D.getElementById('lu-picked'),q=D.getElementById('lu-q');if(!pk||!cardEl)return;
  var ids=function(){return [].map.call(pk.querySelectorAll('.x[onclick]'),function(b){return (/luDrop\((\d+)\)/.exec(b.getAttribute('onclick'))||[])[1]}).filter(Boolean)},box=D.createElement('div');box.className='pk-wz';
  [pk,q&&q.parentNode,cardEl.querySelector('.f4'),D.getElementById('lu-found'),res].forEach(function(x){if(x)x.classList.add('pk-hide')});var h2=cardEl.querySelector('h2'),sub=cardEl.querySelector('.sub');[h2,sub].forEach(function(x){if(x)x.classList.add('pk-hide')});
  pk.parentNode.insertBefore(box,pk);var busy=0,P=null;
  function sync(){if(!P||busy)return;var have=ids(),mine=P.S.picks.map(function(p){return String(p.id)});if(have.slice().sort().join()===mine.slice().sort().join())return;
   db().from('programme_search').select(COL).in('id',have.length?have:[0]).then(function(r){var m={};(r.data||[]).forEach(function(p){m[p.id]=p});P.S.picks=have.map(function(i){return m[i]}).filter(Boolean);P.redraw()})}
  P=mount(box,{wizard:true,onAdd:async function(p){busy++;try{await window.luPick(+p.id)}catch(e){}busy--;sync()},onDrop:async function(p){busy++;try{await window.luDrop(+p.id)}catch(e){}busy--;sync()},ready:sync});
  new MutationObserver(function(){clearTimeout(box._t);box._t=setTimeout(sync,120)}).observe(pk,{childList:true,subtree:true});
  /* a closed choice left over from before: say so on the choice itself, before anything is sent */
  cardEl.addEventListener('click',function(e){var b=e.target.closest('.lu-nav .btn-p');if(!b||!P)return;var bad=P.S.picks.filter(function(p){return p.availability==='closed'});if(P.S.picks.length&&!bad.length)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();cue('error');var t=box.querySelector('.pk-sl'),s=box.querySelector('.pk-top small');t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');s.textContent=bad.length?'Remove the closed one and choose another.':'Choose at least one programme first.';try{t.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},true)}
 new MutationObserver(function(){if(D.getElementById('lu-res'))wizard()}).observe(D.getElementById('lu-card')||D.documentElement,{childList:true,subtree:true});if(D.getElementById('lu-res'))wizard();

 /* ---- every other programme card (university pages, subjects, search) says it too; open ones first ---- */
 var dq=0;function deco(){dq=0;var bs=D.querySelectorAll('.np-prog:not([data-av]),.sx-prog:not([data-av])');if(!bs.length)return;if(window.OX&&OX.role&&OX.role!=='student'&&OX.role!=='partner'&&!/staff|admin|team/.test(OX.role))return;
  map().then(function(M){if(!M)return;var pr=new Set();bs.forEach(function(c){if(c.dataset.av)return;var b=c.querySelector('.np-apply'),id=c.dataset.pid||(b&&(/applyP\('([^']+)'/.exec(b.getAttribute('onclick')||'')||[])[1]);if(!id){c.dataset.av='x';return}var p=M[id]||{availability:'closed'},a=av(p),t=c.querySelector('.np-prog-t,.sx-t');c.dataset.av=a.k;c.classList.add('av-'+a.k);
    if(t){var s=D.createElement('span');s.className='pk-in';s.innerHTML=pill(p);t.appendChild(s)}
    if(b&&a.k==='closed'){b.removeAttribute('onclick');b.className='np-apply pk-wb';var set=function(on){b.textContent=on?'We will tell you':'Tell me when it opens';b.classList.toggle('on',on);b.setAttribute('aria-label',b.textContent)};watchList().then(function(w){set(!!w[id])});b.onclick=async function(e){e.stopPropagation();var on=!(WL&&WL[id]);b.disabled=true;var ok=await watch(id,on);b.disabled=false;if(ok){cue(on?'success':'tick');set(on)}else cue('error')}}
    var row=c.parentNode&&c.parentNode.classList.contains('np-hit')?c.parentNode:c;row.dataset.avr=a.k;pr.add(row.parentNode)});
   pr.forEach(function(P){if(!P)return;var cl=[].filter.call(P.children,function(x){return x.dataset&&x.dataset.avr==='closed'}),op=[].filter.call(P.children,function(x){return x.dataset&&x.dataset.avr&&x.dataset.avr!=='closed'});if(!cl.length||!op.length)return;var last=op[op.length-1],i=[].indexOf.call(P.children,cl[0]);if(i<[].indexOf.call(P.children,last)){var after=P.children[P.children.length-1],nx=[].filter.call(P.children,function(x){return x.dataset&&x.dataset.avr}).pop().nextSibling;cl.forEach(function(x){P.insertBefore(x,nx)})}})})}
 new MutationObserver(function(){if(!dq)dq=setTimeout(deco,60)}).observe(H,{childList:true,subtree:true});
 window.__orbPk={mount:mount,av:av};
})();

/* ---------- "Turn on notifications" for the team and partners (22 Dec 2026, owner: it does not leave the screen) ----------
   The old bar listened for a tap on the button itself; on iPhone the finger lands on the tap-feel switch that sits on the button, so
   "Not now" and "Turn on" did nothing, and it also waited for the phone's own question before leaving. This one leaves at once on any
   answer, with a swipe, or by itself after 14 seconds, and an answer is remembered with the account. */
(function(){if(window.__ocPn)return;window.__ocPn=1;var D=document;
 function show(){if(D.getElementById('oc-pn')||window.pushState&&pushState()!=='default')return;var el=D.createElement('div');el.id='oc-pn';el.setAttribute('role','dialog');el.setAttribute('aria-label','Notifications');var p=window.OX&&OX.role==='partner';
  el.innerHTML='<span class="oc-pn-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 1.9H4.4z"/><path d="M10 21h4"/></svg></span><div><b>Never miss a message</b><p>'+(p?'Hear about your students and payments, even when myORBUNI is closed.':'Hear about messages and new students, even when myORBUNI is closed.')+'</p><span class="oc-pn-b"><button type="button" data-n="0">Not now</button><button type="button" class="go" data-n="1">Turn on</button></span></div>';
  D.body.appendChild(el);var gone=0,t=setTimeout(function(){bye()},14000);function bye(){if(gone)return;gone=1;clearTimeout(t);D.removeEventListener('click',out,true);el.classList.remove('on');el.style.transform='';setTimeout(function(){el.remove()},420)}
  el.addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(!b)return;try{localStorage.setItem('orb-push-asked','1')}catch(x){}if(b.dataset.n==='1'){try{var w=window.enablePush();if(w&&w.catch)w.catch(function(){})}catch(x){}}bye()});
  var y0=null,dy=0;el.addEventListener('touchstart',function(e){y0=e.touches[0].clientY;dy=0;el.style.transition='none'},{passive:true});el.addEventListener('touchmove',function(e){if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);el.style.transform='translateY('+dy+'px)'},{passive:true});
  el.addEventListener('touchend',function(){el.style.transition='';if(dy>60)bye();else el.style.transform='';y0=null});function out(e){if(el.contains(e.target))return;D.removeEventListener('click',out,true);if(!gone){e.preventDefault();e.stopPropagation();bye()}}setTimeout(function(){D.addEventListener('click',out,true)},500);requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on')})})}
 window.__orbPushNote=show;
 function busy(){return D.querySelector('.ox-sheetwrap.on,dialog[open],#oc-app,#oc-push,#oc-tip,#wsx,#oc-ct')||!D.documentElement.classList.contains('ox-on')}
 function take(b){b.remove();return;var n=0,iv=setInterval(function(){if(++n>40)return clearInterval(iv);if(busy())return;clearInterval(iv);show()},1500)}
 new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++){var x=ms[i].addedNodes[j];if(x.nodeType===1&&x.classList.contains('pushbar'))take(x)}}).observe(D.getElementById('portal')||D.documentElement,{childList:true,subtree:!D.getElementById('portal')});
 var b0=D.querySelector('.pushbar');if(b0)take(b0)})();

/* ===== Holding a message (22 Dec 2026): like X. The message lifts, the reactions sit in one row above it, a short menu opens below. The old sheet
   shared a class name with the emoji button in the text box, so the emojis fell on top of the options. The chat's own actions are kept: this only
   draws them, every tap is passed on to the button the chat made. */
(function(){if(window.__cxHold)return;window.__cxHold=1;var D=document,last=null,lx=0,ly=0,open=null;
 var P={reply:'<path d="M9 14L4 9l5-5"/><path d="M4 9h9a7 7 0 0 1 7 7v3"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.500 4H15"/>',fwd:'<path d="M15 14l5-5-5-5"/><path d="M20 9h-9a7 7 0 0 0-7 7v3"/>',hide:'<path d="M4 7h16M9 7V4.500h6V7M6.500 7l.8 12.500h9.400L17.500 7"/>',del:'<path d="M4 7h16M9 7V4.500h6V7M6.500 7l.8 12.500h9.400L17.500 7"/><path d="M10 11v5M14 11v5"/>'};
 var W={reply:'Reply',copy:'Copy text',fwd:'Forward',hide:'Delete for you',del:'Delete for everyone'},TOP=['\u2764\ufe0f','\ud83d\ude02','\ud83d\udc4d','\ud83d\ude4f','\ud83d\udd25','\ud83d\ude22'];
 function note(e){var r=e.target&&e.target.closest&&e.target.closest('.oxm-r[data-mid]');if(r){last=r;var t=e.touches?e.touches[0]:e;lx=t.clientX;ly=t.clientY}}
 D.addEventListener('touchstart',note,{capture:true,passive:true});D.addEventListener('contextmenu',note,true);
 function cue(k){try{window.orbTap&&orbTap(k)}catch(e){}}
 function shut(now){var o=open;if(!o)return;open=null;D.removeEventListener('keydown',key,true);D.documentElement.classList.remove('cxh-on');o.row.style.visibility='';if(now){o.el.remove();return}o.el.classList.add('out');setTimeout(function(){o.el.remove()},190)}
 function key(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut();return}if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'||!open)return;e.preventDefault();var b=[].slice.call(open.el.querySelectorAll('.cxh-m button')),i=b.indexOf(D.activeElement);(b[(i+(e.key==='ArrowDown'?1:-1)+b.length)%b.length]||b[0]).focus()}
 function show(box){var row=last,bub=row&&row.isConnected&&row.querySelector('.oxm-b');if(!bub)return false;shut(true);
  var emo={},act={};box.querySelectorAll('[data-e]').forEach(function(b){emo[b.dataset.e]=b});box.querySelectorAll('[data-k]').forEach(function(b){act[b.dataset.k]=b});var all=Object.keys(emo),top=TOP.filter(function(e){return emo[e]});if(top.length<4)top=all.slice(0,6);
  var mine=row.classList.contains('me'),on={};row.querySelectorAll('.oxm-rx .me[data-rx]').forEach(function(b){on[b.dataset.rx]=1});
  var el=D.createElement('div');el.className='cxh'+(mine?' me':'');el.setAttribute('role','dialog');el.setAttribute('aria-label','Message');
  el.innerHTML='<div class="cxh-bg"></div><div class="cxh-e">'+top.map(function(e,i){return '<button type="button" data-e="'+e+'"'+(on[e]?' class="on"':'')+' style="--i:'+i+'" aria-label="React '+e+'">'+e+'</button>'}).join('')+'<button type="button" class="cxh-more" aria-label="More reactions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg></button></div><div class="cxh-b"></div><div class="cxh-m" role="menu">'+['reply','copy','fwd','hide','del'].filter(function(k){return act[k]}).map(function(k){return '<button type="button" role="menuitem" data-k="'+k+'"'+(k==='del'||k==='hide'?' class="warn"':'')+'><span>'+W[k]+'</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">'+P[k]+'</svg></button>'}).join('')+'</div>';
  var pc=innerWidth>=900,r=bub.getBoundingClientRect(),c=bub.cloneNode(true);c.removeAttribute('id');c.classList.add('cxh-c');c.querySelectorAll('.oxm-tm').forEach(function(x){x.remove()});var cs=getComputedStyle(bub);['backgroundColor','color','borderRadius','padding','font','letterSpacing','boxShadow'].forEach(function(k){c.style[k]=cs[k]});c.style.width='max-content';c.style.setProperty('max-width',Math.ceil(r.width+10)+'px','important');el.querySelector('.cxh-b').appendChild(c);
  (D.getElementById('ox')||D.body).appendChild(el);D.documentElement.classList.add('cxh-on');open={el:el,row:row};
  var eb=el.querySelector('.cxh-e'),bb=el.querySelector('.cxh-b'),mb=el.querySelector('.cxh-m'),vh=(window.visualViewport?visualViewport.height:innerHeight),sa=parseFloat(getComputedStyle(el).paddingTop)||0,sb=parseFloat(getComputedStyle(el).paddingBottom)||0,G=10;
  var maxB=Math.max(60,vh-sa-sb-eb.offsetHeight-mb.offsetHeight-2*G-16),bh=Math.min(pc?r.height:bb.offsetHeight,maxB);bb.style.maxHeight=maxB+'px';
  var t=Math.max(sa+8+eb.offsetHeight+G,Math.min(r.top,vh-sb-8-mb.offsetHeight-G-bh));
  function side(n){var w=n.offsetWidth,x=mine?r.right-w:r.left;return Math.max(10,Math.min(x,innerWidth-10-w))}
  bb.style.left=r.left+'px';bb.style.top=t+'px';bb.style.setProperty('--dy',(r.top-t)+'px');bb.style.borderRadius=cs.borderRadius;eb.style.left=side(eb)+'px';eb.style.top=(t-G-eb.offsetHeight)+'px';mb.style.left=side(mb)+'px';mb.style.top=(t+bh+G)+'px';if(pc){el.classList.add('pc');bb.remove();if(vh-r.bottom<mb.offsetHeight+24){mb.style.top=Math.max(8,Math.min(r.top,vh-8-mb.offsetHeight))+'px';mb.style.left=(mine?Math.max(10,r.left-mb.offsetWidth-10):Math.min(innerWidth-10-mb.offsetWidth,r.right+10))+'px'}}else row.style.visibility='hidden';
  var born=Date.now();el.addEventListener('click',function(e){if(Date.now()-born<330){e.preventDefault();e.stopPropagation();return}var b=e.target.closest('button');if(!b){shut();return}
   if(b.classList.contains('cxh-more')){eb.classList.add('all');eb.innerHTML=all.map(function(x){return '<button type="button" data-e="'+x+'"'+(on[x]?' class="on"':'')+' aria-label="React '+x+'">'+x+'</button>'}).join('');eb.style.left=side(eb)+'px';eb.style.top=Math.max(sa+8,t-G-eb.offsetHeight)+'px';mb.hidden=true;cue('tick');return}
   if(b.dataset.e){cue('tap');b.classList.add('pop');setTimeout(function(){shut()},110);emo[b.dataset.e].onclick&&emo[b.dataset.e].onclick();return}
   var k=b.dataset.k;if(k==='del'&&!b.dataset.sure){b.dataset.sure=1;cue('tap');mb.innerHTML='<p>Delete this message for everyone?</p><button type="button" role="menuitem" data-k="del" data-sure="1" class="warn"><span>Delete</span></button><button type="button" role="menuitem" data-x="1"><span>Cancel</span></button>';mb.style.top=Math.min(t+bh+G,vh-sb-8-mb.offsetHeight)+'px';return}
   if(b.dataset.x){shut();return}
   cue(k==='del'||k==='hide'?'success':'tap');shut();var go=act[k];if(!go||!go.onclick)return;if(k==='del'){var q=window.confirm;window.confirm=function(){return true};try{go.onclick()}finally{window.confirm=q}}else go.onclick()});
  el.addEventListener('touchmove',function(e){if(!e.target.closest('.cxh-b,.cxh-e.all')&&e.cancelable)e.preventDefault()},{passive:false});el.addEventListener('contextmenu',function(e){e.preventDefault()});
  D.addEventListener('keydown',key,true);if(matchMedia('(hover:hover)').matches){var f=el.querySelector('.cxh-m button');f&&f.focus({preventScroll:true})}return true}
 (function hook(){if(!window.OX||!OX.sheet)return setTimeout(hook,300);if(OX.sheet.__cxh)return;var prev=OX.sheet;OX.sheet=function(h){if(typeof h==='string'&&/^<div class="oxm-emo">\s*<button data-e=/.test(h)&&last&&last.isConnected){var b=D.createElement('div');b.innerHTML=h;if(show(b))return b}return prev.apply(this,arguments)};for(var k in prev)try{OX.sheet[k]=prev[k]}catch(e){}OX.sheet.__cxh=1})();
 addEventListener('popstate',function(){shut(true)});addEventListener('hashchange',function(){shut(true)});
})();

/* A page opened on top of another one (More, Housing, Profile ...) always shows from its first line, on tablet and laptop too.
   Before, it was laid at the top of a page that was scrolled down, so its title and back arrow were out of sight. The page underneath keeps its place. */
(function(){var W=window,D=document,st=null,ro=W.ResizeObserver?new ResizeObserver(set):null;
 function set(){var s=D.getElementById('ox-stack');if(!s)return;if(s!==st){st=s;if(ro){ro.disconnect();ro.observe(s)}}var r=s.getBoundingClientRect(),e=D.documentElement.style;if(r.width){e.setProperty('--sk-l',r.left+'px');e.setProperty('--sk-w',r.width+'px')}}
 addEventListener('resize',set);
 (function hook(){if(!W.OM||!OM.push)return setTimeout(hook,300);var f=OM.push;OM.push=function(){set();return f.apply(this,arguments)};set()})();
})();

/* ===== WhatsApp inside the team portal (22 Dec 2026): the app itself (whatsapp.js) is only downloaded when somebody opens it.
   Doors: More tools, every WhatsApp alert, and every WhatsApp button on a lead, a student or an enquiry. ===== */
(function(){var D=document,P=null;function base(){var s=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]');var u=s?s.src:'/assets/claude/x/student.js';return function(f){return u.replace('student.js',f)}}
 function load(){return P||(P=new Promise(function(ok,no){var b=base(),n=0,done=function(){if(++n===2)window.OXWA?ok():no(new Error('x'))},l=D.createElement('link');l.rel='stylesheet';l.href=b('whatsapp.css');l.onload=l.onerror=done;D.head.appendChild(l);var s=D.createElement('script');s.src=b('whatsapp.js');s.onload=done;s.onerror=function(){P=null;no(new Error('x'))};D.head.appendChild(s)}))}
 async function page(box,arg){D.documentElement.classList.remove('orb-splash');if(!window.OXWA)box.innerHTML=OX.skel(6);try{await load()}catch(e){box.innerHTML=OX.fail(new Error('WhatsApp did not load. Check your internet and try again.'));return}return OXWA.page(box,arg)}
 window.orbWa=function(ph,name){load().then(function(){OXWA.open(ph,name)},function(){OX.toast('WhatsApp did not load. Try again.',true)})};
 function hook(){if(!window.OX||!OX.roles)return;var R=OX.roles.team;if(R&&R.byId&&R.sections&&!R.byId.wa){var s={id:'wa',label:'WhatsApp',title:'WhatsApp',icon:'wa',nav:false,hidden:true,noHead:true,wide:true,render:page};R.sections.push(s);R.byId.wa=s}
  if(window.OXTMX&&OXTMX.open&&!OXTMX.open.__wa){var o=OXTMX.open;OXTMX.open=function(k){if(k==='wa')return OX.go('wa');return o.apply(this,arguments)};OXTMX.open.__wa=1}
  /* whoever still reaches the old WhatsApp screen (an early tap, an old link) lands in the app */
  if(window.OXTM&&OXTM.add&&!OXTM.__wa&&window.OXTMX){OXTM.__wa=1;OXTM.add('wa',function(b){b.innerHTML='';location.replace('#x/wa')},'WhatsApp')}
  if(OX.role==='team'){if(/^#x\/m(\/wa)?$/.test(location.hash)&&D.querySelector('#ox .tw'))location.replace('#x/wa');
   /* the brand is spelled the same way in every tool */
   D.querySelectorAll('#ox .tmm-t b,#ox .tmm-t small').forEach(function(n){var t=n.textContent;if(/(^|[^y])orbuni/i.test(t))n.textContent=t.replace(/(^|[^y])orbuni/gi,'$1myORBUNI')})}}
 D.addEventListener('click',function(e){if(!window.OX||OX.role!=='team')return;var a=e.target.closest&&e.target.closest('a[href^="https://wa.me/"]');if(!a)return;var m=/^https:\/\/wa\.me\/(\d{8,16})/.exec(a.href);if(!m)return;e.preventDefault();e.stopPropagation();
  var r=a.closest('.ox-row,.ta-card,article,.ox-li'),b=r&&r.querySelector('b');orbWa(m[1],b?b.textContent.trim():'')},true);
 /* the row in More tools is ours from the first moment, however early the finger is */
 D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.tmm-row[onclick*="\'wa\'"]');if(!b||b.classList.contains('lock')||!window.OX||OX.role!=='team')return;hook();if(!(OX.R&&OX.R.byId&&OX.R.byId.wa))return;e.preventDefault();e.stopImmediatePropagation();OX.go('wa')},true);
 var lost=0;function there(){if(!window.OX||OX.role!=='team'||!OX.el||!OX.R||!OX.R.byId||!OX.R.byId.wa)return;if(/^#x\/(m\/)?wa(\/|$)/.test(location.hash)&&!D.getElementById('wx-app')&&!OX.depth){if(!lost)lost=Date.now();else if(Date.now()-lost>900){lost=Date.now()+4000;OX.go('wa',(/^#x\/wa\/([\w-]+)/.exec(location.hash)||[])[1])}}else lost=0}
 var fast=setInterval(hook,90);setTimeout(function(){clearInterval(fast)},12000);setInterval(function(){hook();there()},700);window.addEventListener('hashchange',function(){setTimeout(hook,60)});hook()})();

/* ===== One viewer for every document and photo, in every portal (22 Dec 2026, owner: "if I want to click on X or download it, I cannot").
   The old one put its X and Download under the iPhone's clock, showed only the first page of a PDF there and nothing at all on Android.
   This one: X, Download (the phone's own "Save to Files / Photos"), every page of a PDF, pinch or double tap to zoom, swipe between files,
   swipe down or Back to close. pdf.min.js (Mozilla pdf.js 3.11, Apache 2.0) is only downloaded when somebody opens a PDF. ===== */
(function(){if(window.OXV)return;var D=document,V=window.OXV={},el=null,L=[],at=0,run=0,blobs={},PJ=null;
 function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function sv(d,w){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||2.2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
 var X='<path d="M6 6l12 12M18 6L6 18"/>',DL='<path d="M12 4v11M7.5 10.5 12 15l4.500-4.500M5 19.500h14"/>',PV='<path d="M15 5l-7 7 7 7"/>',NX='<path d="M9 5l7 7-7 7"/>';
 function sb(){return window.orbSB||(window.OX&&OX.sb&&OX.sb())}
 function tap(k){try{orbTap(k)}catch(e){}}
 function kind(it){var n=(it.path||'')+' ',m=it.name||'',x=(/\.([a-z0-9]{2,5})(?:$|[?\s])/i.exec(m)||/\.([a-z0-9]{2,5})(?:$|[?\s])/i.exec(n)||[])[1]||'';x=x.toLowerCase();return /^(jpe?g|png|gif|webp|bmp|svg|heic|heif|avif)$/.test(x)?'img':x==='pdf'?'pdf':/^(mp4|webm|mov|m4v)$/.test(x)?'vid':/^(mp3|wav|aac|m4a|oga|ogg|opus)$/.test(x)?'aud':/^(docx?|xlsx?|pptx?|odt|ods|odp|rtf)$/.test(x)?'off':'?'}
 async function url(it){if(it.url)return it.url;await ORBX.file(it);if(!it.url)throw new Error('gone');return it.url}
 async function blob(it){var k=it.path||it.url;if(!blobs[k])blobs[k]=url(it).then(function(u){return fetch(u)}).then(function(r){if(!r.ok)throw new Error('gone');return r.blob()}).catch(function(e){delete blobs[k];throw e});return blobs[k]}
 window.__orbPdf=function(){return lib()};
 function lib(){return PJ||(PJ=new Promise(function(ok,no){if(window.pdfjsLib)return ok(pdfjsLib);var b=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]'),u=b?b.src:'/assets/claude/x/student.js',s=D.createElement('script');s.src=u.replace('student.js','pdf.min.js');s.onload=function(){if(!window.pdfjsLib)return no(new Error('x'));pdfjsLib.GlobalWorkerOptions.workerSrc=u.replace('student.js','pdf.worker.min.js');ok(pdfjsLib)};s.onerror=function(){PJ=null;no(new Error('x'))};D.head.appendChild(s)}))}
 function title(it){var n=String(it.name||'').trim();return n&&!/^document$/i.test(n)?n:'Document'}
 function build(){el=D.createElement('div');el.className='oxv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','File');el.tabIndex=-1;el.innerHTML='<div class="oxv-b"></div><div class="oxv-t"><button type="button" class="oxv-x" aria-label="Close">'+sv(X)+'</button><div><b></b><small></small></div><button type="button" class="oxv-d" aria-label="Download">'+sv(DL)+'</button></div><button type="button" class="oxv-n p" aria-label="Previous">'+sv(PV)+'</button><button type="button" class="oxv-n n" aria-label="Next">'+sv(NX)+'</button>';
  el.querySelector('.oxv-x').onclick=function(){V.close()};el.querySelector('.oxv-d').onclick=save;el.querySelector('.p').onclick=function(){step(-1)};el.querySelector('.n').onclick=function(){step(1)};
  el.querySelector('.oxv-b').addEventListener('click',function(e){if(e.target.classList.contains('oxv-b')&&matchMedia('(hover:hover)').matches)V.close()});hands();D.body.appendChild(el)}
 function step(d){var n=at+d;if(n<0||n>=L.length)return;at=n;tap('tick');show(d)}
 V.go=function(n){if(n===at||n<0||n>=L.length)return;var d=n>at?1:-1;at=n;show(d)};
 async function show(dir){var it=L[at],me=++run,b=el.querySelector('.oxv-b');el.querySelector('.oxv-t b').textContent=title(it);var sm=el.querySelector('.oxv-t small');sm.textContent=L.length>1?(at+1)+' of '+L.length:'';el.querySelector('.p').hidden=!at;el.querySelector('.n').hidden=at>=L.length-1;el.dataset.k='';Z.reset();
  try{V.bar&&V.bar(it,el,L,at)}catch(e){}
  b.innerHTML='<span class="oxv-l"></span>';var k=kind(it);
  try{var u=await url(it);if(me!==run)return;
   if(k==='?'){var bb=await blob(it);if(me!==run)return;k=/^image/.test(bb.type)?'img':/pdf/.test(bb.type)?'pdf':/^video/.test(bb.type)?'vid':/^audio/.test(bb.type)?'aud':'?'}
   el.dataset.k=k;
   if(k==='img'){var im=new Image();im.alt=title(it);im.draggable=false;await new Promise(function(ok,no){im.onload=ok;im.onerror=function(){no(new Error('img'))};im.src=u});if(me!==run)return;b.innerHTML='';b.appendChild(im);im.className='in'+(dir>0?' r':dir<0?' l':'')}
   else if(k==='pdf')await pdf(it,b,me,sm);
   else if(k==='vid'){var vu=u;if(!/supabase\.co\//.test(u)){vu=URL.createObjectURL(await blob(it));if(me!==run)return}b.innerHTML='<video src="'+E(vu)+'" controls playsinline autoplay></video>'}
   else if(k==='aud')b.innerHTML='<audio src="'+E(u)+'" controls autoplay></audio>';
   else if(k==='off')b.innerHTML='<iframe title="'+E(title(it))+'" src="https://view.officeapps.live.com/op/embed.aspx?src='+encodeURIComponent(u)+'"></iframe>';
   else none(b,'This kind of file can\u2019t be shown here.','Download it to open it.');
   if(k!=='vid'&&k!=='off')blob(it).catch(function(){})}
  catch(e){if(me!==run)return;console.warn('viewer',e);if(e&&e.message==='gone')none(b,'This file can\u2019t be opened.','It may have been replaced, or it belongs to another counsellor\u2019s student.');else none(b,'This file can\u2019t be shown here.','Download it to open it.')}}
 function none(b,t,s){b.innerHTML='<div class="oxv-0"><b>'+t+'</b><p>'+s+'</p></div>'}
 async function pdf(it,b,me,sm){var r=await Promise.all([lib(),blob(it).then(function(x){return x.arrayBuffer()})]);if(me!==run)return;var doc=await r[0].getDocument({data:r[1],isEvalSupported:false,enableXfa:false}).promise;if(me!==run)return doc.destroy();
  var w=D.createElement('div');w.className='oxv-p';b.innerHTML='';b.appendChild(w);V.doc=doc;var W=Math.min(b.clientWidth-(b.clientWidth<700?0:80),900),ps=[],p1=await doc.getPage(1),v1=p1.getViewport({scale:1});
  for(var i=1;i<=doc.numPages;i++){var c=D.createElement('div');c.className='pg';c.style.width=W+'px';c.style.height=Math.round(W*v1.height/v1.width)+'px';c.dataset.n=i;w.appendChild(c);ps.push(c)}
  var base=sm.textContent;function lab(n){sm.textContent=(base?base+' \u00b7 ':'')+'Page '+n+' of '+doc.numPages}if(doc.numPages>1)lab(1);
  async function draw(c){if(c.__d||me!==run)return;c.__d=1;var p=await doc.getPage(+c.dataset.n),v=p.getViewport({scale:1}),s=W/v.width,q=Math.min(3,(window.devicePixelRatio||1)*1.6),vp=p.getViewport({scale:s*q});while(vp.width*vp.height>14e6){q*=.8;vp=p.getViewport({scale:s*q})}var cv=D.createElement('canvas');cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);c.style.height=Math.round(v.height*s)+'px';await p.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;if(me===run){c.innerHTML='';c.appendChild(cv)}}
  await draw(ps[0]);var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)draw(e.target)})},{root:w,rootMargin:'900px 0px'});ps.forEach(function(c){io.observe(c)});
  w.addEventListener('scroll',function(){var m=w.scrollTop+w.clientHeight/2,n=1;ps.forEach(function(c){if(c.offsetTop<=m)n=+c.dataset.n});if(doc.numPages>1)lab(n)},{passive:true})}
 /* Download: on a phone the share sheet (Save to Files, Save image, send on WhatsApp); on a laptop a normal download */
 async function save(){var it=L[at],b=el.querySelector('.oxv-d');if(b.dataset.w)return;b.dataset.w=1;b.classList.add('w');tap('tap');
  try{var x=await blob(it),n=title(it).replace(/[\\/:*?"<>|]+/g,' ').trim();if(!/\.[a-z0-9]{2,5}$/i.test(n)){var ex=(/\.([a-z0-9]{2,5})$/i.exec(it.path||'')||[])[1]||{'image/jpeg':'jpg','image/png':'png','application/pdf':'pdf'}[x.type]||'';if(ex)n+='.'+ex.toLowerCase()}
   var f=null;try{f=new File([x],n,{type:x.type||'application/octet-stream'})}catch(e){}
   if(f&&matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});tap('success');return}catch(e){if(e&&e.name==='AbortError')return}}
   var a=D.createElement('a'),u=URL.createObjectURL(x);a.href=u;a.download=n;a.style.display='none';D.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u)},4e4);tap('success');OX.toast('Downloaded')}
  catch(e){tap('error');OX.toast('It did not download. Check your internet and try again.',true)}finally{delete b.dataset.w;b.classList.remove('w')}}
 /* fingers: pinch and double tap to zoom, drag when zoomed, sideways for the next file, down to close */
 var Z={s:1,x:0,y:0,reset:function(){Z.s=1;Z.x=Z.y=0;Z.put(true)},t:function(){return el&&el.querySelector('.oxv-b>img,.oxv-b>.oxv-p')},put:function(soft){var t=Z.t();if(!t)return;t.style.transition=soft?'transform .24s cubic-bezier(.2,.85,.25,1)':'none';t.style.transform=Z.s===1&&!Z.x&&!Z.y?'':'translate('+Z.x+'px,'+Z.y+'px) scale('+Z.s+')';el.classList.toggle('z',Z.s>1.01)},keep:function(){var t=Z.t();if(!t)return;var w=t.offsetWidth*(Z.s-1)/2,h=t.offsetHeight*Z.s/2-innerHeight/2;h=Math.max(h,t.offsetHeight*(Z.s-1)/2,0);Z.x=Math.max(-w,Math.min(w,Z.x));Z.y=Math.max(-h,Math.min(h,Z.y))}};
 function hands(){var b=el.querySelector('.oxv-b'),g=null,lt=0;function d2(e){return Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)}
  function big(x,y){if(Z.s>1.01)return Z.reset();Z.s=2.5;Z.x=(innerWidth/2-x)*1.5;Z.y=(innerHeight/2-y)*1.5;Z.keep();Z.put(true)}
  b.addEventListener('touchstart',function(e){if(e.target.closest('video,audio,iframe'))return;if(e.touches.length===2){g={k:'p',d:d2(e),s:Z.s,x:Z.x,y:Z.y,cx:(e.touches[0].clientX+e.touches[1].clientX)/2-innerWidth/2,cy:(e.touches[0].clientY+e.touches[1].clientY)/2-innerHeight/2};return}var t=e.touches[0],p=e.target.closest('.oxv-p');g={k:'',x0:t.clientX,y0:t.clientY,x:Z.x,y:Z.y,t:Date.now(),p:p,top:!p||p.scrollTop<=0}},{passive:true});
  b.addEventListener('touchmove',function(e){if(!g)return;if(g.k==='p'){if(e.touches.length<2)return;if(e.cancelable)e.preventDefault();var s=Math.max(.8,Math.min(6,g.s*d2(e)/g.d));Z.x=g.cx-(g.cx-g.x)*s/g.s;Z.y=g.cy-(g.cy-g.y)*s/g.s;Z.s=s;Z.put();return}
   var t=e.touches[0],dx=t.clientX-g.x0,dy=t.clientY-g.y0;if(Z.s>1.01){if(e.cancelable)e.preventDefault();g.k='m';Z.x=g.x+dx;Z.y=g.y+dy;Z.keep();Z.put();return}
   if(!g.k){if(Math.hypot(dx,dy)<9)return;g.k=Math.abs(dx)>Math.abs(dy)*1.3?(L.length>1?'x':'-'):dy>0&&g.top?'y':'-'}if(g.k==='-')return;if(e.cancelable)e.preventDefault();g.dx=dx;g.dy=dy;var o=Z.t();if(!o)return;o.style.transition='none';if(g.k==='x')o.style.transform='translateX('+((!at&&dx>0)||(at===L.length-1&&dx<0)?dx*.3:dx)+'px)';else{var f=Math.max(0,dy);o.style.transform='translateY('+f+'px) scale('+(1-Math.min(.2,f/1600))+')';el.style.setProperty('--o',String(1-Math.min(.85,f/420)))}},{passive:false});
  function up(e){if(!g)return;var q=g;if(e.touches&&e.touches.length)return;g=null;if(q.k==='p'){if(Z.s<1.05)Z.reset();else{Z.keep();Z.put(true)}return}
   if(q.k==='x'){var ok=Math.abs(q.dx)>70||Math.abs(q.dx)/(Date.now()-q.t)>.5,n=q.dx<0?1:-1;if(ok&&L[at+n])step(n);else Z.reset();return}
   if(q.k==='y'){el.style.removeProperty('--o');if(q.dy>110||q.dy/(Date.now()-q.t)>.65)return V.close();Z.reset();return}
   if(!q.k&&e.type==='touchend'&&Date.now()-q.t<260&&Z.t()&&e.target.closest('img,.oxv-p')){var now=Date.now();if(now-lt<300){if(e.cancelable)e.preventDefault();lt=0;big(q.x0,q.y0)}else{lt=now}}}
  b.addEventListener('touchend',up);b.addEventListener('touchcancel',up);
  b.addEventListener('dblclick',function(e){if(matchMedia('(hover:hover)').matches&&e.target.closest('img'))big(e.clientX,e.clientY)})}
 V.open=function(items,i){L=(items||[]).filter(function(x){return x&&(x.path||x.url)});if(!L.length)return;at=Math.max(0,Math.min(L.length-1,i||0));if(!el)build();V.from=D.activeElement;el.style.removeProperty('--o');el.hidden=false;D.documentElement.classList.add('oxv-on');requestAnimationFrame(function(){el.classList.add('on')});
  window.OXPK&&OXPK.guard();if(!(history.state&&history.state.oxv))history.pushState(Object.assign({},history.state,{oxv:1}),'',location.href);show(0);el.focus({preventScroll:true})};
 function shut(){if(!V.on())return;run++;el.classList.remove('on');D.documentElement.classList.remove('oxv-on');setTimeout(function(){if(!V.on()){el.hidden=true;el.querySelector('.oxv-b').innerHTML='';try{V.doc&&V.doc.destroy()}catch(e){}V.doc=null}},240);try{V.from&&V.from.focus&&V.from.focus({preventScroll:true})}catch(e){}}
 V.on=function(){return !!(el&&el.classList.contains('on')||el&&!el.hidden&&D.documentElement.classList.contains('oxv-on'))};
 V.close=function(){if(!V.on()||V.pop)return;if(history.state&&history.state.oxv){V.pop=1;history.back();setTimeout(function(){if(V.on())shut()},350)}else shut()};
 /* Back closes only the viewer, never the page under it */
 window.addEventListener('popstate',function(e){if(V.on()||V.pop){V.pop=0;e.stopImmediatePropagation();if(V.on())shut()}},true);
 D.addEventListener('keydown',function(e){if(!V.on())return;if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();V.close()}else if(e.key==='ArrowLeft')step(-1);else if(e.key==='ArrowRight')step(1);else if(e.key==='Tab'){var f=[].filter.call(el.querySelectorAll('button:not([hidden]),video,audio,iframe'),function(x){return x.offsetParent!==null}),i=f.indexOf(D.activeElement);e.preventDefault();(f[(i+(e.shiftKey?-1:1)+f.length)%f.length]||f[0]).focus()}},true);
 function hook(){if(typeof window.lbOpen==='function'&&!window.lbOpen.__v){window.lbOpen=function(items,i){V.open(items,i)};window.lbOpen.__v=window.lbOpen.__lb=1;window.lbClose=function(){V.close()}}if(window.OX&&OX.file&&!OX.file.__v){OX.file=function(p,n,b){if(!p){OX.toast('This file never arrived. Ask the student to upload it again.',true);return}if(window.OXD&&OXD.open(p))return;V.open([{path:p,name:n||'Document',bucket:b||'documents'}],0)};OX.file.__v=1}}
 var t=setInterval(hook,500);hook()})();
/* ---------- One picker for every dropdown (22 Dec 2026, owner: "the way option open to change from review to something" is bad) ----------
   Every <select> inside the portals opens our own list: a sheet from the bottom on a phone, a small menu beside the field on a laptop.
   The real <select> stays in the page and gets the value plus its normal input/change events, so nothing behind it had to change.
   An application status is chosen first and saved with a second tap, because the student is told the moment it is saved. */
(function(){if(window.OXPK)return;var D=document,H=D.documentElement,P=window.OXPK={},el=null,sel=null,back=null,st=null;
 var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 function cue(k){try{window.orbCue&&orbCue(k)}catch(e){}}
 var COL={draft:'#8b98a5',submitted:'#1d9bf0',in_review:'#ffad1f',docs_needed:'#ff7a00',sent_to_university:'#7856ff',offer_received:'#00ba7c',offer_accepted:'#00ba7c',deposit_paid:'#00a3a3',visa_stage:'#1d9bf0',enrolled:'#00ba7c',rejected:'#f4212e',withdrawn:'#8b98a5'};
 var OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.6 4.6L19 7.5"/></svg>';
 function mine(t){var s=t&&t.closest&&t.closest('select');return s&&H.classList.contains('ox-on')&&!s.multiple&&!(s.size>1)&&!s.disabled&&!s.hasAttribute('data-native')?s:null}
 function isStatus(s){return /appStatus/.test(s.getAttribute('onchange')||'')}
 function title(s){var a=s.getAttribute('aria-label')||s.getAttribute('data-title');if(a)return a;if(isStatus(s))return 'Application status';var l=s.id&&D.querySelector('label[for="'+CSS.escape(s.id)+'"]')||s.closest('label')||s.previousElementSibling&&/^(LABEL|SPAN|SMALL|B)$/.test(s.previousElementSibling.tagName)&&s.previousElementSibling;
  if(l){var c=l.cloneNode(true);[].forEach.call(c.querySelectorAll('select,input,textarea,em,svg'),function(x){x.remove()});var t=c.textContent.replace(/\s+/g,' ').replace(/[*:]\s*$/,'').trim();if(t&&t.length<48)return t}return 'Choose'}
 P.on=function(){return !!el};
 P.open=function(s){if(el||late)return;P.guard();sel=s;back=D.activeElement;var os=[].slice.call(s.options),wide=innerWidth>=760,sts=isStatus(s),long=!sts&&os.length>11,g='';st={v:s.value,q:sts};
  var rows=os.map(function(o,i){var pr=o.parentNode.tagName==='OPTGROUP'?o.parentNode.label:'',h=pr&&pr!==g?'<p class="oxpk-g">'+E(pr)+'</p>':'';g=pr;if(o.hidden)return h;var dot=sts&&COL[o.value];
   return h+'<button type="button" role="option" data-i="'+i+'" aria-selected="'+(o.value===s.value)+'"'+(o.disabled?' disabled':'')+'>'+(dot?'<i style="background:'+dot+'"></i>':'')+'<span>'+E(o.textContent.trim()||'Not chosen')+'</span>'+OK+'</button>'}).join('');
  el=D.createElement('div');el.className='oxpk'+(wide?' w':'')+(sts?' s':'');
  el.innerHTML='<div class="oxpk-k"></div><div class="oxpk-c" role="dialog" aria-modal="true" aria-label="'+E(title(s))+'"><div class="oxpk-h"><u></u><b>'+E(title(s))+'</b></div>'+(long?'<input class="oxpk-q" type="search" placeholder="Search" aria-label="Search" autocomplete="off">':'')+'<div class="oxpk-l" role="listbox">'+rows+'</div>'+(sts?'<div class="oxpk-f"><p>Choose the new status. The student is told as soon as you save.</p><button type="button" class="oxpk-go" disabled>Save</button></div>':'')+'</div>';
  /* the portal's own colours, whatever theme is on */
  try{var cs=getComputedStyle(OX.el||D.getElementById('ox'));['tx','bg','dim','line','font'].forEach(function(k){var v=cs.getPropertyValue('--ox-'+k);if(v)el.style.setProperty('--ox-'+k,v)});el.classList.toggle('dk',H.getAttribute('data-theme')!=='light')}catch(e){}
  D.body.appendChild(el);var c=el.querySelector('.oxpk-c'),l=el.querySelector('.oxpk-l'),cur=l.querySelector('[aria-selected="true"]');
  if(wide){var r=s.getBoundingClientRect(),w=Math.max(r.width,sts?300:230),h=c.offsetHeight,up=r.bottom+h+12>innerHeight&&r.top>innerHeight-r.bottom;c.style.width=w+'px';h=Math.min(c.offsetHeight,(up?r.top:innerHeight-r.bottom)-16);c.style.maxHeight=Math.max(h,180)+'px';c.style.left=Math.max(10,Math.min(r.right-w,innerWidth-w-10))+'px';c.style.top=(up?Math.max(10,r.top-c.offsetHeight-6):Math.min(r.bottom+6,innerHeight-c.offsetHeight-10))+'px';c.style.transformOrigin=up?'80% 100%':'80% 0'}
  if(cur)l.scrollTop=cur.offsetTop-l.offsetTop-l.clientHeight/2+cur.offsetHeight/2;
  void c.offsetWidth;el.classList.add('on');cue('tap');s.setAttribute('aria-expanded','true');
  if(!(history.state&&history.state.oxpk))history.pushState(Object.assign({},history.state,{oxpk:1}),'',location.href);
  (wide&&el.querySelector('.oxpk-q')||cur||l.querySelector('button')||c).focus({preventScroll:true});
  el.addEventListener('click',function(e){if(e.target.closest('.oxpk-k'))return P.close();if(e.target.closest('.oxpk-go'))return pick(st.v);var b=e.target.closest('[data-i]');if(!b||b.disabled)return;var o=sel.options[+b.dataset.i];if(!st.q)return pick(o.value);
   st.v=o.value;cue('tick');[].forEach.call(l.children,function(x){if(x.dataset.i)x.setAttribute('aria-selected',x===b)});var go=el.querySelector('.oxpk-go'),same=o.value===sel.value;go.disabled=same;go.textContent=same?'Save':'Save: '+o.textContent.trim();go.classList.toggle('no',o.value==='rejected'||o.value==='withdrawn')});
  var q=el.querySelector('.oxpk-q');if(q)q.oninput=function(){var v=q.value.trim().toLowerCase();[].forEach.call(l.children,function(x){x.hidden=x.dataset.i?!!v&&x.textContent.toLowerCase().indexOf(v)<0:!!v});l.scrollTop=0};
  if(!wide)drag(c,l)};
 function pick(v){var s=sel,ch=s.value!==v;shut2(function(){if(!ch)return;/* the page may have refreshed itself while the list was open: the choice goes to the same field on the new page, never lost */if(!s.isConnected){var on=s.getAttribute('onchange'),tw=[].filter.call(D.querySelectorAll('select'),function(x){return on?x.getAttribute('onchange')===on:s.id?x.id===s.id:x.name&&x.name===s.name||s.getAttribute('aria-label')&&x.getAttribute('aria-label')===s.getAttribute('aria-label')});s=tw.filter(function(x){return x.offsetWidth})[0]||tw[0];if(!s)return OX.toast('The page changed. Please choose again.',true);if(s.value===v)return}s.value=v;paint(s);cue('strong');s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))})}
 var then=null;function shut2(f){then=f;P.close()}
 function gone(){if(!el)return;var x=el,s=sel,f=then;el=null;sel=null;then=null;x.classList.remove('on');x.style.pointerEvents='none';setTimeout(function(){x.remove()},260);if(s){s.removeAttribute('aria-expanded');try{s.focus({preventScroll:true})}catch(e){}}if(f)f()}
 /* late: a slow phone can report the step back after the list has gone; that step is still ours, never the page's */
 var late=false;P.close=function(){if(!el||late)return;if(history.state&&history.state.oxpk){late=true;history.back();setTimeout(gone,320)}else gone()};
 window.addEventListener('popstate',function(e){if(el||late){late=false;e.stopImmediatePropagation();gone()}},true);
 D.addEventListener('keydown',function(e){if(!el){var s=mine(e.target);if(s&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();P.open(s)}return}
  var bs=[].filter.call(el.querySelectorAll('.oxpk-l button:not([hidden]):not([disabled])'),function(){return true}),i=bs.indexOf(D.activeElement);
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();P.close()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var n=bs[(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length];n&&n.focus()}
  else if(e.key==='Tab'){e.preventDefault();var fs=[].filter.call(el.querySelectorAll('.oxpk-q,.oxpk-l button[aria-selected="true"],.oxpk-go:not([disabled])'),function(x){return !x.hidden}),k=fs.indexOf(D.activeElement);(fs[(k+1)%fs.length]||bs[0]).focus()}},true);
 /* pull the sheet down to close it */
 function drag(c,l){var y=0,d=0,on=false,t=0;c.addEventListener('touchstart',function(e){on=e.touches.length===1&&(!l.contains(e.target)||l.scrollTop<=0);y=e.touches[0].clientY;d=0;t=Date.now()},{passive:true});
  c.addEventListener('touchmove',function(e){if(!on)return;d=e.touches[0].clientY-y;if(d<=0){c.style.transform='';if(l.contains(e.target))on=false;return}e.preventDefault();c.style.transition='none';c.style.transform='translateY('+d+'px)'},{passive:false});
  c.addEventListener('touchend',function(){if(!on)return;on=false;c.style.transition='';if(d>110||d>30&&d/(Date.now()-t)>.5){c.style.transform='translateY(105%)';P.close()}else c.style.transform=''})}
 /* the phone's own list must never open: stop the tap before the browser acts on it */
 var tp=null;D.addEventListener('touchstart',function(e){var s=mine(e.target);tp=s&&e.touches.length===1?{s:s,x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{capture:true,passive:true});
 D.addEventListener('touchmove',function(e){if(tp&&Math.hypot(e.touches[0].clientX-tp.x,e.touches[0].clientY-tp.y)>9)tp=null},{capture:true,passive:true});
 D.addEventListener('touchend',function(e){if(!tp)return;var s=tp.s;tp=null;e.preventDefault();e.stopPropagation();P.open(s)},{capture:true,passive:false});
 D.addEventListener('mousedown',function(e){var s=mine(e.target);if(s&&e.button===0){e.preventDefault();P.open(s)}},true);
 D.addEventListener('click',function(e){if(mine(e.target)&&isStatus(mine(e.target)))e.stopPropagation()});
 function paint(s){if(isStatus(s))s.style.setProperty('--c',COL[s.value]||'#8b98a5')}
 /* a status that couldn't be saved goes back to what it was, and says so */
 function hook(){if(!window.OXT||!OXT.appStatus||OXT.appStatus.__pk)return;var f=OXT.appStatus=async function(id,s){var was=s.getAttribute('data-was')||([].filter.call(s.options,function(o){return o.defaultSelected})[0]||{}).value,now=s.value;s.classList.add('saving');var r;try{r=await (window.orbSB||window.sb||OX.sb()).from('applications').update({status:now}).eq('id',id).select('id')}catch(e){r={error:e}}s.classList.remove('saving');
   if(r.error||r.data&&!r.data.length){if(was!=null)s.value=was;paint(s);cue('error');OX.toast(r.error?(OX.err?OX.err(r.error):'The status wasn\u2019t saved. Try again.'):'You can\u2019t change this application.',true);return}
   s.setAttribute('data-was',now);cue('success');OX.toast('Saved. The student has been told.')};f.__pk=1}
 /* Back belongs to what is on top. The older Back handler runs before ours, so while a list or a file is open (or its step back is still
    on the way) it must leave the page and the sheet underneath alone. */
 function held(){return !!el||late||window.__ovOn||!!(window.OXV&&(OXV.on()||OXV.pop))}
 P.guard=function(){if(!window.OX)return;[['popTop',function(){return held()}],['closeSheet',function(){return OX._popping&&held()}]].forEach(function(g){var f=OX[g[0]];if(!f||f.__hold)return;var w=OX[g[0]]=function(){if(g[1]())return false;return f.apply(this,arguments)};for(var k in f)try{w[k]=f[k]}catch(e){}w.__hold=1})};
 setInterval(function(){hook();P.guard();[].forEach.call(D.querySelectorAll('select[onchange*="appStatus"]:not([data-pk])'),function(s){s.setAttribute('data-pk','1');s.classList.add('oxpk-st');paint(s)})},600);
})();
/* ---------- One top bar (22 Dec 2026, owner: "a bunch of edited templates arranged together") ----------
   The same rule on every page of the team and the student portal: a main tab keeps your face (or its big title), every other page has a back
   arrow on the left and its name in the middle, always the same size. Back goes where you came from, else Home. */
(function(){if(window.__oneBar)return;window.__oneBar=1;var N={manage:'More tools',m:'More tools'},went=0;
 function back(){var h=location.hash;if(went>0||OX.cameFrom||OX.el.classList.contains('sm-from')){history.back();setTimeout(function(){if(location.hash===h&&OX.el&&OX.el.classList.contains('sub'))OX.go('home')},420)}else OX.go('home')}
 function bar(){var X=window.OX;if(!X||!X.el||!X.R||(X.role!=='team'&&X.role!=='student'))return;var el=X.el,s=X.cur,tabs=X.R.tabs||[],sub=!!s&&tabs.indexOf(s)<0;if(el.classList.contains('sub')!==sub)el.classList.toggle('sub',sub);
  var tp=el.querySelector('.ox-top');if(!tp)return;var b=tp.querySelector('.sm-bk');if(!b){b=document.createElement('button');b.type='button';b.className='ox-ib sm-bk';b.setAttribute('aria-label','Back');b.innerHTML=X.i('back','ox-flip');tp.insertBefore(b,tp.firstChild)}if(!b.__one){b.__one=1;b.onclick=back}
  [].forEach.call(document.querySelectorAll('.pp-k,.pp-card h1,.pp-card h2,.pp-card b,.ob-t,.oc-ob h1,.oc-ob h2'),function(x){if(!x.children.length&&/(^|[^y])\bO(RBUNI|rbuni)\b/.test(x.textContent))x.textContent=x.textContent.replace(/(^|[^y])\bO(?:RBUNI|rbuni)\b/g,'$1myORBUNI')});[].forEach.call(el.querySelectorAll('.ox-sec input.ox-in:not([aria-label]):not([placeholder]):not([id])'),function(x){var l=x.closest('label,.ox-f,.ox-fld,div');l=l&&l.querySelector('span,label,b');x.setAttribute('aria-label',(l&&l.textContent.trim())||'Field')});
  [].forEach.call(el.querySelectorAll('.ox-rail .ox-nav-i:not([aria-label]),.ox-rail .ox-primary:not([aria-label])'),function(a){var l=a.querySelector('.ox-nav-l')||a.querySelector('span:last-child'),w=(l&&l.textContent.trim())||(a.classList.contains('ox-primary')?'Create':'');if(w)a.setAttribute('aria-label',w)}); /* icon-only menu on a tablet: a screen reader still hears the name */
  var t=tp.querySelector('#ox-top-t');if(t&&X.role==='team'&&N[s]&&t.textContent!==N[s]&&(s!=='m'||/^More$/.test(t.textContent)))t.textContent=N[s];
  var z=X.role==='student'&&el.querySelector('.np-prog-line small');if(z&&/^Step 0 of/.test(z.textContent))z.textContent='Not sent yet';
  [].forEach.call(el.querySelectorAll('.np-facts>span:first-child'),function(x){if(x.textContent==='1 programmes')x.textContent='1 programme'});
  if(X.role!=='team')return;var c=el.querySelector('.ox-compose>span:not(.ox-av)');if(c&&/ORBUNI AI or share/.test(c.textContent))c.textContent='Ask myORBUNI AI or post';
  [].forEach.call(el.querySelectorAll('.pf-h'),function(h){var n=h.querySelector('span'),p=h.parentElement;if(n&&p)p.classList.toggle('pf-none',n.textContent.trim()==='0')})}
 addEventListener('hashchange',function(){went++;bar();setTimeout(bar,60)});new MutationObserver(function(){if(!bar.q){bar.q=1;requestAnimationFrame(function(){bar.q=0;bar()})}}).observe(document.documentElement,{childList:true,subtree:true})})();
/* ===== Documents for the team: every tap answers at once (23 Dec 2026, owner: "if I verify something it should show, a small motion, done") =====
   The person and what the file IS come first (the file's own name is small print). Verify: a tick draws itself, the line slides away and the numbers go
   down straight away; the server is told in the background and the line only comes back if it refuses. Open a file and you can verify it or ask for a new
   one right there; the next one to check comes by itself. */
(function(){if(window.OXD)return;var D=document,X=window.OXD={st:{},own:{}},all=[],nm={},tabs=null,box=null,busy={};
 var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var K={passport:'Passport',passport_photo:'Passport photo',profile_photo:'Profile photo',photo:'Photo',transcript:'Transcript',certificate:'Certificate',diploma:'Diploma',waec:'WAEC / WASSCE',birth_certificate:'Birth certificate',english_test:'English test',english:'English test',cv:'CV',recommendation:'Recommendation letter',motivation:'Motivation letter',motivation_letter:'Motivation letter',offer_letter:'Offer letter',acceptance_letter:'Acceptance letter',visa_document:'Visa document',payment_receipt:'Payment receipt',receipt:'Payment receipt',other:'Document'};
 function kind(d){var k=d.kind||'';return K[k]||(k?k.charAt(0).toUpperCase()+k.slice(1).replace(/_/g,' '):'Document')}
 function sb(){return window.orbSB||OX.sb()}function cue(k){try{window.orbCue&&orbCue(k)}catch(e){}}
 var TK='<svg class="dv-tk" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.300 12.400 3.200 3.200 6.300-6.700"/></svg>',RE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2.300 6.200M4 5.500V11h5.500"/></svg>',FI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.500 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.500zM13.500 3v5.500H19M9 13h6M9 16.500h4"/></svg>';
 X.list=function(){return all};
 function by(id){for(var i=0;i<all.length;i++)if(all[i].id===id)return all[i];return null}
 function cnt(s){return all.filter(function(d){return d.status===s}).length}
 function who(d){return nm[d.profile_id]||null}
 async function load(){var q=await sb().from('documents').select('id,profile_id,kind,original_name,storage_path,uploaded_at,status,reject_reason,verified_at').order('uploaded_at',{ascending:false}).limit(400);if(q.error)throw q.error;all=q.data||[];
  all.forEach(function(d){var s=X.st[d.id];if(!s)return;if(d.status===s.s&&!busy[d.id])delete X.st[d.id];else if(busy[d.id]||d.status==='uploaded'&&Date.now()-s.t<6e4)d.status=s.s});
  var ids=all.map(function(d){return d.profile_id}).filter(function(v,i,a){return v&&!nm[v]&&a.indexOf(v)===i});for(var i=0;i<ids.length;i+=150){var r=await sb().from('profiles').select('id,first_name,last_name,photo_path').in('id',ids.slice(i,i+150));(r.data||[]).forEach(function(p){nm[p.id]=p})}}
 /* ---- the page ---- */
 function line(d,tab){var n=d.original_name||'',miss=!d.storage_path;return '<div class="dv-l" data-doc="'+E(d.id)+'"><button type="button" class="dv-o" data-a="open"><span class="dv-f">'+FI+'</span><span class="dv-n"><b>'+E(kind(d))+'</b><small>'+(miss?'The file never arrived':tab==='rejected'?E(d.reject_reason||'Asked for a new file'):E(n&&n.toLowerCase()!==kind(d).toLowerCase()?n:'Tap to look'))+'</small></span></button>'
  +(tab==='verified'?'<span class="dv-s ok">'+TK+'Verified</span>':tab==='rejected'?'<span class="dv-s">'+E(OX.ago(d.verified_at||d.uploaded_at))+'</span>':'<button type="button" class="dv-b" data-a="again" aria-label="Ask for a new '+E(kind(d).toLowerCase())+'">'+RE+'</button>'+(miss?'':'<button type="button" class="dv-b ok" data-a="ok" aria-label="Verify '+E(kind(d).toLowerCase())+'">'+TK+'</button>'))+'</div>'}
 function pane(k,p){var L=all.filter(function(d){return d.status===k});if(!L.length){p.innerHTML=k==='uploaded'?done():OX.empty('Nothing here',k==='rejected'?'Files you ask a student to send again wait here.':'');return}
  var G=[],ix={};L.forEach(function(d){var g=ix[d.profile_id];if(!g){g=ix[d.profile_id]={p:d.profile_id,l:[]};G.push(g)}g.l.push(d)});
  p.innerHTML=(k==='uploaded'?'<div class="dv-top"><div><b class="dv-c">'+L.length+'</b><span>to check from <i class="dv-g">'+G.length+'</i> '+(G.length===1?'student':'students')+'</span></div>'+(L.some(function(d){return d.storage_path})?'<button type="button" class="ox-btn sm" data-a="start">Start checking</button>':'')+'</div>':'')
   +G.map(function(g){var w=nm[g.p],n=OX.name(w);return '<section class="dv-p" data-p="'+E(g.p)+'"><button type="button" class="dv-h" data-a="who">'+OX.face(n,w&&w.photo_path)+'<span><b>'+E(n)+'</b><small>'+(k==='uploaded'?'<i class="dv-pc">'+g.l.length+'</i> to check':g.l.length+(g.l.length===1?' document':' documents'))+' · '+E(OX.ago(g.l[0].uploaded_at))+'</small></span></button>'+g.l.map(function(d){return line(d,k)}).join('')+'</section>'}).join('')}
 function done(){return '<div class="dv-0">'+TK+'<b>All checked</b><p>New uploads appear here first.</p></div>'}
 X.render=async function(c){box=c;if(!all.length)c.innerHTML=OX.skel(5);var cur=OX.tab&&/^(uploaded|rejected|verified)$/.test(OX.tab)&&X.seen?OX.tab:'uploaded';X.seen=1;await load();if(!c.isConnected)return;
  tabs=OX.tabs(c,[['uploaded','To check',cnt('uploaded')||''],['rejected','Asked again',cnt('rejected')||''],['verified','Verified']],cur,function(k,p){p.classList.add('dv');pane(k,p)})};
 function badge(){if(!box||!box.isConnected)return;var n=cnt('uploaded');[['uploaded',n],['rejected',cnt('rejected')]].forEach(function(t){var b=box.querySelector('[role=tab][data-k='+t[0]+']');if(!b)return;var e=b.querySelector('em');if(!e&&t[1]){e=D.createElement('em');b.insertBefore(e,b.querySelector('span')?b.querySelector('span').nextSibling:null)}if(e){e.textContent=t[1]||'';if(!t[1])e.remove()}});
  var c=box.querySelector('.dv-c');if(c){c.textContent=n;c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop')}var s=box.querySelector('.dv-g');if(s){var u={};all.forEach(function(d){if(d.status==='uploaded')u[d.profile_id]=1});s.textContent=Object.keys(u).length}}
 /* something changed elsewhere: read again without covering or redrawing what is moving or open */
 X.again=async function(){if(!box||!box.isConnected||!tabs)return;if(Object.keys(busy).length||D.querySelector('.dv-go,.dv-ok,.dv-re')||window.OXV&&OXV.on()||D.querySelector('#ox-sheet')){clearTimeout(X.at);X.at=setTimeout(X.again,1500);return}
  var was=all.map(function(d){return d.id+d.status}).join();try{await load()}catch(e){return}if(!box.isConnected||was===all.map(function(d){return d.id+d.status}).join())return;badge();['uploaded','rejected','verified'].forEach(function(k){var p=box.querySelector('.ox-pane[data-k='+k+']');if(p&&!p.querySelector('.ox-sk,[class*=skel]'))pane(k,p)})};
 /* ---- lines leaving ---- */
 function gone(el,after){if(!el||el.__g)return;el.__g=1;var h=el.offsetHeight;el.style.height=h+'px';el.classList.add('dv-go');void el.offsetWidth;el.style.height='0px';setTimeout(function(){el.remove();after&&after()},300)}
 function leave(id,s){D.querySelectorAll('.dv-l[data-doc="'+id+'"]').forEach(function(l){if(l.closest('.ox-pane')&&l.closest('.ox-pane').dataset.k!=='uploaded')return;l.classList.add(s==='verified'?'dv-ok':'dv-re');var b=l.querySelector('.dv-n small');if(b)b.textContent=s==='verified'?'Verified':'Asked for a new file';
   var sec=l.closest('.dv-p');setTimeout(function(){gone(l,function(){if(!sec||!sec.isConnected)return;var n=sec.querySelectorAll('.dv-l:not(.dv-go)').length,c=sec.querySelector('.dv-pc');if(c)c.textContent=n;if(!n)gone(sec,function(){var p=box&&box.querySelector('.ox-pane[data-k=uploaded]');if(p&&!p.querySelector('.dv-p'))p.innerHTML=done()})})},s==='verified'?620:480)});
  /* the same document in other lists: Home and the student's page */
  D.querySelectorAll('[onclick*="OXT.verify(\''+id+'\'"]').forEach(function(b){var a=b.closest('.ox-acts,.su-da')||b.parentElement,r=b.closest('.ox-row,.ta-card');if(!a||a.__dv)return;a.__dv=1;var k=D.createElement('div');k.className='dv-s '+(s==='verified'?'ok draw':'');k.innerHTML=s==='verified'?TK+'Verified':'Asked for a new file';a.innerHTML='';a.appendChild(k);if(r&&!r.closest('.su,.om-page+.om-page')&&/^(home|docs)$/.test(OX.cur||''))setTimeout(function(){gone(r)},900)});
  /* "3 Docs to check" on Home */
  D.querySelectorAll('#ox button,#ox a').forEach(function(b){if(!/Docs? to check/.test(b.textContent)||b.children.length>4)return;var n=b.querySelector('b');if(n&&/^\d+$/.test(n.textContent.trim()))n.textContent=Math.max(0,+n.textContent-1)})}
 function put(id,s,reason){var d=by(id);if(d){d.status=s;d.reject_reason=reason||null;d.verified_at=new Date().toISOString()}if(tabs&&box&&box.isConnected){badge();tabs.refresh(s)}}
 /* ---- the action itself ---- */
 X.act=async function(id,s,reason,o){if(!id||busy[id])return;var d=by(id),was=d?d.status:'uploaded';busy[id]=1;X.st[id]={s:s,t:Date.now()};if(d)X.own[d.profile_id]=Date.now();else X.ownAll=Date.now();
  cue('success');put(id,s,reason);leave(id,s);
  var r;try{if(o&&d&&s==='rejected'){var z=await orbAct.askNow(d.profile_id,d.kind,reason,o,id);r={data:[1]};var w=[].concat.apply([],(z.told||[]).map(function(x){return x.ok?['portal'].concat(x.email==='sent'?['email']:[],x.whatsapp==='sent'?['WhatsApp']:[]):[]})).filter(function(v,i,a){return a.indexOf(v)===i});OX.toast(w.length?'Asked. They were told in the '+w.join(', ').replace(/, ([^,]*)$/,' and $1')+'.':'Asked for a new file')}else r=await sb().from('documents').update({status:s,reject_reason:s==='rejected'?reason:null,verified_by:(OX.me()||{}).id,verified_at:new Date().toISOString()}).eq('id',id).select('id')}catch(e){r={error:e}}
  delete busy[id];if(r.error||r.data&&!r.data.length){delete X.st[id];if(d)d.status=was;cue('error');OX.toast(r.error?OX.err(r.error):'You can\u2019t check this student\u2019s documents.',true);if(box&&box.isConnected)X.render(box);else if(OX.refresh&&!OX.depth)OX.refresh();return false}return true};
 var WHY=[['Blurry','It is blurry or too dark. Please take a clear photo in good light.'],['Cut off','Part of it is cut off. Please show the whole page.'],['Wrong file','This is a different document. Please upload your %k.'],['Not the original','Please upload the original, not a screenshot or a copy.'],['Expired','It has expired. Please upload a valid one.']];
 function ask(host,d,send){var full=d&&d.profile_id&&orbAct.KINDS.indexOf(d.kind)>-1;host.innerHTML='<div class="dv-why">'+WHY.map(function(w,i){return '<button type="button" data-w="'+i+'">'+w[0]+'</button>'}).join('')+'</div><textarea class="ox-in" rows="3" placeholder="Tell the student what to change. They see this sentence."></textarea>'+(full?orbAct.switches({hold:true}):'')+'<button type="button" class="ox-btn wide dv-send">Send to the student</button>';
  if(full)orbAct.flips(host.querySelector('.do-w'));var t=host.querySelector('textarea');host.querySelector('.dv-why').onclick=function(e){var b=e.target.closest('[data-w]');if(!b)return;cue('tick');[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b)});t.value=WHY[+b.dataset.w][1].replace('%k',(d?kind(d):'document').toLowerCase())};
  host.querySelector('.dv-send').onclick=function(){var v=t.value.trim();if(!v){t.focus();t.classList.remove('dv-shake');void t.offsetWidth;t.classList.add('dv-shake');cue('error');return}send(v,full?host.querySelector('.do-w').cloneNode(true):null)}}
 X.ask=function(id){var d=by(id),w=d&&who(d),b=OX.sheet('<div class="dv-ask"></div>',{title:'Ask for a new '+(d?kind(d).toLowerCase():'file')});ask(b.querySelector('.dv-ask'),d,function(v,o){OX.closeSheet();setTimeout(function(){X.act(id,'rejected',v,o)},260)})};
 /* ---- open a file and check it there ---- */
 function item(d){return {path:d.storage_path,name:kind(d),bucket:'documents',doc:d.id,who:OX.name(who(d))}}
 X.start=function(id){var q=all.filter(function(d){return d.status==='uploaded'&&d.storage_path}),g={},o=[];q.forEach(function(d){(g[d.profile_id]=g[d.profile_id]||(o.push(d.profile_id),[])).push(d)});q=[].concat.apply([],o.map(function(p){return g[p]}));
  var i=q.map(function(d){return d.id}).indexOf(id);if(id&&i<0){var d=by(id);if(!d)return false;q=[d];i=0}if(!q.length)return false;OXV.open(q.map(item),Math.max(0,i));return true};
 /* Review on Home or on a student's page: the lists there know the document's number, so the same bar appears */
 X.open=function(path){if(!window.OX||OX.role!=='team')return false;var hit=null,q=[];D.querySelectorAll('[onclick*="OXT.verify("]').forEach(function(v){if(!v.offsetWidth)return;var m=/OXT\.verify\('([^']+)'/.exec(v.getAttribute('onclick')),r=v.closest('.ox-row,.ta-card')||v.parentElement.parentElement,f=r&&r.querySelector('[onclick*="OX.file("]'),pm=f&&/OX\.file\('((?:[^'\\]|\\.)*)'/.exec(f.getAttribute('onclick'));if(!m||!pm||!pm[1])return;var t=r.querySelector('.ox-row-h b,b'),bd=(r.querySelector('.ox-row-t')||r).textContent.split('\u00b7').pop().trim();
   var it={path:pm[1].replace(/\\(.)/g,'$1'),name:bd&&bd.length<40&&!/^Uploaded/.test(bd)?bd:'Document',bucket:'documents',doc:m[1],who:t?t.textContent.trim():''};if(it.path===path)hit=q.length;q.push(it)});if(hit===null)return false;OXV.open(q,hit);return true};
 function hookV(){if(!window.OXV||OXV.__d)return;OXV.__d=1;OXV.bar=function(it,el,L,at){var a=el.querySelector('.oxv-a');if(!it.doc){if(a)a.remove();el.classList.remove('act');return}
   if(!a){a=D.createElement('div');a.className='oxv-a';el.appendChild(a)}el.classList.add('act');var s=X.st[it.doc]&&X.st[it.doc].s||(by(it.doc)||{}).status||'uploaded',sm=el.querySelector('.oxv-t small');sm.textContent=(it.who?it.who:'')+(L.length>1?(it.who?' \u00b7 ':'')+(at+1)+' of '+L.length:'');
   if(s!=='uploaded'){a.innerHTML='<span class="dv-s '+(s==='verified'?'ok':'')+'">'+(s==='verified'?TK+'Verified':'Asked for a new file')+'</span>';return}
   a.innerHTML='<button type="button" class="oxv-no">'+RE+'Ask again</button><button type="button" class="oxv-ok">'+TK+'Verify</button>';
   function on(st,why,o){a.classList.remove('up');var c=D.createElement('div');c.className='oxv-ck '+(st==='verified'?'ok':'re');c.innerHTML=st==='verified'?TK:RE;el.appendChild(c);X.act(it.doc,st,why,o).then(function(ok){if(ok===false)c.remove()});a.innerHTML='<span class="dv-s '+(st==='verified'?'ok':'')+'">'+(st==='verified'?'Verified':'Asked for a new file')+'</span>';
    setTimeout(function(){c.classList.add('off');setTimeout(function(){c.remove()},200);if(!OXV.on())return;var n=-1;for(var i=1;i<=L.length;i++){var j=(at+i)%L.length,x=L[j];if(x.doc&&!(X.st[x.doc]||by(x.doc)&&by(x.doc).status!=='uploaded')){n=j;break}}if(n>=0)OXV.go(n);else{OXV.close();setTimeout(function(){OX.toast(cnt('uploaded')?'That was the last file here':'All checked')},320)}},760)}
   a.querySelector('.oxv-ok').onclick=function(){on('verified')};
   a.querySelector('.oxv-no').onclick=function(){cue('tap');a.classList.add('up');a.innerHTML='<div class="oxv-w"><div class="oxv-wh"><b>What should they change?</b><button type="button" aria-label="Cancel">Cancel</button></div><div class="dv-ask"></div></div>';a.querySelector('.oxv-wh button').onclick=function(){a.classList.remove('up');OXV.bar(it,el,L,at)};ask(a.querySelector('.dv-ask'),by(it.doc)||{kind:''},function(v,o){on('rejected',v,o)})}}}
 /* ---- taps on the page ---- */
 D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.dv [data-a]');if(!b)return;var l=b.closest('.dv-l'),id=l&&l.dataset.doc,a=b.dataset.a;if(l&&l.classList.contains('dv-ok'))return;if(a==='start')X.start();else if(a==='who')OXT.student(b.closest('.dv-p').dataset.p);else if(a==='ok')X.act(id,'verified');else if(a==='again')X.ask(id);else if(a==='open'){var d=by(id);if(!d.storage_path)return X.ask(id);X.start(id)}});
 /* ---- take over ---- */
 function hook(){try{hookV();if(!window.OX||OX.role!=='team'||!window.OXT)return;if(OXT.verify&&!OXT.verify.__d){OXT.verify=function(id){return X.act(id,'verified')};OXT.verify.__d=1;OXT.reject=function(id){X.ask(id)}}
   var s=OX.R&&OX.R.byId&&OX.R.byId.docs;if(s&&!s.__d){s.__d=1;var o=s.render;s.render=function(c){var p=(OX.prof&&OX.prof())||{},ok=true;try{ok=!!p.is_owner||typeof canOpenSec!=='function'||!!canOpenSec('docs')}catch(e){}return ok?X.render(c):o.apply(this,arguments)};if(OX.cur==='docs')OX.refresh()}
   /* news about something I did myself a moment ago needs no pop-up; it is still in Alerts */
   if(window.OXN&&OXN.show&&!OXN.show.__d){var f=OXN.show;OXN.show=function(n){try{var t=n&&(X.own[n.subject_id]||X.ownAll);if(t&&Date.now()-t<25e3&&!/message|channel/.test(String(n.kind)+n.entity_type))return}catch(e){}return f.apply(this,arguments)};OXN.show.__d=1}}catch(e){}}
 setInterval(hook,500);hook()})();
/* ===== Every button answers at once (23 Dec 2026, owner: "immediately you're going to see a small motion. This shows you like done").
   Buttons that already have their own working state (the button that turns into a ring, Documents, likes, messages) are left alone. For all the others:
   a tap that saves something gets a small ring on the thing tapped if the answer takes longer than a moment, a tick when it is saved, a shake when it is not. */
(function(){if(window.__ia)return;window.__ia=1;var D=document,T=null,OWN=/^(notification_recipients|feed_likes|feed_comment_likes|feed_reposts|feed_views|messages|message_reactions|client_errors|housing_wishlist_items|search_log|programme_watch|leads_events|visits|track)$/,
  W=/^(accept_agreement|book_extra|cancel_(booking|invite|my_order|payout)|claim_lead|convert_lead|decide_payout|followup_stop|(grant|revoke)_section|housing_(cancel_pending|change_reservation|partner_cancel|partner_save|set_contact|team_update)|invite_teammate|(join|leave)_channel|join_waitlist|mark_payout_paid|partner_plan_set_revoked|pin_message|record_offer|refund_team_update|request_meeting|rsvp_meeting|set_(accepts_students|counsellor|job_stage)|toggle_follow|update_meeting|wa_assign)$/;
 D.addEventListener('click',function(e){try{var b=e.target.closest&&e.target.closest('#ox button,#ox a,#ox [role=button],#ox [role=switch],#ox label,#ox-sheet button,#ox-sheet a,#ox-sheet [role=button],#ox-sheet label,.om-page button,.om-page a');T=b?{el:b,at:Date.now()}:null}catch(_){T=null}},true);
 D.addEventListener('change',function(e){try{var s=e.target;if(s&&/^(SELECT|INPUT)$/.test(s.tagName)&&s.closest('#ox,#ox-sheet,.om-page'))T={el:s,at:Date.now()}}catch(_){}},true);
 function saves(u,m,body){var i=u.indexOf('/rest/v1/');if(i<0)return false;var p=u.slice(i+9).split('?')[0];if(p.indexOf('rpc/')===0)return m==='POST'&&W.test(p.slice(4));if(m!=='PATCH'&&m!=='DELETE'&&m!=='POST')return false;if(OWN.test(p))return false;return !(p==='profiles'&&/"ui_seen"/.test(String(body||'')))}
 function own(b){return !b.isConnected||b.disabled&&b.querySelector&&b.querySelector('.spin,.p3-spin,.ox-spin,.orb-loader')||b.__bm||b.matches('.oc-bm,.p3-busy,.saving,[data-noans]')||b.closest('.saving,.dv-l,.oxv,.oxm,.p3-busy,[data-noans]')}
 function badge(b){var r=b.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return null;var d=D.createElement('i');d.className='ia';d.setAttribute('aria-hidden','true');var big=r.width>150;d.style.left=Math.max(14,Math.min(innerWidth-14,big?r.right-(r.height>=36?22:14):r.right-6))+'px';d.style.top=Math.max(14,big&&r.height>=36?r.top+r.height/2:r.top+6)+'px';d.style.color=getComputedStyle(b).color;d.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M7.6 12.4l3 3 5.8-6.4"/></svg>';D.body.appendChild(d);return d}
 function track(b,p){var el=null,done=false,t=setTimeout(function(){if(!done&&!own(b)){el=badge(b);if(el)el.classList.add('w')}},220);
  function end(ok){done=true;clearTimeout(t);if(!ok){if(el)el.remove();if(b.isConnected&&!own(b)){b.classList.remove('ia-no');void b.offsetWidth;b.classList.add('ia-no');setTimeout(function(){b.classList.remove('ia-no')},450)}return}
   if(!el&&!own(b))el=badge(b);if(!el)return;el.classList.remove('w');el.classList.add('ok');setTimeout(function(){if(el)el.classList.add('out');setTimeout(function(){if(el)el.remove()},260)},720)}
  p.then(function(r){end(!!(r&&r.ok))},function(){end(false)})}
 var nf=window.fetch;if(typeof nf!=='function')return;window.fetch=function(input,init){var p=nf.apply(this,arguments);try{var k=T;if(k&&Date.now()-k.at<700){var u=typeof input==='string'?input:input&&input.url||'',m=String(init&&init.method||input&&input.method||'GET').toUpperCase();if(m!=='GET'&&saves(u,m,init&&init.body)&&!own(k.el)){T=null;track(k.el,p)}}}catch(e){}return p}})();

/* ===== Money extras (23 Dec 2026): money.js is only downloaded when a wallet or a receipt opens. orbMoney('level',{...}) ===== */
/* ===== Settings of a person's own payment account, for partners and the team (24 Dec 2026). The files come when somebody opens it. ===== */
(function(){var D=document,P=null;window.orbSettings=function(o){(P||(P=new Promise(function(ok,no){var s=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]'),u=s?s.src:'/assets/claude/x/student.js',n=0,done=function(){if(++n===2)window.ORBSET?ok():no(new Error('x'))},l=D.createElement('link'),j=D.createElement('script');l.rel='stylesheet';l.href=u.replace('student.js','settings.css');l.onload=l.onerror=done;j.src=u.replace('student.js','settings.js');j.onload=done;j.onerror=function(){no(new Error('x'))};D.head.appendChild(l);D.head.appendChild(j)}))).then(function(){ORBSET.open(o||{})},function(){P=null;OX.toast('The settings did not load. Check your internet and try again.',true)})}})();
(function(){var D=document,P=null;function load(){return P||(P=new Promise(function(ok,no){var s=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]'),u=s?s.src:'/assets/claude/x/student.js',n=0,done=function(){if(++n===2)window.ORBM?ok(window.ORBM):no(new Error('x'))},l=D.createElement('link'),j=D.createElement('script');l.rel='stylesheet';l.href=u.replace('student.js','money.css');l.onload=l.onerror=done;j.src=u.replace('student.js','money.js');j.onload=done;j.onerror=function(){P=null;no(new Error('x'))};D.head.appendChild(l);D.head.appendChild(j)}))}
 window.orbMoney=function(f){var a=[].slice.call(arguments,1);return load().then(function(m){return f?m[f].apply(m,a):m})};
 /* the same, but says so when it could not load (for buttons) */
 window.orbMoneyGo=function(){return orbMoney.apply(null,arguments).catch(function(e){console.warn('money',e&&e.message);OX.toast('That did not load. Check your internet and try again.',true)})}})();
/* ===== My wallet in the team portal (23 Dec 2026): wallet.js is only downloaded when somebody opens it ===== */
(function(){var D=document,P=null;function load(){return P||(P=new Promise(function(ok,no){var s=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]'),u=s?s.src:'/assets/claude/x/student.js',n=0,done=function(){if(++n===2)window.ORBW?ok():no(new Error('x'))},l=D.createElement('link'),j=D.createElement('script');l.rel='stylesheet';l.href=u.replace('student.js','wallet.css');l.onload=l.onerror=done;j.src=u.replace('student.js','wallet.js');j.onload=done;j.onerror=function(){P=null;no(new Error('x'))};D.head.appendChild(l);D.head.appendChild(j)}))}
 /* the wallet stands first in More tools; asking to be paid and approving others is right under it */
 function door(){try{if(!window.OX||OX.role!=='team')return;var f=D.querySelector('#ox .tmm-g');if(!f||D.querySelector('#ox .mw-door'))return;var h=D.createElement(f.tagName),c=D.createElement('div'),row=function(k,ic,t,s){return '<button type="button" class="tmm-row oc-more-row" data-mw="'+k+'"><span class="tmm-ic">'+ic+'</span><span class="tmm-t"><b>'+t+'</b><small>'+s+'</small></span>'+OX.i('chev','ox-chev')+'</button>'};h.className=f.className+' mw-door';h.textContent='Money';c.className='tmm-card';
  c.innerHTML=row('w',OX.i('wallet'),'My wallet','Your balance, send and withdraw')+row('s',OX.i('gear'),'Payment settings','Verification, checkout, risk, tax and policies')+row('t',OX.i('user')||OX.i('money'),'Team pay','Your fee for each student and the next pay day')+row('p',OX.i('money'),'Withdrawals','Record commissions, approve requests, ask to be paid');c.onclick=function(e){var b=e.target.closest('[data-mw]');if(!b)return;var k=b.getAttribute('data-mw');k==='w'?orbWallet():k==='s'?orbTeamSet():k==='t'?orbTeamPay():payoutsX()};f.parentNode.insertBefore(h,f);f.parentNode.insertBefore(c,f)}catch(e){}}
 setInterval(door,400);new MutationObserver(function(){if(/#x\/(m|manage)/.test(location.hash))door()}).observe(D.documentElement,{childList:true,subtree:true});
 /* Team pay: teampay.js comes when somebody opens it */
 var TP=null;window.orbTeamPay=function(f,box){if(!window.OX||OX.role!=='team')return;(TP||(TP=new Promise(function(ok,no){var s=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]'),u=s?s.src:'/assets/claude/x/student.js',n=0,done=function(){if(++n===2)window.ORBTP?ok():no(new Error('x'))},l=D.createElement('link'),j=D.createElement('script');l.rel='stylesheet';l.href=u.replace('student.js','teampay.css');l.onload=l.onerror=done;j.src=u.replace('student.js','teampay.js');j.onload=done;j.onerror=function(){no(new Error('x'))};D.head.appendChild(l);D.head.appendChild(j)}))).then(function(){ORBTP[f==='payouts'?'payouts':'open'](box)},function(){TP=null;OX.toast('Team pay did not load. Check your internet and try again.',true)})};
 window.orbTeamSet=function(at){load().then(function(){orbSettings({at:at,rules:ORBW.rules,verify:ORBW.verify,bell:function(){OX.go('alerts')},wallet:orbWallet})},function(){P=null;OX.toast('The settings did not load. Check your internet and try again.',true)})};
 window.orbWallet=function(){if(!window.OX||OX.role!=='team')return;load().then(function(){ORBW.open()},function(){P=null;OX.toast('Your wallet did not load. Check your internet and try again.',true)})}})();
/* ===== Laptop side menu of the team (23 Dec 2026) =====
   The menu itself (names, small, hidden, remembered) is orb-x-tmx.js. This gives it its motion: the icons stay where they are and the names fade in beside
   them. A hidden menu waits outside the left edge and slides over the page when the mouse touches that edge; the arrow in it keeps it open. */
(function(){var H=document.documentElement,edge=null,out=0,hid=0,was='';
 /* showing it again gives back what was there before; from the menu that slid out it stays open, with its names */
 function flip(open){var T=window.OXTMX,h=H.classList.contains('tmx-h');if(!T||!T.hide)return;if(!h)was=H.classList.contains('tmx-c')?'tmx-c':'tmx-e';T.__h();if(h){var w=open===true?'tmx-e':was;if(w&&!H.classList.contains(w))T.toggle()}}
 function rail(){return document.querySelector('#ox.role-team .ox-rail')}
 function away(e){var r=rail(),x=r?r.getBoundingClientRect().right:248;if(e.clientX>x+16||e.type==='mouseleave'){if(!out)out=setTimeout(function(){peek(false)},240)}else{clearTimeout(out);out=0}}
 function peek(v){clearTimeout(out);out=0;if(!H.classList.contains('tmx-hs'))v=false;if(v===H.classList.contains('tmx-peek'))return;H.classList.toggle('tmx-peek',v);document[v?'addEventListener':'removeEventListener']('mousemove',away,{passive:true});H[v?'addEventListener':'removeEventListener']('mouseleave',away);lab()}
 function lab(){var r=rail(),b=r&&r.querySelector('.tmx-hide');if(!b)return;var h=H.classList.contains('tmx-h'),t=h?'Keep the menu open':'Hide the menu';if(b.getAttribute('aria-label')!==t){b.setAttribute('aria-label',t);b.dataset.tip=t+'  Ctrl+B'}r.inert=h&&!H.classList.contains('tmx-peek')}
 function names(){var r=rail();if(!r||r.__nm)return;r.__nm=1;
  [].forEach.call(r.querySelectorAll('.ox-nav-i'),function(a){var l=a.querySelector('.ox-nav-l');if(l&&l.textContent==='ORBUNI AI'){l.textContent='myORBUNI AI';a.dataset.tip='myORBUNI AI';a.setAttribute('aria-label','myORBUNI AI')}});
  var T=window.OXTMX,sh=document.getElementById('tmx-show'),hb=r.querySelector('.tmx-hide');if(T&&T.hide&&!T.__h){T.__h=T.hide;T.hide=flip}if(T&&T.__h){if(sh)sh.onclick=flip;if(hb)hb.onclick=function(){flip(true)}}r.addEventListener('focusout',function(e){if(!r.contains(e.relatedTarget)&&!r.matches(':hover'))peek(false)});lab()}
 function sync(){if(!H.classList.contains('tmx'))return;var h=H.classList.contains('tmx-h');names();
  if(!edge){edge=document.createElement('div');edge.id='tmx-edge';edge.setAttribute('aria-hidden','true');edge.onmouseenter=function(){peek(true)};document.body.appendChild(edge)}
  if(h&&!hid){hid=setTimeout(function(){if(H.classList.contains('tmx-h')){H.classList.add('tmx-nt','tmx-hs');void document.body.offsetWidth;H.classList.remove('tmx-nt')}},330)}
  if(!h&&hid){clearTimeout(hid);hid=0;clearTimeout(out);out=0;document.removeEventListener('mousemove',away);H.removeEventListener('mouseleave',away);if(H.classList.contains('tmx-hs')){var p=H.classList.contains('tmx-peek');H.classList.add('tmx-nt');H.classList.remove('tmx-hs','tmx-peek');if(!p)H.classList.add('tmx-h0');void document.body.offsetWidth;H.classList.remove('tmx-nt','tmx-h0')}}
  lab()}
 new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:['class']});
 var n=0,t=setInterval(function(){sync();if(rail()&&rail().__nm||++n>120)clearInterval(t)},500)})();
/* ===== Do it (23 Dec 2026, owner: "AI is just there, useless ... my team should be able to also do manually, or through the AI"): one card for everything the AI prepared
   (bill, message, new file, post, stage ...), done with one press, and the same actions as ordinary buttons for the team. The server decides who may do what. ===== */
(function(){if(window.orbAct)return;var D=document,W=window,A=W.orbAct={};
 function E(s){return OX.esc(s==null?'':String(s))}function cue(k){try{W.orbCue&&orbCue(k)}catch(e){}}function sb(){return OX.sb()}
 function sv(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
 var I={bill:sv('<path d="M6 3.500h12v17l-3-2-3 2-3-2-3 2zM9.500 8.500h5M9.500 12.500h5"/>'),msg:sv('<path d="M4 5.500h16v11H11l-4.500 3.500V16.500H4z"/>'),file:sv('<path d="M13.500 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.500zM13.500 3v5.500H19M12 17.500v-5M9.500 14.500 12 12l2.500 2.500"/>'),post:sv('<path d="M4 12.500 20 4l-4.500 16-4-6z"/>'),stage:sv('<path d="M4 12h13M12.500 6.500 18 12l-5.500 5.500"/>'),man:sv('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>'),link:sv('<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>'),bell:sv('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7M10 20.500h4"/>'),ok:sv('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),pen:sv('<path d="M4.500 19.500l1-4L16 5l3 3L8.500 18.500z"/>'),task:sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.500 12.200 2.500 2.500 4.500-5"/>'),copy:sv('<rect x="8.500" y="8.500" width="11" height="11" rx="3"/><path d="M15.500 5.500a2 2 0 0 0-2-2h-7a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2"/>'),wa:sv('<path d="M3.500 20.500l1.300-4.400A8.300 8.300 0 1 1 8 19.300z"/>')};
 function usd(n){n=Number(n)||0;return '$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
 function dy(s){return s?new Date(s+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}):''}
 var ST={draft:'Draft',submitted:'Submitted',in_review:'In review',docs_needed:'Documents needed',sent_to_university:'Sent to the university',offer_received:'Offer received',offer_accepted:'Offer accepted',deposit_paid:'Deposit paid',visa_stage:'Visa stage',enrolled:'Enrolled',rejected:'Not accepted',withdrawn:'Withdrawn'};
 function ch(l){return ['Portal'].concat((l||[]).map(function(x){return x==='email'?'email':'WhatsApp'})).join(', ')}
 /* kind of card: icon, its name, the button, what it says when done, the lines, the text people will read */
 function view(p){var to=p.to||{},per=p.billing==='monthly'?' a month':'';switch(p.action){
  case 'bill':return {i:'bill',t:'Bill',b:'Send the bill',d:'Bill sent',big:usd(p.amount)+per,r:[['To',to.name],['Email',to.email],['For',p.title],['Pay by',dy(p.due)],['Fee',p.pay_fee?'They pay it, '+usd(Math.round(p.amount*5)/100)+' on top':''],['Reminders',p.auto_remind?'By itself, until it is paid':''],['From',p.from]],x:p.note};
  case 'pay_link':return {i:'link',t:'Payment link',b:'Make the link',d:'Link ready',big:usd(p.amount)+per,r:[['For',p.title]]};
  case 'bill_remind':return {i:'bell',t:'Reminder',b:'Send the reminder',d:'Reminder sent',big:usd(p.amount),r:[['To',to.name],['Email',to.email],['For',p.title],['Pay by',dy(p.due)]]};
  case 'tell':return {i:'msg',t:'Message',b:'Send it',d:'Sent',h:p.title,r:[['To',(p.people||[]).map(function(x){return x.name}).join(', ')],['About',p.about_name],['Sent by',ch(p.channels)],['Left out',(p.skipped||[]).join('. ')]],x:p.body,e:1};
  case 'tell_student':return {i:'msg',t:'Message',b:'Send it',d:'Sent',h:p.title,r:[['To',((p.people||[])[0]||{}).name],['Sent by','Portal, email']],x:p.body,e:1};
  case 'tell_team':return {i:'msg',t:'Message',b:'Send it',d:'Sent',r:[['To','The myORBUNI team, in Space']],x:p.body,e:1};
  case 'ask_document':return {i:'file',t:'New file needed',b:'Ask '+String(p.student_name||'').split(' ')[0],d:'Asked',h:'A new '+(p.kind_word||String(p.kind||'').replace(/_/g,' ')),r:[['Student',p.student_name],['On hold',(p.hold||[]).join(', ')],['We tell',(p.tell_names||p.tell||[]).join(', ')],['Sent by',ch(p.channels)]],x:p.reason,e:2,n:'How to upload it is added for them, step by step.'};
  case 'feed_post':return {i:'post',t:'Feed post',b:'Post it',d:'Posted',h:p.title,r:[['Seen by',p.audience==='partners'?'Partners and the team':p.audience==='students'?'Students and the team':'Everyone'],['With',p.media?p.media.name||'your picture':'']],x:p.body,e:1};
  case 'app_status':return {i:'stage',t:'Application',b:'Move it',d:'Moved',h:(ST[p.from]||p.from)+' \u2192 '+(ST[p.status]||p.status),r:[['Student',p.student_name],['Programme',p.programme]],n:'They are told by themselves when it changes.'};
  case 'set_counsellor':return {i:'man',t:'Counsellor',b:'Change it',d:'Changed',h:p.counsellor_name,r:[['Student',p.student_name],['Now',p.from_name]]};
  case 'add_student':return {i:'man',t:'New student',b:'Add and invite',d:'Added',h:p.fn+' '+p.ln,r:[['Email',p.em],['WhatsApp',p.wa],['Wants',p.pg]],n:'They get an email to set a password.'};
  /* the older ones, done by the page itself */
  case 'send_email':return {i:'msg',t:'Email',b:'Send it',d:'Sent',h:p.subject,r:[['To',p.recipient_name],['Email',p.to_email]],x:p.body,o:1};
  case 'lead_update':return {i:'stage',t:'Lead',b:'Save it',d:'Saved',h:p.lead_name,r:[['Stage',p.stage?p.from_stage+' \u2192 '+p.stage:''],['Follow up',dy(p.next_action_on)],['Owner',p.owner_name]],x:p.note,o:1};
  case 'add_task':return {i:'task',t:'Task',b:'Add it',d:'Added',h:p.title,r:[['For',p.placement_title],['Who',p.assignee_name],['Due',dy(p.due_on)]],o:1};
  case 'add_application':return {i:'file',t:'Application',b:'Apply',d:'Added',h:p.student_name,r:(p.items||[]).map(function(x){return ['Choice '+x.choice_rank,x.label]}),o:1};
  case 'add_document':return {i:'file',t:'File a document',b:'File it',d:'Filed',h:p.student_name,r:[['As',String(p.kind||'').replace(/_/g,' ')],['File',p.original_name]],o:1};
  case 'askuni_send':return {i:'post',t:'Send to the university',b:'Open the check',d:'Opened',h:p.student_name,r:[['Programme',p.programme]],o:1};
  case 'record':return {i:'bill',t:'Finance entry',b:'Record it',d:'Recorded',big:(p.currency||'USD')+' '+Number(p.amount||0).toLocaleString('en-US'),r:[['Kind',String(p.kind||'').replace(/_/g,' ')],['Partner',p.partner_name],['Teammate',p.beneficiary_name],['Date',dy(p.occurred_on)]],x:p.description,o:1};
  default:return {i:'task',t:'Draft',b:'Approve',d:'Done',h:p.summary||p.name||p.title,r:[],o:1}}}
 function told(l){return (l||[]).map(function(x){if(!x.ok)return '<li class="no"><b>'+E(x.name||'Someone')+'</b><span>'+E(x.why==='test account'?'A test account, nothing sent':'Not found')+'</span></li>';
  var ok=['Portal'],no=[];if(x.email==='sent')ok.push('email');else if(x.email&&x.email!=='no')no.push('email: '+x.email);if(x.whatsapp==='sent')ok.push('WhatsApp');else if(x.whatsapp&&x.whatsapp!=='no')no.push('WhatsApp: '+(x.whatsapp==='quiet hours'?'it is night there, not sent':x.whatsapp));
  return '<li><b>'+E(x.name||'')+'</b><span>'+E(ok.join(', '))+(no.length?'<i>'+E(no.join('. '))+'</i>':'')+'</span></li>'}).join('')}
 A.told=told;
 function res(m){var r=m.result||{};if(r.url)return '<div class="do-l"><code>'+E(String(r.url).replace('https://',''))+'</code><button type="button" data-do="copy">'+I.copy+'<span>Copy</span></button><button type="button" data-do="share">'+I.wa+'<span>WhatsApp</span></button></div>'+(r.say?'<p class="do-n">'+E(r.say)+'</p>':'');return (r.told&&r.told.length?'<ul class="do-t">'+told(r.told)+'</ul>':'')+(r.say?'<p class="do-n">'+E(r.say)+'</p>':'')}
 A.card=function(m){var p=m.proposal||{},v=view(p),done=m.status==='approved',no=m.status==='rejected',busy=!!m.busy,rows=(v.r||[]).filter(function(x){return x[1]}),long=String(v.x||'').length>320||String(v.x||'').split('\n').length>7;
  return '<div class="aix-m ai do-m"><article class="do'+(done?' do-ok':no?' do-nope':'')+(busy?' do-busy':'')+'" data-d="'+E(m.draftId)+'"><div class="do-hd"><span class="do-i">'+I[done?'ok':v.i]+'</span><b>'+E(done?v.d:v.t)+'</b>'+(no?'<em>Not now</em>':'')+(!done&&!no&&!busy&&v.e&&!m.edit?'<button type="button" class="do-e" data-do="edit" aria-label="Change the text">'+I.pen+'</button>':'')+'</div>'
   +(v.big?'<div class="do-b">'+E(v.big)+'</div>':'')+(m.edit&&v.e===1&&v.h?'<input class="do-in" name="title" maxlength="140" aria-label="Title" value="'+E(v.h)+'">':v.h?'<h3>'+E(v.h)+'</h3>':'')
   +(rows.length?'<dl>'+rows.map(function(x){return '<div><dt>'+E(x[0])+'</dt><dd>'+E(x[1])+'</dd></div>'}).join('')+'</dl>':'')
   +(m.edit?'<textarea class="do-in" name="'+(v.e===2?'reason':'body')+'" rows="6" aria-label="Text">'+E(v.x||'')+'</textarea>':v.x?'<div class="do-x'+(long&&!m.all?' cut':'')+'">'+E(v.x)+'</div>'+(long?'<button type="button" class="do-mo" data-do="all">'+(m.all?'Show less':'Show all')+'</button>':''):'')
   +(!done&&!no&&v.n?'<p class="do-n">'+E(v.n)+'</p>':'')+(m.err?'<p class="do-er" role="alert">'+E(m.err)+'</p>':'')+(done?res(m):'')
   +(done||no?'':'<div class="do-ft">'+(m.edit?'<button type="button" data-do="keep">Keep these words</button><button type="button" class="g" data-do="back">Back</button>':'<button type="button" data-do="go"'+(busy?' disabled':'')+'>'+(busy?'<i class="aix-sp"></i>One moment':E(v.b))+'</button><button type="button" class="g" data-do="no"'+(busy?' disabled':'')+'>Not now</button>')+'</div>')+'</article></div>'};
 async function srv(b){var r=await sb().functions.invoke('partner-setup',{body:b}),d=r.data;if(r.error){try{d=await r.error.context.json()}catch(e){d=null}if(!d||!d.error)throw new Error('The connection broke. Look under Bills and links before you try again.')}if(!d||d.error)throw new Error(d&&d.error||'That didn\u2019t work. Try again in a minute.');return d}
 async function decided(m,st,table){if(!m.proposal||!m.proposal.ai_action_id)return;try{await sb().from('ai_actions').update({status:st,reviewed_by:(OX.me()||{}).id,reviewed_at:new Date().toISOString(),result_table:table||null}).eq('id',m.proposal.ai_action_id)}catch(e){}}
 function plain(r){if(r.error)throw new Error(r.error.message&&!/JWT|fetch|Failed/i.test(r.error.message)?r.error.message:OX.err(r.error));return r.data||{}}
 async function media(p){if(!p.media)return null;var f=await sb().storage.from('chat').download(p.media.path);if(f.error||!f.data)throw new Error('The picture is gone. Attach it again.');var x=(String(p.media.path).split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,''),path='feed/'+(OX.me()||{}).id+'/'+Date.now()+'.'+x,u=await sb().storage.from('article-images').upload(path,f.data,{contentType:p.media.mime});if(u.error)throw u.error;return [{src:path,type:/^video/.test(p.media.mime)?'video':'image',alt:''}]}
 /* the work itself; gives back what really happened */
 async function run(m,section){var p=m.proposal||{},v=view(p),d;
  if(v.o){var was=m.status;await OX.aiDecide(m.draftId,1,section);if(m.status===was)throw new Error('That didn\u2019t go through. Try again.');return {}}
  if(p.action==='bill'||p.action==='pay_link'){var b={action:'request',amount:p.amount,title:p.title,billing:p.billing,pay_fee:p.pay_fee||undefined,auto_remind:p.auto_remind||undefined};if(p.action==='bill')b.bill={student_id:p.to.student_id||undefined,name:p.to.name,email:p.to.email,due:p.due||undefined,note:p.note||undefined};d=await srv(b);decided(m,'approved','pay_links');return {url:d.url,title:p.title,amount:d.amount||p.amount,say:p.action==='bill'?(d.mailed?'Bill '+String(d.no||'').padStart(4,'0')+' is in '+(p.to.name||'their')+(p.to.name?'\u2019s':'')+' inbox with a Pay button. You hear it when it is paid.':'The bill is made, but the email did not go. Send them the link.'):'Anyone with this link can pay.'}}
  if(p.action==='bill_remind'){await srv({action:'bill_act',code:p.code,do:'remind'});return {say:'They got a friendly email with the Pay button.'}}
  if(p.action==='tell_student')return plain(await sb().rpc('partner_tell_student',{p_student:p.student_id,p_title:p.title,p_body:p.body}));
  if(p.action==='tell_team'){var c=plain(await sb().rpc('my_partner_chat'));if(typeof c!=='string')throw new Error('The chat with the team isn\u2019t open yet.');plain(await sb().from('messages').insert({channel_id:c,author_id:(OX.me()||{}).id,body:p.body}));return {say:'It is in Space. They answer there.'}}
  if(p.action==='add_student'){var pr=OX.prof()||{},i=await sb().from('pending_students').insert({email:p.em,first_name:p.fn,last_name:p.ln,phone:p.wa,created_by:pr.id,partner_id:pr.partner_id||null,status:'invited',details:p.pg?{programme_interest:p.pg}:{}}).select('id').single();d=plain(i);var q=await sb().functions.invoke('invite-student-login',{body:{pending_id:d.id}});return {say:q.error||q.data&&q.data.error?'They are on your list, but the email did not go. Send it again from Students.':'They got an email to set a password.'}}
  var ed=null;if(m.changed){ed={};['title','body','reason'].forEach(function(k){if(p[k])ed[k]=p[k]})}
  return plain(await sb().rpc('ai_do',{p_action:p.ai_action_id,p_images:await media(p),p_edit:ed}))}
 /* taps on a card inside the AI screen */
 A.tap=async function(e,thread,section,save,paint){var b=e.target.closest&&e.target.closest('.do [data-do]');if(!b)return false;var a=b.closest('.do'),m=thread.filter(function(x){return x.kind==='proposal'&&x.draftId===a.dataset.d})[0];if(!m)return true;var k=b.dataset.do;
  if(k==='all'){m.all=!m.all;cue('tick');paint(true);return true}
  if(k==='edit'){m.edit=1;cue('tick');paint(true);var t=D.querySelector('.do[data-d="'+a.dataset.d+'"] textarea');if(t){t.style.height=Math.min(360,t.scrollHeight+4)+'px';t.focus({preventScroll:true})}return true}
  if(k==='back'){m.edit=0;cue('tick');paint(true);return true}
  if(k==='keep'){a.querySelectorAll('.do-in').forEach(function(i){var x=i.value.trim();if(x)m.proposal[i.name]=x});m.changed=1;m.edit=0;cue('tick');save();paint(true);return true}
  if(k==='no'){m.status='rejected';cue('tick');save();paint(true);decided(m,'rejected');return true}
  if(k==='copy'){try{await navigator.clipboard.writeText(m.result.url);cue('tick');OX.toast('Link copied')}catch(x){OX.toast(m.result.url)}return true}
  if(k==='share'){cue('tick');W.open('https://wa.me/?text='+encodeURIComponent((m.result.title||'Payment')+', '+usd(m.result.amount)+': '+m.result.url),'_blank','noopener');return true}
  if(k==='go'){if(m.busy)return true;m.busy=1;m.err='';cue('tap');paint(true);try{m.result=await run(m,section)||{};m.status='approved';cue(/^(tell|bill|ask_doc|feed|send_email)/.test((m.proposal||{}).action)?'sent':'success')}catch(x){m.err=(x&&x.message)||'That didn\u2019t work. Try again.';cue('error')}m.busy=0;save();if(OX.aiPaint)OX.aiPaint();return true}
  return true};
 /* ---------- by hand, for the team ---------- */
 var KI=[['passport','Passport'],['transcript','Transcript'],['certificate','Certificate'],['passport_photo','Passport photo'],['birth_certificate','Birth certificate'],['english_test','English test'],['other','Other']],
  WHY=[['Blurry','It is blurry or too dark. Please take a clear photo in good light.'],['Cut off','Part of it is cut off. Please show the whole page, every corner.'],['Wrong file','This is a different document. Please upload your %k.'],['Not the original','Please upload the original, not a screenshot or a copy.'],['Expired','It has expired. Please upload a valid one.'],['Missing','We do not have it yet. Please upload it so we can continue.']];
 A.KINDS=KI.map(function(k){return k[0]}).concat('profile_photo');
 function sw(k,t,on){return '<button type="button" role="switch" aria-checked="'+(on!==false)+'" data-w="'+k+'">'+I.ok+'<span>'+t+'</span></button>'}
 function on(box,k){var b=box.querySelector('[data-w="'+k+'"]');return !!b&&b.getAttribute('aria-checked')==='true'}
 function flips(box){box.addEventListener('click',function(e){var b=e.target.closest('[role=switch]');if(!b)return;cue('tick');b.setAttribute('aria-checked',String(b.getAttribute('aria-checked')!=='true'))})}
 A.switches=function(o){return '<div class="do-w">'+(o.hold?sw('hold','Applications on hold'):'')+sw('counsellor','Tell the counsellor')+(o.partner===false?'':sw('partner','Tell the partner'))+sw('email','Email')+sw('whatsapp','WhatsApp')+'</div>'};
 A.flips=flips;A.on=on;
 A.askNow=async function(sid,kind,reason,box,doc){var ap=null;if(on(box,'hold')){var q=await sb().from('applications').select('id').eq('profile_id',sid).in('status',['submitted','in_review','docs_needed','sent_to_university']);ap=(q.data||[]).map(function(x){return x.id})}else if(box.querySelector('[data-w=hold]'))ap=[];
  return plain(await sb().rpc('ask_new_document',{p_student:sid,p_kind:kind,p_reason:reason,p_apps:ap,p_tell:['student'].concat(on(box,'counsellor')?['counsellor']:[],on(box,'partner')?['partner']:[]),p_channels:[].concat(on(box,'email')?['email']:[],on(box,'whatsapp')?['whatsapp']:[]),p_doc:doc||null}))};
 function sent(box,t,r){cue('sent');box.innerHTML='<div class="do-done"><span class="do-ck">'+I.ok+'</span><h3>'+E(t)+'</h3><ul class="do-t">'+told(r.told)+'</ul>'+(r.on_hold?'<p class="do-n">'+r.on_hold+(r.on_hold===1?' application is':' applications are')+' on hold until the new file is here.</p>':'')+'<button type="button" class="ox-btn wide">Done</button></div>';box.querySelector('.ox-btn').onclick=function(){OX.closeSheet()}}
 function shake(t){t.focus();t.classList.remove('dv-shake');void t.offsetWidth;t.classList.add('dv-shake');cue('error')}
 function fail(box,b,x,t){b.disabled=false;b.textContent=t;var p=box.querySelector('.do-er');if(!p){p=D.createElement('p');p.className='do-er';p.setAttribute('role','alert');b.before(p)}p.textContent=(x&&x.message)||'That didn\u2019t work. Try again.';cue('error')}
 A.ask=function(sid,o){o=o||{};var kind=o.kind&&A.KINDS.indexOf(o.kind)>-1?o.kind:'',b=OX.sheet('<div class="do-f"></div>',{title:'Ask '+(o.name?o.name.split(' ')[0]:'')+' for a file'}),f=b.querySelector('.do-f');
  f.innerHTML='<h4>Which file?</h4><div class="do-c" data-g="k">'+KI.map(function(k){return '<button type="button" aria-pressed="'+(k[0]===kind)+'" data-k="'+k[0]+'">'+k[1]+'</button>'}).join('')+'</div><h4>Why?</h4><div class="do-c" data-g="y">'+WHY.map(function(w,i){return '<button type="button" aria-pressed="false" data-y="'+i+'">'+w[0]+'</button>'}).join('')+'</div><textarea class="ox-in" rows="3" placeholder="Tell them what to change. They read this sentence."></textarea>'+A.switches({hold:o.hold!==false,partner:o.partner})+'<button type="button" class="ox-btn wide do-s">Ask for it</button>';
  var t=f.querySelector('textarea'),s=f.querySelector('.do-s');flips(f);f.addEventListener('click',function(e){var c=e.target.closest('.do-c button');if(!c)return;cue('tick');[].forEach.call(c.parentNode.children,function(x){x.setAttribute('aria-pressed',String(x===c))});if(c.dataset.k){kind=c.dataset.k;var y=f.querySelector('[data-y][aria-pressed=true]');if(y)t.value=word(+y.dataset.y)}else t.value=word(+c.dataset.y)});
  function word(i){return WHY[i][1].replace('%k',kind&&kind!=='other'?(KI.filter(function(k){return k[0]===kind})[0]||['','document'])[1].toLowerCase():'document')}
  s.onclick=async function(){if(!kind){var g=f.querySelector('[data-g=k]');g.classList.remove('dv-shake');void g.offsetWidth;g.classList.add('dv-shake');return cue('error')}if(t.value.trim().length<5)return shake(t);s.disabled=true;s.textContent='Sending\u2026';try{var r=await A.askNow(sid,kind,t.value.trim(),f);sent(f,'Asked for a new '+r.kind,r);o.then&&o.then(r)}catch(x){fail(f,s,x,'Ask for it')}}};
 A.update=async function(sid,o){o=o||{};var nm=o.name||'your student',b=OX.sheet('<div class="do-f"></div>',{title:'Send an update'}),f=b.querySelector('.do-f'),P=[[sid,nm]];f.innerHTML='<p class="ox-p dim">Loading\u2026</p>';
  var q=await Promise.all([o.counsellor?sb().from('staff_directory').select('id,first_name,last_name').eq('id',o.counsellor).maybeSingle():{data:null},o.partner?sb().from('profiles').select('id,first_name,last_name').eq('partner_id',o.partner).eq('role','partner').is('archived_at',null).limit(5):{data:[]}]);if(!f.isConnected)return;var my=(OX.me()||{}).id;
  if(q[0].data&&q[0].data.id!==my)P.push([q[0].data.id,OX.name(q[0].data)+', counsellor']);(q[1].data||[]).forEach(function(x){P.push([x.id,OX.name(x)+', partner'])});
  f.innerHTML='<h4>Who?</h4><div class="do-w" data-g="p">'+P.map(function(x,i){return '<button type="button" role="switch" aria-checked="'+!i+'" data-w="p'+i+'">'+I.ok+'<span>'+E(x[1])+'</span></button>'}).join('')+'</div><input class="ox-in" maxlength="140" placeholder="Subject" aria-label="Subject"><textarea class="ox-in" rows="6" placeholder="Your message" aria-label="Your message"></textarea><div class="do-w">'+sw('email','Email')+sw('whatsapp','WhatsApp')+'</div><p class="do-n">It always arrives in the portal too.</p><button type="button" class="ox-btn wide do-s">Send it</button>';
  flips(f);var i=f.querySelector('input'),t=f.querySelector('textarea'),s=f.querySelector('.do-s');s.onclick=async function(){var l=P.filter(function(x,n){return on(f,'p'+n)}).map(function(x){return x[0]});if(!l.length){cue('error');return OX.toast('Choose who gets it.',true)}if(!i.value.trim())return shake(i);if(t.value.trim().length<3)return shake(t);s.disabled=true;s.textContent='Sending\u2026';
   try{sent(f,'Sent',plain(await sb().rpc('tell_people',{p_people:l,p_title:i.value.trim(),p_body:t.value.trim(),p_channels:[].concat(on(f,'email')?['email']:[],on(f,'whatsapp')?['whatsapp']:[]),p_about:sid})))}catch(x){fail(f,s,x,'Send it')}}};
})();

/* ===== One way back, everywhere (23 Dec 2026, owner: "for me to go back I can swipe right or the arrow, and swiping looks ridiculous") =====
   A page you went into (a chat, Programmes, Marketplace, Settings ...) lies on top of the page you came from. The finger moves it one to one and the
   real page before it is underneath; the arrow does the same without a finger; going in slides the new page over the old one. The page before stays
   on the screen until the live one is ready, so nothing blinks. Pages pushed on the stack keep swipeBack; pages opened from the partner's More
   uncover the menu (partner.js). html.bk-in = you are inside: no bar at the bottom, an arrow instead of the plus. */
(function(){if(window.ORBBACK)return;var D=document,H=D.documentElement,SN={},TR=[],U=null,M=null,busy=0,g=null,T=0,OVER='#ox-sheet,#om-menu-ov,.lb-ov,#orb-lb,#orb-ask,.oxv.on,.fx-lb,.vx.on,.ox-drawer.on,#wsx.on,.oc-story,dialog[open],.cxh,.fx-cpx,.oxc';
 function ok(){return !!(window.OX&&OX.el&&OX.R&&H.classList.contains('ox-on')&&innerWidth<900)}
 function st(){return D.getElementById('ox-stack')}function col(){return D.getElementById('ox-col')}
 function sec(h){var m=/^#x\/([^\/?]+)(?:\/([^?]+))?/.exec(h||'');return m?{id:m[1],arg:m[2]||''}:null}
 function chat(h){var s=sec(h);return !!(s&&s.arg&&/^spaces?$/.test(s.id))}
 function inner(h){var s=sec(h||location.hash);if(!s||!ok())return false;if(chat(h||location.hash))return true;if(s.id==='more')return !!s.arg;if(s.id===OX.R.home||D.querySelector('#ox .ox-tabs a[data-id="'+s.id+'"]'))return false;var x=OX.R.byId[s.id];return !!x&&(OX.role!=='team'||!!x.back)}
 function menu(){return !!(OX.el&&OX.el.classList.contains('p3-from'))}
 function calm(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}}
 function rtl(){try{return !!(window.OM&&OM.rtl&&OM.rtl())}catch(e){return false}}
 function mark(){var on=ok()&&(inner()||menu());H.classList.toggle('bk-in',on);var s=st();if(s&&s.children.length<2&&H.classList.contains('ox-deep')){H.classList.remove('ox-deep');OX.depth=0}}
 /* how far down the page was: the old site code jumps to the top before anyone else hears that the address changed */
 var LY={h:'',y:0};window.addEventListener('scroll',function(){if(!busy&&!U)LY={h:location.hash,y:window.scrollY||0}},{passive:true});
 /* a still picture of the page, taken when it is left */
 function snap(){var c=col(),r;if(!c||!c.firstElementChild)return null;r=c.getBoundingClientRect();var sy=window.scrollY||0,y=LY.h===TR[TR.length-1]?LY.y:sy,k=c.cloneNode(true),cs=getComputedStyle(c),a=c.querySelectorAll('canvas'),b=k.querySelectorAll('canvas');[].forEach.call(a,function(x,i){try{b[i].getContext('2d').drawImage(x,0,0)}catch(e){}});
  k.querySelectorAll('iframe,video').forEach(function(x){var e=D.createElement('div');e.style.cssText='width:100%;aspect-ratio:16/9';if(x.poster)e.style.background='center/cover url("'+x.poster+'")';x.replaceWith(e)});k.querySelectorAll('.ptr').forEach(function(x){x.remove()});k.classList.remove('om-xf','om-under');k.style.cssText='position:absolute;left:0;margin:0;width:'+r.width+'px;padding:'+cs.padding+';top:'+(r.top+sy-y)+'px;transform:none';return {k:k,y:y}}
 function under(h,top){drop();U=D.createElement('div');U.className='bk-u'+(top?' bk-top':'');U.inert=true;U.setAttribute('aria-hidden','true');U.innerHTML='<div class="bk-w"></div><i></i>';var s=SN[h];if(s)U.firstChild.appendChild(s.k.cloneNode(true));var x=st();x.parentNode.insertBefore(U,x.nextSibling);H.classList.add('bk-on');return U}
 function drop(){clearTimeout(T);if(U){U.remove();U=null}if(M){M.style.transform='';M=null}H.classList.remove('bk-on','bk-chat','bk-land')}
 function take(){var c=H.classList.contains('oxm-on')&&D.getElementById('oxm');M=c||col();H.classList.toggle('bk-chat',!!c);return M}
 function X(k){return 'translate3d('+(rtl()?-k:k)*100+'%,0,0)'}function Y(k){return 'translate3d('+(rtl()?30:-30)*(1-k)+'%,0,0)'}
 function paint(k){M.style.transform=X(k);if(U){U.firstChild.style.transform=Y(k);U.lastChild.style.opacity=.34*(1-k)}}
 function run(a,b,ms,then){var o={duration:ms,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'},A=[M.animate([{transform:X(a)},{transform:X(b)}],o)];if(U){A.push(U.firstChild.animate([{transform:Y(a)},{transform:Y(b)}],o));A.push(U.lastChild.animate([{opacity:.34*(1-a)},{opacity:.34*(1-b)}],o))}
  var f=0,end=function(){if(f++)return;clearTimeout(t);if(M)paint(b);A.forEach(function(x){try{x.cancel()}catch(e){}});then()},t=setTimeout(end,ms+120);A[0].onfinish=end;return end}
 function prev(){return TR.length>1?TR[TR.length-2]:null}
 /* leave: from where the finger is, at the speed of the finger */
 function leave(k,v){busy=1;var w=innerWidth,ms=calm()?1:Math.max(150,Math.min(360,v>.3?(1-k)*w/v*1.6:140+230*(1-k)));if(OX.role==='partner')H.classList.remove('bk-in');run(k,1,ms,land)}
 function land(){var p=prev(),y=p&&SN[p]?SN[p].y:0,c=M,n=0,good=0,t0=Date.now(),was=location.hash;if(U){U.classList.add('bk-top');U.firstChild.style.transform='';U.lastChild.style.opacity=0}H.classList.add('bk-land');if(c)c.style.visibility='hidden';
  if(p)history.back();else OX.go(OX.R.home);
  (function w(){n++;var here=location.hash!==was,e=col();if(here&&c){c.style.transform='';c.style.visibility='';M=null}var ld=!here||!e||[].some.call(e.querySelectorAll('.ox-skel,.ox-ld,.orb-loader,.p3-skel,.fx-spin'),function(q){return q.getClientRects().length});good=ld?0:good+1;
   if(here&&y&&Math.abs((window.scrollY||0)-y)>2&&H.scrollHeight>=y+innerHeight-4)window.scrollTo({top:y,left:0,behavior:'instant'});
   if(good>2||Date.now()-t0>1600){if(c){c.style.transform='';c.style.visibility=''}drop();busy=0;mark();return}setTimeout(w,40)})()}
 function go(){if(!ok()||busy||menu()||!inner()||!st()||st().children.length>1)return false;if(U)drop();under(prev());take();paint(0);leave(0,0);return true}
 /* the finger */
 function hs(el,top){for(;el&&el!==top&&el.nodeType===1;el=el.parentElement)if(el.scrollWidth>el.clientWidth+4&&/auto|scroll/.test(getComputedStyle(el).overflowX))return true;return false}
 D.addEventListener('touchstart',function(e){g=null;if(e.touches.length!==1||busy||!ok()||!inner()||menu()||!st()||st().children.length>1||D.querySelector(OVER))return;var t=e.touches[0],r=rtl(),x=r?innerWidth-t.clientX:t.clientX,strip=e.target.id==='ox-edge';
  if(!strip&&!(OX.el.contains(e.target)))return;if(x>24&&(e.target.closest('input,textarea,select,[contenteditable],video,audio,canvas,iframe,.om-tabbar,.om-panes,.fx-media,.ox-rec,[data-noswipe],.oxm-r,.oxm-f,.ox-tabs,.leaflet-container')||hs(e.target,OX.el)))return;if(x<=24&&!strip)e.stopPropagation();g={x:t.clientX,y:t.clientY,r:r,l:0,k:0,v:0,lx:t.clientX,lt:performance.now()}},{capture:true,passive:true});
 D.addEventListener('touchmove',function(e){if(!g)return;var t=e.touches[0],s=g.r?-1:1,dx=(t.clientX-g.x)*s,dy=t.clientY-g.y;if(!g.l){if(Math.abs(dx)<9&&Math.abs(dy)<9)return;if(dx<=0||Math.abs(dx)<Math.abs(dy)*1.25){g=null;return}g.l=1;g.x=t.clientX;dx=0;if(D.activeElement&&/^(INPUT|TEXTAREA)$/.test(D.activeElement.tagName))D.activeElement.blur();under(prev());take()}
  if(e.cancelable)e.preventDefault();var n=performance.now();g.v=.75*((t.clientX-g.lx)*s/Math.max(1,n-g.lt))+.25*g.v;g.lx=t.clientX;g.lt=n;g.k=Math.max(0,Math.min(1,dx/innerWidth));paint(g.k)},{capture:true,passive:false});
 function lift(e){var q=g;g=null;if(!q||!q.l)return;if(performance.now()-q.lt>90)q.v=0;if(e.type!=='touchcancel'&&q.v>-.25&&(q.k>.36||q.k+q.v*150/innerWidth>.4))return leave(q.k,q.v);busy=1;run(q.k,0,calm()?1:120+200*q.k,function(){drop();busy=0;mark()})}
 D.addEventListener('touchend',lift,{capture:true,passive:true});D.addEventListener('touchcancel',lift,{capture:true,passive:true});
 /* the arrow inside a chat and on a section page */
 D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#ox .oxm-back,#ox #ox-col .ox-back');if(b&&go()){e.preventDefault();e.stopImmediatePropagation();try{orbTap('tap')}catch(x){}}},true);
 /* going in. The phone reports the new address (popstate) before the core draws the new page (hashchange): then the old one is still there to be kept. */
 var K=null;function keep(){var h=location.hash,old=TR[TR.length-1],s=st();if(!old||h===old||!ok()||!inner(h)||TR.length>1&&TR[TR.length-2]===h||!s||s.children.length>1){K=null;return}if(K&&K.h===h)return;var p=snap();K=p&&{h:h,old:old,p:p};
  /* the picture is on the screen before the core empties the page */if(K&&!window.__ocPush&&!calm()&&!busy&&!g&&!D.querySelector('#ox.p3-md,.ox-drawer.on,#ox-sheet')&&!(chat(old)&&chat(h))){SN[old]=p;busy=1;under(old,1);K.go=1;K.t=setTimeout(function(){if(K&&K.go){K=null;busy=0;drop()}},900)}}
 window.addEventListener('popstate',keep,true);
 window.addEventListener('hashchange',function(){if(!window.OX||!OX.el)return;var h=location.hash,old=TR[TR.length-1];if(h===old)return mark();if(TR.length>1&&TR[TR.length-2]===h){TR.pop();setTimeout(mark,0);return}
  var into=ok()&&inner(h);if(!into){TR=[h];SN={};if(!busy)drop();setTimeout(mark,0);return}
  var q=K&&K.h===h&&K.old===old?K:null;K=null;if(q){SN[old]=q.p;clearTimeout(q.t)}TR.push(h);if(TR.length>12)TR.shift();setTimeout(mark,0);if(!q||!q.go){return}
  var c=chat(h),t0=Date.now();
  (function w(){if(location.hash!==h){busy=0;return drop()}var m=c?H.classList.contains('oxm-on')&&D.getElementById('oxm'):col();if(!m){if(Date.now()-t0>2500){busy=0;return drop()}return requestAnimationFrame(w)}if(!c&&!w.n){w.n=1;return setTimeout(w,0)}
   if(!U){busy=0;return}take();paint(1);U.classList.remove('bk-top');run(1,0,340,function(){drop();busy=0;mark()})})()},true);
 /* pages on the stack: the bar on top and the tabs belong to the page underneath, so the new page slides over them and uncovers them again */
 function cover(ms){if(!ok()||calm())return;H.classList.add('sb-drag');clearTimeout(cover.t);cover.t=setTimeout(function(){H.classList.remove('sb-drag')},ms)}
 (function hook(){if(!window.OX||!OX.push||!OX.popTop)return setTimeout(hook,300);if(OX.push.__bk)return;var p=OX.push,q=OX.popTop;OX.push=function(){var s=st();if(s&&s.children.length<2)cover(420);return p.apply(this,arguments)};OX.push.__bk=1;OX.popTop=function(){var s=st();if(s&&s.children.length===2)cover(420);return q.apply(this,arguments)}})();
 window.ORBBACK={renamed:function(h){var i=TR.lastIndexOf(h);if(i>-1){TR[i]=location.hash;SN[location.hash]=SN[h]}},go:go,inner:function(){return !!(ok()&&inner())},mark:mark,state:function(){return{tr:TR.slice(),busy:busy,sn:Object.keys(SN)}}};
 function boot(){if(ok()&&!TR.length&&/^#x\//.test(location.hash))TR=[location.hash];mark()}setInterval(boot,600);window.addEventListener('resize',mark)})();

/* ===== Registration without friction (23 Dec 2026, owner: "monitor the flow of the student making a registration, nothing dangling, no friction") =====
   What the numbers said: people press the button and leave at the first question, or answer all ten and leave at the long form. So:
   1. the first question stands on the start page itself; answering it starts the assessment;
   2. the last step is two small screens (your name, then WhatsApp with the country code already chosen) instead of one long form. The same fields are sent;
   3. "Create your account" already knows what was just answered: only what is missing is asked, everything stays changeable;
   4. every small step is counted (quiz_step 11 = last step seen, 12 = name given), so we can see where people stop. */
(function(){if(window.ORBCALM)return;var D=document,KEY='orb-q',Q={};try{Q=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{}}catch(e){}
 function keep(o){for(var k in o)Q[k]=o[k];try{sessionStorage.setItem(KEY,JSON.stringify(Q))}catch(e){}}
 function E(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function ev(step,d){try{lpEvent('quiz_step',step,d)}catch(e){}}
 var WHO=[['I am the student','student'],["I'm a parent or guardian",'parent'],["I'm helping someone apply",'helper']];
 /* 1. */
 function landing(){var c=D.querySelector('.lp-hero .lp-cta-under:not([data-lq])');if(!c||typeof lpStartQuiz!=='function'||typeof lpPick!=='function')return;c.setAttribute('data-lq','1');var q=D.createElement('div');q.className='lq-q1';q.setAttribute('role','group');q.setAttribute('aria-label','Who is this for?');
  q.innerHTML='<b>Who is this for?</b>'+WHO.map(function(w,i){return '<button type="button" class="lp-pill '+(i?'lp-pill-ghost':'lp-pill-gold')+'" data-k="'+i+'">'+E(w[0])+'</button>'}).join('')+'<small>Question 1 of 10 · two minutes</small>';
  q.onclick=function(e){var b=e.target.closest('[data-k]');if(!b)return;lpStartQuiz('hero');var h=D.querySelector('#lp-quiz h3');if(h&&/^Who is this for/i.test(h.textContent.trim())){keep({role:WHO[+b.dataset.k][1]});lpPick(+b.dataset.k)}};c.parentNode.insertBefore(q,c);c.classList.add('lq-off')}
 /* remember what is answered */
 D.addEventListener('click',function(e){var o=e.target.closest&&e.target.closest('#lp-quiz .lpq-opt');if(!o)return;var h=D.querySelector('#lp-quiz h3'),t=h?h.textContent:'',v=o.textContent.replace('✓','').trim();if(/^Who is this for/i.test(t))keep({role:WHO[[].indexOf.call(o.parentNode.children,o)][1]});else if(/^What (will|do|does)\b.* study\?$/i.test(t.trim()))keep({level:/ph\.?d|doctor/i.test(v)?'PhD':/master/i.test(v)?'Master':/foundation|language/i.test(v)?'Foundation':/bachelor|undergrad|first degree/i.test(v)?'Bachelor':''})},true);
 /* 2. */
 function last(){var box=D.getElementById('lp-quiz'),n=D.getElementById('lpq-n');if(!box||!n||box.querySelector('.lq'))return;var $=function(i){return D.getElementById(i)},lab=function(i){var e=$(i);return e&&e.closest('label')},P=$('lpq-p'),C=$('lpq-c'),ok=lab('lpq-ok'),err=$('lpq-err'),nav=box.querySelector('.lpq-nav'),h=box.querySelector('h3'),help=box.querySelector('.lpq-help'),f=box.querySelector('.lpq-f');if(!P||!C||!ok||!nav||!f)return;
  var w=D.createElement('div');w.className='lq';w.innerHTML='<div class="lq-a"><div class="lq-t" aria-hidden="true"><span><i>82</i>/100</span><p><u></u><u></u><u></u></p></div><h3>Your result is ready</h3><p class="lpq-help">What should we call you?</p><div class="lq-n"></div><p class="lpq-err" role="alert"></p><div class="lpq-nav"><button type="button" class="lp-pill lp-pill-ghost" data-b>← Back</button><button type="button" class="lp-pill lp-pill-gold" data-go>Continue →</button></div></div>'
   +'<div class="lq-b" hidden><h3></h3><p class="lpq-help">Your result opens on this page. One counsellor follows up on WhatsApp, not a sales team.</p><div class="lpq-f"><label class="full">WhatsApp number<span class="lq-tel"><span class="lq-dial"><b></b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></span><input id="lq-num" type="tel" inputmode="tel" autocomplete="tel" maxlength="40"></span></label></div><div class="lq-mail lpq-f"></div><div class="lq-more"><button type="button" class="lq-mb">Add more (optional)</button><div class="lpq-f" hidden></div></div><div class="lq-ok"></div></div>';
  var a=w.querySelector('.lq-a'),b=w.querySelector('.lq-b'),num=w.querySelector('#lq-num'),dial=w.querySelector('.lq-dial'),aerr=a.querySelector('.lpq-err');h.remove();if(help)help.remove();
  a.querySelector('.lq-n').appendChild(n);n.placeholder=Q.role&&Q.role!=='student'?'Your full name':'Full name, as on your passport';n.setAttribute('aria-label',n.placeholder);n.setAttribute('enterkeyhint','next');if(Q.n)n.value=Q.n;
  /* the country is chosen with the code: one field instead of two */
  C.setAttribute('aria-label','Country and code');[].forEach.call(C.options,function(o){if(!o.value&&o.textContent==='Choose…')return;var d=lpDialFor(o.value||o.textContent);o.value=o.value||o.textContent;if(d)o.textContent=o.value+' '+d});dial.appendChild(C);if(Q.c)C.value=Q.c;if(!C.value)try{C.value=lpGuessCountry()}catch(e){}
  P.type='hidden';b.appendChild(P);if(Q.num)num.value=Q.num;
  function code(){return C.value?lpDialFor(C.value):''}
  function sync(){var v=num.value.trim(),d=code();if(/^(\+|00)/.test(v)){var k=lpCountryFromPhone(v);if(k&&k!==C.value){C.value=k;d=code()}P.value=v.replace(/^00/,'+')}else P.value=v?(d?d+' '+v.replace(/^0+/,''):v):'';dial.querySelector('b').textContent=d||(C.value?C.value:'Country');num.placeholder=d==='+234'?'803 000 0000':d?'Your number':'+ code and number'}
  C.addEventListener('change',sync);num.addEventListener('input',sync);sync();
  var e=lab('lpq-e');if(e){e.classList.add('full');b.querySelector('.lq-mail').appendChild(e);e.firstChild.textContent='Email (optional)';if(Q.e)$('lpq-e').value=Q.e}
  var more=b.querySelector('.lq-more'),mf=more.lastChild;['lpq-sn','lpq-s'].forEach(function(i){var l=lab(i);if(l){l.classList.add('full');mf.appendChild(l)}});if(!mf.children.length)more.remove();else more.firstChild.onclick=function(){this.remove();mf.hidden=false;var i=mf.querySelector('input');if(i)i.focus()};
  var wi=$('lpq-w');if(wi)b.appendChild(wi.type==='hidden'?wi:lab('lpq-w')||wi);b.querySelector('.lq-ok').appendChild(ok);if(err)b.appendChild(err);b.appendChild(nav);var bk=nav.querySelector('button');bk.removeAttribute('onclick');bk.onclick=function(){show(a)};
  f.replaceWith(w);
  function show(x){a.hidden=x!==a;b.hidden=x!==b;w.dataset.s=x===a?'1':'2';if(x===b)b.querySelector('h3').textContent='Where can we reach you, '+n.value.trim().split(/\s+/)[0]+'?';try{x.animate([{transform:'translateX('+(x===b?26:-26)+'px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(z){}}
  function next(){var v=n.value.trim();if(v.length<2){aerr.textContent='Your name, please.';n.focus();return}aerr.textContent='';keep({n:v});ev(12,'name');show(b);num.focus({preventScroll:true})}
  a.querySelector('[data-go]').onclick=next;a.querySelector('[data-b]').onclick=function(){lpBack()};n.addEventListener('keydown',function(k){if(k.key==='Enter'){k.preventDefault();next()}});[num,$('lpq-e')].forEach(function(i){i&&i.addEventListener('keydown',function(k){if(k.key==='Enter'){k.preventDefault();i.blur();$('lpq-go').click()}})});
  $('lpq-go').addEventListener('click',function(){sync();keep({num:num.value.trim(),p:P.value,c:C.value,e:($('lpq-e')||{}).value||'',sn:($('lpq-sn')||{}).value||''})},true);
  ev(11,'last_step');show(Q.n&&w.dataset.s==='2'?b:a)}
 /* 3. */
 function account(){var c=D.getElementById('acard');if(!c||c.getAttribute('data-screen')!=='student-up'||c.querySelector('[data-lq]')||!(Q.p||Q.n))return;var ins=c.querySelectorAll('.f2 .fld input'),sel=c.querySelectorAll('select'),tel=c.querySelector('input[type=tel]'),em=c.querySelector('input[type=email]'),h=c.querySelector('h2'),btn=c.querySelector('button.btn-w');if(ins.length<2||!tel||!em||!btn)return;h.setAttribute('data-lq','1');
  var own=!Q.role||Q.role==='student',nm=String(own?Q.n||'':Q.sn||'').trim().split(/\s+/).filter(Boolean),F=nm[0]||'',L=nm.slice(1).join(' ');function put(i,v){if(i&&v&&!i.value){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}}
  put(ins[0],F);put(ins[1],L);put(em,Q.e);put(tel,Q.p);if(sel[0]&&Q.c){var o=[].filter.call(sel[0].options,function(x){return x.value===Q.c||x.textContent.trim()===Q.c})[0];if(!o){o=D.createElement('option');o.value=o.textContent=Q.c;sel[0].appendChild(o)}sel[0].value=o.value}if(sel[1]&&Q.level){var l=[].filter.call(sel[1].options,function(x){return x.textContent.trim().indexOf(Q.level)===0})[0];if(l)sel[1].value=l.value}
  if(!own)h.textContent="Create the student's account";
  /* what we know folds into one line */
  var rows=[].slice.call(c.querySelectorAll('.f2,.fld')).filter(function(r){return !r.parentNode.closest('.fld')&&!r.querySelector('input[type=password]')}),full=[];
  if(F&&L)full.push(ins[0].closest('.f2'));if(tel.value)full.push(tel.closest('.fld'));if(em.value)full.push(em.closest('.fld'));if(sel[0]&&Q.c&&sel[1]&&Q.level)full.push(sel[0].closest('.f2'));full=full.filter(function(r){return r&&rows.indexOf(r)>-1});
  if(full.length){var s=D.createElement('div');s.className='lq-sum';s.innerHTML='<div>'+(F&&L?'<b>'+E(F+' '+L)+'</b>':'<b>From your answers</b>')+'<small>'+[tel.value,em.value,Q.c,Q.level].filter(Boolean).map(E).join(' · ')+'</small></div><button type="button">Change</button>';full.forEach(function(r){r.classList.add('lq-hid')});s.querySelector('button').onclick=function(){full.forEach(function(r){r.classList.remove('lq-hid')});s.remove()};var sub=c.querySelector('.v2-head')||h;sub.parentNode.insertBefore(s,sub.nextSibling)
   /* a field that is refused must be seen */
   new MutationObserver(function(){if(s.isConnected&&full.some(function(r){return r.querySelector('.err,.bad,[aria-invalid=true]')||r.classList.contains('bad')||r.classList.contains('err')}))s.querySelector('button').click()}).observe(c,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-invalid']})}}
 /* after signing up: the mail is one tap away, and what to do when it is not there */
 function mail(){var c=D.getElementById('acard'),h=c&&c.querySelector('h2');if(!h||!/^Check your email/.test(h.textContent)||c.querySelector('.lq-m'))return;h.textContent='Check your email';var b=c.querySelector('.sub b'),to=b?b.textContent.trim():'',btn=c.querySelector('button.btn-w'),d=(to.split('@')[1]||'').toLowerCase(),url=/^(gmail|googlemail)\./.test(d)?'https://mail.google.com/mail/u/0/#search/myorbuni':/^(outlook|hotmail|live|msn)\./.test(d)?'https://outlook.live.com/mail/':/^(yahoo|ymail)\./.test(d)?'https://mail.yahoo.com/':/^icloud\.|^me\.com/.test(d)?'https://www.icloud.com/mail':'';
  var x=D.createElement('div');x.className='lq-m';x.innerHTML=(url?'<a class="btn btn-p btn-w" target="_blank" rel="noopener" href="'+url+'">Open my email</a>':'')+'<p>Nothing there after two minutes? Look in spam or promotions, or <button type="button">write to us</button> and we open your account by hand.</p>';x.querySelector('button').onclick=function(){try{orbHelp()}catch(e){location.href='https://wa.me/'}};if(btn){btn.parentNode.insertBefore(x,btn);if(url){btn.classList.remove('btn-p');btn.classList.add('lq-2nd')}}else c.appendChild(x)}
 /* one password field: it can be shown with the eye, so typing it twice helps nobody */
 function once(){var a=D.querySelector('#acard[data-screen="student-up"] #np1'),b=D.getElementById('np2');if(!a||!b||b.__lq)return;b.__lq=1;var l=b.closest('.fld');l.classList.add('lq-hid');b.tabIndex=-1;var s=function(){b.value=a.value};a.addEventListener('input',s);a.addEventListener('change',s);D.getElementById('acard').addEventListener('click',s,true);s()}
 var q=0;function look(){q=0;try{landing();last();account();once();mail()}catch(e){console.warn('calm',e)}}new MutationObserver(function(){if(!q){q=1;requestAnimationFrame(look)}}).observe(D.body||D.documentElement,{childList:true,subtree:true});look();
 window.ORBCALM={state:function(){return JSON.parse(JSON.stringify(Q))}}})();

/* ===== Automations (owner, 18 Dec 2026: "take control of that and automate everything ... the partner have access to it") =====
   What works by itself, how often it did so in the last 30 days, and a switch where switching off makes sense. Partners see their own students, the owner and Godfrey
   everything. The server decides who may switch (set_automation) and really stops the messages (gates on email_outbox and wa_followups). */
(function(){if(window.ORBAUTO)return;var D=document;
 function E(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function S(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
 var IC={docs:S('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 14l2 2 4-4"/>'),quiz:S('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),news:S('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>'),pay:S('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h4"/>'),bills:S('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>')};
 var T={docs:['Ask for missing documents','A student who has not finished gets a friendly reminder: by email every 3 days, on WhatsApp once a week.'],
  quiz:['Follow up after the assessment','Someone who did the assessment but did not start gets one WhatsApp and up to three emails, days apart.'],
  news:['Tell students the news','A document checked, an application sent, an offer received: they hear it at once.'],
  pay:['Help with an unfinished payment','Someone who stopped halfway through paying gets the link again by email.'],
  bills:['Remind about unpaid bills','Bills you send remind by themselves until they are paid. You choose it on each bill.']};
 function count(x){if(x.key==='bills')return x.open?x.open+(x.open===1?' open bill':' open bills')+' on it now':'No open bills now';var a=[];if(x.email)a.push(x.email+(x.email===1?' email':' emails'));if(x.wa)a.push(x.wa+' on WhatsApp');return a.length?a.join(', '):'Nothing needed yet'}
 function row(x,can){var t=T[x.key];if(!t)return '';return '<div class="au-r'+(x.on?'':' off')+'" data-k="'+x.key+'"><span class="au-i">'+IC[x.key]+'</span><div class="au-t"><b>'+t[0]+'</b><small>'+t[1]+'</small><em>'+E(count(x))+'</em></div>'+(x.switch&&can?'<button type="button" class="au-s" role="switch" aria-checked="'+!!x.on+'" aria-label="'+t[0]+'"><i></i></button>':'<span class="au-a">'+(x.on?'Always on':'Off')+'</span>')+'</div>'}
 function draw(box,d){var n=0;d.items.forEach(function(x){n+=(x.email||0)+(x.wa||0)});
  box.innerHTML='<div class="au"><div class="au-h"><strong>'+n.toLocaleString()+'</strong><span>'+(n===1?'message':'messages')+' sent for you in 30 days, without anybody lifting a finger</span></div><div class="au-c">'+d.items.map(function(x){return row(x,d.can)}).join('')+'</div><p class="au-n">'+(d.all?'These numbers are for the whole company. A partner sees only their own students and can switch the first two off for them.':'This is only about your own students. WhatsApp never goes out at night and never more than once a day to one person.')+'</p></div>';
  box.querySelectorAll('.au-s').forEach(function(b){b.onclick=async function(){if(b.__w)return;b.__w=1;var r=b.closest('.au-r'),on=b.getAttribute('aria-checked')!=='true',k=r.dataset.k;set(on);
   function set(v){b.setAttribute('aria-checked',String(v));r.classList.toggle('off',!v)}
   try{var q=await OX.sb().rpc('set_automation',{p_key:k,p_on:on});if(q.error)throw q.error;OX.toast(on?'On again':'Switched off. Nobody gets this one now')}catch(e){set(!on);OX.toast(OX.err?OX.err(e):'That did not save. Try again.',true)}b.__w=0}})}
 async function load(box){box.innerHTML=OX.skel(5);try{var q=await OX.sb().rpc('my_automations');if(q.error)throw q.error;if(box.isConnected)draw(box,q.data)}catch(e){box.innerHTML=OX.fail(e);var b=box.querySelector('button');if(b)b.onclick=function(){load(box)}}}
 window.ORBAUTO={open:function(){var c=OX.push('Automations','');if(c)load(c)}};
 /* the door in the team's More tools, right after Reach (owner and Godfrey) */
 function door(){try{if(!window.OX||OX.role!=='team'||!/^#x\/(m|manage)/.test(location.hash)||D.querySelector('#ox .au-door'))return;var me=null;try{me=window.orbX&&orbX.prof()}catch(e){}if(!me||me.role!=='admin')return;var a=[].filter.call(D.querySelectorAll('#ox .tmm-row'),function(x){return /^\s*(Reach|Marketing)\b/.test(x.innerText||'')})[0];if(!a)return;
  var b=D.createElement('button');b.type='button';b.className='tmm-row oc-more-row au-door';b.innerHTML='<span class="tmm-ic">'+S('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>')+'</span><span class="tmm-t"><b>Automations</b><small>What works by itself, on or off</small></span>'+OX.i('chev','ox-chev');b.onclick=function(){ORBAUTO.open()};a.parentNode.insertBefore(b,a.nextSibling)}catch(e){}}
 setInterval(door,500)})();

/* ===== Pop-ups like X (23 Dec 2026, owner: "do you see how X notification is when it pops out? This UI is bad") =====
   One slim line: the face, the name, the words, "now". No tile, no blue hint, no box in a box. Moments that matter (offer, visa, paid) use the same
   calm sheet as X: a headline, one line, one full button. The queue, swipe, timing and what a tap opens stay as they were. */
(function(){if(window.__oxnX||!window.MutationObserver)return;window.__oxnX=1;var D=document,BY={},A='/assets/claude/x/img/brand/badge.png';
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function hook(){if(!window.OXN||!OXN.show||OXN.show.__x)return;var o=OXN.show;OXN.show=function(n){if(n)BY[String(n.title||'Update')]=n;return o.apply(this,arguments)};OXN.show.__x=1}
 var RX=[/^(.{2,60}?) sent (?:you )?a (?:message|photo|file|voice note)$/i,/^WhatsApp reply from (.{2,60})$/i,/^(?:New )?message from (.{2,60})$/i];
 function lite(pop){var c=pop.querySelector('.oxn-card'),b=c&&c.querySelector('b'),p=c&&c.querySelector('p:not(.oxn-hint)'),ic=c&&c.querySelector('.oxn-ic');if(!b||!ic)return;
  var t=b.textContent.trim(),n=BY[t]||{},who='',wa=n.entity_type==='wa_chat'||/^WhatsApp reply/i.test(t);RX.some(function(r){var m=t.match(r);if(m)who=m[1];return m});if(!who&&n.entity_type==='channel'&&!/:/.test(t))who=t;
  var f='';if(who)try{f=OX.face(who,(n.payload||{}).avatar||'',40)}catch(e){}
  var box=D.createElement('span');box.className='nx-f';box.innerHTML=(f||'<img src="'+A+'" alt="" width="40" height="40">')+(wa?'<i class="nx-wa" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.500-1.200A9 9 0 1 0 12 3z"/></svg></i>':'');ic.replaceWith(box);
  b.outerHTML='<div class="nx-h"><b>'+esc(who||t)+'</b><span>'+(wa?'WhatsApp \u00b7 now':'now')+'</span></div>';if(p)p.className='nx-t';pop.classList.add('nx')}
 function big(pop){pop.classList.add('nx');var k=pop.querySelector('.oxn-k');if(k)k.remove();var st=pop.querySelector('.oxn-step em');if(st)st.remove();var w=pop.querySelector('.oxn-who'),h=pop.querySelector('h3');if(w&&h&&w.textContent.trim()===h.textContent.trim())w.remove()}
 new MutationObserver(function(ms){hook();for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++){var x=ms[i].addedNodes[j];if(x.nodeType!==1||!x.classList.contains('oxn-pop')||x.classList.contains('nx'))continue;try{x.classList.contains('oxn-big')?big(x):lite(x)}catch(e){}}}).observe(D.body||D.documentElement,{childList:true});
 hook();var n=0,iv=setInterval(function(){hook();if(++n>40||window.OXN&&OXN.show&&OXN.show.__x)clearInterval(iv)},500)})();

/* ===== Back returns to the place you left (23 Dec 2026, owner: "it's for me to go back from the place that I left from") =====
   The core draws a page anew when you come back: it started at the top, and a page that lay on top of it (a student, a tool) was gone. Now every page
   you leave is kept: how far down it was, and the pages on top of it, alive. Coming back shows the old page at once and swaps in the fresh one when it is
   ready. Works for the arrow, the phone's own back, the browser's back and the swipe, in all three portals, on every screen. */
(function(){if(window.__place)return;window.__place=1;var D=document,H=D.documentElement,J=[],trav=false,wait=0,run=0,seq=0;try{history.scrollRestoration='manual'}catch(e){}
 function ok(){return !!(window.OX&&OX.el&&OX.R&&H.classList.contains('ox-on'))}
 function top(){return J[J.length-1]}
 function st(){return D.getElementById('ox-stack')}
 function sc(){return Math.round(window.scrollY||0)}
 window.addEventListener('scroll',function(){var t=top();if(t&&!run&&t.h===location.hash&&ok())t.y=sc()},{passive:true});
 /* popstate comes first: the page you leave is still there. hashchange is only the net for a browser that doesn't say it. */
 window.addEventListener('popstate',function(e){trav=e.state!==null;leave(1)},true);window.addEventListener('hashchange',function(){leave(0)},true);
 function leave(live){if(!ok())return;var h=location.hash,t=top(),s=live&&st();if(!/^#x\//.test(h))return;if(!t){J=[{h:'',y:0}];t=top()}if(t.h===h)return;
  /* no slow slide to the top while the page changes: a new page starts at its top, an old one at its place */H.style.setProperty('scroll-behavior','auto','important');clearTimeout(leave.t);leave.t=setTimeout(function(){H.style.removeProperty('scroll-behavior')},1500);
  /* leaving: keep the place, and the pages on top (their own scroll too) */
  if(s){var c=s.querySelector('#ox-col>.ox-c'),k=[].slice.call(s.children,1).filter(function(x){return !x.classList.contains('om-leave')});if(k.length&&!/^#x\/c\b/.test(t.h)){t.p=k.map(function(x){var q=[[x,x.scrollTop]];x.querySelectorAll('*').forEach(function(y){if(y.scrollTop>0||y.scrollLeft>0)q.push([y,y.scrollTop,y.scrollLeft])});return{n:x,q:q}});t.d=OX.depth;k.forEach(function(x){x.remove()})}
   if(c&&!c.querySelector('.wz,iframe,video')){t.g=c;t.gh=c.offsetHeight;c.remove()}}
  var i=-1;if(!window.__plSwap){if(J.length>1&&J[J.length-2].h===h)i=J.length-2;else if(trav)for(var j=J.length-2;j>=0;j--)if(J[j].h===h){i=j;break}}
  if(window.__plSwap){window.__plSwap=0;J[J.length-1]={h:h,y:0,s:1}}else if(i>=0){J.length=i+1;var b=J[i];wait=b}else{J.push({h:h,y:0});if(J.length>14)J.shift()}trav=false}
 /* some pages change the address themselves without leaving (WhatsApp on a laptop, a tab inside a page): the page is still the same page, only its name changed */
 ['replaceState','pushState'].forEach(function(k){var f=history[k];if(!f||f.__pl)return;var w=function(){var r=f.apply(this,arguments),t=top(),h=location.hash;if(t&&/^#x\//.test(h)&&t.h!==h){if(k==='replaceState')t.h=h;else{t.y=t.y||sc();J.push({h:h,y:0});if(J.length>14)J.shift()}}return r};w.__pl=1;history[k]=w});
 window.addEventListener('hashchange',function(){var b=wait;wait=0;if(b)setTimeout(function(){back(b)},0)});
 function ld(e){return [].some.call(e.querySelectorAll('.ox-skel,.ox-ld,.orb-loader,.p3-skel,.fx-spin'),function(q){return q.getClientRects().length})}
 function back(b){if(!ok()||location.hash!==b.h)return;var s=st(),col=D.getElementById('ox-col');if(!s||!col)return;var my=run=++seq,y=b.y||0,g=null,end=false;
  if(b.p){b.p.forEach(function(x){x.n.classList.remove('om-enter','om-leave');x.n.style.transform='';s.appendChild(x.n);x.q.forEach(function(q){q[0].scrollTop=q[1];if(q[2])q[0].scrollLeft=q[2]})});col.classList.add('om-under');b.p.slice(0,-1).forEach(function(x){x.n.classList.add('om-under')});OX.depth=b.d||b.p.length;H.classList.add('ox-deep');b.p=null}
  var c=col.querySelector('.ox-c');if(c&&b.g&&(y>4||ld(c))&&!H.classList.contains('bk-on')){g=D.createElement('div');g.className='pl-g';g.inert=true;g.setAttribute('aria-hidden','true');g.style.cssText='position:absolute;left:'+c.offsetLeft+'px;width:'+c.offsetWidth+'px;top:'+c.offsetTop+'px;z-index:1;pointer-events:none';g.appendChild(b.g);b.g.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});b.g.removeAttribute('id');if(getComputedStyle(col).position==='static')col.style.position='relative';c.style.visibility='hidden';c.style.minHeight=b.gh+'px';col.appendChild(g)}b.g=null;
  function put(){if(y>0&&Math.abs(sc()-y)>2)window.scrollTo({top:y,left:0,behavior:'instant'})}
  function stop(){end=true;done()}function done(){['touchstart','wheel','keydown','mousedown'].forEach(function(k){removeEventListener(k,stop,true)});if(g){g.remove();g=null}if(c){c.style.visibility='';c.style.minHeight=''}if(run===my){run=0;b.y=sc()}}
  ['touchstart','wheel','keydown','mousedown'].forEach(function(k){addEventListener(k,stop,{capture:true,passive:true})});put();var t0=Date.now(),good=0,hh=0;
  (function w(){if(end)return;if(run!==my||location.hash!==b.h)return done();put();var z=c&&c.isConnected?c.scrollHeight:0,r=!c||!ld(c)&&c.childElementCount;if(g){var m=c.style.minHeight;c.style.minHeight='';z=c.offsetHeight;c.style.minHeight=m}good=r&&z===hh?good+1:0;hh=z;if(good>=4&&(z+200>=Math.min(y+innerHeight,b.gh||0)||Date.now()-t0>1200)||Date.now()-t0>(y>4?1800:600)){/* the old picture never stands in the way: at the top of a page it is gone in half a second */if(g){c.style.minHeight='';c.style.visibility='';g.remove();g=null}put();return done()}setTimeout(w,50)})()}
 setInterval(function(){if(ok()&&!top())J=[{h:location.hash,y:sc()}];if(!ok())J=[]},600);
 /* a page that slides over this one: the page underneath stays where it was */
 var PY=[];(function hook(){if(!window.OX||!OX.push||!OX.popTop)return setTimeout(hook,300);if(OX.push.__pl)return;var p=OX.push,q=OX.popTop,k;OX.push=function(){var x=st();PY[x?x.children.length:1]={h:location.hash,y:sc()};return p.apply(this,arguments)};for(k in p)OX.push[k]=p[k];OX.push.__pl=1;
  OX.popTop=function(){var x=st(),n=x?[].filter.call(x.children,function(e){return !e.classList.contains('om-leave')}).length-1:0,r=q.apply(this,arguments),o=PY[n];if(r&&n===1&&o&&o.h===location.hash){PY.length=1;var my=run=++seq,t0=Date.now(),end=0,stop=function(){end=1};['touchstart','wheel'].forEach(function(k){addEventListener(k,stop,{capture:true,passive:true,once:true})});(function w(){if(run!==my)return;if(end||location.hash!==o.h||Date.now()-t0>700){run=0;['touchstart','wheel'].forEach(function(k){removeEventListener(k,stop,true)});if(top())top().y=sc();return}if(Math.abs(sc()-o.y)>2)window.scrollTo({top:o.y,left:0,behavior:'instant'});requestAnimationFrame(w)})()}return r};for(k in q)OX.popTop[k]=q[k]})();
 window.ORBPLACE={/* a tab that took the place of another tab: there is nothing behind it but the floor */tab:function(){var t=top(),q=history.state;return !!(t&&t.s||q&&(q.orbTop||q.orbBase)||J.length<2)},run:function(){return run},trail:function(){return J.map(function(x){return x.h+' '+x.y+(x.p?' +'+x.p.length:'')})}}})();

/* Help, Report a problem and the other older sheets: the phone's back closes them, instead of leaving the page behind them with the sheet still open (23 Dec 2026) */
(function(){if(window.__ovBack)return;window.__ovBack=1;var D=document,W=null,mo=null;
 function mine(x){return x.nodeType===1&&(x.classList.contains('pp-wrap')||x.id==='oc-ct'||x.id==='oc-app'||x.id==='oc-cur'||x.id==='om-menu-ov')&&D.documentElement.classList.contains('ox-on')}
 function shut(x){return !x.isConnected||!x.id||x.classList.contains('off')}
 function free(){W=null;if(mo){mo.disconnect();mo=null}setTimeout(function(){window.__ovOn=0},80)}
 function step(){try{history.pushState(Object.assign({},history.state||{},{ov:1,ox:0}),'',location.href)}catch(e){}}
 function watch(x){W=x;window.__ovOn=1;if(mo)mo.disconnect();mo=new MutationObserver(function(){if(!W||!shut(W))return;var q=[].filter.call(D.querySelectorAll('.pp-wrap[id]:not([id=""]),#oc-ct,#oc-app,#oc-cur,#om-menu-ov'),function(e){return !shut(e)})[0];if(q)return watch(q);/* closed by its own button */var b=history.state&&history.state.ov;free();if(b)history.back()});mo.observe(x,{attributes:true,attributeFilter:['id','class']});mo.observe(D.body,{childList:true})}
 new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(x){if(!mine(x))return;if(!W||shut(W))step();watch(x)})})}).observe(D.body,{childList:true});
 window.addEventListener('popstate',function(){var o=history.state&&history.state.ov;if(!W&&o)return history.back();/* a step left over by a menu whose choice opened a page */if(!W||o)return;var w=W;if(w.id==='om-menu-ov'){free();return window.OM&&OM.menuClose()}if(w.hasAttribute('data-lock')){var k=[].filter.call(w.querySelectorAll('button,a'),function(e){return /^(skip|not now|later|close|maybe later|skip for now|skip the tour)\b/i.test((e.getAttribute('aria-label')||e.textContent||'').trim())})[0];if(!k)return step();free();return k.click()}if(w.id==='oc-ct'){var b=w.querySelector('.ct-back');if(b&&b.style.visibility!=='hidden'&&b.offsetWidth){b.click();return step()}free();var c=w.querySelector('.ct-x');c&&c.click()}else if(!w.classList.contains('pp-wrap')){free();var c=w.querySelector('[aria-label="Close"],[data-x],.x')||[].filter.call(w.querySelectorAll('button'),function(e){return /^(not now|later|close|done|got it)\b/i.test(e.textContent.trim())})[0];if(c)c.click();else w.remove()}else{var id=w.id;free();if(id&&window.orbPlusClose)orbPlusClose(id)}},true)})();

/* ===== "UX rules behind fast apps" (owner's recording, 24 Dec 2026), in every portal and on every form =====
   1 a phone number may be typed any way, we tidy it · 2 what you searched or opened comes back · 3 say what is being looked at · 4 a tick or a hint while typing ·
   6 grey shapes of the page, not a spinner · 10 a real percent and time left while a file goes up. (5, 7, 8 and 9 were there already.) */
function orbSk(n,k,say){var h='';k=k||'l';if(k==='p')return '<div class="orb-sk p" aria-busy="true"><i></i><i></i><i></i></div>';for(var j=0;j<n;j++)h+=k==='t'?'<div class="orb-sk-t ox-skel"><i></i><i></i></div>':'<div class="ox-skel"><span></span><div><i></i><i></i></div></div>';return (say?'<p class="orb-lk" role="status">'+say+'</p>':'')+'<div class="orb-sk '+k+'" aria-hidden="true">'+h+'</div>'}
function sxLook(D){var u=(D&&D.unis||[]).length,n=(D&&D.unis||[]).reduce(function(a,x){return a+(+x.n||0)},0);return n?'Looking through '+n.toLocaleString('en-US')+' programmes at '+u+' universities':'Looking through programmes, universities and posts'}
/* the last things opened, per list, only on this phone */
function orbSeen(k,id){var K='orb_seen_'+k,a=[];try{a=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}if(id===null)a=[];else if(id!==undefined){id=String(id);a=[id].concat(a.filter(function(x){return x!==id})).slice(0,8)}else return a;try{localStorage.setItem(K,JSON.stringify(a))}catch(e){}return a}
(function(){if(window.orbTel)return;var D=document;function E(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 /* 1. +234 801 234 5678 from 08012345678, 2348012345678, 00234-801-234-5678 … A number we are not sure of stays as it was typed. */
 var CC=['1','7','20','27','30','31','32','33','34','39','40','41','43','44','45','46','47','48','49','60','62','63','81','82','86','90','91','92','93','94','98','211','212','213','216','218','220','221','222','223','224','225','226','227','228','229','230','231','232','233','234','235','236','237','238','240','241','242','243','244','245','249','250','251','252','253','254','255','256','257','258','260','261','263','264','265','266','267','268','269','355','357','359','370','371','372','373','374','375','380','381','382','383','385','386','387','389','420','421','880','960','961','962','963','964','965','966','967','968','970','971','973','974','975','976','977','992','993','994','995','996','998'];
 var LEN={'234':10,'90':10,'233':9,'254':9,'44':10,'1':10,'92':10,'91':10,'237':9,'256':9,'255':9,'971':9};
 function ccOf(d){for(var n=3;n>0;n--)if(CC.indexOf(d.slice(0,n))>=0)return d.slice(0,n);return ''}
 function grp(r){return r.length===10?r.slice(0,3)+' '+r.slice(3,6)+' '+r.slice(6):r.length===9?r.slice(0,3)+' '+r.slice(3,6)+' '+r.slice(6):r.replace(/(\d{3})(?=\d{3})/g,'$1 ')}
 window.orbTel=function(v,home){v=String(v||'').trim();if(!v||/[a-z]/i.test(v))return v;var plus=/^(\+|00)/.test(v),d=v.replace(/\D/g,'').replace(/^00/,'');home=String(home===undefined?(window.orbCC?orbCC():''):home||'').replace(/\D/g,'');
  if(!plus){if(/^0[1-9]/.test(d)&&home&&d.length-1===(LEN[home]||d.length-1))d=home+d.slice(1);else{var c0=ccOf(d);if(!(c0&&LEN[c0]&&d.length===c0.length+LEN[c0])){if(home&&LEN[home]===d.length&&d[0]!=='0')d=home+d;else return v}}}
  var c=ccOf(d);if(!c||d.length<8||d.length>15)return v;var r=d.slice(c.length);if(r[0]==='0'&&c!=='39'&&LEN[c]===r.length-1)r=r.slice(1);return '+'+c+' '+grp(r)};
 function telOk(v){var d=String(v).replace(/\D/g,'');if(!/^\s*(\+|00)/.test(v)||d.length<8||d.length>15)return 0;d=d.replace(/^00/,'');var c=ccOf(d),r=d.slice(c.length).replace(/^0/,'');return c&&(!LEN[c]||LEN[c]===r.length)?1:0}
 /* 4. what is wrong, in words, while typing */
 var DM=['gmail.com','yahoo.com','hotmail.com','outlook.com','icloud.com'],TY={'gmial.com':0,'gmai.com':0,'gmal.com':0,'gamil.com':0,'gmail.co':0,'gmail.con':0,'gmail.cm':0,'gmail.om':0,'gnail.com':0,'yaho.com':1,'yahoo.co':1,'yahoo.con':1,'yhoo.com':1,'hotmial.com':2,'hotmail.con':2,'hotmai.com':2,'outlok.com':3,'outlook.con':3,'icloud.con':4,'iclod.com':4};
 function mail(v){v=v.trim();if(!v)return {};if(/\s/.test(v))return {bad:'An email has no spaces'};var i=v.indexOf('@');if(i<0)return {bad:'Missing the @'};if(!i)return {bad:'Something goes before the @'};if(v.indexOf('@',i+1)>0)return {bad:'Only one @'};var h=v.slice(i+1).toLowerCase();if(!h)return {bad:'Add what comes after the @, like gmail.com'};if(h in TY)return {fix:v.slice(0,i+1)+DM[TY[h]]};if(h.indexOf('.')<0)return {bad:'Missing a dot, like .com'};if(!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h)||/\.\.|^\./.test(h))return {bad:'Check the end, like .com'};return {ok:1}}
 function tel(v){v=v.trim();if(!v||v==='+'||/^\+\d{1,3}$/.test(v))return {};if(/[a-z]/i.test(v))return {bad:'Numbers only, please'};if(telOk(v)||telOk(window.orbTel(v)))return {ok:1};var d=v.replace(/\D/g,'');if(d.length<8)return {bad:'A few digits are missing'};if(!/^(\+|00)/.test(v))return {bad:'Start with + and your country code'};var c=ccOf(d.replace(/^00/,''));if(c&&LEN[c]){var k=d.replace(/^00/,'').length-c.length;return {bad:k<LEN[c]?(LEN[c]-k)+(LEN[c]-k===1?' digit is':' digits are')+' missing':'One or more digits too many'}}return d.length>15?{bad:'Too many digits'}:{}}
 function mine(i){if(!i||i.tagName!=='INPUT'||i.readOnly||i.disabled||i.id==='lq-num'||i.closest('[data-nocheck]'))return '';return i.type==='email'?'e':i.type==='tel'?'t':''}
 var B=null,BI=null;function hide(){if(B){B.remove();B=BI=null}}
 function note(i,r){if(!r.bad&&!r.fix)return hide();if(!B||BI!==i){hide();B=D.createElement('div');B.className='orb-hint';B.setAttribute('role','status');BI=i;(i.closest('dialog[open]')||D.body).appendChild(B);B.addEventListener('pointerdown',function(e){e.preventDefault()});B.addEventListener('click',function(e){var f=e.target.closest('[data-fix]');if(!f||!BI)return;var x=BI;set(x,f.dataset.fix);look(x,1);try{window.orbTap&&orbTap('tick')}catch(_){}})}
  var h=r.fix?'<span>Did you mean</span><button type="button" data-fix="'+E(r.fix)+'">'+E(r.fix.split('@')[1])+'?</button>':'<span>'+E(r.bad)+'</span>';if(B.dataset.h!==h){B.dataset.h=h;B.innerHTML=h}place()}
 function place(){if(!B)return;if(!BI.isConnected||!BI.getClientRects().length)return hide();var q=BI.getBoundingClientRect(),v=window.visualViewport,top=v?v.offsetTop:0,H=v?v.height:innerHeight,w=B.offsetWidth,h=B.offsetHeight,y=q.bottom+6;if(q.bottom<top||q.top>top+H){B.style.visibility='hidden';return}if(y+h>top+H-4)y=q.top-h-6;B.style.visibility='';B.style.transform='translate('+Math.round(Math.max(8,Math.min(q.left,innerWidth-w-8)))+'px,'+Math.round(y)+'px)'}
 function set(i,v){if(i.value===v)return;var p=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');p.set.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}
 function look(i,now){var k=mine(i);if(!k)return;var r=k==='e'?mail(i.value):tel(i.value);i.classList.toggle('orb-ok',!!r.ok);if(r.ok||!r.bad&&!r.fix)return hide();if(now)note(i,r)}
 /* a hint waits until the typing stops, a tick comes at once */
 var tm=null;D.addEventListener('input',function(e){var i=e.target;if(!mine(i)||!e.isTrusted)return;clearTimeout(tm);if(B&&BI===i)look(i,1);else{look(i,0);tm=setTimeout(function(){if(D.activeElement===i)look(i,1)},900)}},true);
 D.addEventListener('focusout',function(e){var i=e.target,k=mine(i);clearTimeout(tm);if(!k)return hide();if(k==='t'&&i.classList.contains('orb-ok'))set(i,window.orbTel(i.value));if(k==='e'){var v=i.value.trim();if(v!==i.value)set(i,v)}setTimeout(function(){if(BI===i&&D.activeElement!==i)hide()},180)},true);
 addEventListener('scroll',place,true);addEventListener('resize',place);if(window.visualViewport)visualViewport.addEventListener('resize',place);addEventListener('popstate',hide);
 /* 10. files: the browser tells how much is sent, so we can too. Everything in the portals goes through the same door (Supabase storage). */
 var U={},un=0,bar=null,ft=null;function mb(b){return b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB'}
 function draw(){var a=Object.keys(U).map(function(k){return U[k]});if(!a.length)return;var now=Date.now();if(!a.some(function(x){return now-x.at>350||x.done&&bar}))return;if(!bar){bar=D.createElement('div');bar.className='orb-up';bar.setAttribute('role','status');bar.innerHTML='<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" pathLength="100"/><path d="M11.500 18.500l4.500 4.500 9-10"/></svg><span><b></b><small></small></span>';D.body.appendChild(bar);requestAnimationFrame(function(){bar&&bar.classList.add('on')})}
  /* one message at a time: the ring says it, so "Uploading…" goes */[].forEach.call(D.querySelectorAll('.ox-toast'),function(o){if(/^(Uploading|Sending)/.test(o.textContent))o.remove()});
  var T=0,S=0,s0=now;a.forEach(function(x){T+=x.total;S+=x.sent;s0=Math.min(s0,x.at)});var p=T?Math.min(99,Math.floor(S/T*100)):0,all=a.every(function(x){return x.done}),bad=a.some(function(x){return x.bad}),sp=S/Math.max(1,now-s0),left=sp?Math.ceil((T-S)/sp/1000):0;
  bar.classList.toggle('ok',all&&!bad);bar.classList.toggle('no',bad);bar.style.setProperty('--p',all?100:p);bar.querySelector('b').textContent=bad?'Not sent':all?'Sent':a.length>1?a.length+' files · '+p+'%':p+'%';
  bar.querySelector('small').textContent=bad?'Check your connection and try again':all?mb(T):p>=99?'Almost there':mb(S)+' of '+mb(T)+(now-s0>1200&&left?' · '+(left>90?Math.round(left/60)+' min':left+(left===1?' second':' seconds'))+' left':'');
  if(all){clearTimeout(ft);ft=setTimeout(function(){U={};var b=bar;bar=null;if(b){b.classList.remove('on');setTimeout(function(){b.remove()},300)}},bad?2600:1100)}}
 function sizeOf(b){if(b instanceof Blob)return b.size;if(window.FormData&&b instanceof FormData){var n=0;b.forEach(function(v){if(v instanceof Blob)n+=v.size});return n}return 0}
 function send(url,init,size){return new Promise(function(res,rej){var id=++un,x=new XMLHttpRequest(),u=U[id]={at:Date.now(),total:size,sent:0},tk=setInterval(draw,250),end=function(bad){clearInterval(tk);u.done=1;u.bad=bad;if(!bad)u.sent=u.total;draw();if(!bar)delete U[id]};
   x.open(init.method||'POST',url,true);new Headers(init.headers||{}).forEach(function(v,k){x.setRequestHeader(k,v)});x.upload.onprogress=function(e){if(e.lengthComputable){u.total=e.total||size;u.sent=e.loaded;draw()}};
   x.onload=function(){end(x.status>=400);var h=new Headers();x.getAllResponseHeaders().trim().split(/[\r\n]+/).forEach(function(l){var i=l.indexOf(':');if(i>0)try{h.append(l.slice(0,i).trim(),l.slice(i+1).trim())}catch(e){}});res(new Response(/^(204|205|304)$/.test(x.status)?null:x.responseText,{status:x.status,statusText:x.statusText,headers:h}))};
   x.onerror=function(){end(1);rej(new TypeError('Failed to fetch'))};x.onabort=function(){end(1);rej(new DOMException('Aborted','AbortError'))};var s=init.signal;if(s){if(s.aborted)return x.abort(),x.onabort();s.addEventListener('abort',function(){x.abort()})}x.send(init.body)})}
 var nf=window.fetch;if(typeof nf==='function'&&window.XMLHttpRequest&&'upload' in XMLHttpRequest.prototype)window.fetch=function(input,init){try{if(typeof input==='string'&&init&&init.body&&/^(POST|PUT)$/i.test(init.method||'')&&/\/storage\/v1\/object\/(?!sign|list|copy|move)/.test(input)){var n=sizeOf(init.body);if(n>120000)return send(input,init,n)}}catch(e){}return nf.apply(this,arguments)};
})();
/* the width of the scroll bar, so a page keeps its place when a sheet hides it (24 Dec 2026) */
(function(){var H=document.documentElement,m=function(){if(H.classList.contains('om-sheet-on')||H.classList.contains('ox-dr-on'))return;var w=innerWidth-H.clientWidth;if(w<0||w>40)w=0;if(m.w!==w){m.w=w;H.style.setProperty('--sbw',w+'px')}};
 addEventListener('resize',m,{passive:true});if(window.ResizeObserver)new ResizeObserver(m).observe(document.body);addEventListener('load',m);m()})();
/* the little bubble under the menu is asked to move once more just after its portal closed: a no-op then, not an error (orb-x.js 250) */
try{if(window.OX&&!OX.__bub){OX.__bub=1;var _obv=OX.bub||null;Object.defineProperty(OX,'bub',{configurable:true,get:function(){return _obv||function(){}},set:function(f){_obv=f}})}}catch(e){}
/* ===== Programmes for the team and the partners (24 Dec 2026, owner: "a place where everything is listed ... open, not open ... add that programme for their students"). programmes.js is only downloaded when somebody opens it. ===== */
(function(){if(window.__orbPG)return;window.__orbPG=1;var D=document,P=null;function base(f){var s=D.querySelector('script[src*="/x/student.js"]')||D.querySelector('script[src*="/claude/student.js"]');return (s?s.src:'/assets/claude/x/student.js').replace('student.js',f)}
 function load(){return P||(P=new Promise(function(ok,no){var l=D.createElement('link');l.rel='stylesheet';l.href=base('programmes.css');var n=2,done=function(){if(!--n)window.OXPG?ok():no(new Error('x'))};l.onload=l.onerror=done;D.head.appendChild(l);var s=D.createElement('script');s.src=base('programmes.js');s.onload=done;s.onerror=function(){P=null;no(new Error('x'))};D.head.appendChild(s)}))}
 async function page(box,arg){box.innerHTML='<div style="padding:28px;display:grid;place-items:center"><span class="orb-loader"></span></div>';try{await load();if(arg)OXPG.uni(arg);await OXPG.page(box)}catch(e){P=null;box.innerHTML='<p style="padding:24px;text-align:center">Programmes did not load. Check your internet and try again.</p>'}}
 window.ORBPROG={open:function(){OX.go('progs')},add:function(id){return load().then(function(){OXPG.add(id)})},one:function(id){return load().then(function(){OXPG.one(id)})}};
 function hook(){if(!window.OX||!OX.roles)return;var T=OX.roles.team,R=OX.roles.partner;
  if(T&&T.byId&&!T.byId.progs){var s={id:'progs',label:'Programmes',title:'Programmes',icon:'cap',wide:true,render:page},i=T.sections.findIndex(function(x){return x.id==='docs'});T.sections.splice(i<0?T.sections.length:i,0,s);T.byId.progs=s}
  if(R&&R.byId&&R.byId.progs&&R.byId.progs.render!==page){R.byId.progs.render=page;R.byId.progs.wide=true;R.byId.progs.title='Programmes'}
  if(!OX.el)return;
  /* the laptop menu and the tools page, if the portal was on the screen first */
  if(OX.role==='team'){var a=OX.el.querySelector('.ox-rail a[data-id="students"]');if(a&&!OX.el.querySelector('.ox-rail a[data-id="progs"]')){var b=a.cloneNode(true);b.dataset.id='progs';b.setAttribute('href','#x/progs');b.classList.remove('on');b.removeAttribute('aria-current');b.setAttribute('aria-label','Programmes');b.title='';b.querySelectorAll('[data-b],.ox-nb').forEach(function(x){x.remove()});var v=b.querySelector('svg');if(v)v.outerHTML=OX.i('cap');[].forEach.call(b.querySelectorAll('*'),function(x){if(!x.children.length&&x.textContent.trim()==='Students')x.textContent='Programmes'});a.parentNode.insertBefore(b,a.nextSibling);if(OX.cur==='progs')b.classList.add('on')}
   var m=OX.el.querySelector('.oc-mk-row');if(m&&!OX.el.querySelector('.oc-pg-row')){var r=m.cloneNode(true);r.classList.remove('oc-mk-row');r.classList.add('oc-pg-row');r.onclick=function(){OX.go('progs')};var q=r.querySelector('svg');if(q)q.outerHTML=OX.i('cap');r.querySelector('b').textContent='Programmes';r.querySelector('small').textContent='Everything we have, open and closed';m.parentNode.insertBefore(r,m)}}
  if(OX.role==='partner'){var k=OX.el.querySelector('.p3-nav a[data-id="students"]');if(k&&!OX.el.querySelector('.p3-nav a[data-id="progs"]')){var c=k.cloneNode(true);c.dataset.id='progs';c.setAttribute('href','#x/progs');c.classList.remove('on');c.classList.add('p3-nav-pg');c.querySelectorAll('em').forEach(function(x){x.remove()});[].forEach.call(c.querySelectorAll('*'),function(x){if(!x.children.length&&x.textContent.trim()==='Students')x.textContent='Programmes'});if(!c.children.length)c.textContent='Programmes';k.parentNode.insertBefore(c,k.nextSibling);if(OX.cur==='progs')c.classList.add('on')}}}
 hook();setInterval(hook,500);window.addEventListener('hashchange',function(){setTimeout(hook,40)})})();

/* "Message" on a student never ends in a notice (24 Dec 2026): when we are not in the chat yet, the server makes it or lets us in, and it opens */
(function hook(){if(!window.OXT||!OXT.studentSpace)return void setTimeout(hook,600);if(OXT.studentSpace.__o)return;var S=function(){return window.orbSB||window.sb||(OX.sb&&OX.sb())};OXT.studentSpace=async function(id){var r=await S().from('my_channels').select('id,kind,subject_id,name').eq('subject_id',id).limit(5),c=(r.data||[])[0];if(c)return OX.go('spaces',c.id);var q=await S().rpc('open_enquiry_channel',{p_student:id});if(q.error||!q.data)return OX.toast(q.error&&/^[A-Z].{6,140}\.$/.test(q.error.message||'')?q.error.message:'The chat did not open. Please try again.',true);OX.go('spaces',q.data)};OXT.studentSpace.__o=1})();

/* Partner quiz, the team's side (25 Dec 2026, owner: "vet them into maybe 3 categories ... 50 to 60% of the work is already done ... when we have meeting we just conclude"):
   every request shows its group; the request itself shows the wished time, what to ask in the meeting and the ten answers. The owner puts the YouTube link of the quiz here. */
(function(){if(window.OXPQ)return;var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})},M=null,AT=0,W=null;
 var G={ready:['Ready','ok'],talk:['Talk first','gold'],later:['Not yet','']},N3={0:'None yet',1:'1 to 5',2:'6 to 20',3:'More than 20'};
 var L=[['kind','Who they are',{agency:'Education agency',school:'School or teacher',solo:'Helps students on their own',travel:'Travel or visa office',creator:'Has an audience online',other:'Something else'}],['want','Wants most',{commission:'Commission',places:'Places at good universities',tools:'One place to run the agency',services:'Visa, housing and arrival help',brand:'A website under their own name'}],
 ['exp','Helping students for',{0:'Just starting',1:'Less than a year',2:'One to three years',3:'More than three years'}],['sent','Sent in the last 12 months',N3],['next','Can send in six months',{0:'Doesn\u2019t know yet',1:'1 to 5',2:'6 to 20',3:'More than 20'}],['reach','Students find them by',{office:'Office',schools:'Schools',social:'Social media',whatsapp:'WhatsApp groups',friends:'People they know',ads:'Paid ads',none:'Nowhere yet'}],
 ['turkey','Universities in T\u00fcrkiye',{direct:'Worked with them directly',company:'Through another company',other:'Only in other countries',no:'Not yet'}],['reg','Registered business',{yes:'Yes',soon:'Not finished yet',no:'No, works alone'}],['fake','A certificate looks fake',{stop:'Stops and tells us',ask:'Asks for the real one',send:'Sends it anyway',unsure:'Is not sure'}],['start','Wants to start',{3:'This week',2:'This month',1:'In one to three months',0:'Just looking'}]];
 function asks(a){var o=[],p=function(c,t){if(c)o.push(t)};p(a.fake==='send','They would send a certificate that looks fake. Talk about it first.');p(+a.next>=2&&+a.sent<2,'They expect many more students than last year. Where will they come from?');p((a.reach||[]).indexOf('none')>-1||!(a.reach||[]).length,'How will they find students?');p(a.turkey==='company','Which company do they work with now, and what is missing there?');p(a.reg==='no','No registered business. Who signs, and how do they want to be paid?');p(a.reg==='soon','When is the registration finished?');p(a.fake==='unsure','What do we do when a certificate looks fake?');p(a.kind==='creator','Who follows them, and in which country?');p(!a.link,'Do they have a website or a social page?');p(a.turkey==='no'||a.turkey==='other','New to T\u00fcrkiye: go through intakes and documents.');
  p(a.want==='commission','When commission is paid.');p(a.want==='places','Show the open programmes that fit their students.');p(a.want==='tools','Show the portal.');p(a.want==='services','Show visa, housing and arrival help.');p(a.want==='brand','Show their own website and link.');return o.slice(0,5)}
 function when(d){return new Date(d).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
 function load(){if(M&&Date.now()-AT<15000)return Promise.resolve(M);return W||(W=OX.sb().from('partner_quiz').select('partner_id,answers,score,grp,flagged,meet_at,created_at').order('created_at',{ascending:false}).limit(500).then(function(r){W=null;if(r.error)return M||{};M={};AT=Date.now();(r.data||[]).forEach(function(x){M[x.partner_id]=x});return M},function(){W=null;return M||{}}))}
 function pill(z){var g=G[z.grp]||G.talk;return '<span class="ta-pill '+g[1]+'">'+g[0]+'</span>'+(z.meet_at?' <span class="ta-pill blue">Wants to meet '+E(when(z.meet_at))+'</span>':'')}
 function detail(z){var a=z.answers||{},q=asks(a),u=a.link?(/^https?:\/\//i.test(a.link)?a.link:'https://'+String(a.link).replace(/^@/,'instagram.com/')):'';return '<section class="ta-block pq"><h3>Quiz</h3><div class="pq-g '+(G[z.grp]||G.talk)[1]+'"><b>'+(G[z.grp]||G.talk)[0]+'</b><span>'+E(z.score)+' of 100</span><i><s style="width:'+Math.max(3,Math.min(100,+z.score||0))+'%"></s></i></div>'+(z.meet_at?'<p class="pq-m"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/></svg><span><b>'+E(when(z.meet_at))+'</b><small>They asked for this time. Confirm it on WhatsApp.</small></span></p>':'')+'<h4>Ask in the meeting</h4><ol>'+q.map(function(x){return '<li>'+E(x)+'</li>'}).join('')+'</ol><h4>Answers</h4><dl>'+L.map(function(l){var v=a[l[0]],t=Array.isArray(v)?v.map(function(x){return l[2][x]||''}).filter(Boolean).join(', '):l[2][v]||'';return t?'<div'+(l[0]==='fake'&&v==='send'?' class="r"':'')+'><dt>'+l[1]+'</dt><dd>'+E(t)+'</dd></div>':''}).join('')+(u?'<div><dt>Website</dt><dd><a href="'+E(u)+'" target="_blank" rel="noopener noreferrer nofollow">'+E(a.link)+'</a></dd></div>':'')+'</dl></section>'}
 function fill(){var S=document.querySelectorAll('[data-pq]:empty,[data-pqd]:empty');if(!S.length)return;load().then(function(m){S.forEach(function(e){var z=m[e.dataset.pq||e.dataset.pqd];if(!z||e.children.length)return;e.innerHTML=e.dataset.pq?pill(z):detail(z)})})}
 function own(){try{return !!OX.prof().is_owner}catch(e){return false}}
 window.OXPQ={link:function(){var u='https://myorbuni.com/partners/apply/';if(navigator.share&&/Mobi|Android|iPhone/.test(navigator.userAgent))navigator.share({url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){OX.toast('Link copied')},function(){OX.toast(u)})},
  video:async function(){var r=await OX.sb().from('whop_config').select('value').eq('key','partner_video').maybeSingle(),v=(r.data||{}).value||'';OX.ask('Quiz video','The YouTube link people see at the end of the quiz.',async function(t,b){t=String(t||'').trim();if(t&&t!=='-'&&!/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)[\w-]{11}/.test(t))return OX.toast('That is not a YouTube link.',true);OX.busy(b,true);var x=await OX.sb().from('whop_config').update({value:t==='-'?'':t}).eq('key','partner_video').select('key');OX.busy(b,false);if(x.error||!(x.data||[]).length)return OX.toast('That did not save. Try again.',true);OX.closeSheet();OX.toast('Saved. It is on the quiz now.')},{btn:'Save',ph:v||'https://youtu.be/\u2026'})}};
 function hook(){if(!window.OX||OX.role!=='team'||!window.OXTA)return;
  if(OXTA.card&&!OXTA.card.__pq){var c=OXTA.card;OXTA.card=function(k,r,o){var h=c.apply(this,arguments);if(k!=='partner'||!r||h.indexOf('data-pq=')>0)return h;setTimeout(fill,0);return h.replace('<div class="ta-tags">','<div class="ta-tags"><span data-pq="'+E(r.id)+'"></span>')};OXTA.card.__pq=1}
  if(OXTA.partnerDetailHtml&&!OXTA.partnerDetailHtml.__pq){var d=OXTA.partnerDetailHtml;OXTA.partnerDetailHtml=function(p){var h=d.apply(this,arguments);if(h.indexOf('data-pqd=')>0)return h;setTimeout(fill,0);return h.replace('<section class="ta-block"><h3>Application','<div data-pqd="'+E(p.id)+'"></div><section class="ta-block"><h3>Application')};OXTA.partnerDetailHtml.__pq=1}
  if(OXTA.partnersHead&&!OXTA.partnersHead.__pq){var f=OXTA.partnersHead;OXTA.partnersHead=function(){var h=f.apply(this,arguments);if(h.indexOf('pq-top')>0)return h;return h.replace(/<div class="ta-hint">[\s\S]*$/,'')+'<div class="pq-top"><button type="button" onclick="OXPQ.link()">'+OX.i('send')+'Share the quiz</button><button type="button" onclick="window.open(\'/partners/apply/\',\'_blank\',\'noopener\')">'+OX.i('doc')+'Open it</button>'+(own()?'<button type="button" onclick="OXPQ.video()">'+OX.i('plus')+'Quiz video</button>':'')+'</div>'};OXTA.partnersHead.__pq=1}}
 hook();setInterval(hook,700)})();
