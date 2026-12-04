(function(){if(window.__hx)return;window.__hx=1;
var S={k:'all',d:''};
function root(){return document.querySelector('.hx')}
function apply(){var r=root();if(!r)return;var n=0;
 r.querySelectorAll('.hx-card').forEach(function(c){var ok=(S.k==='all'||c.getAttribute('data-k')===S.k)&&(!S.d||c.getAttribute('data-d')===S.d);c.hidden=!ok;if(ok)n++;});
 r.querySelectorAll('.hx-seg button').forEach(function(x){x.setAttribute('aria-selected',x.getAttribute('data-k')===S.k?'true':'false')});
 r.querySelectorAll('.hx-st').forEach(function(x){x.classList.toggle('on',(x.getAttribute('data-d')||'')===S.d)});
 var c=r.querySelector('.hx-count b');if(c)c.textContent=n;var e=r.querySelector('.hx-empty');if(e)e.hidden=n>0;}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('.hx-seg button,.hx-st');if(!b||!root()||!root().contains(b))return;
 if(b.classList.contains('hx-st'))S.d=b.getAttribute('data-d')||'';else S.k=b.getAttribute('data-k');apply();
 if(b.classList.contains('hx-st')){var g=root().querySelector('.hx-seg');g&&g.scrollIntoView({behavior:'smooth',block:'start'});}},true);
document.addEventListener('error',function(ev){var i=ev.target;if(i&&i.tagName==='IMG'&&i.closest&&i.closest('.hx')&&!i.dataset.fb){i.dataset.fb=1;i.src=/-800\.webp$/.test(i.src)?i.src.replace('-800.webp','.jpg'):'/photos/housing-real/room-01.jpg';}},true);
var h=location.hash.slice(1);if(/^(women|men|mixed)$/.test(h))S.k=h;
if(document.readyState!=='loading')apply();else document.addEventListener('DOMContentLoaded',apply);
})();
