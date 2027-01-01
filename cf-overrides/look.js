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
  /* ---------- the code, like whop.com (owner's recording of 29 Dec, 30 Dec: "email, then type in code"): email, Continue, "Check your email", six boxes. The password stays as the other way.
     Supabase sends the code and checks it, with the same robot check as the password. How many digits: the note of that switch in the database ("8 digits"), because Supabase decides it. Switched on in the database (app_flags.signin_code) once the email shows a code. ---------- */
  var CODE = { on:false, t:null, n6:8 }; try{ CODE.n6 = +localStorage.getItem("orb-cdn") || 8; }catch(e){} try{ CODE.on = localStorage.getItem("orb-cdon") === "1"; }catch(e){}
  function cli(){ return window.orbSB || null; } function app(){ return !!window.__orbApp; }
  (function ask(n){ var c = cli(); if(!c || !c.from){ if(n < 200) setTimeout(function(){ ask(n + 1); }, 100); return; } if(H.classList.contains("ox-on")) return;
    c.from("app_flags").select("on_off,note").eq("key", "signin_code").maybeSingle().then(function(r){ if(!r || r.error || !r.data) return; CODE.on = r.data.on_off === true; var dg = /(\d+) digits/.exec(r.data.note || ""); if(dg) CODE.n6 = Math.min(10, Math.max(6, +dg[1])); try{ localStorage.setItem("orb-cdn", CODE.n6); localStorage.setItem("orb-cdon", CODE.on ? "1" : "0"); }catch(e){} var a = D.getElementById("acard"); if(a && a.classList.contains("lk-c")) mark(a); }, function(){}); })(0);
  function mark(a){ if(CODE.on && !CODE.pw) a.setAttribute("data-cd", "1"); else a.removeAttribute("data-cd"); }
  function box(v){ var m = { gmail:["Gmail", "https://mail.google.com/mail/"], googlemail:["Gmail", "https://mail.google.com/mail/"], outlook:["Outlook", "https://outlook.live.com/mail/"], hotmail:["Outlook", "https://outlook.live.com/mail/"], live:["Outlook", "https://outlook.live.com/mail/"], yahoo:["Yahoo Mail", "https://mail.yahoo.com/"], icloud:["iCloud Mail", "https://www.icloud.com/mail"] }, d = (v.split("@")[1] || "").toLowerCase().split(".")[0]; return m[d] || null; }
  function keep(o){ try{ if(o) sessionStorage.setItem("orb-cd", JSON.stringify(o)); else sessionStorage.removeItem("orb-cd"); }catch(e){} }
  function kept(scr){ try{ var o = JSON.parse(sessionStorage.getItem("orb-cd") || "null"); return o && o.s === scr && Date.now() - o.t < 6e5 ? o : null; }catch(e){ return null; } }
  function say(a, m){ var er = a.querySelector(".lk-cer") || a.querySelector(".lk-er"); if(a.dataset.lk !== "c") er = a.querySelector(".lk-er"); er.textContent = m || ""; er.hidden = !m; }
  function shake(a){ a.classList.remove("oc-shake"); void a.offsetWidth; a.classList.add("oc-shake"); tap("error"); }
  /* ask for the code. Whether an email has an account is never told: the next screen is the same */
  async function send(a, v, again){
    var c = cli(), go = a.querySelector(".lk-go"); if(!c || CODE.busy) return; var my = CODE.n = (CODE.n || 0) + 1; CODE.busy = 1; if(!again){ go.classList.add("lk-wait"); go.setAttribute("aria-busy", "true"); }
    var r; try{ r = await c.auth.signInWithOtp({ email:v, options:{ shouldCreateUser:false, emailRedirectTo:location.origin + "/app/" } }); }catch(e){ r = { error:{ message:"" } }; }
    if(my !== CODE.n) return; /* "Use a different email" or the password was chosen meanwhile */ CODE.busy = 0; go.classList.remove("lk-wait"); go.removeAttribute("aria-busy"); if(!a.isConnected) return; var e = r && r.error, m = e ? String(e.code || "") + " " + String(e.message || "") : "", w = /after (\d+) second/.exec(m);
    if(e && !/otp_disabled|signups? not allowed|user_not_found/i.test(m)){
      if(w || /rate_limit|429/i.test(m)){ if(again || !w || kept(a.getAttribute("data-lkd"))){ if(a.dataset.lk === "c"){ say(a, w ? "" : "Too many emails in a short time. Wait a little, or use your password."); if(w) tick(a, +w[1]); return; } } if(!w){ say(a, "Too many emails in a short time. Wait a little, or use your password."); alt(a); return shake(a); } }
      else{ say(a, e.__plain ? e.message : /fetch|network|load failed/i.test(m) ? "No connection. Check your internet and try again." : "The code could not be sent. Try again, or use your password."); alt(a); return shake(a); }
    }
    keep({ e:v, s:a.getAttribute("data-lkd"), t:Date.now() }); code(a, v, w ? +w[1] : 60); tap("tick");
  }
  function stop(a){ CODE.n = (CODE.n || 0) + 1; CODE.busy = 0; clearInterval(CODE.t); keep(null); var g = a.querySelector(".lk-go"); if(g){ g.classList.remove("lk-wait"); g.removeAttribute("aria-busy"); } }
  function alt(a){ var b = a.querySelector(".lk-alt0"); if(b) b.hidden = false; }
  function tick(a, n){ clearInterval(CODE.t); var b = a.querySelector(".lk-re"); if(!b) return; var end = Date.now() + n * 1000; function f(){ var l = Math.ceil((end - Date.now()) / 1000); if(!b.isConnected) return clearInterval(CODE.t); b.disabled = l > 0; b.textContent = l > 0 ? "Resend in " + l + "s" : "Send a new code"; if(l <= 0){ clearInterval(CODE.t); b.closest(".lk-code").classList.add("lk-late"); } } f(); CODE.t = setInterval(f, 500); }
  /* the keyboard is open: the picture makes room and what you type in stays above it (owner, 1 Jan 2027: "the keyboard overlaps it") */
  (function(){
    var V = window.visualViewport, H = D.documentElement, top = {}, t; if(!V) return;
    function see(){ var f = D.activeElement, au = D.getElementById("auth"), w = innerWidth, full = top[w] = Math.max(top[w] || 0, innerHeight, V.height), on = w < 861 && full - V.height > 140 && !!f && /INPUT/.test(f.tagName) && !!f.closest("#acard.lk-c");
      if(on !== H.classList.contains("lk-kb")) H.classList.toggle("lk-kb", on); if(!on || !au) return;
      clearTimeout(t); t = setTimeout(function(){ if(!f.isConnected || D.activeElement !== f) return; var k = f.closest(".lk-bx,.fld") || f, r = k.getBoundingClientRect(), hi = V.offsetTop + 8, lo = V.offsetTop + V.height - 16, d = r.bottom > lo ? r.bottom - lo : r.top < hi ? r.top - hi : 0;
        if(Math.abs(d) < 2) return; if(au.scrollHeight > au.clientHeight + 2) au.scrollTop += d; else window.scrollBy(0, d); }, 260); }
    V.addEventListener("resize", see); ["focusin", "focusout"].forEach(function(k){ D.addEventListener(k, function(){ setTimeout(see, 60); }); });
  })();
  function code(a, v, wait){
    var o = a.querySelector(".lk-code"), h = a.querySelector(".v2-head"), g = box(v); if(o) o.remove(); o = D.createElement("div"); o.className = "lk-code";
    var BX = '<label class="lk-bx" style="--n:' + CODE.n6 + '"><input type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="' + CODE.n6 + '" aria-label="' + CODE.n6 + '-digit code" spellcheck="false">' + "<i></i>".repeat(CODE.n6) + '</label><p class="lk-cer lk-er" role="alert" hidden></p>'; /* the boxes come first, so the keyboard never stands on them (owner, 1 Jan 2027) */
    o.innerHTML = '<h2>Check your email</h2><p class="lk-c1">Enter the ' + CODE.n6 + '-digit code we sent to <b></b></p>' + BX + (g ? '<a class="lk-op" target="_blank" rel="noopener" href="' + g[1] + '">Open ' + g[0] + ' <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l8-8M6 4h6v6"/></svg></a>' : "")
      + '<p class="lk-rs"><button type="button" class="lk-re"></button><span aria-hidden="true">\u00b7</span><button type="button" class="lk-df">Use a different email</button></p><p class="lk-no">Nothing there? Look in spam, and check the spelling of your email.</p><button type="button" class="lk-pw">Use my password instead</button>';
    o.querySelector("b").textContent = v; h.after(o); var i = o.querySelector("input"), bx = o.querySelectorAll("i");
    function draw(){ var x = i.value; for(var k = 0; k < CODE.n6; k++){ bx[k].textContent = x[k] || ""; bx[k].classList.toggle("on", D.activeElement === i && k === Math.min(x.length, CODE.n6 - 1)); } }
    i.addEventListener("input", function(){ i.value = i.value.replace(/\D/g, "").slice(0, CODE.n6); say(a, ""); draw(); if(i.value.length === CODE.n6) check(a, v, i, o, draw); else if(i.value) tap("key"); }); ["focus", "blur", "click"].forEach(function(k){ i.addEventListener(k, function(){ i.setSelectionRange(i.value.length, i.value.length); draw(); }); });
    i.addEventListener("paste", function(k){ var t = ((k.clipboardData || {}).getData ? k.clipboardData.getData("text") : "").replace(/\D/g, ""); if(!t) return; k.preventDefault(); i.value = t.slice(0, CODE.n6); i.dispatchEvent(new Event("input")); });
    o.querySelector(".lk-re").onclick = function(){ this.disabled = true; this.textContent = "Sending\u2026"; var me = this; send(a, v, true).then(function(){ if(me.isConnected && /Sending/.test(me.textContent)) tick(a, 10); }); };
    o.querySelector(".lk-df").onclick = function(){ stop(a); o.remove(); var no = a.querySelector(".si-no"); if(a.classList.contains("si-back") && no) no.click(); else step(a, 1); var e = mail(a); e.focus(); e.select && e.select(); tap("tick"); };
    o.querySelector(".lk-pw").onclick = function(){ stop(a); CODE.pw = 1; o.remove(); mark(a); mail(a).value = v; a.querySelector(".lk-who b").textContent = v; step(a, 2); pass(a).focus({ preventScroll:true }); tap("tick"); };
    /* first the new box, then the old one goes: an open keyboard stays open */ try{ i.focus({ preventScroll:true }); }catch(e){} a.dataset.lk = "c"; a.classList.remove("lk-f", "lk-b"); void a.offsetWidth; a.classList.add("lk-f"); tick(a, wait); draw(); setTimeout(function(){ if(i.isConnected) i.focus({ preventScroll:true }); }, 60);
    /* "Sign in" pressed in the email, in this same browser: this tab goes along */
    if(!app()) (function look(){ if(!o.isConnected || CODE.ok) return; for(var k = 0; k < localStorage.length; k++) if(/^sb-.*-auth-token$/.test(localStorage.key(k) || "")){ if(!CODE.chk){ keep(null); return enter(); } } setTimeout(look, 1200); })();
  }
  function enter(){ CODE.ok = 1; try{ localStorage.setItem("orb-last-active", String(Date.now())); localStorage.setItem("orb-ofx-t", "0"); }catch(e){} location.replace("/app/?bye=" + Date.now().toString(36) + "#x/home"); }
  async function check(a, v, i, o, draw){
    if(CODE.chk) return; CODE.chk = 1; o.classList.add("lk-ck"); i.readOnly = true; var c = cli(), r, m = "";
    try{ r = await c.auth.verifyOtp({ email:v, token:i.value, type:"email" }); }catch(e){ r = { error:e || {} }; }
    if(r && !r.error && r.data && r.data.session){
      { try{ localStorage.removeItem("orb_signin"); }catch(e){} keep(null); o.classList.add("lk-ok"); tap("success"); try{ window.__ofxPlay && window.__ofxPlay(true); }catch(e){} setTimeout(enter, 260); return; } /* every door takes every account: the portal that opens is the person's own (30 Dec) */
    }
    CODE.chk = 0; o.classList.remove("lk-ck"); i.readOnly = false; m = String((r && r.error && (r.error.code + " " + r.error.message)) || ""); i.value = ""; draw();
    say(a, /rate_limit|429/i.test(m) ? "Too many tries. Wait a minute, then ask for a new code." : /fetch|network|load failed/i.test(m) ? "No connection. Check your internet and type the code again." : "That code is not right, or it is too old. Check it, or send a new one."); shake(a); i.focus({ preventScroll:true });
  }
  function next(a){
    var e = mail(a), v = (e.value || "").trim(), er = a.querySelector(".lk-er");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ er.textContent = v ? "That does not look like a complete email address." : "Type your email address."; er.hidden = false; e.classList.add("lk-bad"); a.classList.remove("oc-shake"); void a.offsetWidth; a.classList.add("oc-shake"); tap("error"); e.focus(); return; }
    er.hidden = true; if(CODE.on && !CODE.pw) return send(a, v);
    a.querySelector(".lk-who b").textContent = v; step(a, 2); tap("tick"); var p = pass(a);
    if(p.value){ var go = a.querySelector(".btn-p.btn-w"); if(go) return go.click(); } /* the phone filled in both: one tap is enough */
    p.focus({ preventScroll:true });
  }
  function build(a, scr){
    var d = DOOR[scr], h = a.querySelector(".v2-head"), e = mail(a), p = pass(a); if(!h || !e || !p) return; a.classList.add("lk-c"); a.setAttribute("data-lkd", scr);
    var sub = h.querySelector(".sub"); if(!a.classList.contains("si-back")){ h.querySelector("h2").textContent = d[0]; if(sub) sub.textContent = d[1]; }
    var fe = e.closest(".fld"), fp = p.closest(".fld"); fe.classList.add("lk-e"); fp.classList.add("lk-p"); e.placeholder = "Email address"; e.setAttribute("data-ph-full", "Email address"); e.setAttribute("enterkeyhint", "next");
    var er = D.createElement("p"); er.className = "lk-er"; er.hidden = true; er.setAttribute("role", "alert"); fe.after(er);
    var go = D.createElement("button"); go.type = "button"; go.className = "lk-go"; go.textContent = "Continue"; go.onclick = function(){ next(a); }; er.after(go);
    var who = D.createElement("p"); who.className = "lk-who"; who.innerHTML = '<button type="button" aria-label="Back">' + IC.back + "</button><span>Signing in as<b></b></span>"; who.querySelector("button").onclick = function(){ CODE.pw = 0; mark(a); step(a, 1); var x = a.querySelector(".err"); if(x) x.remove(); e.focus(); tap("tick"); }; fp.before(who);
    e.addEventListener("input", function(){ er.hidden = true; e.classList.remove("lk-bad"); });
    e.addEventListener("keydown", function(k){ if(k.key === "Enter" && a.dataset.lk === "1"){ k.preventDefault(); k.stopImmediatePropagation(); next(a); } }, true);
    if(scr === "partner-in"){ var jn = a.querySelector(".aswap"); if(jn) jn.addEventListener("click", function(k){ if(!k.target.closest("a,button,b")) return; k.preventDefault(); k.stopPropagation(); tap("tick"); location.href = "/partners/apply/"; }, true); } /* the application with the films, not the old form */
    var t = D.createElement("p"); t.className = "lk-legal"; t.innerHTML = 'By continuing you agree to the <a href="/terms/">Terms</a> and the <a href="/privacy/">Privacy Policy</a>.'; var ft = a.querySelector(".v2-foot"); (ft || a.lastElementChild).before(t);
    /* the other way in, and why somebody has to sign in again */
    var al = D.createElement("button"); al.type = "button"; al.className = "lk-pw lk-alt0"; al.hidden = true; al.textContent = "Use my password instead"; al.onclick = function(){ var v = (e.value || "").trim(); CODE.pw = 1; mark(a); er.hidden = true; if(a.dataset.lk === "w"){ p.focus({ preventScroll:true }); return; } if(v) next(a); else e.focus(); }; go.after(al);
    try{ if(Date.now() - (+sessionStorage.getItem("orb-out") || 0) < 6e5){ var nt = D.createElement("p"); nt.className = "lk-out"; nt.setAttribute("role", "status"); nt.innerHTML = 'You were signed out because you left the browser. The app keeps you signed in. <a href="/get/">Get the app</a>'; h.after(nt); } }catch(x){}
    mark(a); var cd = CODE.on && kept(scr); if(cd){ e.value = cd.e; setTimeout(function(){ if(a.isConnected && a.dataset.lk !== "c") code(a, cd.e, Math.max(0, 60 - Math.round((Date.now() - cd.t) / 1000))); }, 0); }
    if(!app()){ var ga = D.createElement("a"); ga.className = "lk-get"; ga.href = "/get/"; ga.textContent = "Get the app and stay signed in"; (ft || t).after(ga); }
    if(app() && !a.classList.contains("si-back")){ h.querySelector("h2").textContent = "Sign in"; if(sub) sub.textContent = "One sign-in for students, partners and the team."; }
    a.dataset.lk = "1"; if(innerWidth > 860) setTimeout(function(){ if(a.dataset.lk === "1" && a.isConnected) e.focus({ preventScroll:true }); }, 400);
  }
  /* a = one of the three doors; without it "card" is another screen of the sign-in (new account, login link, new password): same picture, same style, its own fields and buttons */
  /* this phone knows who signed in last ("Welcome back, Amina"): face, name, password, one tap; "Not you?" goes back to the email */
  function known(a, scr){
    if(a.dataset.lk === "w" || a.dataset.lk === "c" || a.dataset.lk === "2") return; a.dataset.lk = "w"; a.classList.remove("lk-f", "lk-b"); var no = a.querySelector(".si-no");
    if(no) no.addEventListener("click", function(){ setTimeout(function(){ var d = DOOR[scr], h = a.querySelector(".v2-head"); h.querySelector("h2").textContent = d[0]; var sub = h.querySelector(".sub"); if(sub) sub.textContent = d[1]; step(a, 1); a.style.removeProperty("--lk-mh"); var er = a.querySelector(".err"); if(er){ var nx = er.nextElementSibling; if(nx && nx.matches("button:not(.btn-p)")) nx.remove(); er.remove(); } tap("tick"); }, 0); });
  }
  L.door = function(a, au, scr, card){
    if(!au){ H.classList.remove("lk-door"); var s = D.getElementById("lk-sc"); if(s) s.remove(); return; }
    H.classList.add("lk-door"); var r = (/^(student|partner|team)/.exec(scr) || [])[1] || L.last || "student"; L.last = r; scene(au, DOOR[r + "-in"]);
    if(a && a.dataset.lk === "w" && CODE.on){ var ab = a.querySelector(".lk-alt0"); if(ab) ab.hidden = !!CODE.pw; }
    if(!a){ if(!card.classList.contains("lk-s")){ card.classList.remove("lk-f", "lk-b"); card.classList.add("lk-c", "lk-s"); ["data-lk", "data-lkd"].forEach(function(k){ card.removeAttribute(k); }); card.style.removeProperty("--lk-mh"); } return; }
    a.classList.remove("lk-s"); if(a.getAttribute("data-lkd") !== scr || !a.querySelector(".lk-go")) build(a, scr); if(a.classList.contains("si-back")) known(a, scr);
    var g = a.querySelector(".oc-g"), go = a.querySelector(a.dataset.lk === "w" && !a.hasAttribute("data-cd") ? ".btn-p.btn-w" : ".lk-alt0") || a.querySelector(".lk-go"); if(a.dataset.lk === "w" && a.querySelector(".err")) go = null; if(g && go && go.nextElementSibling !== g){ go.after(g); var o = g.querySelector(".oc-g-or"); if(o){ g.insertBefore(o, g.firstChild); o.innerHTML = "<span>or</span>"; } }
    var er = a.querySelector(".err"), bp = a.querySelector(".btn-p.btn-w"); if(er && bp && a.dataset.lk === "w" && bp.nextElementSibling !== er){ var nx = er.nextElementSibling; bp.after(er); if(nx && nx.matches("button:not(.btn-p)")) er.after(nx); }
    if(a.dataset.lk === "1" && er){ step(a, /password/i.test(a.querySelector(".err").textContent) && mail(a).value ? 2 : 1); }
  };

  /* ---------- 2. the partner's Home ---------- */
  var W = { d:null, at:0, x:null, me:null };
  function usd(n){ n = Number(n) || 0; return (n < 0 ? "\u2212" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits:2, maximumFractionDigits:2 }); }
  function cash(n, c){ try{ return new Intl.NumberFormat("en-US", { style:"currency", currency:c || "USD", maximumFractionDigits:n % 1 ? 2 : 0 }).format(n || 0); }catch(e){ return usd(n); } }
  function photo(){ try{ var p = OX.prof() || {}; return OX.face(OX.name(p), p.photo_path, "sm", null, p.id); }catch(e){ return MARK; } }
  /* the small line at the right, like the big one on the wallet page */
  function spark(l){ var p = l && l.pts || []; p = p.map(function(x){ return Number(x.v) || 0; }); if(p.length < 2) p = [0, 0]; var a = Math.min.apply(0, p), b = Math.max.apply(0, p), r = b - a || 1, w = 108, h = 46, s = p.map(function(v, i){ return [4 + i * (w - 10) / (p.length - 1), b === a ? h - 6 : h - 6 - (v - a) / r * (h - 14)]; }), q = s[s.length - 1]; var d = "M" + s.map(function(z){ return z[0].toFixed(1) + " " + z[1].toFixed(1); }).join("L"); return '<svg class="lk-spk" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><path class="a" d="' + d + "L" + q[0].toFixed(1) + " " + h + "L4 " + h + 'Z"/><path class="l" d="' + d + '"/><circle class="o" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="5.500"/><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.600"/></svg>'; }
  function change(l){ var c = l && Number(l.change != null ? l.change : l.end - l.start); if(!c || !isFinite(c)) return '<span class="lk-ch z">Last 30 days</span>'; return '<span class="lk-ch ' + (c > 0 ? "u" : "d") + '"><i></i>' + usd(Math.abs(c)) + " <em>Last 30 days</em></span>"; }
  function row(o){ return '<button type="button" class="lk-r" data-go="' + o.go + '"><span class="lk-ic' + (o.sq ? " sq" : "") + '">' + o.ic + "</span><span class=\"lk-t\"><b>" + o.t + "</b>" + (o.s ? "<small>" + o.s + "</small>" : "") + '</span><span class="lk-v"><b>' + o.v + "</b>" + (o.vs ? "<small>" + o.vs + "</small>" : "") + "</span>" + IC.chev + "</button>"; }
  function bone(){ return '<div class="lk-h"><i class="lk-k" style="width:130px"></i><i class="lk-k big"></i><div class="lk-tl">' + "<i class=\"lk-k t\"></i>".repeat(4) + '</div><i class="lk-k c"></i><i class="lk-k r"></i><i class="lk-k r"></i><i class="lk-k r"></i></div>'; }
  L.home = async function(box){
    var P = OXP3.lk; if(!W.d) box.innerHTML = bone(); var got = await Promise.all([P.ready(), W.d && Date.now() - W.at < 45000 ? { again:1 } : P.ask({ action:"wallet", range:"1M" }), W.me && Date.now() - W.at < 45000 ? W.me : P.ask({ action:"pp_mine" })]); if(!box.isConnected) return; var r = got[0], w = got[1], own = got[2] || {}; if(own.ok || own.member) W.me = own; else own = W.me || {}; var me = own.personal || {}; if(!r.ok) return P.locked(box);
    if(!w.again){ if(w.ok){ W.d = w; W.at = Date.now(); W.bad = 0; }else W.bad = w.setup ? 2 : 1; } var d = W.d || { total:0, act:[] }, ag = r.ag, n = r.need.length, mv = P.moves(d);
    var all = usd((Number(d.total) || 0) + (me.total || 0)), tot = W.d ? usd(d.total) : W.bad === 2 ? usd(0) : "\u2014";
    box.innerHTML = '<div class="lk-h"><section class="lk-top"><div><small>Total balance <em>\u00b7 All accounts</em></small><b class="lk-n">' + (W.d ? all : tot) + "</b>" + (W.bad === 1 && !W.d ? '<button type="button" class="lk-ag" data-go="again">It didn\u2019t load. Try again</button>' : change(d.line)) + "</div>" + spark(d.line) + "</section>"
      + '<div class="lk-tl' + (own.member ? " three" : "") + '">' + [["send", IC.send, "Send"], ["request", IC.qr, "Request"], ["deposit", IC.down, "Deposit"], own.member ? null : ["transfer", IC.swap, "Transfer"]].filter(Boolean).map(function(t){ return '<button type="button" data-go="' + t[0] + '">' + t[1] + "<span>" + t[2] + "</span></button>"; }).join("") + "</div>"
      + '<button type="button" class="lk-tip" data-go="' + (n ? "need" : "share") + '"><b>' + (n ? n + (n === 1 ? " student is" : " students are") + " waiting <em>for you</em>." : "Bring your <em>next student</em> with your own link.") + "</b><span>" + IC.bolt + (n ? "See what is needed" : "Share your link") + IC.chev + "</span></button>"
      + "<h2>Accounts</h2>" + (own.member ? "" : row({ go:"personal", ic:photo(), t:"Personal", s:"Only for you", v:me.open ? me.total == null ? "\u2014" : usd(me.total) : me.asked ? "On its way" : own.ok ? "Set up" : "", vs:"" }))
      + row({ go:"wallet", ic:MARK, sq:1, t:E(ag.agency_name || "Your agency"), s:"Business", v:tot, vs:"" })
      + row({ go:"commission", ic:IC.pct, sq:1, t:"Commission", s:cash(r.com.pending, r.com.cur) + " on the way", v:cash(r.com.total, r.com.cur), vs:cash(r.com.paid, r.com.cur) + " paid" })
      + '<button type="button" class="lk-w" data-go="add">' + IC.plus + "<span>Add a student</span></button>"
      + '<h2><button type="button" data-go="students">Students' + IC.chev + "</button></h2>" + (r.students.length ? '<div class="lk-st">' + r.students.slice(0, 4).map(function(s){ return P.row(s); }).join("") + "</div>" : '<p class="lk-e0">The students you bring show up here.</p>')
      + '<h2><button type="button" data-go="wallet">Activity' + IC.chev + "</button></h2>" + (mv.length ? '<div class="lk-mv">' + mv.slice(0, 5).map(P.mv).join("") + "</div>" : '<p class="lk-e0">' + IC.clock + "<b>No activity yet</b>Payments, transfers and withdrawals land here.</p>") + "</div>";
    box.querySelector(".lk-h").onclick = function(e){ var m = e.target.closest("[data-m]"); if(m){ tap("tick"); return P.mvOpen(mv[+m.getAttribute("data-m")]); } var b = e.target.closest("[data-go]"); if(!b) return; tap("tick"); go(b.getAttribute("data-go"), box); };
  };
  L.moved = function(){ W.at = 0; };
  function go(k, box){ var X = OXP3; ({ send:function(){ X.pay(); }, request:function(){ X.request(); }, deposit:function(){ X.deposit(); }, transfer:function(){ L.transfer(); }, need:function(){ OX.go("students", "~need"); }, share:function(){ X.share(); }, wallet:function(){ OX.go("wallet"); }, commission:function(){ OX.go("wallet", "commission"); }, personal:function(){ L.personal(); }, add:function(){ X.add(); }, students:function(){ OX.go("students"); }, again:function(){ W.at = 0; L.home(box); } }[k] || function(){})(); }
  /* the personal account and Transfer live in wallet.js, the same screens the team has */
  L.personal = function(){ orbPersonal(); };
  L.transfer = function(){ orbTransfer("business"); };
  /* calm (owner, 30 Dec: "I hate the animation … make it look like X"): nothing pops, floats or shakes; a menu is X's action sheet, something to choose or write is its own page.
     Only the new look, so he can try it first. The rules: calm.css (made by tests/tools-calm.py) */
  var CALM = null, VER = /[?&]v=[^&]*/.exec((D.currentScript || {}).src || "") || ["?v=1"];
  function calm(){ if(CALM) return; var l = CALM = D.createElement("link"), v = VER; l.rel = "stylesheet"; l.href = "/assets/claude/x/calm.css" + v[0]; H.appendChild(l);
    function kind(){ var w = D.getElementById("ox-sheet"), s = w && w.querySelector(".ox-sheet"), b = s && s.querySelector(".ox-sh-b"); if(!b) return; var all = b.querySelectorAll("button,a[href]"), txt = 0;
      b.querySelectorAll("button,a[href]").forEach(function(x){ txt += x.textContent.trim().length; });
      var menu = all.length > 0 && all.length < 12 && !b.querySelector("input,textarea,select,img,video,canvas,table,p,h2,h3,label,small,.ta-tpl") && b.textContent.trim().length - txt < 4;
      s.classList.toggle("lk-menu", menu); s.classList.toggle("lk-page", !menu && (!!b.querySelector("textarea,.ta-tpl,iframe") || b.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]),select').length > 1)); }
    var mo = new MutationObserver(function(ms){ for(var i = 0; i < ms.length; i++) for(var a = ms[i].addedNodes, k = 0; k < a.length; k++) if(a[k].nodeType === 1 && (a[k].id === "ox-sheet" || (a[k].closest && a[k].closest("#ox-sheet")))){ kind(); return; } });
    (function go(){ if(!D.body) return setTimeout(go, 30); mo.observe(D.body, { childList:true, subtree:true }); })();
  }
  /* partner: the Home of his references stays; the still look is off there, so the bar and every animation move as they do for all partners (31 Dec: "there are some animations that have been removed, especially the partners") */
  function side(){ var still = !(window.OX && OX.role === "partner"); if(CALM && CALM.disabled === still) CALM.disabled = !still; }
  function hook(n){
    try{ side(); if(window.OX && OX.role === "partner" && window.OXP3 && OXP3.lk && OX.R && OX.R.byId && OX.R.byId.overview && !OX.R.byId.overview.__lk){ var s = OX.R.byId.overview; s.__lk = 1; s.render = function(c){ return L.home(c); }; if(OX.cur === "overview") OX.refresh(); } }catch(e){}
    setTimeout(function(){ hook(n + 1); }, n < 200 ? 60 : 1000);
  }
  /* everybody sees the sign-in; every student the rest (1 Jan 2027: student.js puts the class on when the portal is a student's); team and partners only on the owner's own devices, until he launches it */
  (function on(){ if(H.classList.contains("lk")){ calm(); return hook(0); } var m = new MutationObserver(function(){ if(H.classList.contains("lk")){ m.disconnect(); calm(); hook(0); } }); m.observe(H, { attributes:true, attributeFilter:["class"] }); })();
})();
