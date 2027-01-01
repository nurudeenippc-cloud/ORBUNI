/* ===== What somebody else changes shows here by itself (owner, 24 and 30 Dec 2026: "real time everywhere").
   The database already sends every change of these tables to the people who may read the row. This listens and lets ORBLIVE (student.js) read the open
   page again: quietly, in the same place, never under somebody's fingers, and not for the person's own save (that page is already new).
   Leads are not sent by the database, so the team's lead pages ask one small question every 20 seconds while they are open. ===== */
(function(){if(window.ORBFAR)return;var D=document,CH=null,FOR=null,last=0,tm=0,want=0,down=0,lead,leadT=0,N={got:0,own:0,far:0};
var MINE=['notification_recipients'],TB={team:['applications','documents','student_orders','payout_requests','partners','partner_plans','support_requests','payment_receipts','finance_transactions'],partner:['applications','documents','payout_requests','partner_plans','finance_transactions'],student:['applications','documents','student_orders','payment_receipts']};
/* pages that keep themselves up to date, or show nothing of this */
var NOT=/^(ai|wa|spaces|space|messages|c|settings|find|feed|unis|uni|progs|market|housing|schol|news|notifs|alerts)$/;
function sb(){return window.OX&&OX.sb&&OX.sb()}function me(){try{return (OX.me()||{}).id}catch(e){return null}}
function role(){return OX.role==='team'?'team':OX.role==='partner'?'partner':'student'}
function feed(){return [].some.call(D.querySelectorAll('#ox-col .fx-post'),function(e){var r=e.getBoundingClientRect();return r.width>0&&r.right>0&&r.left<innerWidth})}
/* a search somebody is in the middle of: wait, the answer must not vanish */
function searching(){return [].some.call(D.querySelectorAll('#ox-col input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]),#ox-col textarea'),function(i){return i.getClientRects().length&&(i.value!==i.defaultValue||i===D.activeElement)})}
/* at most once in five seconds, however much arrives */
function ask(){clearTimeout(tm);var w=Math.max(350,5000-(Date.now()-last));if(Date.now()-last>=5000)w=350;tm=setTimeout(function(){if(D.hidden){want=1;return}if(searching()){last=Date.now();return ask()}want=0;last=Date.now();N.far++;ORBLIVE.fresh()},w)}
function got(t,p){N.got++;if(p&&p.eventType==='DELETE'&&role()!=='team')return;if(Date.now()-ORBLIVE.own(t)<4000){N.own++;return}
 var c=D.querySelector('#ox-stack>.om-page:last-child .ox-c'),su=c&&c.__su,who=p&&p.new&&(p.new.profile_id||p.new.student_id);
 if(su&&who&&su!==who){ORBLIVE.under();return}/* another student: the list behind this page is read when they go back */
 if(!su&&NOT.test(OX.cur||'')||!su&&feed()){ORBLIVE.under();return}ask()}
function stop(){if(CH)try{sb().removeChannel(CH)}catch(e){}CH=null;FOR=null}
function start(){if(!window.OX||!OX.el||!window.ORBLIVE||!ORBLIVE.own)return;var id=me();if(!id){if(CH)stop();return}var k=id+role();if(FOR===k)return;stop();FOR=k;lead=undefined;
 try{var c=sb().channel('orb-far-'+Math.random().toString(36).slice(2,8));TB[role()].forEach(function(t){c=c.on('postgres_changes',{event:'*',schema:'public',table:t},function(p){got(t,p)})});
  MINE.forEach(function(t){c=c.on('postgres_changes',{event:'INSERT',schema:'public',table:t,filter:'profile_id=eq.'+id},function(p){got(t,p)})});
  CH=c.subscribe(function(s){if(s==='SUBSCRIBED'){if(down&&Date.now()-down>3000)ask();down=0}else if(!down&&s!=='CLOSED')down=Date.now()})}catch(e){CH=null}}
async function leads(){if(role()!=='team'||D.hidden||!/^(leads|home)$/.test(OX.cur||'')||OX.depth||feed()||Date.now()-leadT<20000)return;leadT=Date.now();
 try{var r=await sb().from('leads').select('updated_at').order('updated_at',{ascending:false,nullsFirst:false}).limit(1);if(r.error)return;var v=((r.data||[])[0]||{}).updated_at||'';if(lead!==undefined&&v!==lead){lead=v;if(Date.now()-ORBLIVE.own('leads')>25000)ask()}lead=v}catch(e){}}
setInterval(function(){start();if(FOR)leads()},1500);start();
D.addEventListener('visibilitychange',function(){if(!D.hidden&&want)ask()});window.addEventListener('online',function(){if(FOR)ask()});
window.ORBFAR={got:got,n:N,tables:TB}})();
/* meetings with a link (meets.js): the button in Space, the room on top of the app */
(function(){var q=document.querySelector('script[src*="live.js"]'),l=document.createElement('script');l.src=(q?q.src:'/assets/claude/x/live.js').replace('live.js','meets.js');l.async=true;document.head.appendChild(l)})();
/* one person, everything they did with us (track.js): for the team */
(function(){var q=document.querySelector('script[src*="live.js"]'),l=document.createElement('script');l.src=(q?q.src:'/assets/claude/x/live.js').replace('live.js','track.js');l.async=true;document.head.appendChild(l)})();
