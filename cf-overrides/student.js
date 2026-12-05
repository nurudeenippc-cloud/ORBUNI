/* Orbuni student portal, Home: sharp hero photos, "From ORBUNI" news feed, calmer motion. Data: feed_posts / feed_likes, as the classic feed. */
(function(){if(window.__ocs)return;window.__ocs=1;
var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var UN=function(id,w){return 'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w='+w+'&q=78'};
var PH={galata:['photo-1726808260756-ec1d4eceaf71','Galata Tower above Istanbul rooftops'],grad:['photo-1624727828618-ee42ef2ec5cf','A graduate throwing a cap in the air'],campus:['photo-1741528803192-5cb5412faa19','Students walking across a university campus'],bosphorus:['photo-1608677662924-8b83590f474e','The Bosphorus Bridge in Istanbul at night']};
function hq(k,eager){var p=PH[k];return '<img class="oc-hq" src="'+UN(p[0],1200)+'" srcset="'+UN(p[0],800)+' 800w, '+UN(p[0],1200)+' 1200w, '+UN(p[0],1800)+' 1800w" sizes="100vw" alt="'+E(p[1])+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';}
var CUR=[{k:'Scholarships',t:'Up to 100% off tuition',meta:['Places at partner universities','Ask your counsellor'],ph:'grad',btn:'See scholarships',go:"OCS.rail('Scholarships')"},
 {k:'Universities',t:'Find your university',meta:['Türkiye','Northern Cyprus','Germany'],ph:'campus',btn:'Explore',go:"OX.go('unis')"},
 {k:'Student housing',t:'A real room, before you fly',meta:['Women','Men','Mixed'],ph:'bosphorus',btn:'See housing',go:"location.href='/housing/'"}];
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
 if(duo&&duo.parentNode)duo.parentNode.insertBefore(sec,duo.nextSibling);else box.appendChild(sec);paintNews(box);}
var KMAP={certificate:'Certificate',passport_photo:'Passport photo',profile_photo:'Profile photo',english_test:'English test',birth_certificate:'Birth certificate',other:'Other document',offer_letter:'Offer letter',acceptance_letter:'Acceptance letter',visa_document:'Visa document',payment_receipt:'Payment receipt',transcript:'Transcript',passport:'Passport'};
function fixLabels(){var r=document.getElementById('ox');if(!r)return;r.querySelectorAll('b,h3,strong,.np-doc b').forEach(function(el){if(el.children.length)return;var t=(el.textContent||'').trim();if(KMAP[t]&&t!==KMAP[t])el.textContent=KMAP[t];});}
function patchStage(){var st=document.querySelector('#ox .np-stage');if(!st||st.dataset.oc)return;st.dataset.oc='1';var ph=st.querySelector('.np-ph');if(!ph)return;
 var meta=(st.querySelector('.np-meta')||{}).textContent||'';var key=(!meta||/istanbul/i.test(meta))?'galata':'campus';ph.innerHTML=hq(key,true);
 var cr=st.querySelector('.np-credit');if(cr)cr.remove();}
function watch(){var root=document.getElementById('ox');if(!root)return setTimeout(watch,300);patchHome();new MutationObserver(function(){if(document.documentElement.classList.contains('ox-on')){patchHome();patchStage();fixLabels();}}).observe(root,{childList:true,subtree:true});}
window.addEventListener('hashchange',function(){setTimeout(fixLabels,250);setTimeout(fixLabels,900)});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();
