/* Orbuni: never leave visitors on the old /app/ homepage. The old page code stays in the file; this only redirects. */
(function(){if(window.__oxg)return;window.__oxg=1;
var LEGAL={terms:'/terms/',privacy:'/privacy/',legal:'/privacy/',agreement:'/agreement/'};
var SKIP=/[?&](classic|payment|payment_id|receipt_id|whop|paystack|reference|trxref|reset|token_hash|code|error|error_description)=/;
function check(){try{
 if(SKIP.test(location.search))return;
 var h=(location.hash||'').slice(1);
 if(LEGAL[h]){location.replace(LEGAL[h]);return;}
 var p=document.getElementById('portal');if(p&&p.classList.contains('on'))return;
 var pg=document.querySelector('.page.on');
 if(!pg||pg.id==='pg-home')location.replace('/');
}catch(e){}}
function later(){setTimeout(check,400)}
window.addEventListener('popstate',later);window.addEventListener('hashchange',later);
function watch(){var p=document.getElementById('portal');if(!p)return setTimeout(watch,200);new MutationObserver(later).observe(p,{attributes:true,attributeFilter:['class']});}
watch();
var h0=(location.hash||'').slice(1);if(LEGAL[h0]&&!SKIP.test(location.search))location.replace(LEGAL[h0]);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#portal > .exit');if(b){e.preventDefault();e.stopImmediatePropagation();location.href='/';}},true);
})();
