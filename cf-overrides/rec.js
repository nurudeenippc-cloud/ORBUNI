/* Recording a meeting (owner, 1 Jan 2027: "we should record the whole time ... we're going to get the full recording of the entire meeting").
   Loaded by meet.js only when the host records. The host's computer draws what the meeting shows (the shared screen and the faces) and mixes everybody's sound into one film.
   Every few seconds the newest piece is written to this browser's own storage, so a closed window or a crash loses seconds, not the meeting. Nothing leaves the computer:
   the film is saved there as a file. Everybody in the meeting sees that it is recorded (server: meet-room "rec"). Also used by the portal to list what is saved here (ORBREC.list). */
(function(){
"use strict";
if(window.ORBREC)return;var D=document,W=1280,H=720,FPS=12;
/* ---- storage ---- */
var DB=null;function db(){return DB=DB||new Promise(function(ok,no){var q=indexedDB.open("orb-rec",1);q.onupgradeneeded=function(){q.result.createObjectStore("m",{keyPath:"id"});q.result.createObjectStore("c")};q.onsuccess=function(){ok(q.result)};q.onerror=function(){DB=null;no(q.error)}})}
function tx(s,mode,f){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction(s,mode),r=f(t.objectStore(s));t.oncomplete=function(){ok(r&&r.result)};t.onerror=t.onabort=function(){no(t.error||new Error("db"))}})})}
function pad(n){return("000000"+n).slice(-6)}function range(id){return IDBKeyRange.bound(id+"/",id+"/~")}
function list(who){return tx("m","readonly",function(s){return s.getAll()}).then(function(l){return l.filter(function(m){return m.n>0&&(!who||m.who===who)}).sort(function(a,b){return b.at-a.at})},function(){return[]})}
function file(m){return tx("c","readonly",function(s){return s.getAll(range(m.id))}).then(function(p){return new Blob(p||[],{type:String(m.mime).split(";")[0]})})}
function del(id){return tx("c","readwrite",function(s){s.delete(range(id))}).then(function(){return tx("m","readwrite",function(s){s.delete(id)})})}
function name(m){var d=new Date(m.at),z=function(n){return("0"+n).slice(-2)};return(String(m.title||"Meeting").replace(/[^\p{L}\p{N} _-]+/gu," ").trim().slice(0,60)||"Meeting")+" "+d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())+" "+z(d.getHours())+"."+z(d.getMinutes())+(/mp4/.test(m.mime)?".mp4":".webm")}
function save(m){return file(m).then(function(b){var a=D.createElement("a"),u=URL.createObjectURL(b);a.href=u;a.download=name(m);D.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},600000);return b})}
/* ---- recording ---- */
var S=null;
function can(){return!!(window.MediaRecorder&&window.indexedDB&&window.Worker&&HTMLCanvasElement.prototype.captureStream)}
function mime(){return["video/mp4;codecs=avc1.42E01F,mp4a.40.2","video/webm;codecs=vp8,opus","video/webm"].filter(function(t){try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})}
async function start(M,who){if(S)return S.meta;if(!can())throw new Error("no");var ax=M.ax();if(!ax)throw new Error("sound");try{await ax.resume()}catch(e){}
 var c=D.createElement("canvas");c.width=W;c.height=H;var s=S={M:M,c:c,x:c.getContext("2d",{alpha:false}),v:{},a:{},n:0,bytes:0,q:Promise.resolve(),ax:ax,dest:ax.createMediaStreamDestination(),t0:performance.now(),meta:{id:"r"+Date.now().toString(36),code:M.code,title:M.r().title||"Meeting",at:Date.now(),who:who||"",mime:"",n:0,bytes:0,ms:0}};
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 /* a silent note keeps the sound line alive when nobody speaks */
 s.hum=ax.createConstantSource();s.hum.offset.value=0;s.hum.connect(s.dest);s.hum.start();
 if(window.MediaStreamTrackGenerator){try{s.gen=new MediaStreamTrackGenerator({kind:"video"});s.w=s.gen.writable.getWriter();s.pic=s.gen}catch(e){s.gen=null}}
 if(!s.pic)s.pic=c.captureStream(FPS).getVideoTracks()[0];
 mix(s);paint(s);s.clock=new Worker("/assets/claude/x/rec-tick.js");s.clock.onmessage=function(){if(S!==s)return;s.k=(s.k||0)+1;if(s.k%6===0)try{mix(s)}catch(e){}try{paint(s)}catch(e){}};s.clock.postMessage(Math.round(1000/FPS));
 var types=mime();try{await begin(s,types)}catch(e){await halt(s);S=null;throw e}
 addEventListener("beforeunload",stay);return s.meta}
function stay(e){if(S){e.preventDefault();e.returnValue=""}}
async function begin(s,types){if(!types.length)throw new Error("type");var t=types[0],r=new MediaRecorder(new MediaStream([s.pic,s.dest.stream.getAudioTracks()[0]]),{mimeType:t,videoBitsPerSecond:750000,audioBitsPerSecond:64000});s.r=r;s.meta.mime=t;
 await tx("m","readwrite",function(o){o.put(s.meta)});
 r.ondataavailable=function(e){if(s.r!==r||!e.data||!e.data.size)return;var k=s.meta.id+"/"+pad(s.n++),b=e.data;s.bytes+=b.size;s.q=s.q.then(function(){return tx("c","readwrite",function(o){o.put(b,k)})}).then(function(){s.meta.n=s.n;s.meta.bytes=s.bytes;s.meta.ms=Date.now()-s.meta.at;return tx("m","readwrite",function(o){o.put(s.meta)})}).catch(function(e){console.warn("rec",e&&e.name);if(!s.full){s.full=1;s.M.full&&s.M.full()}})};
 r.onerror=function(e){console.warn("rec",e.error&&e.error.name)};r.start(4000);
 /* a kind of film this computer promises but does not deliver: take the next one */
 setTimeout(function(){if(S===s&&s.r===r&&!s.n&&types.length>1){s.r=null;try{r.stop()}catch(e){}begin(s,types.slice(1)).catch(function(){})}},13000)}
function halt(s){unline(s);removeEventListener("beforeunload",stay);try{s.clock&&s.clock.terminate()}catch(e){}Object.keys(s.a).forEach(function(k){try{s.a[k].disconnect()}catch(e){}});try{s.hum.stop()}catch(e){}Object.keys(s.v).forEach(function(k){s.v[k].srcObject=null});try{s.w&&s.w.close().catch(function(){})}catch(e){}try{s.pic.stop()}catch(e){}return s.q}
/* gives back what was recorded. Everything is written before it answers */
function stop(){var s=S;if(!s)return Promise.resolve(null);if(s.end)return s.end;return s.end=new Promise(function(ok){var r=s.r,d=0;function go(){if(d)return;d=1;s.q.then(function(){return halt(s)}).then(function(){s.meta.end=Date.now();s.meta.ms=s.meta.end-s.meta.at;return tx("m","readwrite",function(o){o.put(s.meta)})}).catch(function(){}).then(function(){if(S===s)S=null;ok(s.meta.n?s.meta:null)})}
 if(!r||r.state==="inactive")return go();r.onstop=function(){setTimeout(go,30)};try{r.stop()}catch(e){go()}setTimeout(go,8000)})}
/* everybody's sound: my microphone, each person, the shared film */
function mix(s){var M=s.M,R=M.r(),w={};function add(t){if(t&&t.readyState==="live")w[t.id]=t}add(M.a());add(R.scu);Object.keys(R.subs).forEach(function(k){var q=R.subs[k];if(q.name==="mic"||q.name==="sound")add(R.trk[q.mid])});
 Object.keys(s.a).forEach(function(k){if(!w[k]){try{s.a[k].disconnect()}catch(e){}delete s.a[k]}});Object.keys(w).forEach(function(k){if(!s.a[k]){var n=s.ax.createMediaStreamSource(new MediaStream([w[k]]));n.connect(s.dest);s.a[k]=n}});if(s.ax.state!=="running")s.ax.resume().catch(function(){})}
function film(s,t){if(!t||t.readyState!=="live")return null;var v=s.v[t.id];if(!v){v=s.v[t.id]=D.createElement("video");v.muted=true;v.playsInline=true;v.autoplay=true;v.srcObject=new MediaStream([t]);v.play().catch(function(){})}v.u=s.k||0;return v.videoWidth?v:null}
/* the shared screen while the meeting stands behind another window: taken straight from the line, because a hidden page may stop its films */
function line(s,t){if(!t||t.readyState!=="live"||!window.MediaStreamTrackProcessor)return film(s,t);var l=s.l;if(!l||l.t!==t){unline(s);l=s.l={t:t,f:null};try{l.r=new MediaStreamTrackProcessor({track:t,maxBufferSize:1}).readable.getReader()}catch(e){s.l=null;return film(s,t)}(async function(){for(;;){var x=await l.r.read();if(x.done)break;if(s.l!==l){x.value.close();break}if(l.f)l.f.close();l.f=x.value}})().catch(function(){})}return l.f||film(s,t)}
function unline(s){var l=s.l;if(!l)return;s.l=null;try{l.r.cancel().catch(function(){})}catch(e){}try{l.f&&l.f.close()}catch(e){}}
var COL=["#2f5d8a","#7a3b52","#2f6f57","#7a5a2b","#4b4a86","#2b6a7a","#80402f","#5a3b7a"];
function box(s,p,x,y,w,h,big){var c=s.x,r=big?0:10;c.save();c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.clip();c.fillStyle="#16181c";c.fillRect(x,y,w,h);var v=p.v,vw=v&&(v.videoWidth||v.displayWidth),vh=v&&(v.videoHeight||v.displayHeight);
 if(v){var z=big?Math.min(w/vw,h/vh):Math.max(w/vw,h/vh),a=vw*z,b=vh*z;if(big){c.fillStyle="#000";c.fillRect(x,y,w,h)}c.drawImage(v,x+(w-a)/2,y+(h-b)/2,a,b)}
 else if(!big){var q=Math.min(w,h)*.2,i=0,n=String(p.n||"?").trim().split(/\s+/),t=(n[0].charAt(0)+(n.length>1?n[n.length-1].charAt(0):"")).toUpperCase();for(var j=0;j<(p.n||"").length;j++)i+=p.n.charCodeAt(j);c.fillStyle=COL[i%8];c.beginPath();c.arc(x+w/2,y+h/2,q,0,7);c.fill();c.fillStyle="#fff";c.font="600 "+Math.round(q*.8)+"px Inter,system-ui,sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(t,x+w/2,y+h/2+1)}
 if(p.n){var f=Math.max(13,Math.min(18,w*.05));c.font="500 "+f+"px Inter,system-ui,sans-serif";c.textAlign="left";c.textBaseline="middle";var l=p.n;while(l.length>3&&c.measureText(l).width>w-32)l=l.slice(0,-2);if(l!==p.n)l+="\u2026";var m=c.measureText(l).width;c.fillStyle="rgba(0,0,0,.6)";c.fillRect(x+6,y+h-f-16,m+16,f+10);c.fillStyle="#fff";c.fillText(l,x+14,y+h-f/2-11)}c.restore();
 if(p.s){c.strokeStyle="#1d9bf0";c.lineWidth=4;c.beginPath();if(c.roundRect)c.roundRect(x+2,y+2,w-4,h-4,r);else c.rect(x+2,y+2,w-4,h-4);c.stroke()}}
function paint(s){var M=s.M,R=M.r(),c=s.x;if(!R.on)return;var by={},tr={},sc=M.sc(),scv=null;R.people.forEach(function(p){by[p.id]=p});Object.keys(R.subs).forEach(function(k){var q=R.subs[k];if(q.name==="cam")tr[q.p]=R.trk[q.mid];else if(q.name==="screen")scv=R.trk[q.mid]});if(sc==="me")scv=R.scr;
 var L=M.seen().map(function(i){var p=by[i];return p&&{n:p.name,v:p.cam?film(s,tr[i]):null,s:R.spk===i}}).filter(Boolean);L.unshift({n:R.name,v:film(s,M.v())});c.fillStyle="#000";c.fillRect(0,0,W,H);
 if(sc){var f=D.hidden?line(s,scv):(unline(s),film(s,scv)),side=L.slice(0,4),w=216,g=8;box(s,{v:f},0,0,W-w-g,H,1);side.forEach(function(p,i){box(s,p,W-w,i*((H-3*g)/4+g),w,(H-3*g)/4)})}
 else{var n=L.length,b=null,m=-1;for(var k=1;k<=n;k++){var r=Math.ceil(n/k),x=(W-8*(k-1))/k,y=(H-8*(r-1))/r,z=Math.min(x,y*1.78)*Math.min(y,x/1.1);if(z>m){m=z;b=[k,r,x,y]}}L.forEach(function(p,i){var row=Math.floor(i/b[0]),inrow=row===b[1]-1?n-row*b[0]:b[0],off=(W-inrow*b[2]-(inrow-1)*8)/2;box(s,p,off+(i%b[0])*(b[2]+8),row*(b[3]+8),b[2],b[3])})}
 Object.keys(s.v).forEach(function(k){if((s.k||0)-s.v[k].u>36){s.v[k].srcObject=null;delete s.v[k]}});
 if(s.gen&&s.w.desiredSize>0){var fr=new VideoFrame(s.c,{timestamp:Math.round((performance.now()-s.t0)*1000)});s.w.write(fr).catch(function(){})}}
window.ORBREC={can:can,start:start,stop:stop,list:list,file:file,save:save,del:del,name:name,get on(){return!!S},get meta(){return S&&S.meta}};
})();
