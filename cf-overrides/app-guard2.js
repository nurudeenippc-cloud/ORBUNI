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
/* Orbuni: "Send me a new link" when a student's email is not confirmed yet. */
(function(){if(window.__oxr)return;window.__oxr=1;
var KEY='0x4AAAAAAFNbmzAXnqscu6Df',SURL='https://ytsebzdykfeiiuxbdtvr.supabase.co',PK='sb_publishable_mG66ec2eJvB1MCkfVTI8vA_6b-cZYmG',client=null;
function loadTs(){return new Promise(function(ok,no){if(window.turnstile)return ok();var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=function(){ok()};s.onerror=function(){no(new Error('check script'))};document.head.appendChild(s);setTimeout(function(){window.turnstile?ok():no(new Error('check timeout'))},15000)})}
function token(host){return loadTs().then(function(){return new Promise(function(ok,no){var box=document.createElement('div');box.style.cssText='display:flex;justify-content:center;margin:10px 0';host.appendChild(box);var id=window.turnstile.render(box,{sitekey:KEY,callback:function(t){ok(t);setTimeout(function(){try{window.turnstile.remove(id)}catch(e){}box.remove()},400)},'error-callback':function(){no(new Error('check failed'))}});setTimeout(function(){no(new Error('check timeout'))},30000)})})}
function cl(){if(!client&&window.supabase&&window.supabase.createClient)client=window.supabase.createClient(SURL,PK,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'orb-resend'}});return client}
function enhance(err){if(err.dataset.rs)return;err.dataset.rs='1';
 var card=document.getElementById('acard');var em=card&&card.querySelector('input[type=email]');
 err.textContent='Your email is not confirmed yet. The link we sent may have expired.';
 var b=document.createElement('button');b.type='button';b.className='orb-resend';b.textContent='Send me a new link';
 b.style.cssText='display:block;width:100%;margin:10px 0 0;min-height:46px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;font:inherit;font-weight:650;cursor:pointer';
 err.parentNode.insertBefore(b,err.nextSibling);
 b.addEventListener('click',function(){var e=((em&&em.value)||'').trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){err.textContent='Type the email you signed up with in the box above, then tap Send me a new link.';return}
  b.disabled=true;b.textContent='Sending…';var c=cl();
  (c?token(b.parentNode):Promise.reject(new Error('not ready'))).then(function(t){return c.auth.resend({type:'signup',email:e,options:{captchaToken:t}})}).then(function(r){if(r&&r.error)throw r.error;
   err.textContent='New link sent to '+e+'. Open it within the hour, then come back and sign in. Look in Spam and Promotions too.';b.remove();})
  .catch(function(x){window.__oxrErr=String((x&&x.message)||x);b.disabled=false;b.textContent='Send me a new link';var m=String((x&&x.message)||x);
   err.textContent=/rate|second|too many/i.test(m)?'We just sent one. Wait a minute, then try again.':'We could not send it right now. Message us on WhatsApp (+1 443 448 1577) and we will confirm your account.';});
 });}
function scan(){var c=document.getElementById('acard');if(!c)return;var er=c.querySelector('.err');if(er&&!er.dataset.rs&&/check your inbox and click the link/i.test(er.textContent))enhance(er)}
function watch(){var p=document.getElementById('portal');if(!p)return setTimeout(watch,300);new MutationObserver(scan).observe(p,{childList:true,subtree:true});}
watch();
})();
