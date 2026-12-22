/* /partners/: the wallet opens when you reach it, leans towards your finger or mouse, and its card turns over; four views take turns until you choose one */
(function(){"use strict";var D=document,w=D.querySelector('.pw'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(w){var s=w.querySelector('.pw-in'),c=w.querySelector('.c1'),f=w.querySelector('.pf');
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){w.classList.toggle('open',e[0].isIntersecting)},{threshold:.35}).observe(w);else w.classList.add('open');
  c.addEventListener('click',function(){w.classList.toggle('flip');try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}});
  function lean(x,y){if(calm)return;s.style.setProperty('--ry',(x*26)+'deg');s.style.setProperty('--rx',(-y*18+4)+'deg');f.style.setProperty('--sh',(x*70)+'%')}
  w.addEventListener('pointermove',function(e){var r=w.getBoundingClientRect();lean((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)});w.addEventListener('pointerleave',function(){s.style.removeProperty('--ry');s.style.removeProperty('--rx')});
  if(!calm&&matchMedia('(hover:none)').matches){var t=0;addEventListener('scroll',function(){if(t)return;t=requestAnimationFrame(function(){t=0;var r=w.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var k=(r.top+r.height/2)/innerHeight-.5;lean(-k*.9-.1,k*.8)})},{passive:true})}}
 var T=[].slice.call(D.querySelectorAll('.pt button')),P=[].slice.call(D.querySelectorAll('.ps .pn')),i=0,iv=0,seen=false;
 function show(n){i=n;T.forEach(function(b,k){b.setAttribute('aria-selected',k===n);b.tabIndex=k===n?0:-1});P.forEach(function(p,k){p.hidden=k!==n;p.classList.toggle('on',k===n)})}
 if(!T.length)return;T.forEach(function(b,k){b.addEventListener('click',function(){clearInterval(iv);iv=-1;show(k)});b.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;clearInterval(iv);iv=-1;var n=(k+d+T.length)%T.length;show(n);T[n].focus()})});show(0);
 if(!calm&&'IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(iv===-1)return;clearInterval(iv);iv=seen?setInterval(function(){show((i+1)%T.length)},5200):0},{threshold:.4}).observe(D.querySelector('.ps'))})();
