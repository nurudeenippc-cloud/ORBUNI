/* Reference copy of the __team block appended to the live orbuni-edge worker (9 Dec 2026).
   Adds the newer team members to the public pages without touching orbuni-site's files:
   - /team/   "Real names. Real faces."  (.team.rail, cards .tm)
   - /about/  "The people"               (.v6ppl, cards .v6p)
   - /        the "ORBUNI team" card's photo rotation (after Lenns' photo)
   Photos live in cf-overrides/img/team/ and are served from /assets/claude/x/img/team/ (the worker's allow-list
   was widened from img/groups/*.png to img/(groups|team)/*.(png|webp)). The export becomes
   __wa(await __facts(__team(__csp(res),u),u)). To add someone: add a line to __TEAM and a photo. */
const __TEAM=[
 {n:'Ibrahim Kadeer',r:'Operations Manager',p:'ibrahim-kadeer.webp'},
 {n:'Hafsat Aliyu Abdulkareem',r:'Media Intern',p:'hafsat-aliyu-abdulkareem.webp'}];
function __tImg(m){return '/assets/claude/x/img/team/'+m.p+'?v='+XC.slice(0,8)}
function __tEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function __team(res,u){try{const ct=res.headers.get('content-type')||'';if(res.status!==200||!/text\/html/i.test(ct))return res;
 const p=u.pathname;
 if(p==='/team/'||p==='/team'){return new HTMLRewriter().on('div.team.rail',{element(e){e.append(__TEAM.map((m,i)=>'<div class="tm rv in" style="--rv: '+(3+i)+';"><img width="760" height="950" loading="lazy" decoding="async" src="'+__tImg(m)+'" style="object-position:50% 20%" alt="'+__tEsc(m.n)+'"><div><b>'+__tEsc(m.n)+'</b><small>'+__tEsc(m.r)+'</small></div></div>').join(''),{html:true})}}).transform(res)}
 if(p==='/about/'||p==='/about'){return new HTMLRewriter().on('div.v6ppl',{element(e){e.append(__TEAM.map(m=>'<div class="v6p rv in"><img decoding="async" width="760" height="950" src="'+__tImg(m)+'" alt="'+__tEsc(m.n)+'" loading="lazy"><b>'+__tEsc(m.n)+'</b><span>'+__tEsc(m.r)+'</span></div>').join(''),{html:true})}}).transform(res)}
 if(p==='/'){return new HTMLRewriter().on('div.world div.im img[src*="lenns-1-800"]',{element(e){e.after(__TEAM.map(m=>'<img width="800" height="1000" loading="lazy" decoding="async" src="'+__tImg(m)+'" style="object-position:50% 20%" alt="">').join(''),{html:true})}}).transform(res)}
 return res}catch(e){return res}}
