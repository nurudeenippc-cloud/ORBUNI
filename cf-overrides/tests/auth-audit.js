(async function(){
var W=function(t){return new Promise(function(r){setTimeout(r,t)})};
var n=0;while(typeof openPortal!=='function'&&n<40){await W(250);n++}
await W(800);
var out={vw:innerWidth,ua:navigator.userAgent.slice(0,40),screens:{},dead:[],small:[],offscreen:[],overflow:[],external:[],errors:[]};
window.addEventListener('error',function(e){out.errors.push(String(e.message).slice(0,120))});
window.open=function(u){(out.opened=out.opened||[]).push(String(u));return null};
var scrs=window.__SCR||['roles','student-in','student-up','partner-in','partner-up','team-in','team-link'];
function card(){return document.getElementById('acard')||document.getElementById('auth')}
function vis(e){var r=e.getBoundingClientRect();var cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'}
function label(e){return ((e.innerText||e.value||e.placeholder||e.getAttribute('aria-label')||e.title||e.name||'')+'').replace(/\s+/g,' ').trim().slice(0,40)}
function snap(){var c=card();var errs=[].map.call(document.querySelectorAll('#portal .err,#portal [role=alert],#portal .msg,#portal .toast,.toast'),function(x){return x.innerText}).join('|');return (c?c.getAttribute('data-screen')+'#'+c.innerHTML.length:'')+'#'+location.hash+'#'+errs+'#'+document.querySelectorAll('#portal input[type=text]').length+'#'+(document.querySelector('.toast.on,.toast.show')?1:0)}
for(var si=0;si<scrs.length;si++){var s=scrs[si];
  try{openPortal(s)}catch(e){out.screens[s]={err:String(e)};continue}
  await W(800);
  var c=card();
  var els=[].filter.call(c.querySelectorAll('button,a,[role=button],input,select,textarea,[onclick]'),vis);
  var list=els.map(function(e){var r=e.getBoundingClientRect();return {t:label(e),tag:e.tagName,type:e.type||'',h:Math.round(r.height),w:Math.round(r.width)}});
  out.screens[s]={attr:c.getAttribute('data-screen'),count:list.length,items:list.map(function(x){return x.tag[0]+':'+x.t+(x.type&&x.tag=='INPUT'?'('+x.type+')':'')})};
  if(document.documentElement.scrollWidth>innerWidth+1)out.overflow.push(s+':'+document.documentElement.scrollWidth);
  els.forEach(function(e){var r=e.getBoundingClientRect();if(r.right>innerWidth+1||r.left<-1)out.offscreen.push(s+':'+label(e));if((e.tagName==='BUTTON'||e.tagName==='A')&&r.height<36&&label(e))out.small.push(s+':'+label(e)+' '+Math.round(r.width)+'x'+Math.round(r.height))});
  var btns=els.filter(function(e){return e.tagName==='BUTTON'||e.tagName==='A'||e.getAttribute('role')==='button'});
  for(var bi=0;bi<btns.length;bi++){
    openPortal(s);await W(350);
    var c2=card();var cands=[].filter.call(c2.querySelectorAll('button,a,[role=button],[onclick]'),vis).filter(function(e){return e.tagName==='BUTTON'||e.tagName==='A'||e.getAttribute('role')==='button'});
    var b=cands[bi];if(!b)continue;var L=label(b);
    var href=b.getAttribute('href')||'';var oc=(b.getAttribute('onclick')||'');
    if(/google|apple|facebook|oauth/i.test(L+oc)){out.external.push(s+':'+L+' (sign-in provider, not clicked)');continue}
    if(href&&!/^#|^javascript/.test(href)){var abs=new URL(href,location.href);if(abs.origin!==location.origin){out.external.push(s+':'+L+' -> '+abs.href.slice(0,60));continue}
      try{var rr=await fetch(abs.href,{method:'GET'});if(!rr.ok)out.dead.push(s+':'+L+' -> '+href+' '+rr.status)}catch(e){out.dead.push(s+':'+L+' fetch err')}continue}
    var before=snap(),bh=location.href;
    try{b.click()}catch(e){out.errors.push(s+':'+L+':'+e)}
    await W(550);
    var after=snap();
    if(location.href.split('#')[0]!==bh.split('#')[0]){out.dead.push(s+':'+L+' NAVIGATED to '+location.href);break}
    if(before===after&&L)out.dead.push(s+':'+L+' (no visible change)');
  }
}
var p=document.createElement('pre');p.id='auditres';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
