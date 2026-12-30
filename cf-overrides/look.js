/* The new look, private preview (owner, 29 Dec 2026; see consent.js for the switch). Two things so far, both on top of what already works:
   1. the sign-in like the owner's recording: email first, then the password; the film behind it on a phone, beside it on a laptop
   2. the partner's Home: all money in one number, then the accounts (Personal and the agency), then the students and the last movements
   Nothing here talks to the database by itself: sign-in, money and students go through the functions the live portal uses. */
(function(){
  "use strict"; if(window.ORBLOOK) return; var D = document, H = D.documentElement, L = window.ORBLOOK = {};
  function E(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
  function sv(d, w){ return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  function tap(k){ try{ window.orbTap && orbTap(k || "tick"); }catch(e){} }
  function calm(){ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
  var IC = { send:sv('<path d="M20.500 3.500 3.500 10.500l6.500 3.500 3.500 6.500zM10 14l4.500-4.500"/>'), qr:sv('<rect x="4" y="4" width="6" height="6" rx="1.200"/><rect x="14" y="4" width="6" height="6" rx="1.200"/><rect x="4" y="14" width="6" height="6" rx="1.200"/><path d="M14 14h2.500v2.500H14zM19.500 14v.1M14 19.500h.1M17.500 17.500H20V20h-2.500z"/>'), down:sv('<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19.500h14"/>'), up:sv('<path d="M12 15V4M7.500 8.500 12 4l4.500 4.500M5 19.500h14"/>'), swap:sv('<path d="M4 8.500h15M15.500 5l3.500 3.500-3.500 3.500M20 15.500H5M8.500 12 5 15.500 8.500 19"/>'), chev:sv('<path d="M9 5l7 7-7 7"/>', 2), plus:sv('<path d="M12 5v14M5 12h14"/>', 2), x:sv('<path d="M6 6l12 12M18 6 6 18"/>', 2), back:sv('<path d="M15 5l-7 7 7 7"/>', 2.2), bolt:sv('<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>'), clock:sv('<path d="M3.500 12a8.500 8.500 0 1 0 2.600-6.100L3.500 8.500M3.500 4v4.500H8M12 7.500V12l3 2"/>'), pct:sv('<path d="M6 18 18 6"/><circle cx="7.500" cy="7.500" r="2.500"/><circle cx="16.500" cy="16.500" r="2.500"/>') };
  var MARK = '<img src="/assets/brand/orbuni-mark-transparent-112.png" alt="" width="26" height="26">';

  /* ---------- 1. sign-in ---------- */
  var F = "/assets/claude/feed/", DOOR = {
    "student-in":["Your future is open.", "Apply, follow every step and pay in one place.", "door-student", 1],
    "partner-in":["Your students. Our universities.", "Students, commission and your wallet.", "door-partner", 1],
    "team-in":["Good to see you.", "The myORBUNI team portal.", "door-team", 1] };
  /* the picture melts into the page (look.css): beside the form on a laptop, above it on a phone. Three short silent films; the team one starts with the photo of the three founders and goes on with scenes of each of them (his own videos) */
  function scene(au, d){
    var k = d[2], s = D.getElementById("lk-sc"); if(s && s.dataset.k === k) return; if(s) s.remove();
    s = D.createElement("div"); s.id = "lk-sc"; s.dataset.k = k; s.setAttribute("aria-hidden", "true"); var n = navigator.connection || {}, img = "/assets/claude/x/img/brand/" + k + ".webp", film = d[3] && !calm() && !n.saveData;
    s.innerHTML = '<div><img src="' + img + '" alt="">' + (film ? '<video src="' + F + k + '.mp4" poster="' + img + '" muted autoplay loop playsinline></video>' : "") + "</div>";
    au.insertBefore(s, au.firstChild); var v = s.querySelector("video"); if(v){ v.muted = true; if(k === "door-team") v.ontimeupdate = function(){ /* the photo of the three sits low in the picture, the scenes after it high: on a short phone the film moves with them */ var t = v.currentTime; v.style.objectPosition = t < 4.2 || t > 13.5 ? "50% 100%" : "50% 22%"; }; var p = v.play(); if(p && p.catch) p.catch(function(){}); }
  }
  function step(a, n){ if(a.dataset.lk === String(n)) return; if(n === 2) a.style.setProperty("--lk-mh", a.offsetHeight + "px"); /* the picture above stays where it is */ a.dataset.lk = n; a.classList.remove("lk-f", "lk-b"); void a.offsetWidth; a.classList.add(n === 2 ? "lk-f" : "lk-b"); }
  function mail(a){ return a.querySelector('input[type="email"]'); } function pass(a){ return a.querySelector(".pw input"); }
  function next(a){
    var e = mail(a), v = (e.value || "").trim(), er = a.querySelector(".lk-er");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ er.textContent = v ? "That does not look like a complete email address." : "Type your email address."; er.hidden = false; e.classList.add("lk-bad"); a.classList.remove("oc-shake"); void a.offsetWidth; a.classList.add("oc-shake"); tap("error"); e.focus(); return; }
    er.hidden = true; a.querySelector(".lk-who b").textContent = v; step(a, 2); tap("tick"); var p = pass(a);
    if(p.value){ var go = a.querySelector(".btn-p.btn-w"); if(go) return go.click(); } /* the phone filled in both: one tap is enough */
    p.focus({ preventScroll:true });
  }
  function build(a, scr){
    var d = DOOR[scr], h = a.querySelector(".v2-head"), e = mail(a), p = pass(a); if(!h || !e || !p) return; a.classList.add("lk-c"); a.setAttribute("data-lkd", scr);
    var sub = h.querySelector(".sub"); if(!a.classList.contains("si-back")){ h.querySelector("h2").textContent = d[0]; if(sub) sub.textContent = d[1]; }
    var fe = e.closest(".fld"), fp = p.closest(".fld"); fe.classList.add("lk-e"); fp.classList.add("lk-p"); e.placeholder = "Email address"; e.setAttribute("data-ph-full", "Email address"); e.setAttribute("enterkeyhint", "next");
    var er = D.createElement("p"); er.className = "lk-er"; er.hidden = true; er.setAttribute("role", "alert"); fe.after(er);
    var go = D.createElement("button"); go.type = "button"; go.className = "lk-go"; go.textContent = "Continue"; go.onclick = function(){ next(a); }; er.after(go);
    var who = D.createElement("p"); who.className = "lk-who"; who.innerHTML = '<button type="button" aria-label="Back">' + IC.back + "</button><span>Signing in as<b></b></span>"; who.querySelector("button").onclick = function(){ step(a, 1); var x = a.querySelector(".err"); if(x) x.remove(); e.focus(); tap("tick"); }; fp.before(who);
    e.addEventListener("input", function(){ er.hidden = true; e.classList.remove("lk-bad"); });
    e.addEventListener("keydown", function(k){ if(k.key === "Enter" && a.dataset.lk === "1"){ k.preventDefault(); k.stopImmediatePropagation(); next(a); } }, true);
    if(scr === "partner-in"){ var jn = a.querySelector(".aswap"); if(jn) jn.addEventListener("click", function(k){ if(!k.target.closest("a,button,b")) return; k.preventDefault(); k.stopPropagation(); tap("tick"); location.href = "/partners/apply/"; }, true); } /* the application with the films, not the old form */
    var t = D.createElement("p"); t.className = "lk-legal"; t.innerHTML = 'By continuing you agree to the <a href="/terms/">Terms</a> and the <a href="/privacy/">Privacy Policy</a>.'; var ft = a.querySelector(".v2-foot"); (ft || a.lastElementChild).before(t);
    a.dataset.lk = "1"; if(innerWidth > 860) setTimeout(function(){ if(a.dataset.lk === "1" && a.isConnected) e.focus({ preventScroll:true }); }, 400);
  }
  /* a = one of the three doors; without it "card" is another screen of the sign-in (new account, login link, new password): same picture, same style, its own fields and buttons */
  /* this phone knows who signed in last ("Welcome back, Amina"): face, name, password, one tap; "Not you?" goes back to the email */
  function known(a, scr){
    if(a.dataset.lk === "w") return; a.dataset.lk = "w"; a.classList.remove("lk-f", "lk-b"); var no = a.querySelector(".si-no");
    if(no) no.addEventListener("click", function(){ setTimeout(function(){ var d = DOOR[scr], h = a.querySelector(".v2-head"); h.querySelector("h2").textContent = d[0]; var sub = h.querySelector(".sub"); if(sub) sub.textContent = d[1]; step(a, 1); a.style.removeProperty("--lk-mh"); var er = a.querySelector(".err"); if(er){ var nx = er.nextElementSibling; if(nx && nx.matches("button:not(.btn-p)")) nx.remove(); er.remove(); } tap("tick"); }, 0); });
  }
  L.door = function(a, au, scr, card){
    if(!au){ H.classList.remove("lk-door"); var s = D.getElementById("lk-sc"); if(s) s.remove(); return; }
    H.classList.add("lk-door"); var r = (/^(student|partner|team)/.exec(scr) || [])[1] || L.last || "student"; L.last = r; scene(au, DOOR[r + "-in"]);
    if(!a){ if(!card.classList.contains("lk-s")){ card.classList.remove("lk-f", "lk-b"); card.classList.add("lk-c", "lk-s"); ["data-lk", "data-lkd"].forEach(function(k){ card.removeAttribute(k); }); card.style.removeProperty("--lk-mh"); } return; }
    a.classList.remove("lk-s"); if(a.getAttribute("data-lkd") !== scr || !a.querySelector(".lk-go")) build(a, scr); if(a.classList.contains("si-back")) known(a, scr);
    var g = a.querySelector(".oc-g"), go = a.querySelector(a.dataset.lk === "w" ? ".btn-p.btn-w" : ".lk-go"); if(a.dataset.lk === "w" && a.querySelector(".err")) go = null; if(g && go && go.nextElementSibling !== g){ go.after(g); var o = g.querySelector(".oc-g-or"); if(o){ g.insertBefore(o, g.firstChild); o.innerHTML = "<span>or</span>"; } }
    var er = a.querySelector(".err"), bp = a.querySelector(".btn-p.btn-w"); if(er && bp && a.dataset.lk === "w" && bp.nextElementSibling !== er){ var nx = er.nextElementSibling; bp.after(er); if(nx && nx.matches("button:not(.btn-p)")) er.after(nx); }
    if(a.dataset.lk === "1" && er){ step(a, /password/i.test(a.querySelector(".err").textContent) && mail(a).value ? 2 : 1); }
  };

  /* ---------- 2. the partner's Home ---------- */
  var W = { d:null, at:0, x:null };
  function usd(n){ n = Number(n) || 0; return (n < 0 ? "\u2212" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits:2, maximumFractionDigits:2 }); }
  function cash(n, c){ try{ return new Intl.NumberFormat("en-US", { style:"currency", currency:c || "USD", maximumFractionDigits:n % 1 ? 2 : 0 }).format(n || 0); }catch(e){ return usd(n); } }
  function photo(){ try{ var p = OX.prof() || {}; return OX.face(OX.name(p), p.photo_path, "sm", null, p.id); }catch(e){ return MARK; } }
  /* the small line at the right, like the big one on the wallet page */
  function spark(l){ var p = l && l.pts || []; p = p.map(function(x){ return Number(x.v) || 0; }); if(p.length < 2) p = [0, 0]; var a = Math.min.apply(0, p), b = Math.max.apply(0, p), r = b - a || 1, w = 108, h = 46, s = p.map(function(v, i){ return [4 + i * (w - 10) / (p.length - 1), b === a ? h - 6 : h - 6 - (v - a) / r * (h - 14)]; }), q = s[s.length - 1]; var d = "M" + s.map(function(z){ return z[0].toFixed(1) + " " + z[1].toFixed(1); }).join("L"); return '<svg class="lk-spk" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><path class="a" d="' + d + "L" + q[0].toFixed(1) + " " + h + "L4 " + h + 'Z"/><path class="l" d="' + d + '"/><circle class="o" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="5.500"/><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.600"/></svg>'; }
  function change(l){ var c = l && Number(l.change != null ? l.change : l.end - l.start); if(!c || !isFinite(c)) return '<span class="lk-ch z">Last 30 days</span>'; return '<span class="lk-ch ' + (c > 0 ? "u" : "d") + '"><i></i>' + usd(Math.abs(c)) + " <em>Last 30 days</em></span>"; }
  function row(o){ return '<button type="button" class="lk-r" data-go="' + o.go + '"><span class="lk-ic' + (o.sq ? " sq" : "") + '">' + o.ic + "</span><span class=\"lk-t\"><b>" + o.t + "</b>" + (o.s ? "<small>" + o.s + "</small>" : "") + '</span><span class="lk-v"><b>' + o.v + "</b>" + (o.vs ? "<small>" + o.vs + "</small>" : "") + "</span>" + IC.chev + "</button>"; }
  function bone(){ return '<div class="lk-h"><i class="lk-k" style="width:130px"></i><i class="lk-k big"></i><div class="lk-tl">' + "<i class=\"lk-k t\"></i>".repeat(4) + '</div><i class="lk-k c"></i><i class="lk-k r"></i><i class="lk-k r"></i><i class="lk-k r"></i></div>'; }
  L.home = async function(box){
    var P = OXP3.lk; if(!W.d) box.innerHTML = bone(); var got = await Promise.all([P.ready(), W.d && Date.now() - W.at < 45000 ? { again:1 } : P.ask({ action:"wallet", range:"1M" })]); if(!box.isConnected) return; var r = got[0], w = got[1]; if(!r.ok) return P.locked(box);
    if(!w.again){ if(w.ok){ W.d = w; W.at = Date.now(); W.bad = 0; }else W.bad = w.setup ? 2 : 1; } var d = W.d || { total:0, act:[] }, ag = r.ag, n = r.need.length, mv = P.moves(d);
    var tot = W.d ? usd(d.total) : W.bad === 2 ? usd(0) : "\u2014";
    box.innerHTML = '<div class="lk-h"><section class="lk-top"><div><small>Total balance <em>\u00b7 All accounts</em></small><b class="lk-n">' + tot + "</b>" + (W.bad === 1 && !W.d ? '<button type="button" class="lk-ag" data-go="again">It didn\u2019t load. Try again</button>' : change(d.line)) + "</div>" + spark(d.line) + "</section>"
      + '<div class="lk-tl">' + [["send", IC.send, "Send"], ["request", IC.qr, "Request"], ["deposit", IC.down, "Deposit"], ["transfer", IC.swap, "Transfer"]].map(function(t){ return '<button type="button" data-go="' + t[0] + '">' + t[1] + "<span>" + t[2] + "</span></button>"; }).join("") + "</div>"
      + '<button type="button" class="lk-tip" data-go="' + (n ? "need" : "share") + '"><b>' + (n ? n + (n === 1 ? " student is" : " students are") + " waiting <em>for you</em>." : "Bring your <em>next student</em> with your own link.") + "</b><span>" + IC.bolt + (n ? "See what is needed" : "Share your link") + IC.chev + "</span></button>"
      + "<h2>Accounts</h2>" + row({ go:"personal", ic:photo(), t:"Personal", s:"Only for you", v:"Set up", vs:"" })
      + row({ go:"wallet", ic:MARK, sq:1, t:E(ag.agency_name || "Your agency"), s:"Business", v:tot, vs:"" })
      + row({ go:"commission", ic:IC.pct, sq:1, t:"Commission", s:cash(r.com.pending, r.com.cur) + " on the way", v:cash(r.com.total, r.com.cur), vs:cash(r.com.paid, r.com.cur) + " paid" })
      + '<button type="button" class="lk-w" data-go="add">' + IC.plus + "<span>Add a student</span></button>"
      + '<h2><button type="button" data-go="students">Students' + IC.chev + "</button></h2>" + (r.students.length ? '<div class="lk-st">' + r.students.slice(0, 4).map(function(s){ return P.row(s); }).join("") + "</div>" : '<p class="lk-e0">The students you bring show up here.</p>')
      + '<h2><button type="button" data-go="wallet">Activity' + IC.chev + "</button></h2>" + (mv.length ? '<div class="lk-mv">' + mv.slice(0, 5).map(P.mv).join("") + "</div>" : '<p class="lk-e0">' + IC.clock + "<b>No activity yet</b>Payments, transfers and withdrawals land here.</p>") + "</div>";
    box.querySelector(".lk-h").onclick = function(e){ var m = e.target.closest("[data-m]"); if(m){ tap("tick"); return P.mvOpen(mv[+m.getAttribute("data-m")]); } var b = e.target.closest("[data-go]"); if(!b) return; tap("tick"); go(b.getAttribute("data-go"), box); };
  };
  function go(k, box){ var X = OXP3; ({ send:function(){ X.pay(); }, request:function(){ X.request(); }, deposit:function(){ X.deposit(); }, transfer:function(){ L.transfer(); }, need:function(){ OX.go("students", "~need"); }, share:function(){ X.share(); }, wallet:function(){ OX.go("wallet"); }, commission:function(){ OX.go("wallet", "commission"); }, personal:function(){ L.personal(); }, add:function(){ X.add(); }, students:function(){ OX.go("students"); }, again:function(){ W.at = 0; L.home(box); } }[k] || function(){})(); }
  /* the personal account: the page is here; the wallet itself opens when the owner has said yes to launching it */
  L.personal = function(){ var c = OX.push("Personal", '<div class="lk-h lk-pp"><small>Total balance</small><b class="lk-n">$0.00</b><div class="lk-tl three"><button type="button" disabled>' + IC.send + "<span>Send</span></button><button type=\"button\" disabled>" + IC.down + "<span>Deposit</span></button><button type=\"button\" disabled>" + IC.up + '<span>Withdraw</span></button></div><div class="lk-new"><b>Your own wallet, next to your agency\u2019s</b><p>Money for you stays here. Money for the agency stays in the agency\u2019s wallet. You move it between the two whenever you like.</p><p class="lk-soon">This opens with the new look.</p></div></div>'); return c; };
  L.transfer = function(){ OX.sheet('<div class="lk-tr"><div><small>From</small>' + '<span class="lk-ic sq">' + MARK + "</span><b>Your agency</b></div><i>" + IC.swap + "</i><div><small>To</small><span class=\"lk-ic\">" + photo() + '</span><b>Personal</b></div><p>Moving money between your two accounts works as soon as your personal account is open.</p><button type="button" class="lk-go" onclick="OX.closeSheet(true);ORBLOOK.personal()">See your personal account</button></div>', { title:"Transfer" }); };
  (function hook(n){
    try{ if(window.OX && OX.role === "partner" && window.OXP3 && OXP3.lk && OX.R && OX.R.byId && OX.R.byId.overview && !OX.R.byId.overview.__lk){ var s = OX.R.byId.overview; s.__lk = 1; s.render = function(c){ return L.home(c); }; if(OX.cur === "overview") OX.refresh(); } }catch(e){}
    setTimeout(function(){ hook(n + 1); }, n < 200 ? 60 : 1000);
  })(0);
})();
