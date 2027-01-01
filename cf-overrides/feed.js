/* The feed is there at once and moves, like X (owner, 1 Jan 2027: "it doesn't feel instant, it doesn't feel moving").
   student.js draws the posts; this file remembers them. A tab opens with the posts it had, at the place the person left, and only then asks for news.
   The first posts also stay for the next opening: in the installed app on the phone, in a browser only until the tab is closed. Signing out clears them.
   New posts arrive by themselves (the database says so); at the top after a pull they slide in, otherwise a small button with faces shows and nothing jumps. */
(function(){if(window.ORBFEED)return;var D=document,W=window,A=null,FX=null,mem={},cur=null,wait=[],busy=false,CH=null,CHU=null,T=0,RK='orb-fx-r',RT={},KEEP=12,OLD=6e5;
function uid(){try{return (OX.me()||{}).id||''}catch(e){return ''}}
function box(){try{return W.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches?localStorage:sessionStorage}catch(e){return null}}
function key(t){return 'orb-fx-'+uid()+'-'+t}
function wipe(all){mem={};wait=[];[['localStorage'],['sessionStorage']].forEach(function(n){try{var s=W[n[0]];Object.keys(s).forEach(function(k){if(/^orb-fx-/.test(k)&&k!==RK&&(all||k.indexOf('orb-fx-'+uid()+'-')))s.removeItem(k)})}catch(e){}})}
try{RT=JSON.parse(localStorage.getItem(RK)||'{}')||{}}catch(e){RT={}}
function sc(){var p=cur&&cur.pane.closest('.om-page');return p&&p.scrollHeight>p.clientHeight+4?p:null}
function y(){var s=sc();return s?s.scrollTop:(W.scrollY||0)}
function to(v,smooth){(sc()||W).scrollTo({top:v,behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'})}
function on(){return !!(cur&&cur.pane.isConnected&&cur.tab===FX.tab&&list()&&cur.pane.getClientRects().length)}
function list(){return cur.pane.querySelector('.fx-list')}
/* one picture alone: its shape is known from the last time, so the text under it never moves */
function dims(l){[].forEach.call(l.querySelectorAll('.fx-media.n1 :is(img,video):not([data-r])'),function(m){m.dataset.r=1;var k=(m.getAttribute('src')||'').split('?')[0].slice(-90),r=RT[k],v=m.tagName==='VIDEO';if(r)m.style.aspectRatio=r;else if(!v)m.style.aspectRatio='4/3';
  function know(){var w=m.naturalWidth||m.videoWidth,h=m.naturalHeight||m.videoHeight;if(!w||!h)return;r=w+'/'+h;m.style.aspectRatio=r;if(RT[k]===r)return;RT[k]=r;var ks=Object.keys(RT);if(ks.length>80)delete RT[ks[0]];try{localStorage.setItem(RK,JSON.stringify(RT))}catch(e){}}
  if(v?m.videoWidth:m.complete&&m.naturalWidth)know();else m.addEventListener(v?'loadedmetadata':'load',know,{once:true})});
 [].slice.call(l.querySelectorAll('.fx-media img[loading=lazy]'),0,4).forEach(function(i){i.loading='eager'})}
function dress(){var l=list();A.watch(l);A.vids(l);dims(l)}
function html(ps){var h='';ps.forEach(function(p,i){if(FX.tab==='foryou'&&p.seen&&i&&!ps[i-1].seen)h+=A.caught();h+=A.card(p,0)});return h}
function bone(pic){return '<div class="fx-bn"><i></i><div><b></b><p></p><p></p><p></p>'+(pic?'<u></u>':'')+'</div></div>'}
function save(){if(!cur||cur.tab!==FX.tab)return;FX.posts.forEach(function(p){if(!FX.newest||p.created_at>FX.newest)FX.newest=p.created_at});
 mem[cur.tab]={posts:FX.posts.slice(),off:FX.off,done:FX.done,newest:FX.newest,y:cur.y||0,t:Date.now()};
 if(/^group:/.test(cur.tab)||!uid())return;try{box().setItem(key(cur.tab),JSON.stringify({p:FX.posts.slice(0,KEEP),d:FX.done&&FX.posts.length<=KEEP,t:Date.now()}))}catch(e){}}
function stored(t){if(!uid()||/^group:/.test(t))return null;try{var x=JSON.parse(box().getItem(key(t))||'null');if(!x||!x.p||!x.p.length||Date.now()-x.t>6048e5)return null;return {posts:x.p,off:x.p.length,done:x.d,y:0,t:x.t}}catch(e){return null}}
function open(pane){if(!A)return false;if(CHU&&CHU!==uid())wipe(true);live();var t=FX.tab,m=mem[t],s=m||stored(t);cur={pane:pane,tab:t,y:0};wait=[];hook(pane);
 if(!s||!s.posts.length){list().innerHTML='<div class="fx-sk" aria-hidden="true">'+bone()+bone(1)+bone()+'</div>';return false}
 FX.posts=s.posts.slice();FX.off=s.off;FX.done=!!s.done;FX.newest=null;FX.run=(FX.run||0)+1;FX.busy=false;var l=list();l.innerHTML=html(FX.posts)+(FX.done?A.end():'');dress();save();
 var v=m&&Date.now()-m.t<OLD?s.y:0;cur.y=v;mem[t].y=v;if(v>0){to(v);requestAnimationFrame(function(){if(on()){to(v);cur.y=v}})}
 look(v<40);return true}
function hook(pane){if(pane.__fd)return;pane.__fd=1;function s(){if(on()){cur.y=y();if(mem[cur.tab])mem[cur.tab].y=cur.y}}var p=pane.closest('.om-page');if(p)p.addEventListener('scroll',s,{passive:true})}
W.addEventListener('scroll',function(){if(FX&&on()){cur.y=y();if(mem[cur.tab])mem[cur.tab].y=cur.y}},{passive:true});
/* what changed on posts that are already here: numbers, hearts, the time */
function patch(p,q){var a=list().querySelector('.fx-post[data-id="'+CSS.escape(p.id)+'"]');[['comment_count','reply'],['repost_count','repost'],['like_count','like'],['view_count','vw']].forEach(function(x){var v=q[x[0]]||0;if(x[1]==='vw'&&v<(p.view_count||0))v=p.view_count;if((p[x[0]]||0)===v)return;p[x[0]]=v;if(!a)return;var s=a.querySelector(x[1]==='vw'?'.fx-a.vw span':'[data-a='+x[1]+'] span');if(!s)return;s.textContent=A.num(v);s.classList.remove('fx-rl');void s.offsetWidth;s.classList.add('fx-rl')});
 [['liked','like'],['reposted','repost']].forEach(function(x){if(!!p[x[0]]===!!q[x[0]])return;p[x[0]]=q[x[0]];var b=a&&a.querySelector('[data-a='+x[1]+']');if(b)b.classList.toggle('on',!!q[x[0]])});
 if(a){var w=a.querySelector('.fx-who>span'),n=(p.author_title||A.handle(p.author_name))+' · '+A.ago(p.created_at);if(w&&w.textContent!==n)w.textContent=n}}
function put(rows,smooth){if(!rows.length)return;var l=list(),e=l.querySelector('.fx-empty,.fx-sk'),h0;if(e)e.remove();h0=l.scrollHeight;var ids={};FX.posts.forEach(function(p){ids[p.id]=1});rows=rows.filter(function(p){return !ids[p.id]});if(!rows.length)return;
 FX.posts=rows.concat(FX.posts);FX.off+=rows.length;l.insertAdjacentHTML('afterbegin',rows.map(function(p){return A.card(p,0)}).join(''));dress();var h=l.scrollHeight-h0;
 if(smooth&&l.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)l.animate([{transform:'translateY(-'+Math.min(h,innerHeight)+'px)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.32,.72,0,1)'});save()}
function pill(){var b=cur.pane.querySelector('.fx-new');if(!b)return;if(!wait.length){b.classList.remove('on');return}var s={},f=wait.filter(function(p){if(s[p.author_name])return false;s[p.author_name]=1;return true}).slice(0,3),t=wait.length+' new post'+(wait.length>1?'s':'');if(b.dataset.n===t&&b.classList.contains('on'))return;b.dataset.n=t;var g=cur.pane.parentNode.querySelector('.fx-tabs');b.style.top=Math.round((g?g.offsetHeight+(parseFloat(getComputedStyle(g).top)||0):58)+10)+'px';b.innerHTML=A.up+f.map(function(p){return A.av(p)}).join('')+'<span>'+t+'</span>';b.classList.add('on')}
/* ask for the first page. now = the person is at the top and asked for it: put new posts in; otherwise the button */
async function look(now){if(!A||!on()||D.hidden||busy||FX.busy)return;busy=true;var t=cur.tab,p=cur.pane;
 try{var r=await A.ask(t,0,8);if(r.error||!on()||cur.pane!==p||cur.tab!==t)return;var rows=r.data||[],ids={},got={},me=uid();FX.posts.forEach(function(x){ids[x.id]=x});rows.forEach(function(q){got[q.id]=1;if(ids[q.id])patch(ids[q.id],q)});
  if(t!=='foryou'){var low=rows.length?rows[rows.length-1].created_at:'';FX.posts=FX.posts.filter(function(x){if(got[x.id]||rows.length===8&&x.created_at<low)return true;var a=list().querySelector('.fx-post[data-id="'+CSS.escape(x.id)+'"]');if(a)a.remove();FX.off=Math.max(0,FX.off-1);return false})}
  var nw=rows.filter(function(q){return !ids[q.id]&&(t!=='foryou'||!FX.newest||q.created_at>FX.newest)});var mine=nw.length&&nw.every(function(q){return q.author_id===me});
  if(now&&cur.y<40||mine){wait=[];pill();put(nw,true);if(mine)to(0)}else{wait=nw;pill()}save()}catch(e){}finally{busy=false}}
function top(){var v=y();if(v>1600)to(1200);var w=wait;wait=[];pill();put(w,v<40);to(0,true)}
/* the database tells everybody who may read it that there is a new post */
function live(){var u=uid();if(!u||CHU===u&&CH)return;try{var s=OX.sb();if(CH)s.removeChannel(CH);CHU=u;CH=s.channel('orb-feed-'+u).on('postgres_changes',{event:'INSERT',schema:'public',table:'feed_posts'},function(){clearTimeout(T);T=setTimeout(function(){look(false)},500+Math.random()*1500)}).subscribe();
  s.auth.onAuthStateChange(function(ev){if(ev==='SIGNED_OUT'){wipe(true);try{s.removeChannel(CH)}catch(e){}CH=null;CHU=null}})}catch(e){}}
D.addEventListener('visibilitychange',function(){if(!D.hidden&&A)setTimeout(function(){look(false)},400)});
setInterval(function(){if(A)look(false)},25000);
W.ORBFEED={use:function(a){A=a;FX=a.FX},open:open,saved:function(){if(cur&&on()){dims(list());save()}},look:look,top:top,wipe:wipe}})();
