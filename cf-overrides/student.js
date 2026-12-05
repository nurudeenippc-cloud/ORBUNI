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
 IC.x=sv('<path d="M6 6l12 12M18 6 6 18"/>');IC.spark=sv('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>');IC.flag=sv('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>');IC.chat=sv('<path d="M4 5h16v11H9l-5 4z"/>');IC.doc=sv('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>');IC.share=sv('<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 12v8h14v-8"/>');IC.search=sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>');IC.home=sv('<path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>');IC.chev=sv('<path d="m9 6 6 6-6 6"/>',0,'np-chev');})();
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
 setTimeout(function(){tip('housing')},400);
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

/* ===== Journey moments: milestone stories, celebrations, first-time tips, notifications prompt (students) =====
   Milestone pop-ups (OXN, orb-x-notify.js) become short Instagram-style stories for students: 2-4 cards, progress bars, Next, one action at the end.
   Payment, deposit, acceptance, enrolment end in a celebration. Each story shows once (localStorage) and can be replayed from Journey. */
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function first(){var p={};try{p=OX.prof()||{}}catch(e){}return p.first_name||''}
var CN=null;function cname(){return CN||'your counsellor'}
async function loadCN(){if(CN!==null)return;CN='';try{var p=OX.prof()||{};if(!p.counsellor_id)return;var r=await sb().rpc('profile_card',{p_id:p.counsellor_id});var nm=r.data&&r.data.name;if(nm&&nm!=='ORBUNI member')CN=nm.split(' ')[0];}catch(e){}}
var STORY={
 offer_received:{ph:'grad',cel:1,s:[['Congratulations{n}!','You have an offer. {body}'],['Read your offer letter','It is in your Library. Check the fee, the start date and any conditions.'],['Hold your place','Accept the offer and pay the deposit to the university. {c} will guide you, step by step.']],cta:'Open my offer letter'},
 offer_accepted:{ph:'campus',cel:1,s:[['Offer accepted','Great choice{n}. Your place is almost yours.'],['Next: the deposit','Pay the deposit to the university so it can issue your acceptance letter. Tuition always goes to the university, never to Orbuni.']],cta:'See my offer'},
 deposit_paid:{ph:'campus',cel:1,s:[['Deposit paid','Your place is held{n}. That was a big step.'],['Acceptance letter next','The university now issues your acceptance letter. We tell you the moment it arrives.'],['Then your visa','With the acceptance letter you start your visa documents. We give you the checklist.']],cta:'See the receipt'},
 acceptance_letter:{ph:'galata',cel:1,s:[['Your acceptance letter is here','Officially accepted{n}. Welcome.'],['Start your visa','Book your visa appointment and upload each document as you get it.'],['Plan your arrival','Tell {c} your arrival date. We can arrange housing and airport pickup.']],cta:'Open the acceptance letter'},
 visa_stage:{ph:'bosphorus',s:[['Visa stage','You are on the last stretch{n}.'],['Book your appointment','Book your visa appointment early. Slots fill up before each intake.'],['Upload as you go','Add each visa document in your Library. {c} checks every one.']],cta:'See what’s needed'},
 visa_document:{ph:'bosphorus',s:[['A visa document was added','Check it in your Library.'],['Book your flight','When your visa is ready, book your flight and tell {c} your arrival date.']],cta:'Open the document'},
 payment:{ph:'galata',cel:1,s:[['Payment confirmed','Thank you{n}. Your receipt is in Payments.'],['What happens next','{c} takes the next step on your file and keeps you posted in Space.']],cta:'See the receipt'},
 enrolled:{ph:'grad',cel:2,s:[['You’re enrolled!','Welcome to university{n}. We are so proud of you.'],['Keep in touch','Keep your documents safe in your Library, and tell us how you settle in.']],cta:'See my journey'}
};
STORY.offer_letter=STORY.offer_received;
var STORY_LOCKED={ph:'grad',cel:1,s:[['Congratulations{n}!','You have an offer. {body}'],['Your offer letter is ready','It is waiting for you in Orbuni. One step unlocks it.'],['Unlock your offer','Pay Orbuni\u2019s service fee. You pay it only because you have an offer, and 10% comes back if it cannot be completed. Tuition always goes to the university.']],cta:'Unlock my offer'};
var STORY_PAID={ph:'galata',cel:1,s:[['Payment received','Thank you{n}. You are all set.'],['Your offer is unlocked','Open it in your Library. Your receipt is in Payments.'],['What happens next','{c} takes the next step and keeps you posted in Space.']],cta:'Open my Library'};STORY.payment_receipt=STORY.payment;
function fill(t,n){return E(t).replace('{n}',first()?', '+E(first()):'').replace('{c}',E(cname())).replace('{body}',n&&n.body?E(n.body):'')}
var ST=null;
function storyRaw(spec,n,onAct){return story(n,{spec:spec,onAct:onAct})}
function story(n,opts){opts=opts||{};var k=opts.spec?'custom':(window.OXN&&OXN.stage?OXN.stage(n):null);var S=opts.spec||STORY[k];if(!S)return false;if((n.payload||{}).locked&&(k==='offer_received'||k==='offer_letter'))S=STORY_LOCKED;if(ST)closeStory(true);
 var slides=S.s.slice();var cel=S.cel;var el=document.createElement('div');el.id='oc-story';el.className='oc-story';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',fill(slides[0][0],n).replace(/&[^;]+;/g,''));
 el.innerHTML='<div class="oc-st-card"><div class="oc-st-bg">'+hq(S.ph,true)+'</div><div class="oc-st-scrim"></div>'
  +'<div class="oc-st-bars">'+slides.map(function(){return '<i><b></b></i>'}).join('')+'</div>'
  +'<div class="oc-st-top"><span class="oc-st-logo">ORBUNI</span><small>Milestone</small><button type="button" class="oc-st-x" aria-label="Close">'+IC.x+'</button></div>'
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
var TIPS={journey:['flag','Your journey, step by step','Each step shows what is next. Tap a step to see what you need.'],space:['chat','Your counsellor is here','Message {c} any time. Replies usually come within a few hours.'],library:['doc','Your documents in one place','Upload a photo or PDF. {c} checks each one within a working day.'],unis:['cap','Find your university','Tap a university for programmes, fees and scholarships. Apply here adds it to your choices.'],housing:['home','Find a room before you fly','Tap a residence you like. Our housing team holds a room and confirms the price.']};
function tip(k){var T=TIPS[k];if(!T||OX.role!=='student')return;var seen=LS.get('oc-tips',{});if(seen[k])return;setTimeout(function(){if(ST||document.querySelector('.ox-sheetwrap.on,.oxn-pop,#oc-tip,#oc-push,.ob-ov,[class*=onboard][class*=on]'))return;var cur=(location.hash.match(/#x\/([a-z]+)/)||[])[1];if(k!=='housing'&&cur!==k)return;if(k==='housing'&&!document.querySelector('#ox .oc-hgrid'))return;
 seen[k]=Date.now();LS.set('oc-tips',seen);var el=document.createElement('div');el.id='oc-tip';el.className='oc-tip';el.setAttribute('role','status');
 el.innerHTML='<span class="oc-tip-ic">'+(IC[T[0]]||IC.flag)+'</span><div><b>'+fill(T[1])+'</b><p>'+fill(T[2])+'</p></div><button type="button">Got it</button>';document.body.appendChild(el);
 var close=function(){el.classList.remove('on');setTimeout(function(){el.remove()},380);setTimeout(askPush,600)};el.querySelector('button').onclick=close;setTimeout(close,9000);requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on')})});},1400);}
function tipRoute(){var k=(location.hash.match(/#x\/([a-z]+)/)||[])[1];if(k)tip(k);}
/* notifications prompt: after the first story or tip, once a week at most, only while permission is still "default" */
function askPush(){try{if(OX.role!=='student'||ST||document.getElementById('oc-push')||document.querySelector('.ox-sheetwrap.on,#oc-tip,#wsx,.oxn-pop'))return;var pg=(document.querySelector('#ox .ox-h1, #ox header h1, #ox .ox-top h1')||{}).textContent||'';if(/Services|Pay/.test(pg)||/Choose a package|Waiting on payment/.test((document.querySelector('#ox .ox-c')||{}).textContent||''))return;var st=typeof window.pushState==='function'?window.pushState():'unsupported';if(st!=='default'&&st!=='needs-install')return;
 var last=LS.get('oc-push-ask',0);if(Date.now()-last<7*864e5)return;if(!LS.get('oc-tips',null)&&!LS.get('oc-stories',null))return;LS.set('oc-push-ask',Date.now());
 var ios=st==='needs-install';var el=document.createElement('div');el.id='oc-push';el.className='oc-push';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Turn on notifications');
 el.innerHTML='<div class="oc-push-card"><div class="oc-push-demo" aria-hidden="true"><div class="oc-push-n"><span class="oc-push-app">'+IC.cap+'</span><div><b>ORBUNI</b><p>Congratulations! Your offer has arrived.</p></div><small>now</small></div></div>'
  +'<h2>Know the moment it happens</h2><p>Offer letters, payments and messages from '+E(cname())+', on your phone, even when Orbuni is closed.</p>'
  +(ios?'<ol class="oc-push-ios"><li>Tap <b>Share</b> '+IC.share+' in Safari</li><li>Choose <b>Add to Home Screen</b></li><li>Open Orbuni from your Home Screen and turn on notifications</li></ol><button type="button" class="oc-btn gold" data-x>Got it</button>':'<button type="button" class="oc-btn gold" data-on>Turn on notifications</button><button type="button" class="oc-btn ghost" data-x>Not now</button>')+'</div>';
 document.body.appendChild(el);var close=function(){el.classList.remove('on');setTimeout(function(){el.remove()},380)};el.querySelectorAll('[data-x]').forEach(function(b){b.onclick=close});el.addEventListener('click',function(e){if(e.target===el)close()});
 var on=el.querySelector('[data-on]');if(on)on.onclick=async function(){on.disabled=true;on.textContent='Turning on…';var ok=false;try{ok=await window.enablePush()}catch(e){}close();};
 requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on')})});}catch(e){}}
function patchStories(){var l=document.querySelector('#ox .np-links');if(!l||l.dataset.ocs)return;var h=LS.get('oc-story-hist',[]);if(!h.length)return;l.dataset.ocs='1';var b=document.createElement('button');b.onclick=function(){var x=LS.get('oc-story-hist',[])[0];if(x)story({id:x.id,body:x.body,payload:{milestone:x.k}},{replay:1})};b.innerHTML=IC.spark+'<span>Replay my latest milestone</span>'+(IC.chev||'');l.appendChild(b);}
function paidReturn(){try{var q=new URLSearchParams(location.search);if(q.get('whop')!=='paid'||OX.role!=='student')return;var key='paid-'+(q.get('pkg')||'')+'-'+new Date().toDateString();var done=LS.get('oc-stories',{});if(done[key])return;var url=location.pathname+location.hash;history.replaceState(history.state,'',url);setTimeout(function(){storyRaw(STORY_PAID,{id:key},function(){OX.go('library')})},1200);}catch(e){}}
window.OCJ={story:story,paid:function(){storyRaw(STORY_PAID,{id:'demo-paid-'+Date.now()},function(){OX.go('library')})},confetti:confetti,askPush:function(){LS.set('oc-push-ask',0);askPush()},tip:function(k){var s=LS.get('oc-tips',{});delete s[k];LS.set('oc-tips',s);tip(k)},close:closeStory};

/* ===== All portals: photos always win. Some avatar rules (e.g. .oxm-g group faces) set background with !important, which wiped the
   photo that the app writes inline. Re-assert the inline photo with priority so team, partner and student faces always show. */
function pinPhoto(a){var bi=a.style.backgroundImage;if(!bi||bi==='none'||!/url\(/.test(bi))return;if(a.style.getPropertyPriority('background-image')==='important'&&a.dataset.ocbi===bi)return;a.dataset.ocbi=bi;a.style.setProperty('background-image',bi,'important');a.style.setProperty('background-size','cover','important');a.style.setProperty('background-position','center','important');a.style.setProperty('background-repeat','no-repeat','important');}
function pinAll(root){(root||document).querySelectorAll('.ox-av.pic,.oxm-g.pic,[class*="-av"].pic').forEach(pinPhoto);}
var _pinT=null;new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='attributes'){var t=m.target;if(t.classList&&t.classList.contains('pic'))pinPhoto(t);}}clearTimeout(_pinT);_pinT=setTimeout(function(){pinAll();teamTidy();xMore()},60);}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});

/* ===== Team portal (X style): Leads pipeline without boxes-in-boxes.
   Phones/tablets: one row of stage chips (with counts) and a single list that scrolls with the page. Laptop: columns grow with the page (no inner scroll).
   Stat tiles become one clean X-style line; the long intro becomes a one-time tip with a close button. */
function teamTidy(){if(!window.OX||OX.role!=='team')return;var root=document.getElementById('ox');if(!root)return;
 root.querySelectorAll('.ta-board:not([data-oc])').forEach(function(b){b.dataset.oc='1';var cols=[].slice.call(b.querySelectorAll('.ta-col'));if(!cols.length)return;
  var bar=document.createElement('div');bar.className='oc-stages';bar.setAttribute('role','tablist');var pick=0;
  cols.forEach(function(c,i){var h=c.querySelector('h3');var n=h&&h.querySelector('span')?h.querySelector('span').textContent.trim():'0';var t=h?h.childNodes[0].textContent.trim():('Stage '+(i+1));c.dataset.n=n;if(pick===0&&+n>0&&i>0&&!(+cols[0].dataset.n>0))pick=i;
   var bt=document.createElement('button');bt.type='button';bt.setAttribute('role','tab');bt.innerHTML=E(t)+'<em>'+E(n)+'</em>';if(+n===0)bt.classList.add('zero');bt.onclick=function(){sel(i,true)};bar.appendChild(bt);});
  if(!(+cols[0].dataset.n>0)){for(var k=0;k<cols.length;k++){if(+cols[k].dataset.n>0){pick=k;break;}}}
  function sel(i,user){cols.forEach(function(c,k){c.classList.toggle('oc-on',k===i)});[].forEach.call(bar.children,function(x,k){x.setAttribute('aria-selected',k===i);x.classList.toggle('on',k===i)});var on=bar.children[i];if(on&&user)on.scrollIntoView({inline:'center',block:'nearest',behavior:OX.reduced&&OX.reduced()?'auto':'smooth'});try{sessionStorage.setItem('oc-stage',i)}catch(e){}}
  b.parentNode.insertBefore(bar,b);b.classList.add('oc-board');var last=null;try{last=sessionStorage.getItem('oc-stage')}catch(e){}sel(last!=null&&cols[+last]?+last:pick);});
 root.querySelectorAll('.ta-hint:not([data-oc]),.tm-hint:not([data-oc])').forEach(function(h){h.dataset.oc='1';var key='oc-hint-'+((h.textContent||'').trim().slice(0,40));if(LS.get(key,0)){h.remove();return;}var x=document.createElement('button');x.type='button';x.className='oc-hint-x';x.setAttribute('aria-label','Dismiss');x.innerHTML=IC.x;x.onclick=function(){LS.set(key,1);h.classList.add('oc-gone');setTimeout(function(){h.remove()},320)};h.appendChild(x);});}

/* Team "More" as X's side menu: grouped, searchable, plain descriptions (no "classic tool" jargon). Rows keep their own tap action. */
var MORE_G=[['Students','create,projects,askuni,housing,schol'],['Messages','wa,enq,reach'],['Growth','marketing,content,chall,arts'],['Team','partners,jobs,team,ops']];
var MORE_D={create:'Add a student on their behalf',projects:'Placements from lead to arrival',askuni:'Applications the AskUni bot checks',housing:'Residences and who asked for a room',schol:'The 100% scholarship places on the website',wa:'Every WhatsApp conversation',enq:'Messages from the contact form',reach:'Email and WhatsApp to many people',marketing:'Your funnel, videos and groups',content:'Content pieces and ads',chall:'The student cashback programme',arts:'Guides and films on the website',partners:'Agencies asking to work with Orbuni',jobs:'Open roles and applicants',team:'People, access and alerts',ops:'Tools the company pays for'};
var MORE_K={'Create a student':'create','Projects':'projects','WhatsApp inbox':'wa','Challenges':'chall','AskUni pipeline':'askuni','Partner requests':'partners','Enquiries':'enq','Careers':'jobs','Marketing engine':'marketing','Reach':'reach','Content & ads':'content','Housing':'housing','100% scholarship places':'schol','Guides':'arts','The stack':'ops','Team & alerts':'team'};
function xMore(){if(!window.OX||OX.role!=='team')return;var c=document.querySelector('#ox .ox-c');if(!c||c.dataset.ocm)return;var rows=[].slice.call(c.querySelectorAll(':scope > .ox-li'));if(rows.length<8)return;
 var by={};rows.forEach(function(r){var b=r.querySelector('b');var t=b?b.textContent.trim():'';var k=MORE_K[t];if(!k)return;by[k]=r;r.classList.add('oc-more-row');r.removeAttribute('style');var sm=r.querySelector('small');var locked=/Locked/.test(sm?sm.textContent:'');if(locked)r.classList.add('lock');if(sm)sm.textContent=locked?'Ask an owner to open this for you':(MORE_D[k]||'');});
 if(Object.keys(by).length<8)return;c.dataset.ocm='1';var intro=c.querySelector('.ox-sec');if(intro)intro.remove();
 var sr=document.createElement('label');sr.className='oc-more-search';sr.innerHTML=IC.search+'<input type="search" placeholder="Search tools" aria-label="Search tools">';c.insertBefore(sr,c.firstChild);
 var after=sr;MORE_G.forEach(function(g){var h=document.createElement('h2');h.className='oc-more-g';h.textContent=g[0];after.parentNode.insertBefore(h,after.nextSibling);after=h;g[1].split(',').forEach(function(k){var r=by[k];if(!r)return;after.parentNode.insertBefore(r,after.nextSibling);after=r;delete by[k];});});
 Object.keys(by).forEach(function(k){c.appendChild(by[k])});
 var inp=sr.querySelector('input');inp.addEventListener('input',function(){var q=inp.value.trim().toLowerCase();c.querySelectorAll('.oc-more-row').forEach(function(r){r.style.display=!q||r.textContent.toLowerCase().indexOf(q)>-1?'':'none'});c.querySelectorAll('.oc-more-g').forEach(function(h){var n=h.nextElementSibling,any=false;while(n&&!n.classList.contains('oc-more-g')){if(n.style.display!=='none')any=true;n=n.nextElementSibling}h.style.display=any?'':'none'});});}

/* Old tools call a global toast(); in the new app window.toast can be the #toast element. Give them a working one. */
function fixToast(){try{if(typeof window.toast!=='function'&&window.OX&&OX.toast){window.toast=function(m,bad){try{OX.toast(String(m||''),!!bad)}catch(e){}}}}catch(e){}}
fixToast();setTimeout(fixToast,1500);setTimeout(fixToast,5000);
function watch(){var root=document.getElementById('ox');if(!root)return setTimeout(watch,300);patchHome();new MutationObserver(function(){if(document.documentElement.classList.contains('ox-on')){patchHome();patchStage();fixLabels();patchPay();patchChoices();patchJourneyLinks();patchStories();hookOXN();}}).observe(root,{childList:true,subtree:true});}
window.addEventListener('hashchange',function(){setTimeout(fixLabels,250);setTimeout(fixLabels,900);tipRoute()});setTimeout(tipRoute,2500);setTimeout(paidReturn,1500);var _hk=setInterval(function(){if(window.OXN){hookOXN();clearInterval(_hk)}},300);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();