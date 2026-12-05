/* Orbuni student portal, Home: sharp hero photos, "From ORBUNI" news feed, calmer motion. Data: feed_posts / feed_likes, as the classic feed. */
(function(){if(window.__ocs)return;window.__ocs=1;
var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var UN=function(id,w){return 'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w='+w+'&q=78'};
var PH={galata:['photo-1726808260756-ec1d4eceaf71','Galata Tower above Istanbul rooftops'],grad:['photo-1624727828618-ee42ef2ec5cf','A graduate throwing a cap in the air'],campus:['photo-1741528803192-5cb5412faa19','Students walking across a university campus'],bosphorus:['photo-1608677662924-8b83590f474e','The Bosphorus Bridge in Istanbul at night']};
function hq(k,eager){var p=PH[k];return '<img class="oc-hq" src="'+UN(p[0],1200)+'" srcset="'+UN(p[0],800)+' 800w, '+UN(p[0],1200)+' 1200w, '+UN(p[0],1800)+' 1800w" sizes="100vw" alt="'+E(p[1])+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';}
var CUR=[{k:'Scholarships',t:'Up to 100% off tuition',meta:['Places at partner universities','Ask your counsellor'],ph:'grad',btn:'See scholarships',go:"OCS.rail('Scholarships')"},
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
 IC.home=sv('<path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>');IC.chev=sv('<path d="m9 6 6 6-6 6"/>',0,'np-chev');})();
function card(p){var im=Array.isArray(p.images)?p.images:[],f=im[0];var t=f?src(thumb(f)):'';
 return '<button type="button" class="oc-news-card" onclick="OCS.post(\''+E(p.id)+'\')" aria-label="'+E(p.title||'Post')+'">'
  +'<span class="oc-news-ph">'+(t?'<img src="'+E(t)+'" alt="" loading="lazy" decoding="async">':'<span class="oc-news-ph-empty">ORBUNI</span>')+(isVid(f)?'<i class="oc-play">'+IC.play+'</i>':'')+(im.length>1?'<em class="oc-count">1/'+im.length+'</em>':'')+'</span>'
  +'<span class="oc-news-cap"><b>'+E(p.title||'')+'</b><small>'+E(p.author_name||'ORBUNI')+' · '+E(ago(p.created_at))+'</small></span></button>';}
async function paintNews(box){var slot=box.querySelector('#oc-news');if(!slot)return;
 try{var N=await load();if(!N.posts.length){slot.remove();return}
  slot.innerHTML='<h2 role="button" tabindex="0" onclick="OCS.all()">From ORBUNI'+IC.chev+'</h2><div class="np-row oc-news-row">'+N.posts.map(card).join('')+'</div>';slot.classList.add('oc-in');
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
 receipt:receipt,printRc:printRc,housing:housing,home:home,_hint:function(id,b){hInterest(id,b)},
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
function patchHome(){var box=document.querySelector('#ox .np');if(!box||box.dataset.oc)return;var h=box.querySelector('#np-hero');if(!h)return;box.dataset.oc='1';patchHero(h);
 var duo=box.querySelector('.np-duo');var sec=document.createElement('section');sec.className='np-rail oc-news';sec.id='oc-news';sec.innerHTML='<h2>From ORBUNI</h2><div class="np-row oc-news-row"><span class="oc-skel"></span><span class="oc-skel"></span></div>';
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
 var lines='<div class="oc-rc-l"><span>'+E(pk?pk.name:'Orbuni service')+'</span><b>'+E(money(o.package_price!=null?o.package_price:o.total,o.currency))+'</b></div>'+ads.map(function(a){return '<div class="oc-rc-l"><span>'+E(a.name)+'</span><b>'+E(money(a.price,a.currency||o.currency))+'</b></div>'}).join('');
 return '<div class="oc-rc"><div class="oc-rc-top"><span class="oc-rc-logo">ORBUNI</span><span class="oc-rc-st'+(paid?'':' due')+'">'+(paid?'Paid':'Not paid yet')+'</span></div>'
 +'<div class="oc-rc-amt">'+E(money(o.total,o.currency))+'</div><p class="oc-rc-sub">'+(paid?'Paid on '+E(fdate(o.paid_at||o.created_at)):'Requested on '+E(fdate(o.created_at)))+'</p>'
 +'<div class="oc-rc-box">'+lines+'<div class="oc-rc-l tot"><span>Total</span><b>'+E(money(o.total,o.currency))+'</b></div></div>'
 +'<dl class="oc-rc-dl"><div><dt>Reference</dt><dd>'+E(o.reference||String(o.id||'').slice(0,8).toUpperCase())+'</dd></div>'+(nm?'<div><dt>Billed to</dt><dd>'+E(nm)+'</dd></div>':'')+(m&&m.email?'<div><dt>Email</dt><dd>'+E(m.email)+'</dd></div>':'')+'<div><dt>Paid to</dt><dd>ORBUNI · myorbuni.com</dd></div></dl>'
 +'<p class="oc-rc-note">This is Orbuni’s service fee. Tuition is always paid to the university, never to Orbuni.</p></div>'
 +'<div class="oc-rc-acts"><button type="button" class="ox-btn wide" onclick="OCS.printRc()">Save as PDF</button><button type="button" class="ox-btn wide ghost" onclick="OX.closeSheet();OX.go(\'space\')">Questions? Message your counsellor</button></div>';}
async function receipt(ref,idx){var m=me();if(!m)return;var b=OX.sheet('<div class="oc-rc oc-rc-load"><span class="oc-skel"></span></div>',{title:'Receipt'});
 var q=sb().from('student_orders').select('id,status,reference,total,currency,package_id,addon_ids,package_price,addons_price,paid_at,created_at').eq('profile_id',m.id);
 var r=ref?await q.eq('reference',ref).limit(1):await q.order('created_at',{ascending:false}).limit(20);var rows=(r.data||[]).filter(function(o){return !ref||o.reference===ref});
 var o=ref?rows[0]:rows.filter(function(x){return x.paid_at||x.status==='paid'})[idx||0];var host=document.querySelector('#ox-sheet .oc-rc-load');
 if(!o){if(host)host.outerHTML='<p class="ox-p">We couldn’t find this receipt. Ask your counsellor and they will send it to you.</p>';return;}
 var pk=null,ads=[];try{if(o.package_id){var a=await sb().from('service_packages').select('id,name').eq('id',o.package_id).limit(1);pk=(a.data||[])[0]||null;}
  if(o.addon_ids&&o.addon_ids.length){var c=await sb().from('service_addons').select('id,name,price,currency').in('id',o.addon_ids);ads=c.data||[];}}catch(e){}
 host=document.querySelector('#ox-sheet .oc-rc-load');if(host)host.outerHTML=rcptHtml(o,pk,ads,m);}
function printRc(){var rc=document.querySelector('#ox-sheet .oc-rc');if(!rc)return;var d=document.createElement('div');d.id='oc-print';d.innerHTML=rc.outerHTML;document.body.appendChild(d);document.documentElement.classList.add('oc-printing');
 var done=function(){document.documentElement.classList.remove('oc-printing');d.remove();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);setTimeout(function(){try{window.print()}catch(e){done()}},60);}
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
function hImg(h,cls,eager){var src=h.image_path||('/photos/housing/'+h.id+'.jpg');return '<img class="'+(cls||'')+'" src="'+E(src)+'" alt="'+E(hName(h.name))+'" '+(eager?'':'loading="lazy" ')+'decoding="async" onerror="this.onerror=null;this.closest(\'.oc-hph\')&&this.closest(\'.oc-hph\').classList.add(\'noimg\');this.remove()">';}
async function hLoad(){if(HS)return HS;var m=me()||{};var q=await Promise.all([sb().from('housing_listings_public').select('id,name,gender,city,district,room_types,amenities,near_university_ids,image_path,video_url,video_title').order('id'),m.id?sb().from('housing_interest').select('listing_id,status,created_at').eq('student_id',m.id):Promise.resolve({data:[]}),m.id?sb().from('applications').select('programme_id').eq('profile_id',m.id):Promise.resolve({data:[]})]);
 var L=q[0].data||[],mine={};(q[1].data||[]).forEach(function(x){mine[x.listing_id]=x});var uni={};
 try{var pids=(q[2].data||[]).map(function(a){return a.programme_id}).filter(Boolean);if(pids.length){var pr=await sb().from('programmes').select('id,university_id').in('id',pids);(pr.data||[]).forEach(function(x){if(x.university_id!=null)uni[x.university_id]=1});}}catch(e){}
 L.forEach(function(h){h.near=(h.near_university_ids||[]).some(function(u){return uni[u]})});L.sort(function(a,b){return (b.near?1:0)-(a.near?1:0)});
 HS={list:L,mine:mine};return HS;}
function hCard(h,i){var on=HS&&HS.mine[h.id];return '<button type="button" class="oc-hcard" style="--i:'+(i||0)+'" onclick="OCS.home('+Number(h.id)+')"><span class="oc-hph">'+hImg(h,'',i<2)+'<em class="oc-hg g-'+E(h.gender)+'">'+E(GL[h.gender]||'Mixed')+'</em>'+(on?'<em class="oc-hon">'+IC.check+'Requested</em>':(h.near?'<em class="oc-hnear">Near your university</em>':''))+'</span><b>'+E(hName(h.name))+'</b><small>'+E(h.district||h.city||'Istanbul')+'</small></button>';}
async function paintHousing(box){var sec=box.querySelector('#oc-house');if(!sec)return;try{var H=await hLoad();var L=H.list.slice(0,8);if(!L.length){sec.remove();return;}
 sec.querySelector('.np-row').innerHTML=L.map(hCard).join('')+'<button type="button" class="oc-hcard oc-hmore" onclick="OCS.housing()"><span class="oc-hph"><i>'+IC.grid+'</i></span><b>See all '+H.list.length+'</b><small>Women, men and mixed</small></button>';}catch(e){sec.remove();}}
async function housing(g){var c=OX.push('Student housing',OX.skel(4));try{window.scrollTo(0,0);var sc=c.closest('.ox-c,.ox-main,[data-scroll]');if(sc)sc.scrollTop=0;}catch(e){}var H=await hLoad();var f=g||'all';
 function draw(){var L=H.list.filter(function(h){return f==='all'||h.gender===f});
  c.innerHTML='<div class="oc-hp"><p class="oc-hp-in">Rooms in Istanbul student residences. Tap one you like and our housing team will hold a room, confirm the price and message you.</p>'
  +'<div class="oc-seg" role="tablist" style="--n:4;--k:'+['all','female','male','mixed'].indexOf(f)+'">'+[['all','All'],['female','Women'],['male','Men'],['mixed','Mixed']].map(function(x){return '<button role="tab" aria-selected="'+(f===x[0])+'" onclick="OCS._hf(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'<i></i></div>'
  +'<p class="oc-hp-n">'+L.length+' residence'+(L.length===1?'':'s')+'</p><div class="oc-hgrid">'+L.map(hCard).join('')+'</div>'
  +(L.length?'':'<p class="ox-p dim">None in this group yet. Ask the housing team in Space.</p>')+'</div>';}
 window.OCS._hf=function(x){if(x===f)return;var seg=c.querySelector('.oc-seg');if(seg)seg.style.setProperty('--k',['all','female','male','mixed'].indexOf(x));f=x;setTimeout(draw,OX.reduced&&OX.reduced()?0:170);};draw();}
async function home(id){var H=await hLoad();var h=H.list.filter(function(x){return x.id===id})[0];if(!h)return;var on=H.mine[id];
 var am=(h.amenities||[]),rt=(h.room_types||[]).filter(function(r){return r.length<60});
 var b=OX.sheet('<div class="oc-hd"><div class="oc-hd-ph oc-hph">'+hImg(h,'',true)+'<em class="oc-hg g-'+E(h.gender)+'">'+E(GL[h.gender]||'Mixed')+'</em></div>'
  +'<h2>'+E(hName(h.name))+'</h2><p class="oc-hd-m">'+IC.pin+E([h.district,h.city].filter(Boolean).join(', '))+'</p><p class="oc-hd-near" id="oc-hd-near"></p>'
  +'<div class="oc-hd-cta">'+(on?'<button type="button" class="ox-btn wide oc-hd-done" disabled>'+IC.check+'Request sent</button><p class="oc-hd-s">The housing team will message you in Space.</p>':'<button type="button" class="ox-btn wide gold" onclick="OCS._hint('+Number(id)+',this)">I’m interested</button>'+'<p class="oc-hd-s">Free. The housing team holds a room and confirms the price.</p>')+'</div>'
  +(rt.length?'<h3>Rooms</h3><div class="oc-chips">'+rt.map(function(r){return '<span>'+E(r)+'</span>'}).join('')+'</div>':'')
  +(am.length?'<h3>What’s included</h3><ul class="oc-am">'+am.slice(0,8).map(function(a){return '<li>'+IC.check+E(a)+'</li>'}).join('')+'</ul>'+(am.length>8?'<button type="button" class="oc-link" onclick="this.previousElementSibling.insertAdjacentHTML(\'beforeend\',this.dataset.more);this.remove()" data-more="'+E(am.slice(8).map(function(a){return '<li>'+IC.check+E(a)+'</li>'}).join(''))+'">Show all '+am.length+'</button>':''):'')
  +(h.video_url?'<a class="oc-hd-vid" href="'+E(h.video_url)+'" target="_blank" rel="noopener">'+IC.play+'<span>Watch the video tour</span></a>':'')
  +'<p class="oc-hd-note">Prices depend on the room and the dates. The housing team confirms them before anything is paid.</p>'
  +'<button type="button" class="ox-btn wide ghost oc-hd-ask" onclick="OX.closeSheet();OX.go(\'space\')">Ask a question in Space</button></div>',{title:'Housing'});
 var ids=h.near_university_ids||[];if(ids.length){try{var u=await sb().from('universities').select('id,name').in('id',ids);var nm=(u.data||[]).map(function(x){return x.name});var el=document.getElementById('oc-hd-near');if(el&&nm.length)el.innerHTML=IC.cap+'Near '+E(nm.slice(0,3).join(', '));}catch(e){}}}
async function hInterest(id,btn){var m=me();if(!m)return;btn.disabled=true;btn.textContent='Sending…';
 var r=await sb().from('housing_interest').insert({student_id:m.id,listing_id:id});
 if(r.error&&!/duplicate|unique/i.test(r.error.message||'')){btn.disabled=false;btn.textContent='I’m interested';try{OX.toast(OX.err(r.error),true)}catch(e){}return;}
 if(HS)HS.mine[id]={listing_id:id,status:'new'};var wrap=btn.parentNode;wrap.innerHTML='<button type="button" class="ox-btn wide oc-hd-done pop" disabled>'+IC.check+'Request sent</button><p class="oc-hd-s">The housing team will message you in Space.</p>';
 var row=document.querySelector('#oc-house .np-row');if(row){row.innerHTML='';paintHousing(document.querySelector('#ox .np'));}}
function patchJourneyLinks(){var l=document.querySelector('#ox .np-links');if(!l||l.dataset.och)return;l.dataset.och='1';var b=document.createElement('button');b.setAttribute('onclick','OCS.housing()');b.innerHTML=IC.home+'<span>Find student housing</span>'+(IC.chev||'');l.appendChild(b);}
function watch(){var root=document.getElementById('ox');if(!root)return setTimeout(watch,300);patchHome();new MutationObserver(function(){if(document.documentElement.classList.contains('ox-on')){patchHome();patchStage();fixLabels();patchPay();patchChoices();patchJourneyLinks();}}).observe(root,{childList:true,subtree:true});}
window.addEventListener('hashchange',function(){setTimeout(fixLabels,250);setTimeout(fixLabels,900)});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();