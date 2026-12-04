(function(){var r=document.querySelector('.hx');if(!r)return;
var k='all',d='',cards=[].slice.call(r.querySelectorAll('.hx-card')),cnt=r.querySelector('.hx-count b'),empty=r.querySelector('.hx-empty');
function apply(){var n=0;cards.forEach(function(c){var ok=(k==='all'||c.dataset.k===k)&&(!d||c.dataset.d===d);c.hidden=!ok;if(ok){n++;c.style.animation='none';c.offsetWidth;c.style.animation='';}});cnt.textContent=n;empty.hidden=n>0;}
r.querySelectorAll('.hx-seg button').forEach(function(b){b.addEventListener('click',function(){k=b.dataset.k;r.querySelectorAll('.hx-seg button').forEach(function(x){x.setAttribute('aria-selected',x===b)});apply();});});
r.querySelectorAll('.hx-st').forEach(function(b){b.addEventListener('click',function(){d=b.dataset.d;r.querySelectorAll('.hx-st').forEach(function(x){x.classList.toggle('on',x===b)});apply();});});
var h=location.hash.slice(1);if(/^(women|men|mixed)$/.test(h)){var b=r.querySelector('.hx-seg [data-k='+h+']');b&&b.click();}
})();
