/* myORBUNI partner portal v3 (owner's reference screens, 15 Dec: Overview · Students · Updates · AI · Earnings).
   Loads right after orb-x-pth.js and reshapes the registered "partner" role. Same data and the same server calls as
   orb-x-partner.js / orb-x-create.js (nothing new on the server): partners, profiles, applications, documents,
   finance_transactions, pending_students + invite-student-login. Patterns from Whop: big balance, range chips, action tiles,
   grouped More list, status pills, every action shows a processing state. Motion: kinetic greeting, count-up numbers,
   staggered rise, bars that grow, spring presses. Phone: floating glass pill top bar + glass tab bar. Laptop: top pill nav. */
(function(){
  "use strict";
  if(window.__p3) return;
  function ready(){ return window.OX && OX.roles && OX.roles.partner && OX.roles.partner.byId; }
  if(!ready()){ var n0 = 0, t0 = setInterval(function(){ if(ready() || ++n0 > 200){ clearInterval(t0); if(ready()) boot(); } }, 50); return; }
  boot();

  function boot(){
  if(window.__p3) return; window.__p3 = 1;
  var R = OX.roles.partner, E = OX.esc, J = OX.jsq, I = OX.i, H = document.documentElement;
  function sb(){ return OX.sb(); } function P(){ return OX.prof() || {}; } function me(){ return OX.me ? OX.me() : {}; }
  var SV = {
    link:'<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
    spark:'<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/><path d="M19 15.5c.3 1.9 1 2.6 2.5 3-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.4 2.2-1.1 2.5-3z"/></svg>',
    card:'<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/></svg>',
    down:'<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg>',
    hist:'<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 4v4.5H8M12 7.5V12l3 2"/></svg>',
    edit:'<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/></svg>',
    bolt:'<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/></svg>'
  };
  var GLOBE = '<img src="/assets/brand/orbuni-mark-transparent-112.png" alt="" width="30" height="30">';
  var ST = { draft:"Draft", submitted:"Submitted", in_review:"Being reviewed", docs_needed:"Documents needed", sent_to_university:"With the university", offer_received:"Offer received", offer_accepted:"Offer accepted", deposit_paid:"Deposit paid", visa_stage:"Visa", enrolled:"Enrolled", rejected:"Not accepted" };
  var TONE = { draft:"amber", docs_needed:"amber", submitted:"blue", in_review:"blue", sent_to_university:"blue", offer_received:"green", offer_accepted:"green", deposit_paid:"green", visa_stage:"gold", enrolled:"green", rejected:"grey" };
  var RANK = { draft:1, docs_needed:1, submitted:2, in_review:2, sent_to_university:2, offer_received:3, offer_accepted:3, deposit_paid:4, visa_stage:4, enrolled:5 };
  var STAGES = [["Signed up","Signed"],["Documents","Docs"],["Applied","Applied"],["Offer","Offer"],["Visa","Visa"],["Enrolled","Enrolled"]];
  var DOCK = { passport:"Passport", transcript:"Transcript", diploma:"Diploma", photo:"Photo", cv:"CV", english:"English test", language:"English test", motivation:"Motivation letter", recommendation:"Recommendation", offer:"Offer letter", visa:"Visa letter" };
  var DOCS = { pending:["In review","amber"], uploaded:["In review","amber"], in_review:["In review","amber"], verified:["Approved","green"], approved:["Approved","green"], rejected:["Needs fixing","red"] };
  function reduced(){ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
  function pill(t, tone){ return '<span class="p3-pill ' + (tone || "grey") + '">' + E(t) + "</span>"; }
  function face(s, sz){ return OX.face(OX.name(s) || "Student", s.photo_path, sz || null, null, s.id); }
  function money(n, cur){ return OX.money(Math.round(Number(n) || 0), cur || "USD"); }
  function chev(){ return I("chev", "p3-chev"); }

  /* ---------- data ---------- */
  var C = null, MON = null, BUSY = null;
  async function load(force){
    if(C && !force && Date.now() - C.at < 30000) return C;
    if(BUSY) return BUSY;
    BUSY = (async function(){
      var pid = P().partner_id;
      var q = await Promise.all([
        pid ? sb().from("partners").select("*").eq("id", pid).maybeSingle() : Promise.resolve({ data:null }),
        pid ? sb().from("profiles").select("id,first_name,last_name,email,phone,whatsapp,photo_path,created_at,counsellor_id").eq("partner_id", pid).eq("role", "student").order("created_at", { ascending:false }) : Promise.resolve({ data:[] })
      ]);
      var st = q[1].data || [], apps = [], docs = [], staff = {};
      if(st.length){
        var ids = st.map(function(x){ return x.id; });
        var r2 = await Promise.all([
          sb().from("applications").select("id,profile_id,status,choice_rank,updated_at,created_at,programmes(course,universities(name))").in("profile_id", ids).neq("status", "withdrawn").order("updated_at", { ascending:false }),
          sb().from("documents").select("id,profile_id,kind,status,uploaded_at,original_name").in("profile_id", ids).order("uploaded_at", { ascending:false })
        ]);
        apps = r2[0].data || []; docs = r2[1].data || [];
        var cids = st.map(function(x){ return x.counsellor_id; }).filter(function(x, i, a){ return x && a.indexOf(x) === i; });
        if(cids.length){ try{ var r3 = await sb().from("profiles").select("id,first_name,last_name,photo_path,job_title").in("id", cids); (r3.data || []).forEach(function(x){ staff[x.id] = x; }); }catch(e){} }
      }
      var by = {}; st.forEach(function(x){ by[x.id] = x; });
      C = { at:Date.now(), ag:q[0].data, students:st, by:by, apps:apps, docs:docs, staff:staff };
      return C;
    })();
    try{ return await BUSY; } finally { BUSY = null; }
  }
  /* the demo agency only (owner, 31 Dec 2026, to show the portal in a meeting): sample numbers drawn on the screen. No real money, nothing written to the books, every other agency reads its own. */
  var DEMO = "10784d62-e176-463f-8841-14361c358028";
  function demo(){ return !!(C && C.ag && C.ag.id === DEMO); }
  function demoMoney(){ var d = function(k){ return isoDay(-k); }; return [["Commission · Kwame Demo-Mensah", 80, "pending", 2], ["Commission · Amara Demo-Okafor", 120, "paid", 9]].map(function(x, i){ return { id:"demo-" + i, kind:"commission", amount:x[1], currency:"USD", status:x[2], description:x[0], occurred_on:d(x[3]), created_at:d(x[3]) + "T10:00:00Z" }; }); }
  function demoWallet(b){
    var D = 864e5, now = Date.now(), ago = function(d){ return new Date(now - d * D).toISOString(); }, a = b.action, rg = b.range || "1M";
    var all = [["Payment received", "Fatima Demo-Bello", 450, 1, "payment"], ["Transfer received", "myORBUNI", 120, 9, "transfer"], ["Payment received", "Yusuf Demo-Diallo", 380, 16, "payment"], ["Payment received", "Amara Demo-Okafor", 350, 24, "payment"], ["Payment received", "Kwame Demo-Mensah", 400, 45, "payment"], ["Payment received", "Amara Demo-Okafor", 300, 80, "payment"]].map(function(x, i){ return { id:"demo-w" + i, of:"demo-w" + i, kind:x[4], what:x[0], name:x[1], amount:x[2], at:ago(x[3]), ready:null, note:"", status:"", local:null }; });
    var by = { "1D":["hour", 25, D / 24], "1W":["day", 8, D], "1M":["day", 31, D], "1Y":["week", 53, 7 * D], ALL:["month", 13, 30 * D] }[rg] || ["day", 31, D];
    var T = Array.from({ length:by[1] }, function(_, i){ return now - (by[1] - 1 - i) * by[2]; }), sum = function(f){ return all.filter(f).reduce(function(n, x){ return n + x.amount; }, 0); };
    var line = function(){ var pts = T.map(function(t){ return { t:t, v:sum(function(x){ return Date.parse(x.at) <= t; }) }; }); return { range:rg, by:by[0], start:pts[0].v, end:2000, pts:pts }; };
    if(a === "money_now") return { ok:true, total:2000 };
    if(a === "wallet_line") return { ok:true, line:line() };
    if(a === "wallet_moves") return { ok:true, act:all.filter(function(x){ return b.dir !== "out" || x.amount < 0; }), fees:[], next:"" };
    if(a === "wallet_stats"){
      var from = T[0], span = now - from, pay = function(x){ return x.kind === "payment"; }, at = function(x){ return Date.parse(x.at); };
      var pts = function(f){ return T.map(function(t){ return { t:t, v:f(t - by[2], t) }; }); }, tot = function(p){ return p.reduce(function(n, x){ return n + x.v; }, 0); };
      var pm = pts(function(u, v){ return sum(function(x){ return pay(x) && at(x) > u && at(x) <= v; }); }), pn = pts(function(u, v){ return all.filter(function(x){ return pay(x) && at(x) > u && at(x) <= v; }).length; }), zero = pts(function(){ return 0; }), prev = rg === "ALL" ? null : sum(function(x){ return pay(x) && at(x) > from - span && at(x) <= from; });
      var one = function(k, money, p, pv){ return { k:k, money:money, total:tot(p), prev:pv, pts:p }; };
      return { ok:true, stats:{ range:rg, by:by[0], list:[one("gross", true, pm, prev), one("net", true, pm, prev), one("mrr", true, zero, 0), one("arr", true, zero, 0), one("new", false, pn, rg === "ALL" ? null : 0), one("seen", false, zero, 0)] } };
    }
    return { ok:true, total:2000, hold:[{ symbol:"USD", name:"US Dollar", units:2000, usd:2000, ready:2000, pending:0, held:0, days:[] }], line:line(), act:all, fees:[], next:"", act_ok:true };
  }
  /* real money that arrives in the demo account from now on (a live deposit) is added on top of the sample, with its own line */
  var DR = { x:0, act:[] };
  async function demoReal(b){
    var a = b.action, d = demoWallet(b);
    if(a === "wallet" || a === "money_now"){ var r = await setupReal(b); if(r && r.ok && typeof r.total === "number") DR.x = Math.max(-2000, Math.round((r.total - .5) * 100) / 100); if(r && Array.isArray(r.act)) DR.act = r.act.filter(function(x){ return Date.parse(x.at) > Date.parse("2026-12-31T14:00:00Z"); }); }
    if(d.total != null) d.total += DR.x; if(d.hold){ d.hold[0].units = d.hold[0].usd = d.hold[0].ready = d.total; }
    if(d.line){ d.line.end += DR.x; d.line.pts[d.line.pts.length - 1].v += DR.x; }
    if(d.act) d.act = DR.act.filter(function(x){ return !b.dir || (b.dir === "in") === (x.amount > 0); }).concat(d.act);
    return d;
  }
  async function moneyLoad(force){
    if(MON && !force && Date.now() - MON.at < 30000) return MON;
    await load();
    var r = demo() ? { data:demoMoney() } : C && C.ag ? await sb().from("finance_transactions").select("id,kind,amount,currency,status,description,occurred_on,created_at").eq("partner_id", C.ag.id).order("occurred_on", { ascending:false }).limit(500) : { data:[] };
    var t = (r.data || []).filter(function(x){ return x.status !== "void"; }), sum = function(f){ return t.filter(f).reduce(function(n, x){ return n + Number(x.amount || 0); }, 0); };
    MON = { at:Date.now(), t:t, all:r.data || [], paid:sum(function(x){ return x.status === "paid"; }), pending:sum(function(x){ return x.status !== "paid"; }), cur:(t[0] && t[0].currency) || "USD", err:r.error };
    MON.total = MON.paid + MON.pending;
    return MON;
  }
  function approved(){ return C && C.ag && C.ag.status === "approved"; }
  function stageOf(sid){ var best = 0, last = null; C.apps.forEach(function(a){ if(a.profile_id !== sid) return; var r = RANK[a.status] || 0; if(r >= best){ best = r; last = a; } }); return { i:best, app:last }; }
  function latestApp(sid){ return C.apps.filter(function(a){ return a.profile_id === sid; }).sort(function(a, b){ return String(b.updated_at || "").localeCompare(String(a.updated_at || "")); })[0] || null; }
  function statusOf(s){ var a = latestApp(s.id); return a ? { t:ST[a.status] || a.status, tone:TONE[a.status] || "blue", k:a.status, at:a.updated_at } : { t:"Signed up", tone:"grey", k:"signed", at:s.created_at }; }
  function needs(s){ var k = statusOf(s).k; return k === "signed" || k === "draft" || k === "docs_needed" || k === "offer_received"; }
  function rate(){ var r = C && C.ag && C.ag.commission_rate; return r != null && r !== "" ? Number(r) : null; }
  function refUrl(){ var id = (C && C.ag && C.ag.id) || P().partner_id || ""; return id ? "https://myorbuni.com/r/p-" + String(id).replace(/-/g, "").slice(0, 8) : ""; }
  function first(){ var p = P(); return p.first_name || String((C && C.ag && C.ag.agency_name) || "there").split(/\s+/)[0]; }
  function hello(){ var h = new Date().getHours(); return h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; }

  /* ---------- motion helpers ---------- */
  function countUp(root){
    (root || document).querySelectorAll("[data-count]:not([data-counted])").forEach(function(el){
      el.setAttribute("data-counted", "1");
      var to = Number(el.getAttribute("data-count")) || 0, cur = el.getAttribute("data-cur") || ""; el.textContent = cur ? money(to, cur) : String(Math.round(to)); /* the number is simply there, as in his recording: nothing counts up from 0 (31 Dec 2026) */
    });
  }
  function words(t){ return String(t).split(" ").map(function(w, i){ return '<span class="p3-w" style="--i:' + i + '">' + E(w) + "</span>"; }).join(" "); }
  function rise(root){ var k = 0; (root || document).querySelectorAll(".p3-r:not(.p3-on)").forEach(function(el){ el.style.setProperty("--d", (k++ * 55) + "ms"); requestAnimationFrame(function(){ el.classList.add("p3-on"); }); }); }
  function after(box){ requestAnimationFrame(function(){ rise(box); countUp(box); setTimeout(function(){ box.querySelectorAll(".p3-bar i").forEach(function(b){ b.style.transform = "scaleX(" + (b.getAttribute("data-w") || 0) + ")"; }); }, 120); }); }
  function skel(kind){
    if(kind === "overview") return '<div class="p3-pg"><div class="p3-hero p3-sk"></div><div class="p3-tiles">' + [1,2,3,4].map(function(){ return '<div class="p3-tile p3-sk"></div>'; }).join("") + '</div><div class="p3-card p3-sk" style="height:150px"></div><div class="p3-card p3-sk" style="height:260px"></div></div>';
    return '<div class="p3-pg">' + [1,2,3,4,5,6].map(function(){ return '<div class="p3-skrow"><i></i><span><b></b><small></small></span></div>'; }).join("") + "</div>";
  }
  function busy(btn, on, label){ if(!btn) return; if(on){ btn.dataset.t = btn.innerHTML; btn.disabled = true; btn.classList.add("p3-busy"); btn.innerHTML = '<span class="p3-spin"></span><span>' + E(label || "Working…") + "</span>"; } else { btn.disabled = false; btn.classList.remove("p3-busy"); if(btn.dataset.t) btn.innerHTML = btn.dataset.t; } }
  function done(btn, label){ if(!btn) return; btn.classList.remove("p3-busy"); btn.classList.add("p3-ok"); btn.innerHTML = I("check") + "<span>" + E(label || "Done") + "</span>"; setTimeout(function(){ btn.classList.remove("p3-ok"); btn.disabled = false; if(btn.dataset.t) btn.innerHTML = btn.dataset.t; }, 1600); }
  function locked(box){ box.innerHTML = '<div class="p3-pg"><div class="p3-card p3-lock p3-r"><span class="p3-lock-ic">' + I("clock") + '</span><h2>Your agency is being reviewed</h2><p>Once myORBUNI approves your agency you get your students, your link and your commission here. We usually reply within one working day.</p><button class="p3-btn gold" onclick="OX.go(\'spaces\')">' + I("chat") + "<span>Talk to myORBUNI</span></button></div></div>"; after(box); }

  /* ---------- shared actions ---------- */
  var X = window.OXP3 = {};
  X.add = function(){ try{ window.OXP.add(); }catch(e){ OX.toast("Couldn’t open the form", true); } };
  X.share = function(btn){ var u = refUrl(); if(!u) return; try{ localStorage.setItem("p3-shared", "1"); }catch(e){}
    if(navigator.share && matchMedia("(pointer:coarse)").matches){ navigator.share({ title:"myORBUNI", text:"Start your free study-abroad assessment with myORBUNI", url:u }).catch(function(){}); return; }
    try{ navigator.clipboard.writeText(u).then(function(){ if(btn) done(btn, "Link copied"); else OX.toast("Link copied"); }, function(){ prompt("Copy your link", u); }); }catch(e){ prompt("Copy your link", u); } };
  /* Websites (24 Dec 2026): their own page here, or the button on the website they have. The files come when somebody opens it. */
  var SP = null; X.site = function(){ (SP || (SP = new Promise(function(ok, no){ var s = document.querySelector('script[src*="/x/partner.js"]') || document.querySelector('script[src*="/claude/partner.js"]'), u = s ? s.src : "/assets/claude/x/partner.js", n = 0, done = function(){ if(++n === 2) window.ORBSITES ? ok() : no(new Error("x")); }, l = document.createElement("link"), j = document.createElement("script"); l.rel = "stylesheet"; l.href = u.replace("partner.js", "sites.css"); l.onload = l.onerror = done; j.src = u.replace("partner.js", "sites.js"); j.onload = done; j.onerror = function(){ no(new Error("x")); }; document.head.appendChild(l); document.head.appendChild(j); }))).then(function(){ ORBSITES.open(); }, function(){ SP = null; OX.toast("This page did not load. Check your internet and try again.", true); }); };
  /* what myORBUNI keeps, per partner (24 Dec 2026): the number comes from the database (my_fees) and stays right on every screen that is open */
  var FEES = null; function cf(k){ k = k || "commission"; if(!FEES){ try{ FEES = JSON.parse(localStorage.getItem("p3-fees")) || {}; }catch(e){ FEES = {}; }
      try{ sb().rpc("my_fees").then(function(r){ if(!r || !r.data || r.data.commission == null) return; FEES = r.data; try{ localStorage.setItem("p3-fees", JSON.stringify(FEES)); }catch(e){} [].forEach.call(document.querySelectorAll("[data-cf]"), function(b){ var v = FEES[b.getAttribute("data-cf")]; if(v != null) b.textContent = v + "%"; }); }, function(){}); }catch(e){} }
    var v = FEES[k] != null ? FEES[k] : { commission:5, own:2, market:22 }[k]; return '<span data-cf="' + k + '">' + v + "%</span>"; }
  X.withdraw = function(){ if(typeof window.payoutsX === "function") window.payoutsX(); else OX.go("wallet"); };
  X.student = function(id){ if(innerWidth >= 900){ OX.go("students", id); return; } detailPush(id); };
  X.space = async function(id, btn){ busy(btn, true, "Opening Space…"); try{ var r = await sb().rpc("open_partner_student", { p_student:id }); if(r.error) throw r.error; var ch = typeof r.data === "string" ? r.data : (r.data && (r.data.id || r.data.channel_id)); done(btn, "Opened"); setTimeout(function(){ OX.go("spaces", ch || ""); }, 350); }catch(e){ busy(btn, false); OX.toast(OX.err ? OX.err(e) : "Couldn’t open Space", true); } };
  /* ---------- Space (23 Dec 2026, owner: "the design of Space is not updated"): the same calm chat list as the team has. Title and filter in one line, chats
     from edge to edge, a round button to write to someone, and the students they have not written to yet. */
  var NEWCHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.2A8 8 0 1 0 12 19.4H4.6l1.9-2.4"/><path d="M18.5 14.6v6.8M15.1 18h6.8"/></svg>';
  X.spacePage = function(pg){
    if(pg.classList.contains("two") || pg.classList.contains("has-thread")) return; var h = pg.querySelector(".oxm-lh"), nav = pg.querySelector(".oxm-filt"), side = pg.querySelector(".oxm-side"), rows = pg.querySelector("#oxm-rows"), q = pg.querySelector("#oxm-q"); if(!h || !nav || !rows) return;
    pg.classList.add("cx-pp"); q.placeholder = "Search";
    var all = document.createElement("button"); all.type = "button"; all.className = "cx-all"; all.innerHTML = '<span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>'; h.appendChild(all);
    function lab(){ var on = nav.querySelector(".on"); all.firstChild.textContent = on ? on.textContent : "All"; all.setAttribute("aria-label", "Show: " + all.firstChild.textContent); }
    lab(); all.onclick = function(){ OM.menu(all, [].map.call(nav.querySelectorAll("[data-f]"), function(x){ return { label:x.textContent, icon:I(x.classList.contains("on") ? "check" : { all:"chat", unread:"bell", direct:"user", groups:"users" }[x.dataset.f] || "chat"), go:function(){ x.click(); lab(); sug(); } }; })); };
    var fb = document.createElement("button"); fb.type = "button"; fb.className = "cx-new"; fb.setAttribute("aria-label", "New message"); fb.innerHTML = NEWCHAT; fb.onclick = X.newChat; pg.appendChild(fb);
    var sg = document.createElement("section"); sg.className = "cx-sug"; sg.hidden = true; side.appendChild(sg); var L = null;
    function had(){ return [].map.call(rows.querySelectorAll(".oxm-r1 b"), function(b){ return b.textContent.trim().toLowerCase(); }); }
    function sug(){ if(!L) return; var n = had(), l = L.filter(function(s){ return n.indexOf((OX.name(s) || "").trim().toLowerCase()) < 0; }).slice(0, 5); sg.hidden = !l.length || !!q.value.trim() || !nav.querySelector('[data-f="all"].on'); if(sg.hidden || sg.dataset.k === l.map(function(s){ return s.id; }).join()) return; sg.dataset.k = l.map(function(s){ return s.id; }).join();
      sg.innerHTML = "<header><b>Your students</b></header>" + l.map(function(s){ return '<button type="button" class="cx-sr" data-s="' + E(s.id) + '">' + face(s, "lg") + "<div><b>" + E(OX.name(s) || s.email) + "</b><small>" + E(statusOf(s).t) + '</small></div><i>Write</i></button>'; }).join(""); try{ ORBX.pin(sg); }catch(e){} }
    sg.onclick = function(e){ var b = e.target.closest("[data-s]"); if(b) openTo(b.dataset.s, b); };
    q.addEventListener("input", sug);
    /* an empty chat with us says what it is for */
    function dressRows(){ rows.querySelectorAll(".oxm-row").forEach(function(r){ if(r.__p) return; r.__p = 1; var b = r.querySelector(".oxm-r1 b"), p = r.querySelector(".oxm-r2 p"); if(!b || !p) return; var us = /^myORBUNI team$/i.test(b.textContent.trim()); if(us) b.insertAdjacentHTML("beforeend", TICK); if(/^No messages yet$/i.test(p.textContent.trim())) p.textContent = us ? "Ask us anything: students, documents, money" : "Say hello"; }); sug(); }
    new MutationObserver(dressRows).observe(rows, { childList:true }); dressRows();
    load().then(function(){ L = (C && C.students || []).slice(); sug(); }).catch(function(){});
  };
  async function openTo(id, b){ if(b){ if(b.__b) return; b.__b = 1; } try{ var r = await sb().rpc("open_partner_student", { p_student:id }); if(r.error) throw r.error; OX.go("spaces", typeof r.data === "string" ? r.data : (r.data && (r.data.id || r.data.channel_id)) || ""); }catch(e){ OX.toast(OX.err ? OX.err(e) : "Couldn\u2019t open the chat. Try again.", true); } if(b) b.__b = 0; }
  /* write to someone: us first, then every student */
  X.news = function(){ window.open("/whats-new/", "_blank", "noopener"); };
  X.newChat = async function(){ var b = OX.sheet('<div class="oxm-search p3-nc-q">' + I("search") + '<input type="search" placeholder="Search your students" aria-label="Search your students" autocomplete="off"></div><div class="p3-nc"></div>', { title:"New message" }), box = b.querySelector(".p3-nc"), inp = b.querySelector("input"); try{ await load(); }catch(e){} var L = (C && C.students || []).slice().sort(function(x, y){ return (OX.name(x) || "").localeCompare(OX.name(y) || ""); });
    function draw(q){ box.innerHTML = (!q || "myorbuni team".indexOf(q) > -1 ? '<button type="button" class="cx-sr" data-t="1"><img src="' + ORBX.img("groups/logo.png") + '" alt=""><div><b>myORBUNI team' + TICK + "</b><small>Students, documents, money</small></div></button>" : "") + L.filter(function(s){ return !q || ((OX.name(s) || "") + " " + (s.email || "")).toLowerCase().indexOf(q) > -1; }).slice(0, 80).map(function(s){ return '<button type="button" class="cx-sr" data-s="' + E(s.id) + '">' + face(s, "lg") + "<div><b>" + E(OX.name(s) || s.email) + "</b><small>" + E(statusOf(s).t) + "</small></div></button>"; }).join("") || '<p class="p3-dim" style="padding:22px 4px;text-align:center">Nobody with that name.</p>'; try{ ORBX.pin(box); }catch(e){} }
    draw(""); inp.oninput = function(){ draw(this.value.trim().toLowerCase()); };
    box.onclick = function(e){ var t = e.target.closest("[data-t],[data-s]"); if(!t) return; OX.closeSheet(); var id = t.dataset.s; setTimeout(function(){ id ? openTo(id) : X.coun(); }, 260); }; };
  X.wa = function(id){ var s = C && C.by[id]; if(!s) return; var ph = String(s.whatsapp || s.phone || "").replace(/\D/g, ""); var st = statusOf(s);
    var msg = "Hi " + (s.first_name || "") + ", it’s " + ((C.ag && C.ag.agency_name) || "your agent") + ". " + nextStep(s).wa;
    window.open("https://wa.me/" + ph + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); };
  X.more = function(id){ var s = C && C.by[id]; if(!s) return; var ph = s.whatsapp || s.phone;
    OX.sheet('<div class="p3-menu">' + (ph ? '<button onclick="OX.closeSheet(true);OXP3.wa(\'' + J(id) + '\')">' + I("wa") + "<span>Message on WhatsApp</span></button>" : "")
      + (s.email ? '<a href="mailto:' + E(s.email) + '">' + I("mail") + "<span>Email " + E(s.first_name || "them") + "</span></a>" : "")
      + '<button onclick="OX.closeSheet(true);OXP3.copy(\'' + J(s.email || "") + '\')">' + I("copy") + "<span>Copy email</span></button></div>", { title:OX.name(s) }); };
  var INFO = {
    commission:["How commission works", "You earn your rate on the service fee each student you referred pays to myORBUNI. It shows as <b>On the way</b> straight away and moves to <b>Paid to you</b> once the university confirms enrolment. If a payment is refunded, its commission is cancelled."],
    stages:["The six steps", "<b>Signed up</b> \u2192 <b>Documents</b> \u2192 <b>Applied</b> \u2192 <b>Offer</b> \u2192 <b>Visa</b> \u2192 <b>Enrolled</b>. Each student sits at the furthest step any of their applications has reached."],
    wallet:["Your wallet", "This is your own myORBUNI wallet. Commission you withdraw from <b>Commission</b> arrives here once our finance team approves it. From here you can withdraw to your bank, mobile money or crypto. You verify your identity once before your first withdrawal — it keeps your money safe."],
    payout:["Getting paid", "Ask for a withdrawal any time your balance is paid out. You see the commission, our part for processing and what you receive before you ask. myORBUNI sends it to your myORBUNI wallet, and from there to your bank or mobile money; two people on our finance team approve every payout."]
  };
  X.info = function(k){ var x = INFO[k]; if(!x) return; OX.sheet('<div class="p3-infos"><p>' + x[1] + "</p></div>", { title:x[0] }); };
  X.copy = function(t){ try{ navigator.clipboard.writeText(t); OX.toast("Copied"); }catch(e){} };

  /* ---------- Overview ---------- */
  async function overview(box){
    box.innerHTML = skel("overview");
    await load(true); if(!approved()) return locked(box);
    var m = await moneyLoad(true), ag = C.ag; await plan();
    var active = C.students.filter(function(s){ return statusOf(s).k !== "enrolled"; }).length;
    var need = C.students.filter(needs).sort(function(a, b){ return String(statusOf(b).at || "").localeCompare(String(statusOf(a).at || "")); });
    var offers = C.apps.filter(function(a){ return a.status === "offer_received" || a.status === "offer_accepted"; });
    var waiting = C.apps.filter(function(a){ return a.status === "offer_received"; }).length;
    var withApps = {}; C.apps.forEach(function(a){ withApps[a.profile_id] = 1; });
    var g = STAGES.map(function(){ return 0; }); C.students.forEach(function(s){ g[stageOf(s.id).i]++; }); var mx = Math.max.apply(null, g.concat([1]));
    var d = new Date().toLocaleDateString(undefined, { weekday:"short", month:"short", day:"numeric" }), r = rate();
    var asks = ["“Who is missing documents?”", "“How are my students doing?”", "“Find a cheap English-taught bachelor”"];
    box.innerHTML = '<div class="p3-pg p3-ov">'
      + '<section class="p3-hero"><div class="p3-hero-bg" aria-hidden="true" style="background-image:url(' + X.hero()[0] + ')"></div>' + '<div class="p3-hero-in">'
      + '<div class="p3-hero-top"><small>' + E(d) + " · " + E(ag.agency_name || "") + '</small><button class="p3-btn glass sm" onclick="OXP3.withdraw()">Withdraw</button></div>'
      + '<h1 class="p3-greet">' + words(hello() + ", " + first()) + X.tick() + "</h1>"
      + '<div class="p3-money"><div class="p3-total"><small>Commission' + (r != null ? " · " + E(r) + "% rate" : "") + ' <button class="p3-info" aria-label="How commission works" onclick="event.stopPropagation();OXP3.info(\'commission\')">i</button></small><b data-count="' + m.total + '" data-cur="' + E(m.cur) + '">' + E(money(m.total, m.cur)) + "</b></div>"
      + '<div class="p3-sub"><span><small>On the way</small><b data-count="' + m.pending + '" data-cur="' + E(m.cur) + '">' + E(money(m.pending, m.cur)) + '</b></span><span><small>Paid to you</small><b data-count="' + m.paid + '" data-cur="' + E(m.cur) + '">' + E(money(m.paid, m.cur)) + "</b></span></div></div>"
      + '<div class="p3-acts"><button class="p3-btn gold" onclick="OXP3.add()">' + I("plus") + '<span>Add a student</span></button><button class="p3-btn glass" onclick="OXP3.share(this)">' + SV.link + '<span>Share link</span></button><button class="p3-btn glass p3-wide" onclick="OX.go(\'wallet\')">' + SV.card + "<span>Earnings</span></button></div>"
      + "</div></section>"
      + '<div class="p3-tiles">'
      + '<button class="p3-tile p3-r" onclick="OX.go(\'students\')"><small>Active students</small><b data-count="' + active + '">' + active + "</b><span>" + need.length + (need.length === 1 ? " needs" : " need") + " your action</span></button>"
      + '<button class="p3-tile p3-r" onclick="OX.go(\'students\',\'~offers\')"><small>Offers received</small><b data-count="' + offers.length + '">' + offers.length + "</b><span>" + waiting + " awaiting a decision</span></button>"
      + '<button class="p3-tile p3-r" onclick="OX.go(\'more\',\'apps\')"><small>Applications</small><b data-count="' + C.apps.length + '">' + C.apps.length + "</b><span>Across " + Object.keys(withApps).length + " students</span></button>"
      + '<button class="p3-tile p3-ai p3-r' + (PLAN.lvl < 2 ? " locked" : "") + '" onclick="OX.go(\'ai\')"><small><i>my</i>ORBUNI AI' + (PLAN.lvl < 2 ? lockChip() : "") + "</small><b>" + SV.spark + 'Ask</b><span class="p3-rot">' + (PLAN.lvl < 2 ? "Unlock with the Growth plan" : E(asks[new Date().getMinutes() % asks.length])) + "</span></button></div>"
      + '<div id="p3-gift"></div><div id="p3-coun"></div>'
      + '<section class="p3-card p3-where p3-r"><header><h2>Where your students are <button class="p3-info" aria-label="About the steps" onclick="OXP3.info(\'stages\')">i</button></h2><button class="p3-lnk" onclick="OX.go(\'students\')">' + C.students.length + " total</button></header><div class=\"p3-stages\">"
      + STAGES.map(function(s, i){ return '<button class="p3-stage" onclick="OX.go(\'students\',\'~s' + i + '\')"><b data-count="' + g[i] + '">' + g[i] + '</b><small><span class="p3-long">' + E(s[0]) + '</span><span class="p3-short">' + E(s[1]) + '</span></small><span class="p3-bar"><i data-w="' + (g[i] / mx).toFixed(3) + '"></i></span></button>'; }).join("") + "</div></section>"
      + '<section class="p3-card p3-need p3-r"><header><h2>Needs your attention</h2><button class="p3-lnk" onclick="OX.go(\'students\',\'~need\')">See all</button></header>'
      + (need.length ? need.slice(0, 6).map(function(x){ return rowHtml(x); }).join("") : '<div class="p3-calm">' + I("check") + "<b>You’re all caught up</b><small>Nothing needs you right now. New steps show up here.</small></div>")
      + "</section>"
      + '<div id="p3-feedc"></div>'
      + startCard(offers.length)
      + linkCard()
      + "</div>";
    after(box);
    giftCard(box.querySelector("#p3-gift"));
    feedCard(box.querySelector("#p3-feedc"));
    counsellorCard(box.querySelector("#p3-coun"));
  }
  /* ---------- phone top (18 Dec 2026, owner: like Whop): no bar, three floating pieces. "+" for quick actions, the myORBUNI pill to
     switch section or search, the photo and the bell on the right. ---------- */
  function sheetRows(rows){ return '<div class="p3-hub2 p3-sheetrows">' + rows.map(mrow).join("") + "</div>"; }
  X.create = function(){
    OX.sheet(sheetRows([
      ["OX.closeSheet(true);OXP3.add()", I("plus"), "Add a student", "Name, email and WhatsApp. We take it from there"],
      ["OX.closeSheet(true);OXP3.share()", SV.link, "Share your link", "Everyone who signs up through it is yours"],
      ["OX.closeSheet(true);OXP3.go2('request')", SV.down.replace('M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14', 'M12 20V9M7.5 13.5 12 9l4.5 4.5M5 4.5h14'), "Request money", "A payment link with a QR code"],
      ["OX.closeSheet(true);OXP3.go2pay()", I("send"), "Pay", "Your team, a person, a bank, mobile money or crypto"],
      ["OX.closeSheet(true);OX.go('ai')", SV.spark, "Ask <i>my</i>ORBUNI AI", "About your students, programmes and fees"]
    ]), { title:"Create" });
  };
  /* swipe in from the left edge: the page slides aside and this shows (21 Dec 2026: it used to show the old "Feeds" design).
     One line per place, small grey headings, like the calm lists people know. */
  /* closing the menu steps back in the history; going to the next page before that has finished would be undone by it */
  X.dr = function(f){ var ran = 0, d = document.getElementById("pth-feeds"), y = d ? d.scrollTop : 0; function run(){ if(ran++) return; removeEventListener("popstate", run); setTimeout(function(){ fromMenu(f, y); }, 0); } addEventListener("popstate", run); X.closeMenu(); setTimeout(run, 320); };
  /* Back goes where you came from (22 Dec 2026, owner: "More, then Earnings, then back: it takes me to the home page"). The place where the menu
     was opened is marked; coming back to it, from a page, a form or a sheet, opens the menu again at the same line. The page itself gets a back
     arrow in the place of the plus. Choosing another tab on the way forgets the mark: then Back is just back. */
  var FM = null, LASTH = "";
  function hs(){ return history.state || {}; }
  function unmark(){ var s = Object.assign({}, hs()); if(!s.pm) return; delete s.pm; try{ history.replaceState(Object.keys(s).length ? s : null, "", location.href); }catch(e){} }
  function arrow(){ if(!OX.el) return; OX.el.classList.toggle("p3-from", !!(FM && FM.h && location.hash === FM.h && mdPhone())); if(window.ORBBACK) ORBBACK.mark(); }
  function fromMenu(f, y){
    if(!mdPhone()) return f();
    var h0 = location.hash; FM = { h:"", h0:h0, y:y }; LASTH = h0; try{ history.replaceState(Object.assign({}, hs(), { pm:1 }), "", location.href); }catch(e){}
    window.__ocPush = 1; setTimeout(function(){ window.__ocPush = 0; }, 1300);
    f(); var me = FM, n = 0; arrow();
    /* nothing opened (they chose the page they were already on): no mark, so Back does not surprise */
    (function look(){ if(FM !== me) return; if(location.hash !== h0){ if(!me.h){ me.h = location.hash; window.__ocPush = 0; } arrow(); return; } if(OX.depth || document.getElementById("ox-sheet")) return; if(++n < 22) return setTimeout(look, 60); unmark(); FM = null; })();
  }
  X.fromBack = function(){ if(window.ORBBACK && ORBBACK.go()) return; history.back(); };
  addEventListener("hashchange", function(){ LASTH = location.hash; if(FM && !FM.h && location.hash !== FM.h0) FM.h = location.hash; arrow(); });
  addEventListener("popstate", function(){ var last = LASTH; if(!window.OX || !OX.el || OX.role !== "partner") return; setTimeout(function(){ if(!hs().pm || MD.on || !mdPhone()) return; var fm = FM, n = 0;
    if(fm && fm.h && last !== fm.h && last !== fm.h0){ unmark(); FM = null; return; }
    (function go(){ if(!hs().pm || MD.on) return; var st = OX.el && OX.el.querySelector("#ox-stack"); if(((st && st.children.length > 1) || document.getElementById("ox-sheet") || document.querySelector(".ox-sheetwrap")) && n++ < 16) return setTimeout(go, 40); if((st && st.children.length > 1) || document.getElementById("ox-sheet")) return;
      unmark(); FM = null; arrow(); X.openMenu(); if(fm && fm.y) mdBox().scrollTop = fm.y; })(); }, 20); });
  /* 22 Dec 2026 (owner): this is the one menu on a phone. "More" and the profile photo slide it in from the side; the old full-screen
     tools page is gone there (tablets and laptops keep it, they have the room). Same groups as that page, one calm line each. */
  X.drawerHtml = function(){
    var cur = OX.el && OX.el.getAttribute("data-sec"), ag = (C && C.ag) || {}, p = P(), nm = OX.name(p) || "You", lvl = PLAN ? PLAN.lvl : 0;
    var pill = function(t, k){ return '<em class="oc-more-pill' + (k ? " " + k : "") + '">' + t + "</em>"; }, lock = lvl < 2 ? pill(I("lock") + "Growth") : "";
    function row(id, go, ic, t, more){ more = more || {}; return '<button type="button" class="p3-dr-r' + (id && id === cur ? " on" : "") + (more.bad ? " bad" : "") + '" data-k="' + E((t + " " + (more.k || "")).replace(/<[^>]+>/g, "").toLowerCase()) + '" onclick="' + (more.stay ? go : "OXP3.dr(function(){" + go + "})") + '">' + ic + "<span>" + t + (more.sub ? "<small" + (more.id ? ' id="' + more.id + '"' : "") + ">" + more.sub + "</small>" : "") + "</span>" + (more.pill || "") + (more.bad ? "" : chev()) + "</button>"; }
    function sec(id, ic, t, more){ return row(id, "OX.go(\'" + id + "\')", ic, t, more); }
    var app = window.OXAPP && !OXAPP.standalone();
    return '<div class="p3-dr"><div class="p3-dr-me"><button type="button" class="p3-dr-ph" onclick="OXP3.photo()" aria-label="Change your profile photo">' + OX.face(nm, p.photo_path, "lg", null, p.id) + '<i aria-hidden="true">' + I("camera") + '</i></button><span><b>' + E(nm) + X.tick() + "</b><small>" + E(ag.agency_name || "Your agency") + " \u00b7 " + E(planName()) + '</small></span><button type="button" class="p3-dr-ed" onclick="OXP3.dr(function(){OXP3.me()})">Edit</button></div>'
      + '<label class="p3-dr-q">' + I("search") + '<input type="search" placeholder="Search" aria-label="Search the menu, students and programmes" autocomplete="off" enterkeyhint="search"></label>'
      + '<button type="button" class="p3-dr-r p3-dr-all" hidden>' + I("search") + "<span></span>" + chev() + "</button>"
      + sec("overview", I("home"), "Overview") + sec("students", I("users"), "Students", { k:"everyone you brought" }) + sec("spaces", I("chat"), "Space", { k:"chats messages" }) + sec("home", I("globe"), "Feed", { k:"news posts" }) + sec("ai", SV.spark, "<i>my</i>ORBUNI AI", { pill:lock, k:"ask assistant" })
      + "<h4>Money</h4>" + sec("wallet", I("chart"), "Earnings", { k:"commission" }) + row("", "OX.go(\'wallet\',\'wallet\')", I("wallet"), "Wallet", { k:"balance payments" }) + row("", "OXP3.go2pay()", I("send"), "Pay", { k:"send money bank mobile crypto" }) + row("", "OXP3.go2(\'request\')", SV.link, "Request money", { k:"payment link invoice" }) + row("", "OXP3.go2(\'withdrawW\')", SV.down, "Withdraw", { k:"bank payout cash out" }) + row("", "OXP3.go2(\'deposit\')", I("plus"), "Deposit", { k:"add money" }) + row("", "OXP3.summary()", SV.bill, "Balance summary", { k:"reports financial report fees payouts start end" }) + row("", "OXP3.statements()", I("doc"), "Statements", { pill:lock, k:"download history" })
      + "<h4>For students</h4>" + row("", "OXP3.add()", I("plus"), "Add a student") + sec("apps", I("doc"), "Applications", { k:"offers" }) + sec("progs", I("cap"), "Programmes", { k:"courses fees scholarships" }) + row("", "OXP3.housing()", I("home"), "Student housing", { k:"residence room" })
      + "<h4>Grow</h4>" + sec("market", I("grid"), "Marketplace", { pill:pill("Beta", "beta"), k:"sell services" }) + row("", "OXP3.customers()", I("users"), "Customers", { pill:pill("Beta", "beta"), k:"buyers sales who paid marketplace" }) + row("", "OXP3.share()", SV.link, "Share your link", { k:"refer invite", stay:1 }) + row("", "OXP3.site()", I("globe"), "Websites", { pill:pill("Beta", "beta"), k:"on your website widget button code embed site landing page own website" }) + row("", "OXP3.ads()", SV.ads, "Ads", { pill:pill("Beta", "beta") }) + row("", "OXP3.planOrGift()", I("star"), "Your plan", { sub:E(planName()), id:"p3-dr-plan", k:"blue tick upgrade" })
      + "<h4>Agency</h4>" + row("", "OXP3.paySet(\'verify\')", I("shield"), "Verification", { pill:pill("New"), k:"identity passport id card kyc withdraw" }) + row("", "OXP3.team()", I("users"), "Your team", { k:"people permissions" }) + row("", "window.ORBAUTO&&ORBAUTO.open()", SV.bolt, "Automations", { pill:pill("New"), k:"automatic reminders workflow follow up by itself" }) + row("", "OXP3.report()", I("wallet"), "Money report", { k:"income money in out statement" }) + row("", "OXP3.rules()", I("shield"), "Payment rules", { k:"fraud risk block card check protection" }) + row("", "OXP3.etab(\'analytics\')", I("chart"), "Analytics", { k:"numbers students sign-ups offers earnings chart" }) + row("", "OXP3.bills()", SV.bill, "Bills and links", { k:"invoice payment link request" })
      + "<h4>Support</h4>" + row("", "OXP3.coun()", I("chat"), "myORBUNI team", { sub:"Message us any time", k:"counsellor help chat message" }) + row("", "orbHelp()", I("help"), "Help and support", { k:"report problem contact", stay:1 }) + row("", "OXP3.news()", I("star"), "What\u2019s new", { k:"features guide how to book", stay:1 }) + row("", "OXP3.tour(true)", I("play"), "Replay the welcome tour")
      + "<h4>Account</h4>" + sec("alerts", I("bell"), "Notifications", { pill:'<em id="p3-dr-un"></em>' }) + (app ? row("", "OXAPP.open()", I("phone"), "Get the app", { k:"home screen install" }) : "") + row("", "OXP3.settings()", I("gear"), "Settings", { pill:pill("New"), k:"profile password appearance language payment settings verification checkout card statement risk refunds tax legal policy currency logo invoice branding" }) + row("", "OX.signOut()", I("out"), "Sign out", { bad:1 }) + "</div>";
  };
  /* the search box filters the rows; the last line looks for the same words in students and programmes. Live bits arrive after. */
  function drawerLive(d){
    var q = d.querySelector(".p3-dr-q input"), all = d.querySelector(".p3-dr-all"); if(!q) return; counts(d); if(q.dataset.on) return; q.dataset.on = "1";
    function deep(){ var v = q.value.trim(); X.dr(function(){ OX.search(v); }); }
    all.onclick = deep; q.onkeydown = function(e){ if(e.key === "Enter" && q.value.trim()){ e.preventDefault(); q.blur(); deep(); } };
    q.oninput = function(){ var v = q.value.trim().toLowerCase(); all.hidden = v.length < 2; all.querySelector("span").textContent = "Students and programmes: " + q.value.trim();
      d.querySelectorAll(".p3-dr-r[data-k]").forEach(function(r){ r.hidden = !!v && r.dataset.k.indexOf(v) < 0; });
      d.querySelectorAll(".p3-dr h4").forEach(function(h){ var n = h.nextElementSibling, any = false; while(n && n.tagName !== "H4"){ if(!n.hidden) any = true; n = n.nextElementSibling; } h.hidden = !any; }); };
  }
  function counts(d){
    (async function(){
      try{ var r = await sb().from("notification_recipients").select("notification_id", { count:"exact", head:true }).eq("profile_id", me().id).is("read_at", null), u = d.querySelector("#p3-dr-un"); if(u && r.count){ u.className = "oc-more-pill red"; u.textContent = r.count > 99 ? "99+" : r.count; } }catch(e){}
      try{ var g = await gift(), e3 = d.querySelector("#p3-dr-plan"); if(e3 && g && !g.paid) e3.textContent = g.trial_on ? "Growth free, " + g.days_left + " day" + (g.days_left === 1 ? "" : "s") + " left" : "Growth at 50% off for 3 months"; }catch(e){}
    })();
  }
  X.commCsv = function(){ moneyLoad().then(function(){ X.csv(null); }, function(){ OX.toast("Your statement didn\u2019t load. Try again.", true); }); };
  /* every month as a PDF or a spreadsheet, and the commission list as before */
  X.statements = async function(since){ if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true); var s = since || (WH.d && WH.d.since); if(!s){ var d = await setup({ action:"report", range:"1M" }); if(!d.ok) return OX.toast(d.error || "Your statements didn\u2019t load. Try again in a minute.", true); s = d.since; }
    orbMoneyGo("statements", MX({ since:s, extra:{ t:"Commission", sub:"Every commission, spreadsheet", go:X.commCsv }, may:async function(){ await plan(); if(PLAN.lvl >= 2) return true; OX.closeSheet(true); X.upsell("Statements"); return false; } })); };
  /* ---------- how the menu moves (22 Dec 2026, owner: "so slow to open, not like the team portal or X") ----------
     Before: More first opened a hidden page, then went back to Overview, and every step of the slide made the phone work out the whole portal
     again (about 50 ms each), so it froze and jumped. Now the menu is ready beforehand and the phone's graphics chip slides it by itself:
     nothing on the page is worked out while it moves. The finger can grab it at any moment. Same look, same rows. */
  var MD = { on:false, hist:false, y:0, an:[], html:"", raf:0, up:0 };
  function mdW(){ return Math.min(330, Math.round(innerWidth * .8)); }
  function mdPhone(){ return innerWidth < 700 && OX.role === "partner" && !!OX.el; }
  function mdBox(){ var d = document.getElementById("pth-feeds"); if(!d){ d = document.createElement("aside"); d.id = "pth-feeds"; d.setAttribute("role", "dialog"); document.body.appendChild(d); } d.setAttribute("aria-label", "Menu"); return d; }
  function mdFill(){ var d = mdBox(), h = X.drawerHtml(); if(h !== MD.html || !d.firstChild){ d.innerHTML = h; MD.html = h; } var q = d.querySelector(".p3-dr-q input"); if(q && q.value){ q.value = ""; if(q.oninput) q.oninput(); } d.scrollTop = 0; return d; }
  function mdShade(){ var s = OX.el.querySelector(".p3-md-s"); if(!s){ s = document.createElement("div"); s.className = "p3-md-s"; s.setAttribute("data-no-tap", ""); s.onclick = function(){ X.closeMenu(); }; OX.el.appendChild(s); } return s; }
  function mdLock(){ if(MD.on) return; var o = OX.el, b = document.body, st = o.querySelector("#ox-stack"); MD.on = true; MD.y = window.scrollY || 0; b.style.minHeight = document.documentElement.scrollHeight + "px"; mdShade(); mdBox().classList.add("p3-md-d"); if(st && st.children.length < 2) st.style.transform = "translate3d(0," + (-MD.y) + "px,0)"; o.classList.add("p3-md"); }
  function mdFree(){ if(!MD.on) return; MD.on = false; clearTimeout(MD.up); mdStop(); H.classList.remove("pth-feeds-on"); var o = OX.el, d = document.getElementById("pth-feeds"); if(o){ o.classList.remove("p3-md"); var st = o.querySelector("#ox-stack"); if(st) st.style.transform = ""; } if(d) d.classList.remove("p3-md-d"); document.body.style.minHeight = ""; if(Math.abs((window.scrollY || 0) - MD.y) > 1) window.scrollTo(0, MD.y); }
  function mdStop(){ MD.an.forEach(function(a){ try{ a.cancel(); }catch(e){} }); MD.an = []; }
  function mdAt(){ if(!MD.on) return 0; return Math.max(0, Math.min(1, OX.el.getBoundingClientRect().left / mdW())); }
  /* from p to q, as three pictures moving together */
  function mdRun(p, q, o){ var w = mdW(), T = function(v){ return "translate3d(" + (v * w).toFixed(1) + "px,0,0)"; }, U = function(v){ return "translate3d(" + ((v - 1) * w * .28).toFixed(1) + "px,0,0)"; };
    var n = [OX.el.animate([{ transform:T(p) }, { transform:T(q) }], o), mdBox().animate([{ transform:U(p) }, { transform:U(q) }], o), mdShade().animate([{ opacity:.42 * p }, { opacity:.42 * q }], o)]; mdStop(); MD.an = n; return n[0]; }
  function mdGo(q, v){ var p = mdAt(), calm = false; try{ calm = matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){} var left = Math.abs(q - p), ms = calm ? 1 : Math.max(140, Math.min(300, v ? left * mdW() / Math.max(1.1, Math.abs(v)) * 1.7 : 120 + 180 * left));
    MD.target = q; var a = mdRun(p, q, { duration:ms, easing:"cubic-bezier(.32,.72,0,1)", fill:"both" }), me = MD.key = {}; a.onfinish = function(){ if(MD.key !== me) return; if(q === 0) mdFree(); else MD.up = setTimeout(function(){ if(MD.on && MD.target === 1) H.classList.add("pth-feeds-on"); }, 30); }; }
  function mdHist(){ if(MD.hist) return; MD.hist = true; try{ history.pushState({ pth:"feeds" }, "", location.href); }catch(e){} }
  X.openMenu = function(){ if(!mdPhone()) return; mdFill(); mdLock(); mdGo(1); mdHist(); if(document.getElementById("pth-feeds").querySelector(".p3-dr")) drawerLive(mdBox()); };
  X.closeMenu = function(pop){ if(!MD.on || MD.target === 0) return; H.classList.remove("pth-feeds-on"); mdGo(0); if(MD.hist){ MD.hist = false; if(!pop && history.state && history.state.pth === "feeds"){ OX._skipPop = true; history.back(); } } };
  function mdTake(){ if(!window.OXTH || !OXTH.openFeeds || OXTH.openFeeds.__md) return; OXTH.openFeeds = X.openMenu; OXTH.openFeeds.__md = 1; OXTH.closeFeeds = X.closeMenu; }
  (function mdInit(){
    if(X.__md) return; X.__md = 1; var g = null;
    window.addEventListener("popstate", function(){ if(MD.keep) return; if(MD.on && MD.target !== 0){ MD.hist = false; X.closeMenu(true); } });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape" && MD.on) X.closeMenu(); });
    window.addEventListener("resize", function(){ if(MD.on && innerWidth >= 700){ MD.hist = false; MD.target = 0; mdFree(); } });
    /* a finger from the left edge opens it, a finger on the page or the menu closes it; it sits under the finger the whole way */
    window.addEventListener("touchstart", function(e){ g = null; if(e.touches.length > 1 || !window.OX || !mdPhone()) return; var t = e.touches[0], strip = e.target && e.target.id === "ox-edge", free = !document.getElementById("ox-sheet") && !H.classList.contains("ox-deep") && !document.querySelector(".fx-lb,.oxc,#lb.on,#wsx.on");
      var from = OX.el.classList.contains("p3-from"); if(!MD.on && !from && window.ORBBACK && ORBBACK.inner()) return; /* there the finger goes back one page */
      if(!MD.on && (!free || t.clientX >= 24 && (!from || !fromHere(e.target)))) return; if(!MD.on && !strip) e.stopPropagation(); g = { x:t.clientX, y:t.clientY, p:MD.on ? mdAt() : 0, was:MD.on, ax:"", lx:t.clientX, lt:performance.now(), v:0 }; if(!MD.on) mdFill(); }, { capture:true, passive:true });
    window.addEventListener("touchmove", function(e){ if(!g) return; var t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
      if(!g.ax){ if(Math.abs(dx) < 8 && Math.abs(dy) < 8) return; g.ax = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; if(g.ax === "y"){ g = null; return; } if(!g.was && dx < 0){ g = null; return; } mdLock(); g.x = t.clientX; g.p = mdAt(); MD.key = null; MD.target = -1; H.classList.remove("pth-feeds-on"); mdRun(0, 1, { duration:1000, easing:"linear", fill:"both" }); MD.an.forEach(function(a){ a.pause(); }); dx = 0; }
      if(e.cancelable) e.preventDefault(); var n = performance.now(), dt = Math.max(1, n - g.lt); g.v = .8 * ((t.clientX - g.lx) / dt) + .2 * g.v; g.lx = t.clientX; g.lt = n; var p = Math.max(0, Math.min(1, g.p + dx / mdW())); g.at = p; MD.an.forEach(function(a){ a.currentTime = p * 1000; }); }, { capture:true, passive:false });
    /* the finger uncovered More from a page opened there: that page is left for good, as with the arrow; closing More then shows the page it was opened on */
    function stepBack(){ MD.keep = 1; var ran = 0, go = function(){ if(ran++) return; removeEventListener("popstate", go); setTimeout(function(){ MD.keep = 0; if(!MD.on || MD.target === 0) return; unmark(); FM = null; arrow(); mdHist(); }, 60); }; addEventListener("popstate", go); history.back(); setTimeout(go, 500); }
    /* a page opened from More: the finger may start anywhere, except where something else moves sideways */
    function fromHere(el){ if(!el.closest || el.closest("input,textarea,select,iframe,canvas,[data-noswipe],.p3-pstrip,.p3-chips,.ox-tabs")) return false; if(el.closest(".p3-mp") && location.hash.indexOf("#x/wallet") === 0 && ETAB !== ETABS[0][0]) return false; for(; el && el !== OX.el; el = el.parentElement) if(el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return false; return true; }
    function lift(e){ var k = g; g = null; if(!k || k.ax !== "x") return; if(performance.now() - k.lt > 90) k.v = 0; var open = e.type === "touchcancel" ? k.was : k.at + k.v * 120 / mdW() > .5; if(open){ mdGo(1, k.v); if(!k.was && OX.el.classList.contains("p3-from")) stepBack(); else mdHist(); if(!k.was) drawerLive(mdBox()); } else { mdGo(0, k.v); if(MD.hist){ MD.hist = false; if(history.state && history.state.pth === "feeds"){ OX._skipPop = true; history.back(); } } } }
    window.addEventListener("touchend", lift, { capture:true, passive:true }); window.addEventListener("touchcancel", lift, { capture:true, passive:true });
    /* the More tab is not a page any more: the bar's own drag never sees it */
    window.addEventListener("pointerdown", function(e){ if(!window.OX || !mdPhone() || !e.target.closest || !e.target.closest('#ox .ox-tabs a[data-id="more"]')) return; e.stopPropagation(); mdFill(); }, true);
    /* ready before anyone asks */
    setInterval(function(){ mdTake(); if(!MD.html && window.OX && mdPhone() && C && H.classList.contains("ox-on") && !document.hidden) (window.requestIdleCallback || setTimeout)(function(){ if(!MD.html && mdPhone()) try{ mdFill(); }catch(e){} }); }, 700);
  })();
  /* open the menu from anywhere: wait for a sheet to finish closing first (its own step back would close the menu again) */
  X.phone = function(){ return innerWidth < 700 && !!(window.OXTH && OXTH.openFeeds); };
  X.menu = function(){ var n = 0; (function go(){ if((document.getElementById("ox-sheet") || OX._skipPop) && n++ < 20) return setTimeout(go, 50); if(MD.on && MD.target !== 0) return; if(document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur(); X.openMenu(); })(); };
  X.switcher = function(){
    var cur = OX.el && OX.el.getAttribute("data-sec"), ag = (C && C.ag) || {};
    var secs = [["overview", I("home"), "Overview", "Your earnings and what needs you"], ["students", I("users"), "Students", "Everyone you brought, by stage"], ["home", I("globe"), "Feed", "For you and Latest"], ["spaces", I("chat"), "Space", "The myORBUNI team and your people"], ["wallet", I("wallet"), "Earnings", "Your wallet, payments and payouts"], ["ai", SV.spark, "<i>my</i>ORBUNI AI", "Ask anything"], ["more", I("grid"), "You", "Every tool and your settings"]];
    OX.sheet('<div class="p3-swx"><div class="p3-swx-ag">' + GLOBE + "<div><b>" + E(ag.agency_name || "Your agency") + "</b><small>" + E(planName()) + ' partner</small></div></div>'
      + '<button class="oc-more-search p3-swx-q" onclick="OX.closeSheet(true);setTimeout(function(){OX.search()},260)">' + I("search") + "<span>Search students and programmes</span></button>"
      + sheetRows(secs.map(function(x){ return ["OX.closeSheet(true);OX.go('" + x[0] + "')", x[1], x[2], x[3], x[0] === cur ? '<span class="oc-more-pill">Here</span>' : ""]; })) + "</div>", { title:"myORBUNI" });
  };
  /* ---------- Feed on Overview (18 Dec 2026, owner): the latest from myORBUNI, three posts, "See all" opens the Feed ---------- */
  function fsrc(x){ x = String(x || ""); if(/^(https?:|data:|blob:|\/)/.test(x)) return x; if(/^(photos|video)\//.test(x)) return "/" + x; try{ return sb().storage.from("article-images").getPublicUrl(x).data.publicUrl; }catch(e){ return ""; } }
  async function feedCard(el){ if(!el) return; var rows = [];
    try{ var r = await sb().rpc("feed_for_you", { p_mode:"latest", p_offset:0, p_limit:3 }); rows = (r && r.data) || []; }catch(e){}
    if(!rows.length){ el.remove(); return; }
    var html = '<section class="p3-card p3-feedc p3-r"><header><h2>From <i>my</i>ORBUNI</h2><button class="p3-lnk" onclick="OX.go(\'home\')">See all</button></header>'
      + rows.map(function(p){ var im = (p.images || []).filter(function(m){ return m && m.src; })[0], th = im ? fsrc(im.type === "video" ? (im.poster || "") : im.src) : "";
        return '<button class="p3-fp" onclick="OX.go(\'home\')">' + (th ? '<span class="p3-fp-im" style="background-image:url(&quot;' + E(th) + '&quot;)"></span>' : '<span class="p3-fp-im none">' + I("globe") + "</span>")
          + '<span class="p3-fp-tx"><b>' + E(p.title || String(p.body || "").slice(0, 80) || "Update") + "</b><small>" + E(p.author_name || "myORBUNI") + " \u00b7 " + E(OX.ago ? OX.ago(p.created_at) : "") + "</small></span>" + chev() + "</button>"; }).join("")
      + "</section>";
    var host = el.parentNode; if(!host) return; el.outerHTML = html; rise(host);
  }
  /* ---------- welcome gift (18 Dec 2026): Growth free for 14 days, then 50% off any plan for 3 months with their own one-time code ---------- */
  var GIFT = null;
  async function gift(){ if(GIFT && Date.now() - GIFT.at < 60000) return GIFT.g; var g = null; try{ var r = await sb().rpc("my_welcome_gift"); if(!r.error) g = r.data || null; }catch(e){} GIFT = { at:Date.now(), g:g }; return g; }
  var GIFT_PERKS = [["The blue tick", "Next to your agency name, everywhere students see you"], ["myORBUNI AI", "Knows your students: who needs what, and what to send them"], ["Statements", "Download every payment for your records"], ["Priority review", "Your students' applications are checked first"], ["Partner webinar and WhatsApp line", "Every month, with the myORBUNI team"]];
  async function giftCard(el){ if(!el) return; var g = await gift(); if(!g || g.paid){ el.remove(); return; }
    var on = g.trial_on, d = g.days_left;
    var host = el.parentNode; if(!host) return;
    el.outerHTML = '<section class="p3-card p3-gift p3-r' + (on ? "" : " end") + '" onclick="OXP3.gift()" role="button" tabindex="0"><span class="p3-gift-ic" aria-hidden="true">' + I("star") + "</span>"
      + '<div class="p3-gift-tx"><small>' + (on ? "Your welcome gift" : "Your welcome offer") + "</small><b>" + (on ? "Growth is free \u00b7 " + d + " day" + (d === 1 ? "" : "s") + " left" : "Keep Growth at 50% off for 3 months") + "</b>"
      + "<span>" + (on ? "Blue tick, myORBUNI AI and statements are on" : "Your one-time code is ready" + (g.code ? ": " + E(String(g.code).toUpperCase()) : "")) + "</span></div>" + chev() + "</section>";
    rise(host);
  }
  X.planOrGift = async function(){ var g = await gift(); if(g && !g.paid) return X.gift(); X.plans(); };
  X.gift = async function(){ var g = await gift(); if(!g) return X.plans(); var on = g.trial_on;
    var until = (function(){ try{ return new Date(g.trial_until).toLocaleDateString(undefined, { day:"numeric", month:"long" }); }catch(e){ return ""; } })();
    OX.sheet('<div class="p3-giftx"><span class="p3-giftx-ic" aria-hidden="true">' + I("star") + "</span>"
      + "<h2>" + (on ? "Growth is yours, free, until " + E(until) : "Your free Growth has ended") + "</h2>"
      + "<p>" + (g.paid ? "You\u2019re subscribed. Thank you." : "Then keep it at <b>50% off for your first 3 months</b>, about $24.50 a month instead of $49. Cancel any time.") + "</p>"
      + '<ul class="p3-up-l">' + GIFT_PERKS.map(function(x){ return "<li>" + I("check") + "<span><b>" + E(x[0]) + "</b><small>" + E(x[1]) + "</small></span></li>"; }).join("") + "</ul>"
      + (g.code && !g.paid ? '<button class="p3-giftx-code" onclick="OXP3.giftCopy(this)"><div><small>Your one-time code</small><b>' + E(String(g.code).toUpperCase()) + "</b></div><span>" + I("copy") + "Copy</span></button>" : "")
      + (g.paid ? "" : '<button type="button" class="p3-btn gold full" onclick="OX.closeSheet(true);setTimeout(function(){OXP3.plans(\'growth\')},120)">' + I("star") + "<span>" + (on ? "Lock in 50% off now" : "Subscribe at 50% off") + "</span></button>")
      + '<p class="p3-dim" style="margin:12px 0 0;font-size:13px">Your students, your link and your commission are the same on every plan.</p></div>', { title:"Welcome gift" });
  };
  X.giftCopy = function(b){ var t = (b.querySelector("b") || {}).textContent || ""; try{ navigator.clipboard.writeText(t); }catch(e){} var s = b.querySelector("span"); if(s) s.innerHTML = I("check") + "Copied"; };
  /* ---------- the myORBUNI team (22 Dec 2026, owner: "no partner has a counsellor"): partners write to the team, never to one named person ---------- */
  var COUN = null;
  async function counsellor(){ if(COUN && Date.now() - COUN.at < 120000) return COUN.c; var c = null; try{ var r = await sb().rpc("my_partner_counsellor"); c = r.data ? { id:"team", first_name:"myORBUNI", last_name:"team", title:"Here for anything you need", channel_id:r.data.channel_id } : null; }catch(e){} COUN = { at:Date.now(), c:c }; return c; }
  /* 18 Dec: never a dead button. If the chat is missing, the server makes it (my_partner_chat) and adds the counsellor */
  X.coun = async function(btn){ if(btn && btn.disabled) return; busy(btn, true, "Opening chat…");
    try{ var c = await counsellor(); var ch = c && c.channel_id;
      if(!ch){ var r = await sb().rpc("my_partner_chat"); if(r.error) throw r.error; ch = r.data; COUN = null; }
      busy(btn, false); OX.go("spaces", ch || "");
    }catch(e){ busy(btn, false); OX.toast("Couldn\u2019t open the chat. Please try again.", true); OX.go("spaces"); } };
  function counName(c){ return ((c.first_name || "") + " " + (c.last_name || "")).trim() || "myORBUNI team"; }
  var TEAMPIC = '<span class="p3-teampic" aria-hidden="true"><img src="/assets/brand/app-icon-192.png" alt=""></span>';
  async function counsellorCard(el){ if(!el) return; var c = await counsellor(); if(!c || !c.id){ el.remove(); return; }
    var host = el.parentNode; if(!host) return;
    el.outerHTML = '<section class="p3-card p3-coun p3-r"><div class="p3-coun-ph">' + TEAMPIC + '</div><div class="p3-coun-tx"><b>myORBUNI team</b><span>Students, documents or payments: ask us anything</span></div><button class="p3-btn gold sm" onclick="OXP3.coun(this)">' + I("chat") + "<span>Message</span></button></section>"; rise(host); }
  /* new partners: a short checklist with progress (Whop's launch checklist), hidden once everything is done */
  function startCard(nOffers){
    var shared = false; try{ shared = localStorage.getItem("p3-shared") === "1"; }catch(e){}
    var it = [["Agency approved", true, ""], ["Share your link", shared || C.students.length > 0, "OXP3.share()"], ["Add your first student", C.students.length > 0, "OXP3.add()"], ["First application sent", C.apps.length > 0, "OX.go('students')"], ["First offer", nOffers > 0, "OX.go('students','~offers')"], ["First student enrolled", C.students.some(function(x){ return statusOf(x).k === "enrolled"; }), "OX.go('students','~enrolled')"]];
    var dn = it.filter(function(x){ return x[1]; }).length; if(dn === it.length) return "";
    return '<section class="p3-card p3-start p3-r"><header><h2>Get started</h2><small>' + dn + "/" + it.length + ' complete</small></header><span class="p3-bar big"><i data-w="' + (dn / it.length).toFixed(3) + '"></i></span>'
      + it.map(function(x){ return '<button class="p3-ck' + (x[1] ? " ok" : "") + '"' + (x[1] || !x[2] ? " disabled" : ' onclick="' + x[2] + '"') + "><i>" + (x[1] ? I("check") : "") + "</i><span>" + E(x[0]) + "</span>" + (x[1] ? "" : chev()) + "</button>"; }).join("") + "</section>";
  }
  function rowHtml(s, sel){ var st = statusOf(s);
    return '<button class="p3-row' + (sel ? " on" : "") + '" data-sid="' + E(s.id) + '" onclick="OXP3.student(\'' + J(s.id) + '\')">' + face(s) + '<span class="p3-row-t"><b>' + E(OX.name(s) || "Student") + "</b><small>" + E(s.email || "") + '</small></span><span class="p3-row-r">' + pill(st.t, st.tone) + "<time>" + E(OX.ago(st.at)) + "</time></span>" + chev() + "</button>"; }
  function linkCard(){ var u = refUrl(); if(!u) return "";
    return '<section class="p3-card p3-link p3-r"><div><h2>Your link</h2><p>Everyone who signs up through it is recorded as yours.</p><code>' + E(u.replace("https://", "")) + '</code></div><div class="p3-acts"><button class="p3-btn soft" onclick="OXP3.share(this)">' + I("copy") + '<span>Copy</span></button><a class="p3-btn soft" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("Start your free study-abroad assessment with myORBUNI: " + u) + '">' + I("wa") + "<span>WhatsApp</span></a></div></section>"; }

  /* ---------- Students: list + detail (side by side on laptop, pushed page on phone) ---------- */
  var SF = { f:"all", q:"" };
  var FILT = [["all","All"],["need","Needs action"],["offers","Offers"],["enrolled","Enrolled"]];
  function match(s, f){ var k = statusOf(s).k; if(f === "need") return needs(s); if(f === "offers") return k === "offer_received" || k === "offer_accepted"; if(f === "enrolled") return k === "enrolled"; if(/^s\d$/.test(f)) return stageOf(s.id).i === Number(f.slice(1)); return true; }
  async function studentsPage(box, arg){
    box.innerHTML = skel("list");
    await load(); if(!approved()) return locked(box);
    if(arg && arg.charAt(0) === "~"){ SF.f = arg.slice(1); arg = null; }
    var wide = innerWidth >= 900, sel = arg || (wide && C.students[0] && C.students[0].id) || null;
    box.innerHTML = '<div class="p3-pg p3-st' + (wide ? " two" : "") + '"><h1 class="p3-title p3-r">Students</h1><div class="p3-st-grid">'
      + '<section class="p3-card p3-list p3-r"><div class="p3-search">' + I("search") + '<input id="p3-q" type="search" placeholder="Search your students" value="' + E(SF.q) + '"></div><div class="p3-chips" id="p3-chips"></div><div id="p3-rows"></div></section>'
      + (wide ? '<section class="p3-card p3-detail p3-r" id="p3-det"></section>' : "") + "</div></div>";
    function draw(){
      var stg = /^s\d$/.test(SF.f) ? [[SF.f, STAGES[Number(SF.f.slice(1))][0]]] : [];
      box.querySelector("#p3-chips").innerHTML = FILT.concat(stg).map(function(f){ var n = C.students.filter(function(s){ return match(s, f[0]); }).length; return '<button data-f="' + f[0] + '"' + (SF.f === f[0] ? ' class="on"' : "") + ">" + E(f[1]) + " <em>" + n + "</em></button>"; }).join("");
      var q = SF.q.toLowerCase(), l = C.students.filter(function(s){ return match(s, SF.f) && (!q || (OX.name(s) + " " + (s.email || "")).toLowerCase().indexOf(q) > -1); });
      box.querySelector("#p3-rows").innerHTML = l.map(function(s){ return rowHtml(s, wide && s.id === sel); }).join("") || '<div class="p3-calm">' + I("search") + "<b>No students here</b><small>" + (C.students.length ? "Try another filter or name." : "Add your first student or share your link.") + "</small>" + (C.students.length ? "" : '<button class="p3-btn gold" onclick="OXP3.add()">' + I("plus") + "<span>Add a student</span></button>") + "</div>";
    }
    draw();
    box.querySelector("#p3-chips").onclick = function(e){ var b = e.target.closest("button[data-f]"); if(!b) return; SF.f = b.getAttribute("data-f"); draw(); };
    var tq; box.querySelector("#p3-q").oninput = function(){ var v = this.value; clearTimeout(tq); tq = setTimeout(function(){ SF.q = v.trim(); draw(); }, 120); };
    if(wide){
      box.querySelector("#p3-rows").addEventListener("click", function(e){ var b = e.target.closest(".p3-row"); if(!b) return; e.stopPropagation(); e.preventDefault(); sel = b.getAttribute("data-sid"); box.querySelectorAll(".p3-row").forEach(function(x){ x.classList.toggle("on", x === b); }); try{ history.replaceState(history.state, "", location.pathname + location.search + "#x/students/" + encodeURIComponent(sel)); }catch(_){} detail(box.querySelector("#p3-det"), sel); }, true);
      if(sel) detail(box.querySelector("#p3-det"), sel); else box.querySelector("#p3-det").innerHTML = '<div class="p3-calm">' + I("users") + "<b>Pick a student</b><small>Their steps, applications and documents show here.</small></div>";
    } else if(arg){ setTimeout(function(){ detailPush(arg); }, 60); }
    after(box);
  }
  function nextStep(s){
    var k = statusOf(s).k, nm = s.first_name || "them";
    if(k === "signed") return { t:nm + " signed up but hasn’t picked a programme yet. Help them choose one so myORBUNI can apply.", b:"Remind them in Space", wa:"Have you picked your programme yet? I can help you choose today." };
    if(k === "draft" || k === "docs_needed") return { t:"Documents are missing or need fixing. Remind them in Space so myORBUNI can submit.", b:"Remind them in Space", wa:"Your application is waiting for a few documents. Can you upload them in your myORBUNI portal today?" };
    if(k === "offer_received") return { t:"An offer arrived. Help " + nm + " decide and accept it before the deadline.", b:"Talk about the offer", wa:"Great news: your offer has arrived! Let’s talk about accepting it." };
    if(k === "offer_accepted" || k === "deposit_paid") return { t:"Offer accepted. Next is the deposit and the visa letter — myORBUNI guides them.", b:"Check in on Space", wa:"Congratulations on accepting your offer! Let me know if you need help with the next steps." };
    if(k === "visa_stage") return { t:nm + " is at the visa stage. Make sure their appointment and papers are ready.", b:"Check visa steps", wa:"How is your visa going? Tell me if anything is missing." };
    if(k === "enrolled") return { t:nm + " is enrolled. Your commission is on the way.", b:"Say congratulations", wa:"Congratulations on starting your studies!" };
    return { t:"The university is reviewing " + nm + "’s application. Nothing needed from you right now.", b:"Message myORBUNI", wa:"Your application is with the university. I’ll tell you as soon as we hear back." };
  }
  /* the small myORBUNI button on a student */
  function myStu(s, sg, ap, dc, ns){ var nm = OX.name(s) || "Student", fn = s.first_name || "them", bad = dc.filter(function(d){ return d.status === "rejected"; }).length, st = (STAGES[sg] || [])[0] || "", P = [{ b:"Step " + (sg + 1) + " of " + STAGES.length + ":", t:st + "." }, { b:"Next:", t:ns.t }];
    P.push(ap.length ? { b:ap.length + (ap.length === 1 ? " application:" : " applications:"), t:ap.slice(0, 3).map(function(a){ return ((a.programmes || {}).course || "Programme") + " (" + (ST[a.status] || a.status) + ")"; }).join(", ") + "." } : { t:"No application yet.", warn:1 }); P.push(bad ? { t:bad + (bad === 1 ? " document has" : " documents have") + " to be sent again.", warn:1 } : dc.length ? { t:dc.length + (dc.length === 1 ? " document is" : " documents are") + " in." } : { t:"No documents yet.", warn:1 }); if(!s.phone && !s.whatsapp) P.push({ t:"No phone number.", warn:1 });
    return { kind:"student", title:nm, sub:"Added " + OX.date(s.created_at), points:P, chips:["What should I do now?", "Write to " + fn, "Which programmes fit?"], facts:["Student id: " + s.id, "Name: " + nm, "Step: " + st, "Next: " + ns.t, "Applications: " + (ap.map(function(a){ var g = a.programmes || {}; return (g.course || "") + " at " + ((g.universities || {}).name || "") + " = " + (ST[a.status] || a.status); }).join(" | ") || "none"), "Documents: " + (dc.map(function(d){ return d.kind + " = " + d.status; }).join(", ") || "none")].join("\n") }; }
  function detailHtml(id){
    var s = C.by[id]; if(!s) return '<div class="p3-calm"><b>Student not found</b></div>';
    var sg = stageOf(id).i, ap = C.apps.filter(function(a){ return a.profile_id === id; }), dc = C.docs.filter(function(d){ return d.profile_id === id; }), ns = nextStep(s), cs = s.counsellor_id && C.staff[s.counsellor_id];
    return '<div class="p3-dh">' + face(s, "lg") + '<div><h2>' + E(OX.name(s) || "Student") + "</h2><small>Added " + E(OX.date(s.created_at)) + '</small></div><button class="p3-btn soft sm" onclick="OXP3.space(\'' + J(id) + '\',this)">' + I("chat") + '<span>Space</span></button>' + (window.orbMyB ? orbMyB("student", id, function(){ return myStu(s, sg, ap, dc, ns); }) : "") + '<button class="p3-ib" aria-label="More" onclick="OXP3.more(\'' + J(id) + '\')">' + I("more") + "</button></div>"
      + '<ol class="p3-track">' + STAGES.map(function(x, i){ return '<li class="' + (i < sg ? "done" : i === sg ? "now" : "") + '" style="--i:' + i + '"><i>' + (i < sg ? I("check") : "") + "</i><small>" + E(x[0]) + "</small></li>"; }).join("") + "</ol>"
      + '<div class="p3-box"><h3>Applications</h3>' + (ap.length ? ap.map(function(a){ var pg = a.programmes || {}, u = (pg.universities || {}).name; return '<div class="p3-li">' + I("cap") + "<span><b>" + E(pg.course || "Programme") + "</b><small>" + E([u, a.choice_rank ? "Choice " + a.choice_rank : ""].filter(Boolean).join(" · ")) + "</small></span>" + pill(ST[a.status] || a.status, TONE[a.status]) + "</div>"; }).join("") : '<p class="p3-dim">No application yet.</p>') + "</div>"
      + '<div class="p3-box"><h3>Documents</h3>' + (dc.length ? dc.map(function(d){ var t = DOCS[d.status] || ["In review", "amber"]; return '<div class="p3-li">' + I("doc") + "<span><b>" + E(DOCK[d.kind] || (d.kind ? String(d.kind).replace(/_/g, " ").replace(/^./, function(c){ return c.toUpperCase(); }) : "Document")) + "</b><small>" + E(d.uploaded_at ? OX.ago(d.uploaded_at) : "") + "</small></span>" + pill(t[0], t[1]) + "</div>"; }).join("") : '<p class="p3-dim">Nothing uploaded yet.</p>') + "</div>"
      + '<div class="p3-box p3-next"><h3>Next step</h3><p>' + E(ns.t) + '</p><div class="p3-acts"><button class="p3-btn gold full" onclick="OXP3.space(\'' + J(id) + '\',this)">' + I("chat") + "<span>" + E(ns.b) + "</span></button>" + ((s.whatsapp || s.phone) ? '<button class="p3-btn soft" onclick="OXP3.wa(\'' + J(id) + '\')">' + I("wa") + "<span>WhatsApp</span></button>" : "") + "</div></div>"
      + (s.email ? '<button type="button" class="p3-box p3-sb" onclick="OXP3.request({student:\'' + J(id) + '\'})"><span class="p3-ic">' + SV.bill + "</span><span><b>Send a bill</b><small>" + E(s.first_name || "They") + " gets it by email and pays online</small></span>" + chev() + "</button>" : "")
      + '<div class="p3-box p3-coun"><h3>Counsellor</h3>' + (cs ? '<div class="p3-li">' + OX.face(OX.name(cs), cs.photo_path, null, null, cs.id) + "<span><b>" + E(OX.name(cs)) + "</b><small>" + E(cs.job_title || "Counsellor") + " · myORBUNI</small></span></div>" : '<p class="p3-dim">myORBUNI gives ' + E(s.first_name || "them") + " a counsellor once they apply.</p>") + "</div>";
  }
  function detail(el, id){ if(!el) return; el.classList.remove("p3-swap"); void el.offsetWidth; el.innerHTML = detailHtml(id); el.classList.add("p3-swap"); el.scrollTop = 0; }
  function detailPush(id){ var s = C && C.by[id]; if(!s) return; var c = OX.push(OX.name(s) || "Student", ""); if(!c) return; c.classList.add("p3-push"); c.innerHTML = '<div class="p3-pg"><section class="p3-card p3-detail p3-swap">' + detailHtml(id) + "</section></div>"; }

  /* ---------- plan (subscription) ---------- */
  var PLAN = null, TIER = { verified:1, growth:2, pro:3, max:4 }, TNAME = { verified:"Verified", growth:"Growth", pro:"Pro", max:"Max" };
  async function plan(){
    if(PLAN && Date.now() - PLAN.at < 60000) return PLAN;
    var t = "", on = false;
    var p = null; try{ var r = await sb().rpc("my_partner_plan"); p = r && r.data; if(r && !r.error && p){ t = String(p.tier || "").toLowerCase(); on = !!p.active; } }catch(e){}
    PLAN = { at:Date.now(), tier:on ? t : "", lvl:on ? (TIER[t] || 0) : 0, until:on && p ? p.paid_until : null };
    return PLAN;
  }
  function planName(){ return PLAN && PLAN.lvl ? TNAME[PLAN.tier] || "Partner" : "Free"; }
  function price(t){ try{ if(typeof vpTier === "function"){ var x = vpTier(t); if(x && x.price) return "$" + x.price + " a month"; } }catch(e){} return ""; }
  async function hasAi(){ var p = await plan(); return p.lvl >= 2; }
  function lockChip(t){ return '<span class="p3-lockchip">' + I("lock") + "<span>" + E(t || "Growth") + "</span></span>"; }
  /* ---------- the subscription page (22 Dec 2026, owner: like X's): four plans in one row, what you get, the price, one button. It pays inside
     the portal; a partner is never sent to the payment company, and a discount code is put in for them ---------- */
  function pi(d){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var PI = { tick:"M12 3l2.4 1.9 3-.3.8 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.8 2.9-3-.3L12 21l-2.4-1.9-3 .3-.8-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.8-2.9 3 .3zM8.6 12.2l2.3 2.3 4.5-4.8", id:"M4 6h16v12H4zM8 14.5c.3-1.4 1.2-2 2-2s1.7.6 2 2M10 11.2a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6M14.5 10h3M14.5 13.5h3", list:"M5 4h14v16H5zM9 9h6M9 13h6M9 16.5h3", ai:"M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9zM18.5 16.5v4M16.5 18.5h4", fast:"M13 3L5 13.5h6L10 21l8-10.5h-6z", doc:"M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6", video:"M4 6.5h11v11H4zM15 10.5l5-3v9l-5-3", chat:"M20 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z", star:"M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z", page:"M3.5 5h17v14h-17zM3.5 9h17M7 13h5M7 16h8", link:"M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1", clock:"M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2", inf:"M7.5 8.5c-2 0-3.5 1.6-3.5 3.5s1.5 3.5 3.5 3.5c3.5 0 5.5-7 9-7 2 0 3.5 1.6 3.5 3.5s-1.5 3.5-3.5 3.5c-3.5 0-5.5-7-9-7z", call:"M5 4h4l1.5 5-2.3 1.5a12 12 0 0 0 5.3 5.3L15 13.5l5 1.5v4a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z", key:"M14.5 4a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM10.5 13.5L4 20M6.5 17.5L9 20" };
  var PT = [
    { id:"verified", name:"Verified", price:19, line:"Students see that you are real.", k:[["tick","The blue tick on your agency"],["id","We check who you are, and stop anyone who copies you"],["list","Listed as a verified myORBUNI partner"]] },
    { id:"growth", name:"Growth", price:49, line:"Everything in Verified, and:", k:[["ai","myORBUNI AI that knows your students"],["fast","Your students\u2019 applications are checked first"],["doc","Statements to download for your records"],["video","A partner webinar every month"],["chat","A WhatsApp line to the myORBUNI team"]] },
    { id:"pro", name:"Pro", price:99, line:"Everything in Growth, and:", k:[["star","You are shown first in the partner list"],["page","Your own page, with your name and ours"],["link","Your own tracking link"],["clock","5 priority support cases a month"]] },
    { id:"max", name:"Max", price:199, line:"Everything in Pro, and:", k:[["inf","Priority support without a limit"],["call","A call with the founders every three months"],["key","New universities and scholarships before anyone else"]] } ];
  X.plans = async function(want){
    var c = OX.push("Subscription", ""); if(!c) return; var pg = c.closest(".om-page"); if(pg) pg.classList.add("px-page");
    c.innerHTML = '<div class="p3-pln"><button type="button" class="p3-pln-x" aria-label="Close">' + pi("M6 6l12 12M18 6L6 18") + '</button><div class="p3-pln-in"><div class="p3-pln-logo"><img src="/assets/brand/orbuni-mark-transparent-112.png" alt="" width="34" height="34"></div><h1>Grow your agency</h1><div class="p3-seg4" role="tablist" aria-label="Plans"><i></i>' + PT.map(function(t){ return '<button type="button" role="tab" data-t="' + t.id + '">' + t.name + "</button>"; }).join("") + '</div><div class="p3-pln-b"></div></div><div class="p3-pln-f"></div></div>';
    var root = c.querySelector(".p3-pln"), body = root.querySelector(".p3-pln-b"), foot = root.querySelector(".p3-pln-f"), seg = root.querySelector(".p3-seg4");
    root.querySelector(".p3-pln-x").onclick = function(){ history.back(); };
    PLAN = null; var a = await Promise.all([plan(), gift()]), pl = a[0], g = a[1], trial = !!(g && g.trial_on && !g.paid), cur = pl.lvl && !trial ? pl.tier : "", off = g && !g.paid && g.code ? { code:g.code, by:.5, months:3 } : cur ? null : { code:"VERIFIED30", by:.3, months:1 };
    if(!document.body.contains(root)) return; var sel = PT.some(function(t){ return t.id === want; }) ? want : cur && cur !== "max" ? PT[TIER[cur]].id : cur || "growth";
    function day(d){ try{ return new Date(d).toLocaleDateString("en-GB", { day:"numeric", month:"long" }); }catch(e){ return ""; } }
    function draw(dir){ var n = PT.findIndex(function(t){ return t.id === sel; }), t = PT[n], mine = cur === t.id, less = cur && TIER[t.id] < TIER[cur], first = off ? Math.round(t.price * (1 - off.by) * 100) / 100 : t.price, inc = PT[n - 1];
      seg.style.setProperty("--n", n); seg.querySelectorAll("button").forEach(function(b){ var on = b.dataset.t === sel; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      body.innerHTML = (mine ? '<p class="p3-pln-now">' + I("check") + "You have this plan" + (pl.until ? ", until " + E(day(pl.until)) : "") + "</p>" : trial && t.id === "growth" ? '<p class="p3-pln-now">' + I("check") + "Free for you until " + E(day(g.trial_until)) + "</p>" : "") + '<p class="p3-pln-line">' + E(t.line) + '</p><ul class="' + (dir ? dir > 0 ? "r" : "l" : "") + '">' + t.k.map(function(k, i){ return '<li style="--i:' + i + '">' + pi(PI[k[0]]) + "<span>" + E(k[1]) + "</span></li>"; }).join("") + (inc ? inc.k.map(function(k, i){ return '<li class="q" style="--i:' + (t.k.length + i) + '">' + pi(PI[k[0]]) + "<span>" + E(k[1]) + "</span></li>"; }).join("") : "") + "</ul>";
      foot.innerHTML = (mine || less ? '<div class="p3-pln-c one"><div class="on"><b>' + usd(t.price) + "</b><small>a month</small></div></div>" : off ? '<div class="p3-pln-c"><div class="on"><b>' + usd(first) + "</b><small>" + (off.months === 1 ? "for your first month" : "a month, for 3 months") + "</small><em>" + Math.round(off.by * 100) + "% off for you</em></div><div><b>" + usd(t.price) + "</b><small>a month after that</small><em>Stop any month</em></div></div>" : '<div class="p3-pln-c one"><div class="on"><b>' + usd(t.price) + "</b><small>a month. Stop any month</small></div></div>")
        + '<button type="button" class="p3-pln-go"' + (mine || less ? " disabled" : "") + "><span>" + (mine ? "This is your plan" : less ? "Already in your plan" : cur ? "Upgrade to " + t.name : trial && t.id === "growth" ? "Keep Growth" : "Get " + t.name) + "</span></button>"
        + (cur ? '<button type="button" class="p3-pln-help">Change or stop your plan</button>' : '<p class="p3-pln-fine">It renews every month until you stop it here, with one tap. Your students, your link and your commission are the same on every plan.</p>');
      var go = foot.querySelector(".p3-pln-go"); go.onclick = function(){ X.buyPlan(t, off, first, go); }; var h = foot.querySelector(".p3-pln-help"); if(h) h.onclick = function(){ X.planStop(h); }; }
    seg.onclick = function(e){ var b = e.target.closest("[data-t]"); if(!b || b.dataset.t === sel) return; var d = TIER[b.dataset.t] - TIER[sel]; sel = b.dataset.t; draw(d); };
    var x0 = 0, y0 = 0; body.addEventListener("touchstart", function(e){ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive:true }); body.addEventListener("touchend", function(e){ var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if(x0 < 34 || Math.abs(dx) < 60 || Math.abs(dy) > 50) return; var n = PT.findIndex(function(t){ return t.id === sel; }) + (dx < 0 ? 1 : -1); if(!PT[n]) return; sel = PT[n].id; draw(dx < 0 ? 1 : -1); try{ orbTap("tick"); }catch(_){} }, { passive:true });
    draw(); };
  /* stop the plan (or keep it after all) without asking anyone; it runs to the end of the month that is paid. If the server cannot do it, the team is one tap away. */
  X.planStop = async function(btn){
    busy(btn, true, "One moment\u2026"); var d = await setup({ action:"plan_info" }); busy(btn, false); if(!d.ok) return OX.toast(d.error, true); if(!d.found) return X.coun(btn);
    OX.sheet('<div class="p3-bd p3-ps"></div>', { title:"Your plan" }); var el = [].slice.call(document.querySelectorAll(".p3-ps")).pop();
    (function draw(){ var w = d.until ? dayWord(d.until, true) : "the end of this month";
      el.innerHTML = '<div class="p3-bd-h"><small>' + E(TNAME[d.tier] || "Your plan") + "</small><b>" + (d.price ? E(usd(d.price)) + "<i> a month</i>" : E(TNAME[d.tier] || "")) + "</b>" + pill(d.stopping ? "Stops " + dayWord(d.until) : "Active", d.stopping ? "amber" : "green") + '</div><p class="p3-hint" style="text-align:center">' + (d.stopping ? "You keep everything until " + E(w) + ". Nothing more is charged." : "The next payment is on " + E(w) + ". Stop it now and you keep everything until then.") + '</p><div class="p3-fw-ft">' + (d.stopping ? '<button type="button" class="p3-btn p3-blue full" data-p="keep"><span>Keep my plan</span></button>' : '<button type="button" class="p3-btn p3-blue full" data-p="ok"><span>Keep my plan</span></button><button type="button" class="p3-btn soft full p3-redtx" data-p="stop"><span>Stop my plan</span></button>') + "</div>";
      el.querySelectorAll("[data-p]").forEach(function(b){ b.onclick = async function(){ var a = b.getAttribute("data-p"); if(a === "ok") return OX.closeSheet(); if(a === "stop" && !b.dataset.sure){ b.dataset.sure = 1; b.firstChild.textContent = "Tap again to stop it"; return; } busy(b, true, "One moment\u2026"); var r = await setup({ action:a === "stop" ? "plan_stop" : "plan_keep" }); if(!r.ok){ busy(b, false); return OX.toast(r.error || "That didn\u2019t work. Write to the myORBUNI team.", true); } d = r; PLAN = null; draw(); OX.toast(a === "stop" ? "Changed. Nothing more is charged" : "Changed. Your plan goes on"); }; });
    })();
  };
  /* the discount goes in by itself: the checkout takes the code as an option next to the plan */
  var PROMO = null;
  function promoHook(){ var W = window.WhopElements; if(typeof W !== "function" || W.__pc) return; var g = function(a){ var w = W.call(this, a); if(!PROMO || !w || !w.checkout) return w; var code = PROMO; return new Proxy({}, { get:function(_, k){ if(k !== "checkout"){ var v = w[k]; return typeof v === "function" ? v.bind(w) : v; } var ck = w.checkout; return new Proxy({}, { get:function(_, m){ if(m === "create") return function(o){ return ck.create(Object.assign({ promoCode:code }, o)); }; var u = ck[m]; return typeof u === "function" ? u.bind(ck) : u; } }); } }); };
    Object.keys(W).forEach(function(k){ try{ g[k] = W[k]; }catch(e){} }); g.__pc = 1; window.WhopElements = g; }
  X.buyPlan = async function(t, off, first, btn){ if(typeof window.orbCheckout !== "function") return OX.toast("The payment page is not ready. Please try again.", true); busy(btn, true, "Opening\u2026"); PROMO = off ? off.code : null; try{ await whopLib(); promoHook(); }catch(e){} busy(btn, false);
    orbCheckout({ kind:"partner", tier:t.id, pkgKey:"partner_" + t.id, skipTerms:true, title:t.name + " plan", amount:first, per:off && off.months === 1 ? "first month" : "a month", meta:off ? [off.months === 1 ? "First month, then " + usd(t.price) + " a month" : "a month for 3 months, then " + usd(t.price), "Stop any month"] : [usd(t.price) + " a month", "Stop any month"], onDone:function(){ PROMO = null; PLAN = null; GIFT = null; try{ vpWelcome(t.id); }catch(e){} } }); };
  X.upsell = function(what){
    var pr = price("growth");
    OX.sheet('<div class="p3-up"><span class="p3-up-ic">' + SV.spark + "</span><h2>" + E(what || "This") + " comes with Growth</h2><p>Subscribe to unlock it. Your students, links and commission stay free on every plan.</p>"
      + '<ul class="p3-up-l">' + ["myORBUNI AI that knows your students", "“Do it for me”: add, remind and follow up for you", "WhatsApp messages written for each student", "Statements to download for your records"].map(function(x){ return "<li>" + I("check") + "<span>" + E(x) + "</span></li>"; }).join("") + "</ul>"
      + '<button class="p3-btn gold full" onclick="OX.closeSheet(true);OXP3.plans()">' + I("star") + "<span>See plans" + (pr ? " · from " + E(pr) : "") + "</span></button></div>", { title:"Growth plan" });
  };

  /* ---------- Earnings: an Apple Wallet-style commission card, where the money is, the next payout, a scrubbable chart ---------- */
  var RANGE = "1y";
  function seg(id, items, cur){ return '<div class="p3-seg" id="' + id + '"><i class="p3-seg-t"></i>' + items.map(function(x){ return '<button data-v="' + x[0] + '"' + (cur === x[0] ? ' class="on"' : "") + ">" + x[1] + "</button>"; }).join("") + "</div>"; }
  function segMove(el, instant){ var on = el.querySelector("button.on"), t = el.querySelector(".p3-seg-t"); if(!on || !t) return; t.style.transition = instant ? "none" : ""; t.style.width = on.offsetWidth + "px"; t.style.transform = "translateX(" + on.offsetLeft + "px)"; }
  function ring(p){ var r = 26, c = 2 * Math.PI * r; return '<svg class="p3-ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="' + r + '" class="bg"/><circle cx="32" cy="32" r="' + r + '" class="fg" style="--c:' + c.toFixed(1) + ';--o:' + (c * (1 - p)).toFixed(1) + '"/></svg>'; }
  function tilt(card){
    if(!card || matchMedia("(pointer:coarse)").matches || reduced()) return;
    card.addEventListener("pointermove", function(e){ var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = "perspective(900px) rotateY(" + (x * 9).toFixed(2) + "deg) rotateX(" + (-y * 9).toFixed(2) + "deg)"; card.style.setProperty("--mx", (x + .5) * 100 + "%"); card.style.setProperty("--my", (y + .5) * 100 + "%"); });
    card.addEventListener("pointerleave", function(){ card.style.transform = ""; });
  }
  function who(x){ var m = /·\s*(.+)$/.exec(x.description || ""); return m ? m[1] : ""; }
  /* ---------- Earnings (23 Dec 2026, the owner's reference: a money app's Balances | Analytics | Cards). Everything that was here
     before stays, under Balances. The numbers, the line and the movements come from our own server; the wallet's own screens
     (withdraw, deposit, ID check) are made ready behind it. ---------- */
  var ETAB = "balances", WH = { d:null, at:0, lines:{}, more:{}, stats:{} }, WHR = "1M", ANR = "1M", ANK = "gross";
  var ETABS = [["balances", "Balances"], ["analytics", "Analytics"], ["cards", "Cards"]], ERNG = [["1D", "Last 24 hours", 1], ["1W", "Last 7 days", 7], ["1M", "Last 30 days", 30], ["1Y", "Last 12 months", 365], ["ALL", "All time", 0]];
  SV.ask = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.4"/><rect x="14" y="4" width="6" height="6" rx="1.4"/><rect x="4" y="14" width="6" height="6" rx="1.4"/><path d="M14 14.5v5M17 14v2.5M20 14v6M17 19.8h.1"/></svg>';
  SV.filt = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 7h15M7.5 12h9M10.5 17h3"/></svg>';
  SV.inn = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 7.5l-9 9M7.5 9.5v7h7"/></svg>';
  SV.outt = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 16.5l9-9M9.5 7.5h7v7"/></svg>';
  SV.ice = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/></svg>';
  var USF = '<svg class="p3-usf" viewBox="0 0 38 26" aria-hidden="true"><rect width="38" height="26" fill="#fff"/><path d="M0 1h38M0 5h38M0 9h38M0 13h38M0 17h38M0 21h38M0 25h38" stroke="#c8283c" stroke-width="2"/><rect width="17" height="14" fill="#2b3f7e"/><g fill="#fff"><circle cx="3" cy="3" r=".9"/><circle cx="7" cy="3" r=".9"/><circle cx="11" cy="3" r=".9"/><circle cx="15" cy="3" r=".9"/><circle cx="5" cy="7" r=".9"/><circle cx="9" cy="7" r=".9"/><circle cx="13" cy="7" r=".9"/><circle cx="3" cy="11" r=".9"/><circle cx="7" cy="11" r=".9"/><circle cx="11" cy="11" r=".9"/><circle cx="15" cy="11" r=".9"/></g></svg>';
  function usd2(n){ n = Number(n) || 0; return (n < 0 ? "\u2212" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits:2, maximumFractionDigits:2 }); }
  function rngBar(on, extra){ return '<div class="p3-rng" data-noswipe><div role="group" aria-label="Time">' + ERNG.map(function(r){ return '<button type="button" data-rg="' + r[0] + '" aria-pressed="' + (r[0] === on) + '" aria-label="' + r[1] + '">' + r[0] + "</button>"; }).join("") + "</div>" + (extra || "") + "</div>"; }
  function rngSet(root, on){ root.querySelectorAll("[data-rg]").forEach(function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-rg") === on)); }); }
  function rngName(r){ return (ERNG.filter(function(x){ return x[0] === r; })[0] || ERNG[2])[1]; }
  function delta(v, from, fmt, tail){ var d = Math.round((v - from) * 100) / 100, up = d >= 0, pc = from ? " (" + Math.abs(d / from * 100).toFixed(2) + "%)" : d ? "" : " (0.00%)"; return '<span class="' + (up ? "up" : "dn") + '"><i aria-hidden="true"></i>' + E((up ? "" : "\u2212") + fmt(Math.abs(d)) + pc) + "</span> " + E(tail); }
  /* one line, used by Balances and Analytics: it draws itself, the end breathes, and a finger along it reads any moment */
  function drawLine(g, pts, say, name){
    var W = Math.max(240, g.clientWidth || 340), HH = g.clientHeight || 170, n = pts.length, t0 = pts[0].t, t1 = pts[n - 1].t || t0 + 1, lo = Infinity, hi = -Infinity; pts.forEach(function(p){ lo = Math.min(lo, p.v); hi = Math.max(hi, p.v); });
    var flat = hi - lo < 1e-9, L = 2, Rr = W - 12, top = 16, bot = HH - 14, X0 = function(t){ return L + (t1 > t0 ? (t - t0) / (t1 - t0) : 1) * (Rr - L); }, Y0 = function(v){ return flat ? bot - 4 : bot - (v - lo) / (hi - lo) * (bot - top); };
    var xy = pts.map(function(p){ return [Math.round(X0(p.t) * 10) / 10, Math.round(Y0(p.v) * 10) / 10]; }), d = "M" + xy.map(function(p){ return p.join(" "); }).join("L"), e = xy[n - 1], id = "p3g" + Math.random().toString(36).slice(2, 7);
    g.innerHTML = '<svg viewBox="0 0 ' + W + " " + HH + '" width="' + W + '" height="' + HH + '" role="img" aria-label="' + E(name) + '"><defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--p3-blue)" stop-opacity=".22"/><stop offset="1" stop-color="var(--p3-blue)" stop-opacity="0"/></linearGradient></defs>'
      + (flat ? "" : '<path class="ar" d="' + d + "L" + e[0] + " " + HH + "L" + L + " " + HH + 'Z" fill="url(#' + id + ')"/>') + '<path class="ln' + (reduced() ? "" : " go") + '" pathLength="1" d="' + d + '"/><g class="end' + (reduced() ? "" : " go") + '"><circle class="hl" cx="' + e[0] + '" cy="' + e[1] + '" r="9"/><circle class="dt" cx="' + e[0] + '" cy="' + e[1] + '" r="4"/></g><g class="cur" hidden><line y1="4" y2="' + HH + '"/><circle r="5"/></g></svg>';
    var cur = g.querySelector(".cur"), was = -1;
    function at(x){ var r = g.getBoundingClientRect(), px = (x - r.left) * W / (r.width || W), b = 0, bd = 1e9; xy.forEach(function(p, i){ var k = Math.abs(p[0] - px); if(k < bd){ bd = k; b = i; } }); if(b === was) return; was = b; cur.removeAttribute("hidden"); g.classList.add("rd"); cur.querySelector("line").setAttribute("transform", "translate(" + xy[b][0] + " 0)"); cur.querySelector("circle").setAttribute("transform", "translate(" + xy[b][0] + " " + xy[b][1] + ")"); try{ window.orbTap && orbTap("select"); }catch(_){} say(pts[b], b); }
    function off(){ if(was < 0) return; was = -1; cur.setAttribute("hidden", ""); g.classList.remove("rd"); say(null); }
    g.onpointerdown = function(e){ if(e.pointerType !== "mouse"){ try{ g.setPointerCapture(e.pointerId); }catch(_){} } at(e.clientX); }; g.onpointermove = function(e){ if(e.pointerType === "mouse" || e.buttons) at(e.clientX); }; g.onpointerup = function(e){ if(e.pointerType !== "mouse") off(); }; g.onpointercancel = g.onpointerleave = off;
  }
  function ptWhen(t, by){ var d = new Date(t); return by === "hour" ? d.toLocaleString(undefined, { weekday:"short", hour:"numeric", minute:"2-digit" }) : by === "month" ? d.toLocaleDateString(undefined, { month:"long", year:"numeric" }) : d.toLocaleDateString(undefined, { day:"numeric", month:"short", year:d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" }); }

  async function earnings(box, arg){
    var h = /wallet\/(balances|analytics|cards)/.exec(location.hash); ETAB = /^(balances|analytics|cards)$/.test(arg || "") ? arg : arg ? "balances" : h ? h[1] : "balances";
    box.innerHTML = '<div class="p3-pg p3-earn p3-mny"><h1 class="p3-vh">Earnings</h1><div class="p3-mtabs" role="tablist" aria-label="Earnings">' + ETABS.map(function(t){ return '<button type="button" role="tab" data-t="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</div>" + ETABS.map(function(t){ return '<div class="p3-mp" role="tabpanel" data-p="' + t[0] + '" aria-label="' + t[1] + '" hidden></div>'; }).join("") + "</div>";
    var root = box.firstChild, made = {}, MK = { balances:balances, analytics:analytics, cards:cards };
    X.unwallet(); if(!C) root.querySelector('[data-p="' + ETAB + '"]').innerHTML = ETAB === "balances" ? balHtml() : "";
    await load(); if(!root.isConnected) return; if(!approved()) return locked(box);
    function show(t, dir){
      var old = root.querySelector(".p3-mp:not([hidden])"), p = root.querySelector('[data-p="' + t + '"]'); ETAB = t;
      root.querySelectorAll(".p3-mtabs button").forEach(function(b){ var on = b.getAttribute("data-t") === t; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
      if(old && old !== p) old.hidden = true; p.hidden = false; p.style.transform = ""; if(!made[t]){ made[t] = 1; MK[t](p, go); } else if(p.__show) p.__show();
      if(dir){ if(scrollY > 60) scrollTo(0, 0); if(!reduced() && p.animate) p.animate([{ transform:"translateX(" + dir * 36 + "px)", opacity:0 }, { transform:"none", opacity:1 }], { duration:280, easing:"cubic-bezier(.2,.8,.2,1)" }); var h0 = location.hash; try{ history.replaceState(history.state, "", location.pathname + location.search + "#x/wallet" + (t === "balances" ? "" : "/" + t)); }catch(_){} /* the same page under a new name: Back must still know it */ if(FM && FM.h === h0) FM.h = location.hash; if(LASTH === h0) LASTH = location.hash; if(window.ORBBACK) ORBBACK.renamed(h0); }
    }
    function idx(t){ return ETABS.findIndex(function(x){ return x[0] === t; }); }
    function go(t){ if(t === ETAB) return scrollTo({ top:0, behavior:reduced() ? "auto" : "smooth" }); cue("tick"); show(t, idx(t) > idx(ETAB) ? 1 : -1); }
    var tb = root.querySelector(".p3-mtabs"); tb.onclick = function(e){ var b = e.target.closest("[data-t]"); if(b) go(b.getAttribute("data-t")); };
    tb.onkeydown = function(e){ var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, t = k && ETABS[idx(ETAB) + k]; if(t){ e.preventDefault(); go(t[0]); tb.querySelector('[data-t="' + t[0] + '"]').focus(); } };
    /* a finger sideways changes the tab and the page moves with it; the left edge stays the menu's */
    var s = null; root.addEventListener("touchstart", function(e){ s = null; if(e.touches.length > 1 || innerWidth >= 900) return; var t = e.touches[0]; if(t.clientX < 28 || e.target.closest("[data-noswipe],input,textarea,select,iframe,.p3-pstrip,.p3-chips")) return; s = { x:t.clientX, y:t.clientY, ax:"", dx:0, at:Date.now() }; }, { passive:true });
    root.addEventListener("touchmove", function(e){ if(!s) return; var t = e.touches[0], dx = t.clientX - s.x, dy = t.clientY - s.y; if(!s.ax){ if(Math.abs(dx) < 9 && Math.abs(dy) < 9) return; if(Math.abs(dx) < Math.abs(dy) * 1.25){ s = null; return; } s.ax = "x"; } if(e.cancelable) e.preventDefault(); s.dx = dx; var ok = ETABS[idx(ETAB) + (dx < 0 ? 1 : -1)], p = root.querySelector(".p3-mp:not([hidden])"); p.style.transition = "none"; p.style.transform = "translateX(" + dx * (ok ? .55 : .16) + "px)"; p.style.opacity = ok ? Math.max(.35, 1 - Math.abs(dx) / 420) : ""; }, { passive:false });
    function end(e){ if(!s || !s.ax){ s = null; return; } var k = s, n = ETABS[idx(ETAB) + (k.dx < 0 ? 1 : -1)], p = root.querySelector(".p3-mp:not([hidden])"); s = null; p.style.opacity = ""; if(e.type === "touchend" && n && (Math.abs(k.dx) > 70 || (Math.abs(k.dx) > 28 && Date.now() - k.at < 260))){ p.style.transform = p.style.transition = ""; return go(n[0]); } p.style.transition = "transform .28s cubic-bezier(.2,.8,.2,1)"; p.style.transform = ""; setTimeout(function(){ p.style.transition = ""; }, 300); }
    root.addEventListener("touchend", end); root.addEventListener("touchcancel", end);
    /* the tabs stay in reach: once the page slides under them they become a small glass pill */
    var stk = function(){ if(!root.isConnected) return window.removeEventListener("scroll", stk); tb.classList.toggle("p3-stk", scrollY > 24); }; window.addEventListener("scroll", stk, { passive:true });
    show(ETAB);
  }
  /* ---------- Balances ---------- */
  function balHtml(){
    var tile = function(k, ic, t, fn, tag){ return '<button type="button" data-w="' + k + '" onclick="' + fn + '">' + ic + "<span>" + t + "</span>" + (tag ? "<em>" + tag + "</em>" : "") + "</button>"; };
    return '<section class="p3-b"><div class="p3-b-h"><div><small>Total balance</small><b class="p3-b-n" aria-live="polite"><i class="p3-b-sk"></i></b></div><div class="p3-b-r"><span class="p3-b-lv"></span><button type="button" class="p3-b-pl" onclick="OXP3.plans()">' + I("star") + '<span>' + E(PLAN ? planName() : "") + '</span></button><span class="p3-b-wm" aria-hidden="true">' + GLOBE + "<b><i>my</i>ORBUNI</b></span></div></div>"
      + '<p class="p3-b-d">&nbsp;</p><div class="p3-b-g" data-noswipe></div>' + rngBar(WHR, '<button type="button" class="p3-b-x" aria-label="Money report" onclick="OXP3.report()">' + I("chart") + "</button>") + '</section><div id="p3-w-act" class="p3-wslot p3-wslot-a"></div>'
      + '<div class="p3-b-t">' + tile("send", I("send"), "Send", "OXP3.pay()") + tile("request", SV.ask, "Request", "OXP3.request()") + tile("deposit", SV.down, "Deposit", "OXP3.deposit()") + tile("cards", SV.card, "Cards", "OXP3.etab('cards')", "Soon") + '</div><button type="button" class="p3-btn p3-blue full p3-b-w" data-w="withdraw" onclick="OXP3.withdrawW()"><span>Withdraw</span></button>'
      + '<div class="p3-b-side"><section class="p3-b p3-band"><h2>Balances</h2><div class="p3-b-l"><div class="p3-b-row"><i class="p3-b-sk"></i></div></div></section>'
      + '<section class="p3-b p3-band p3-b-acts"><header><h2>Activity</h2><button type="button" class="p3-b-f" aria-label="Filter activity" aria-expanded="false">' + SV.filt + '</button></header><div class="p3-b-fl" hidden data-noswipe>' + [["", "Everything"], ["in", "Money in"], ["out", "Money out"]].map(function(f){ return '<button type="button" data-d="' + f[0] + '" aria-pressed="' + !f[0] + '">' + f[1] + "</button>"; }).join("") + '</div><div class="p3-b-m">' + [1, 2, 3].map(function(){ return '<div class="p3-skrow"><i></i><span><b></b><small></small></span></div>'; }).join("") + "</div></section></div>"
      + '<section class="p3-b p3-band p3-b-mo" hidden></section><section class="p3-b p3-band" id="p3-w-links" hidden><header><h2>Bills and links</h2><button type="button" class="p3-lnk" onclick="OXP3.request()">New</button></header><div id="p3-w-ll"></div></section>'
      + '<div class="p3-b p3-band p3-b-end"><button type="button" class="p3-card p3-ads p3-rp-open" onclick="OXP3.report()"><span class="p3-ads-l"><span class="p3-ic">' + I("chart") + "</span><span><b>Money report</b><small>What came in, what went out, and your monthly statements</small></span></span>" + chev() + "</button>" + '<button type="button" class="p3-card p3-ads p3-ru-open" onclick="OXP3.rules()"><span class="p3-ads-l"><span class="p3-ic">' + I("shield") + "</span><span><b>Payment rules</b><small>Stop or check risky payments before they are charged</small></span></span>" + chev() + "</button>" + adsCard().replace(" p3-r\"", "\"")
      + '<p class="p3-pw">' + I("shield") + '<span>Protected payments. Your bank details are encrypted and never shown to anyone at myORBUNI. <button type="button" class="p3-lnk" onclick="OXP3.info(\'wallet\')">How your wallet works</button></span></p></div>';
  }
  X.etab = function(t){ var b = document.querySelector('.p3-mtabs [data-t="' + t + '"]'); if(b && OX.cur === "wallet") return b.click(); OX.go("wallet", t); };
  function moves(d){ /* a fee sits beside the payment or withdrawal it belongs to, never beside the refund of that payment */ var f = {}, list = d.act || [], own = {}; list.forEach(function(x, i){ if(x.of && (own[x.of] == null || !/^(payment|withdrawal)$/.test(list[own[x.of]].kind) && /^(payment|withdrawal)$/.test(x.kind))) own[x.of] = i; }); (d.fees || []).forEach(function(x){ f[x.of] = (f[x.of] || 0) + x.amount; }); return list.map(function(x, i){ return Object.assign({}, x, { fee:x.of && f[x.of] && own[x.of] === i ? Math.round(f[x.of] * 100) / 100 : 0 }); }); }
  var MIC = { withdrawal:"bank", payment:"", card:"card", exchange:"coin" };
  function mvRow(x, i){ var inn = x.amount > 0, st = x.status && !/^(completed|paid|succeeded)$/i.test(x.status) ? x.status.replace(/_/g, " ") : ""; return '<button type="button" class="p3-mv" data-m="' + i + '"><span class="p3-mv-i ' + (inn ? "in" : "out") + '">' + (MIC[x.kind] ? SV[MIC[x.kind]] : inn ? SV.inn : SV.outt) + "</span><span><b>" + E(x.name) + "</b><small>" + E((x.name === x.what ? "" : x.what + " \u00b7 ") + dayWord(x.at)) + '</small></span><span class="p3-mv-a"><b class="' + (inn ? "in" : "") + '">' + E((inn ? "+" : "") + usd2(x.amount)) + "</b>" + (st ? "<small>" + E(st.charAt(0).toUpperCase() + st.slice(1)) + "</small>" : "") + "</span></button>"; }
  function mvSheet(x){
    var inn = x.amount > 0, rows = [["What", x.what], ["When", new Date(x.at).toLocaleString(undefined, { day:"numeric", month:"long", year:"numeric", hour:"numeric", minute:"2-digit" })]]; if(x.name !== x.what) rows.splice(1, 0, [inn ? "From" : "To", x.name]);
    if(x.local) rows.push(["In their currency", cash2(Math.abs(x.local.amount), x.local.currency)]); if(x.fee){ rows.push(["Fee", usd2(x.fee)]); if(inn) rows.push(["You keep", usd2(x.amount - x.fee)]); } if(x.status) rows.push(["Status", x.status.charAt(0).toUpperCase() + x.status.slice(1).replace(/_/g, " ")]); if(x.ready && new Date(x.ready) > new Date()) rows.push(["Ready to use", dayWord(x.ready)]); if(x.note) rows.push(["Note", x.note]);
    OX.sheet('<div class="p3-bd p3-mvs"><div class="p3-bd-h"><span class="p3-mv-i ' + (inn ? "in" : "out") + '">' + (inn ? SV.inn : SV.outt) + "</span><b>" + E((inn ? "+" : "") + usd2(x.amount)) + "</b></div><div class=\"p3-gr p3-inf\">" + rows.map(function(r){ return '<div class="p3-rw"><span>' + E(r[0]) + "</span><em>" + E(r[1]) + "</em></div>"; }).join("") + '</div><button type="button" class="p3-btn soft full" data-rc>' + SV.bill + "<span>Get the receipt</span></button></div>", { title:x.what });
    var b = [].slice.call(document.querySelectorAll(".p3-mvs [data-rc]")).pop(); if(b) b.onclick = function(){ var a = Math.abs(x.amount); orbSlip({ status:x.status && !/^(completed|paid|succeeded)$/i.test(x.status) ? x.status.charAt(0).toUpperCase() + x.status.slice(1).replace(/_/g, " ") : inn ? "Received" : "Sent", due:x.status && !/^(completed|paid|succeeded)$/i.test(x.status), amount:usd2(a), sub:longDay(x.at), lines:[[x.note || x.what, usd2(a)]].concat(x.fee ? [["Fee", inn ? "\u2212" + usd2(x.fee) : usd2(x.fee)]] : []), total:x.fee ? [inn ? "You keep" : "Total", usd2(inn ? a - x.fee : a + x.fee)] : ["Total", usd2(a)], facts:[["What", x.what], [inn ? "From" : "To", x.name !== x.what ? x.name : ""], [inn ? "Received by" : "Sent by", agencyName()], ["In their currency", x.local ? cash2(Math.abs(x.local.amount), x.local.currency) : ""]], ref:String(x.of || x.id || "").slice(-10).toUpperCase() }); };
  }
  function agencyName(){ var p = P() || {}; return p.agency_name || (C && C.ag && C.ag.agency_name) || "Your agency"; }
  function longDay(d){ return new Date(d).toLocaleDateString(undefined, { day:"numeric", month:"long", year:"numeric" }); }
  /* a currency's own page: ready and arriving as one bar, the four things you can do, and what moved (owner's recording of 23 Dec, 14:03) */
  async function holdSheet(b){
    try{ await orbMoney(); }catch(e){}
    var usdB = b.symbol === "USD", k0 = !usdB && window.ORBM ? ORBM.coin(b.symbol + " " + b.name) : null, u = function(n){ return usdB ? usd2(n) : Number(n).toLocaleString("en-US", { maximumFractionDigits:6 }) + " " + (k0 ? k0.sym : b.symbol); }, c = OX.push(usdB ? "US dollars" : k0 ? k0.name : b.name, ""); if(!c) return; c.classList.add("p3-push");
    var l = [], cash = false;
    /* drawn again whenever the wallet was read again, so a conversion or a withdrawal shows at once */
    function draw(){ b = (WH.d && WH.d.hold || []).filter(function(x){ return x.symbol === b.symbol; })[0] || b; l = moves(WH.more[""] || {}); if(!usdB) l = l.filter(function(x){ return x.local && (k0 ? k0.is(x.local.currency) : String(x.local.currency).toUpperCase() === String(b.symbol).toUpperCase()); }); cash = (WH.d && WH.d.hold || []).some(function(x){ return x.ready > 0; }); var A = [["d", SV.down, "Deposit"], ["s", I("send"), "Send"], ["w", SV.outt, "Withdraw"], ["c", SWAP, "Convert"]];
    c.innerHTML = '<div class="p3-pg p3-cur"><section class="p3-b"><div class="p3-cur-h">' + (usdB ? USF : k0 ? k0.ic : '<span class="p3-ic">' + SV.coin + "</span>") + "<small>" + E(k0 ? k0.name : b.symbol) + ' balance</small></div><b class="p3-b-n">' + E(k0 && b.usd != null ? usd2(b.usd) : u(b.units)) + "</b>" + (k0 && b.usd != null ? '<p class="p3-b-d">' + E(u(b.units)) + "</p>" : "") + (window.ORBM ? ORBM.bar(b.ready, b.pending, b.held, u) : "") + ((b.days || []).length ? '<p class="p3-hint">' + b.days.map(function(d){ return E(u(d.amount) + " arrives " + dayWord(d.date)); }).join(", ") + ".</p>" : "")
      + '<div class="p3-b-t four">' + A.map(function(a){ return '<button type="button" data-x="' + a[0] + '">' + a[1] + "<span>" + a[2] + "</span></button>"; }).join("") + '</div><p class="p3-hint">Convert turns dollars into Bitcoin or gold, and back. Their price goes up and down, so you can get back less than you put in.</p></section><section class="p3-b p3-band"><h2>Activity</h2><div class="p3-b-m">' + (l.length ? l.slice(0, 40).map(mvRow).join("") : '<div class="p3-calm">' + I("money") + "<b>Your money shows up here</b><small>Every payment, transfer and withdrawal, the moment it happens.</small></div>") + "</div></section></div>"; }
    draw(); CUR = { el:c, draw:draw };
    c.addEventListener("click", function(e){ var m = e.target.closest("[data-m]"), k = e.target.closest("[data-x]"); if(m){ cue("tick"); return mvSheet(l[+m.getAttribute("data-m")]); } if(!k) return; k = k.getAttribute("data-x"); cue("tick"); if(k === "c" && !cash) return OX.toast("There is no money to convert yet", true); if(!WL.w && (k === "s" || k === "c")) return OX.toast("Your wallet is still opening. Try again in a moment.", true); k === "d" ? X.deposit() : k === "s" ? X.pay() : k === "c" ? X.convert() : X.withdrawW(); });
  }
  var CUR = null, SWAP = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5h15M15.5 5l3.5 3.5-3.5 3.5M20 15.5H5M8.5 12 5 15.5 8.5 19"/></svg>';
  /* a laptop has room for the details a phone leaves to the report: this month, in and out, kind by kind */
  async function monthBox(el){
    if(!el || !matchMedia("(min-width:1100px)").matches) return; var d = await setup({ action:"report", range:"1M" }); if(!el.isConnected || !d.ok || !Array.isArray(d.cats) || !d.cats.length) return;
    var t = function(dir, n){ var l = d.cats.filter(function(x){ return x.dir === dir; }), m = Math.max.apply(null, l.map(function(x){ return x.amount; }).concat(1)); return "<div><header><b>" + n + '</b><b class="' + dir + '">' + E((dir === "in" ? "+" : "\u2212") + usd2(d[dir])) + "</b></header>" + (l.length ? l.slice(0, 6).map(function(x){ return '<p><span>' + E(x.name) + "</span><i><u class=\"" + dir + '" style="width:' + Math.max(3, x.amount / m * 100) + '%"></u></i><small>' + Math.round(x.amount / (d[dir] || 1) * 100) + "%</small><b>" + E(usd2(x.amount)) + "</b></p>"; }).join("") : "<p><span>Nothing " + (dir === "in" ? "came in" : "went out") + "</span></p>") + "</div>"; };
    el.innerHTML = '<header><h2>Last 30 days</h2><button type="button" class="p3-lnk" onclick="OXP3.report()">Open the report</button></header><div class="p3-mo-2">' + t("in", "Money in") + t("out", "Money out") + "</div>"; el.hidden = false;
  }
  async function balances(box, go){
    box.innerHTML = balHtml(); var q = function(s){ return box.querySelector(s); }, g = q(".p3-b-g"), N = q(".p3-b-n"), Dl = q(".p3-b-d"), M = q(".p3-b-m"), dir = "", shown = 7, rows = [], line = null, rolls = false;
    function head(p){ var d = WH.d; if(!d) return; var v = p ? p.v : d.total; if(!p && rolls && window.ORBM) ORBM.roll(N, usd2(v)); else N.textContent = usd2(v); if(!line) { Dl.innerHTML = "&nbsp;"; return; } Dl.innerHTML = delta(v, line.pts[0].v, usd2, p ? ptWhen(p.t, line.by) : rngName(line.range)); }
    function chart(){ if(!line) return; g.classList.remove("wait"); drawLine(g, line.pts, head, "Your balance, " + rngName(line.range).toLowerCase()); }
    function hold(){ var d = WH.d, L = q(".p3-b-l"), l = d.hold && d.hold.length ? d.hold : [{ symbol:"USD", name:"US dollars", units:d.total || 0, usd:d.total || 0, ready:d.total || 0, pending:0, held:0, days:[] }], m = MON; if(window.ORBM) l = ORBM.coins(l);
      L.innerHTML = l.map(function(b, i){ var k0 = window.ORBM && b.symbol !== "USD" ? ORBM.coin(b.symbol + " " + b.name) : null; return '<button type="button" class="p3-b-row" data-h="' + i + '">' + (b.symbol === "USD" ? USF : k0 ? k0.ic : '<span class="p3-ic">' + SV.coin + "</span>") + "<span><b>" + E(k0 ? k0.name : b.symbol) + "</b>" + (b.pending ? "<small>" + E((b.symbol === "USD" ? usd2(b.pending) : b.pending) + " arriving") + "</small>" : b.none ? "<small>Convert your dollars</small>" : k0 ? "<small>" + E(Number(b.units).toLocaleString("en-US", { maximumFractionDigits:6 }) + " " + k0.sym) + "</small>" : "") + "</span><b>" + E(b.usd == null ? String(b.units) : usd2(b.usd)) + "</b>" + chev() + "</button>"; }).join("") + '<button type="button" class="p3-b-row" data-com><span class="p3-ic p3-b-ci">' + GLOBE + "</span><span><b>Commission</b><small>From your students</small></span><b>" + (m && !m.err ? E(m.cur === "USD" ? usd2(m.pending) : money(m.pending, m.cur)) : '<i class="p3-b-sk"></i>') + "</b>" + chev() + "</button>";
      L.onclick = function(e){ var h = e.target.closest("[data-h]"); if(h){ cue("tick"); return holdSheet(l[+h.getAttribute("data-h")]); } if(e.target.closest("[data-com]")){ cue("tick"); X.commission(); } }; }
    function acts(){ var d = WH.more[dir]; if(!d) return; rows = moves(d); M.classList.remove("wait"); M.innerHTML = rows.length ? rows.slice(0, shown).map(mvRow).join("") + (rows.length > shown || d.next ? '<button type="button" class="p3-more" data-more>Show more</button>' : "") : '<div class="p3-calm">' + I("money") + "<b>" + (dir === "in" ? "Nothing came in yet" : dir === "out" ? "Nothing went out yet" : "Your money shows up here") + "</b><small>" + (d.bad ? "The list didn\u2019t load. Pull down to try again." : "Every payment, transfer and withdrawal, the moment it happens.") + "</small>" + (d.bad ? "" : '<button type="button" class="p3-btn soft" onclick="OXP3.request()"><span>Request a payment</span></button>') + "</div>"; }
    async function more(cursor){ var d = await setup({ action:"wallet_moves", dir:dir, cursor:cursor || "" }); if(!Array.isArray(d.act)){ OX.toast(d.error || "That didn\u2019t load. Try again.", true); return false; } var o = cursor && WH.more[dir]; WH.more[dir] = o ? { act:o.act.concat(d.act), fees:o.fees.concat(d.fees || []), next:d.next } : d; return true; }
    function paint(){ line = WH.lines[WHR] || null; head(); if(line) chart(); hold(); acts(); }
    function msg(t, sub, retry){ g.innerHTML = '<div class="p3-b-msg"><b>' + E(t) + "</b><small>" + E(sub) + "</small>" + (retry ? '<button type="button" class="p3-btn soft" data-again><span>Try again</span></button>' : "") + "</div>"; }
    async function get(quiet){
      if(!quiet && !WH.d) g.innerHTML = '<i class="p3-b-sk big"></i>';
      var r = WHR, d = await setup({ action:"wallet", range:r }); if(!box.isConnected) return;
      if(!d.ok || !d.hold){ if(WH.d) return; if(d.setup){ WH.d = { total:0, hold:[] }; WH.more[""] = { act:[], fees:[], next:"" }; head(); hold(); acts(); WH.d = null; box.classList.add("p3-b-new"); return msg("Your wallet is being set up", "It opens here as soon as it is ready, usually the same day you are approved."); }
        N.textContent = "\u2014"; M.innerHTML = ""; q(".p3-b-l").innerHTML = ""; return msg("Your balance didn\u2019t load", d.error || "Check your internet and try again.", true); }
      box.classList.remove("p3-b-new"); var first = !WH.d; WH.d = d; WH.at = Date.now(); WH.lines = {}; if(d.line) WH.lines[r] = d.line; WH.more = { "":{ act:d.act || [], fees:d.fees || [], next:d.next, bad:d.act_ok === false } }; if(dir) { more().then(acts); }
      paint(); if(CUR && CUR.el.isConnected) CUR.draw();
    }
    box.addEventListener("click", async function(e){ var r = e.target.closest("[data-rg]"), m = e.target.closest("[data-m]"), f = e.target.closest(".p3-b-f"), d = e.target.closest("[data-d]"), mo = e.target.closest("[data-more]");
      if(e.target.closest("[data-again]")) return get(); if(m) { cue("tick"); return mvSheet(rows[+m.getAttribute("data-m")]); }
      if(r && r.closest(".p3-b") === box.firstChild){ WHR = r.getAttribute("data-rg"); rngSet(box, WHR); cue("tick"); if(!WH.d) return; if(!WH.lines[WHR]){ g.classList.add("wait"); var k = WHR, x = await setup({ action:"wallet_line", range:k }); if(!box.isConnected) return; if(x.line) WH.lines[k] = x.line; else if(WHR === k) OX.toast(x.error || "That didn\u2019t load. Try again.", true); if(WHR !== k) return; g.classList.remove("wait"); } if(WH.lines[WHR]){ line = WH.lines[WHR]; head(); chart(); } return; }
      if(f){ var l = q(".p3-b-fl"); l.hidden = !l.hidden; f.setAttribute("aria-expanded", String(!l.hidden)); return cue("tick"); }
      if(d){ dir = d.getAttribute("data-d"); shown = 7; box.querySelectorAll("[data-d]").forEach(function(b){ b.setAttribute("aria-pressed", String(b === d)); }); q(".p3-b-f").classList.toggle("on", !!dir); cue("tick"); if(!WH.more[dir]){ M.classList.add("wait"); if(!await more()) return M.classList.remove("wait"); } return acts(); }
      if(mo){ if(rows.length > shown){ shown += 20; return acts(); } busy(mo, true, "Loading\u2026"); if(await more(WH.more[dir].next)) shown += 20; if(box.isConnected) acts(); } });
    box.__show = function(){ if(line) chart(); if(Date.now() - WH.at > 60000) get(true); };
    X.wfresh = function(){ if(box.isConnected) get(true); };
    var rz; window.addEventListener("resize", function f(){ if(!box.isConnected) return window.removeEventListener("resize", f); clearTimeout(rz); rz = setTimeout(function(){ if(!box.hidden) chart(); }, 160); });
    if(WH.d) paint();
    get(!!WH.d); linksCard(); monthBox(q(".p3-b-mo"));
    orbMoney().then(function(){ if(box.isConnected && WH.d) hold(); ORBM.pill(q(".p3-b-lv"), MX()); }).catch(function(){});
    /* the numbers move by themselves: a new payment rolls the balance up and slides into the list */
    orbMoney("live", { ask:setup, on:function(){ return box.isConnected; }, busy:function(){ return box.hidden || !WH.d || g.classList.contains("rd"); }, total:function(){ return WH.d ? WH.d.total : null; }, change:async function(){ var had = {}; (WH.more[""] && WH.more[""].act || []).forEach(function(x){ had[x.id] = 1; }); rolls = true; await get(true); rolls = false; ORBM.fresh(M, ".p3-mv", rows.slice(0, shown).map(function(x){ return !had[x.id]; })); } }).catch(function(){});
    moneyLoad(true).then(function(){ if(box.isConnected && WH.d) hold(); }, function(){}); plan().then(function(){ var p = q(".p3-b-pl span"); if(p) p.textContent = planName(); }, function(){});
    walletEls(box);
  }
  /* the wallet's own screens, made ready behind the page: what is still needed (ID check), send, deposit, withdraw */
  /* one start at a time; WL.why keeps the reason when it did not work, so a button can say it and try again (owner, 25 Dec 2026: Deposit did nothing) */
  function walletEls(box){ if(WL.p) return WL.p; WL.why = ""; return WL.p = walletGo(box).catch(function(e){ WL.why = e && e.message || "Your wallet didn\u2019t load. Check your internet and try again."; }).then(function(){ WL.p = null; }); }
  async function walletGo(box){
    if(WL.w) return; var tk = await walletToken(), W; if(!tk.ready) throw new Error("Your wallet is still being set up. It opens here as soon as it is ready."); if(!box.isConnected) return;
    W = await whopLib(); if(!box.isConnected || WL.w) return;
    {
      var wh = W({ appearance:theme() }), acc = tk.account_id, at = tk.token; WL.tok = at; WL.at = Date.now(); WL.caps = tk.caps || {}; WL.acc = acc;
      WL.d = wh.dashboard.create({ accountId:acc, accessToken:at, appearance:theme() }); WL.d.create("required-actions", { kind:"individual" }).mount("#p3-w-act");
      WL.w = wh.wallet.create({ accountId:acc, accessToken:at, appearance:theme(), onIdentityVerificationRequested:function(){ X.verify(); } });
      /* paying people needs its own pass (the people list is refused to a sub-account's pass, and the bank list to this one) */
      if(tk.people_token) WL.wp = wh.wallet.create({ accountId:acc, accessToken:tk.people_token, appearance:theme(), onIdentityVerificationRequested:function(){ X.verify(); } });
      /* passes last an hour: refresh quietly before then */
      var again = function(){ WL.t = setTimeout(async function(){ try{ await freshToken(true); }catch(e){} again(); }, 40 * 60 * 1000); }; again();
    }
  }
  /* ---------- Analytics: our own numbers, tap a tile to see its line ---------- */
  async function analytics(box){
    box.innerHTML = skel("list"); await Promise.all([load(), moneyLoad(), plan(), bills().catch(function(){})]); if(!box.isConnected) return;
    var cur = MON.cur, ms = function(v){ return v ? new Date(v + (String(v).length === 10 ? "T12:00:00" : "")).getTime() : 0; }, amt = function(l){ return l.map(function(x){ return { t:ms(x.occurred_on || x.created_at), v:Number(x.amount) || 0 }; }); }, one = function(l, f){ return l.map(function(x){ return { t:ms(f(x)), v:1 }; }); }, rk = function(n){ return C.apps.filter(function(a){ return (RANK[a.status] || 0) >= n; }); }, bl = ((BL && BL.l) || []).filter(function(x){ return Number(x.received); });
    var K = [["earned", "Commission earned", amt(MON.t), 1], ["paid", "Paid to you", amt(MON.t.filter(function(x){ return x.status === "paid"; })), 1], ["students", "New students", one(C.students, function(x){ return x.created_at; })], ["apps", "Applications", one(C.apps, function(x){ return x.created_at; })], ["offers", "Offers", one(rk(3), function(x){ return x.updated_at; })], ["enrolled", "Enrolled", one(rk(5), function(x){ return x.updated_at; })], ["way", "On the way", amt(MON.t.filter(function(x){ return x.status !== "paid"; })), 1], ["bills", "Bills paid", bl.map(function(x){ return { t:ms(x.paid_at || x.created_at), v:Number(x.received) }; }), 1]];
    var all = [].concat.apply([], K.map(function(k){ return k[2]; })).map(function(x){ return x.t; }).filter(Boolean), old = all.length ? Math.min.apply(null, all) : Date.now() - 30 * 864e5;
    function fmt(k){ return k[3] ? function(v){ return cur === "USD" || k[4] ? usd2(v) : money(v, cur); } : function(v){ return Math.round(v).toLocaleString("en-US"); }; }
    function win(){ var n = Date.now(), d = (ERNG.filter(function(r){ return r[0] === ANR; })[0] || ERNG[2])[2]; return d ? [n - d * 864e5, n, n - 2 * d * 864e5] : [Math.min(old, n - 30 * 864e5) - 864e5, n, 0]; }
    function sum(l, a, b){ return l.reduce(function(s, x){ return x.t >= a && x.t <= b ? s + x.v : s; }, 0); }
    var tops = {}; C.apps.forEach(function(a){ var u = a.programmes && a.programmes.universities && a.programmes.universities.name; if(u) tops[u] = (tops[u] || 0) + 1; }); var tl = Object.keys(tops).map(function(u){ return [u, tops[u]]; }).sort(function(a, b){ return b[1] - a[1]; }).slice(0, 5);
    box.innerHTML = '<section class="p3-b"><div class="p3-b-h"><div><small class="p3-a-t"></small><b class="p3-b-n" aria-live="polite"></b></div><div class="p3-b-r"><span class="p3-b-wm" aria-hidden="true">' + GLOBE + '<b><i>my</i>ORBUNI</b></span></div></div><p class="p3-b-d"></p><div class="p3-b-g" data-noswipe></div>' + rngBar(ANR) + '</section><div class="p3-a-g" data-g="w"></div><section class="p3-b p3-band p3-a-o"><h2>Your agency</h2><div class="p3-a-g" data-g="o"></div></section>'
      + (tl.length ? '<section class="p3-b p3-band"><h2>Where your students apply</h2><div class="p3-a-u">' + tl.map(function(u){ return '<div><span>' + E(u[0]) + "</span><b>" + u[1] + '</b><i><u style="width:' + u[1] / tl[0][1] * 100 + '%"></u></i></div>'; }).join("") + "</div></section>" : "")
      + '<div class="p3-b p3-band p3-b-end"><button type="button" class="p3-card p3-ads p3-rp-open" onclick="OXP3.report()"><span class="p3-ads-l"><span class="p3-ic">' + I("chart") + "</span><span><b>Money report</b><small>What came in, what went out, what was left</small></span></span>" + chev() + "</button></div>";
    /* the first six come from the payment account itself (the same numbers its own dashboard shows), the rest from the agency's students */
    var g = box.querySelector(".p3-b-g"), G = box.querySelector('[data-g="w"]'), O = box.querySelector('[data-g="o"]'), WN = { gross:"Gross revenue", net:"Net revenue", mrr:"MRR", arr:"ARR", "new":"New users", seen:"Visitors" }, off = false;
    function wl(){ var d = WH.stats[ANR]; return d ? d.list : null; }
    function get(){ var w = (wl() || []).filter(function(x){ return x.k === ANK; })[0]; if(w) return { n:WN[w.k], f:fmt([0, 0, 0, w.money, 1]), total:w.total, prev:w.prev, pts:w.pts, by:WH.stats[ANR].by }; if(WN[ANK]) return null;
      var k = K.filter(function(x){ return x[0] === ANK; })[0] || K[0], q = win(), n = ANR === "1D" ? 24 : ANR === "1W" ? 7 : ANR === "1M" ? 30 : ANR === "1Y" ? 26 : 24, st = (q[1] - q[0]) / n, l = []; for(var i = 0; i < n; i++) l.push({ t:q[0] + st * (i + 1), v:sum(k[2], q[0] + st * i + (i ? 1 : 0), q[0] + st * (i + 1)) });
      return { n:k[1], f:fmt(k), total:sum(k[2], q[0], q[1]), prev:q[2] ? sum(k[2], q[2], q[0] - 1) : null, pts:l, by:ANR === "1D" ? "hour" : "day", to:ANR === "1Y" || ANR === "ALL" }; }
    function head(p){ var x = get(), T = box.querySelector(".p3-a-t"), N = box.querySelector(".p3-b-n"), Dl = box.querySelector(".p3-b-d"); if(!x){ T.textContent = WN[ANK] || ""; N.innerHTML = '<i class="p3-b-sk"></i>'; Dl.innerHTML = "&nbsp;"; return; } T.textContent = x.n; N.textContent = x.f(p ? p.v : x.total); if(p) Dl.textContent = (x.to ? "Around " : "") + ptWhen(p.t, x.by); else Dl.innerHTML = x.prev == null ? E("All time") : delta(x.total, x.prev, x.f, rngName(ANR)); }
    function chart(){ var x = get(); if(!x){ g.innerHTML = '<i class="p3-b-sk big"></i>'; return; } g.classList.remove("wait"); drawLine(g, x.pts, head, x.n + ", " + rngName(ANR).toLowerCase()); }
    function tile(k, n, v, d, f){ return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === ANK) + '"><small>' + E(n) + "</small><b>" + (v == null ? '<i class="p3-b-sk"></i>' : E(f(v))) + "</b>" + (d ? '<em class="' + (d > 0 ? "up" : "dn") + '"><i aria-hidden="true"></i>' + E(f(Math.abs(d))) + "</em>" : "") + "</button>"; }
    function tiles(){ var w = win(), l = wl(); G.hidden = off; if(!off) G.innerHTML = l ? l.map(function(x){ return tile(x.k, WN[x.k], x.total, x.prev == null ? 0 : x.total - x.prev, fmt([0, 0, 0, x.money, 1])); }).join("") : Object.keys(WN).map(function(k){ return tile(k, WN[k], null); }).join("");
      O.innerHTML = K.map(function(k){ var v = sum(k[2], w[0], w[1]); return tile(k[0], k[1], v, w[2] ? v - sum(k[2], w[2], w[0] - 1) : 0, fmt(k)); }).join(""); }
    function all3(){ tiles(); head(); chart(); }
    async function stats(quiet){ var r = ANR, d = WH.stats[r]; if(off || (d && Date.now() - d.at < 60000)) return; var x = await setup({ action:"wallet_stats", range:r }); if(!box.isConnected) return; if(x.stats && x.stats.list){ x.stats.at = Date.now(); WH.stats[r] = x.stats; if(r === ANR) all3(); return; }
      if(d) return; if(x.setup || !quiet){ off = true; if(WN[ANK]) ANK = "earned"; all3(); if(!x.setup) OX.toast(x.error || "Sales numbers didn\u2019t load. Try again in a minute.", true); } }
    box.addEventListener("click", function(e){ var r = e.target.closest("[data-rg]"), k = e.target.closest("[data-k]"); if(r){ ANR = r.getAttribute("data-rg"); rngSet(box, ANR); tiles(); stats(); } else if(k){ ANK = k.getAttribute("data-k"); box.querySelectorAll("[data-k]").forEach(function(b){ b.setAttribute("aria-pressed", String(b === k)); }); if(g.getBoundingClientRect().top < 60) scrollTo({ top:0, behavior:reduced() ? "auto" : "smooth" }); } else return; cue("tick"); head(); chart(); });
    box.__show = function(){ chart(); stats(true); }; var rz; window.addEventListener("resize", function f(){ if(!box.isConnected) return window.removeEventListener("resize", f); clearTimeout(rz); rz = setTimeout(function(){ if(!box.hidden) chart(); }, 160); });
    all3(); stats();
  }
  /* ---------- Cards: coming soon ---------- */
  function cards(box){
    var L = [[SV.coin, "Spend straight from your balance"], [I("globe"), "Pay for flights, fees and ads anywhere cards are taken"], [I("users"), "Give each person on your team their own card and limit"], [SV.ice, "Freeze a card with one tap"]];
    box.innerHTML = '<div class="p3-cd"><div class="p3-cd-s" aria-hidden="true"><div class="p3-cd-c"><i class="e"></i><div class="f"><span class="t">' + GLOBE + '<b class="p3-wm"><i>my</i>ORBUNI</b></span><span class="ch"></span><svg class="nf" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 9c1.4 2 1.4 4 0 6M11 6.5c2.8 3.6 2.8 7.4 0 11M15 4c4 5.2 4 10.8 0 16"/></svg><span class="nr">\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 2027</span><span class="nm">' + E(String((C.ag && C.ag.agency_name) || "Your agency").slice(0, 26)) + '</span></div></div></div><em class="p3-cd-p">Coming soon</em><h2>Give your team spending power</h2><ul>' + L.map(function(x){ return "<li>" + x[0] + "<span>" + E(x[1]) + "</span></li>"; }).join("") + '</ul><div class="p3-cd-f"><button type="button" class="p3-btn p3-blue full"><span>Tell me when it\u2019s ready</span></button></div></div>';
    var b = box.querySelector(".p3-cd-f button"), c = box.querySelector(".p3-cd-c"), st = box.querySelector(".p3-cd-s");
    function done(){ b.classList.remove("p3-busy"); b.disabled = true; b.classList.add("p3-ok"); b.innerHTML = I("check") + "<span>You\u2019re on the list</span>"; }
    try{ if(localStorage.getItem("p3-cards-wait")) done(); }catch(e){}
    b.onclick = async function(){ busy(b, true, "Saving\u2026"); try{ var r = await sb().rpc("join_waitlist", { p_feature:"cards" }); if(r.error) throw r.error; try{ localStorage.setItem("p3-cards-wait", "1"); }catch(_){} done(); cue("success"); }catch(e){ busy(b, false); OX.toast("That didn\u2019t save. Try again.", true); } };
    /* the card follows the finger or the mouse, then floats on */
    st.onpointermove = function(e){ if(reduced()) return; var r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.animation = "none"; c.style.transform = "rotateX(" + (14 - y * 46).toFixed(1) + "deg) rotateY(" + (-20 + x * 70).toFixed(1) + "deg) rotateZ(4deg)"; }; st.onpointerleave = st.onpointerup = function(){ c.style.transform = ""; c.style.animation = ""; };
  }
  /* ---------- Commission: its own page, like a personal account but for commission only (23 Dec 2026; the gold card and the old board are gone) ---------- */
  var CMR = "";
  X.commission = async function(){
    var c = OX.push("Commission", ""); if(!c) return; c.classList.add("p3-push"); c.innerHTML = '<div class="p3-pg">' + skel("list") + "</div>";
    var m = await moneyLoad(true); await plan(); if(!c.isConnected) return; if(m.err){ c.innerHTML = OX.fail ? OX.fail(m.err, { title:"Commission didn\u2019t load" }) : ""; return; }
    var r = rate(), T = function(x){ var v = x.occurred_on || x.created_at || ""; return new Date(v + (String(v).length === 10 ? "T12:00:00" : "")).getTime(); }, f = function(n){ return m.cur === "USD" ? usd2(n) : money(n, m.cur); }, all = m.t.slice().sort(function(a, b){ return T(a) - T(b); }), shown = 12, kind = "", now = Date.now(), first = all.length ? T(all[0]) : now - 30 * 864e5;
    if(!CMR) CMR = !all.length || now - T(all[all.length - 1]) < 30 * 864e5 ? "1M" : "ALL";
    c.innerHTML = '<div class="p3-pg p3-mny p3-cmp"><section class="p3-b"><div class="p3-b-h"><div><small>Total commission</small><b class="p3-b-n" aria-live="polite"></b></div><div class="p3-b-r"><span class="p3-b-wm" aria-hidden="true">' + GLOBE + '<b><i>my</i>ORBUNI</b></span></div></div><p class="p3-b-d"></p><div class="p3-b-g" data-noswipe></div>' + rngBar(CMR) + '</section><div class="p3-b-t three"><button type="button" onclick="OXP3.withdraw()">' + SV.down + '<span>Withdraw</span></button><button type="button" onclick="OXP3.share(this)">' + SV.link + '<span>Share link</span></button><button type="button" onclick="OXP3.csv(null)">' + I("doc") + "<span>Statement</span>" + (PLAN && PLAN.lvl < 2 ? "<em>" + I("lock") + "</em>" : "") + "</button></div>"
      + '<section class="p3-b p3-band"><h2>Balances</h2><div class="p3-b-l"><button type="button" class="p3-b-row" data-f="way"><span class="p3-mv-i way">' + SV.hist + "</span><span><b>On the way</b><small>Clears after enrolment</small></span><b>" + E(f(m.pending)) + "</b>" + chev() + '</button><button type="button" class="p3-b-row" data-f="paid"><span class="p3-mv-i in">' + SV.inn + "</span><span><b>Paid to you</b><small>In your main balance</small></span><b>" + E(f(m.paid)) + "</b>" + chev() + "</button></div></section>"
      + '<section class="p3-b p3-band p3-b-acts"><header><h2>Activity</h2></header><div class="p3-b-fl" data-noswipe>' + [["", "Everything"], ["way", "On the way"], ["paid", "Paid"]].map(function(x){ return '<button type="button" data-f="' + x[0] + '" aria-pressed="' + !x[0] + '">' + x[1] + "</button>"; }).join("") + '</div><div class="p3-b-m"></div></section>'
      + '<p class="p3-hint p3-cm-n">' + (r != null ? "You earn <b>" + E(r) + "%</b> of every service fee your students pay." : "You earn commission on every service fee your students pay.") + ' ' + cf() + ' comes off for processing when it is paid out. <button type="button" class="p3-lnk" onclick="OXP3.info(\'payout\')">How you get paid</button></p></div>';
    var g = c.querySelector(".p3-b-g"), M = c.querySelector(".p3-b-m"), L = [];
    function win(){ var d = (ERNG.filter(function(x){ return x[0] === CMR; })[0] || ERNG[2])[2]; return d ? now - d * 864e5 : Math.min(first, now - 30 * 864e5) - 864e5; }
    function upTo(t){ return all.reduce(function(s, x){ return T(x) <= t ? s + Number(x.amount || 0) : s; }, 0); }
    function head(p){ var w = win(); c.querySelector(".p3-b-n").textContent = f(p ? p.v : m.total); c.querySelector(".p3-b-d").innerHTML = delta(p ? p.v : m.total, upTo(w), f, p ? ptWhen(p.t, CMR === "1D" ? "hour" : "day") : rngName(CMR)); }
    function chart(){ var w = win(), n = CMR === "1D" ? 24 : CMR === "1W" ? 7 : CMR === "1M" ? 30 : 48, l = []; for(var i = 0; i <= n; i++) l.push({ t:w + (now - w) * i / n, v:i === n ? m.total : upTo(w + (now - w) * i / n) }); drawLine(g, l, head, "Your commission, " + rngName(CMR).toLowerCase()); }
    function list(){ L = m.all.filter(function(x){ return !kind || (kind === "paid" ? x.status === "paid" : x.status !== "paid" && x.status !== "void"); }); M.innerHTML = L.length ? L.slice(0, shown).map(function(x, i){ var pd = x.status === "paid", vd = x.status === "void", nm = who(x) || "Commission"; return '<button type="button" class="p3-mv" data-m="' + i + '"><span class="p3-mv-i ' + (vd ? "out" : pd ? "in" : "way") + '">' + (vd ? SV.outt : pd ? SV.inn : SV.hist) + "</span><span><b>" + E(nm) + "</b><small>" + E((x.description || "Commission").replace(/\s*\u00b7.*$/, "") + (x.occurred_on ? " \u00b7 " + dayWord(x.occurred_on) : "")) + '</small></span><span class="p3-mv-a"><b class="' + (pd ? "in" : "") + '">' + E((vd ? "" : "+") + (x.currency && x.currency !== "USD" ? money(x.amount, x.currency) : usd2(x.amount))) + "</b><small>" + (vd ? "Cancelled" : pd ? "Paid" : "On the way") + "</small></span></button>"; }).join("") + (L.length > shown ? '<button type="button" class="p3-more" data-more>Show more</button>' : "") : '<div class="p3-calm">' + I("money") + "<b>" + (kind === "paid" ? "Nothing paid yet" : "No commission yet") + "</b><small>" + (kind === "paid" ? "When commission clears it moves to your main balance." : "It shows here the moment a student you brought pays.") + "</small></div>"; }
    c.onclick = function(e){ var rg = e.target.closest("[data-rg]"), k = e.target.closest("[data-f]"), i = e.target.closest("[data-m]"); if(rg){ CMR = rg.getAttribute("data-rg"); rngSet(c, CMR); cue("tick"); head(); return chart(); }
      if(k){ kind = k.getAttribute("data-f"); shown = 12; c.querySelectorAll(".p3-b-fl [data-f]").forEach(function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-f") === kind)); }); cue("tick"); list(); if(k.classList.contains("p3-b-row")) c.querySelector(".p3-b-acts").scrollIntoView({ behavior:reduced() ? "auto" : "smooth", block:"start" }); return; }
      if(i){ var x = L[+i.getAttribute("data-m")], pd = x.status === "paid", rows = [["Student", who(x) || "\u2014"], ["For", (x.description || "Commission").replace(/\s*\u00b7.*$/, "")], ["Date", x.occurred_on ? dayWord(x.occurred_on, true) : "\u2014"], ["Status", x.status === "void" ? "Cancelled" : pd ? "Paid to your balance" : "On the way"]]; cue("tick"); return OX.sheet('<div class="p3-bd p3-mvs"><div class="p3-bd-h"><b>' + E("+" + (x.currency && x.currency !== "USD" ? money(x.amount, x.currency) : usd2(x.amount))) + '</b></div><div class="p3-gr p3-inf">' + rows.map(function(y){ return '<div class="p3-rw"><span>' + E(y[0]) + "</span><em>" + E(y[1]) + "</em></div>"; }).join("") + "</div>" + (pd || x.status === "void" ? "" : '<p class="p3-hint">Paid out once the university confirms enrolment.</p>') + "</div>", { title:"Commission" }); }
      if(e.target.closest("[data-more]")){ shown += 30; list(); } };
    var rz; window.addEventListener("resize", function fr(){ if(!c.isConnected) return window.removeEventListener("resize", fr); clearTimeout(rz); rz = setTimeout(chart, 160); });
    head(); chart(); list();
  };

  /* ---------- Wallet: Whop's own screens (Whop Elements) for the partner's own myORBUNI Whop account ----------
     Balance with its chart, the action row (Withdraw, Send, Convert), the identity check and every movement, exactly as
     Whop shows them. The token comes from partner-setup, is scoped to this one account and expires within the hour. */
  var WL = { w:null, d:null, v:null, t:0 };
  function whopLib(){ return new Promise(function(ok, no){ if(window.WhopElements) return ok(window.WhopElements);
    var s = document.querySelector('script[data-whop-elements]'); if(!s){ s = document.createElement("script"); s.src = "https://cdn.whop.com/elements/amber/elements.js"; s.setAttribute("data-whop-elements", ""); s.async = true; document.head.appendChild(s); }
    var n = 0, t = setInterval(function(){ if(window.WhopElements){ clearInterval(t); ok(window.WhopElements); } else if(++n > 150){ clearInterval(t); no(new Error("The wallet didn’t load")); } }, 80); }); }
  async function walletToken(){ var r = await sb().functions.invoke("partner-setup", { body:{ action:"token" } }); if(r.error && !r.data){ var m = ""; try{ m = (await r.error.context.json()).error; }catch(e){} throw new Error(m || "Your wallet couldn’t open."); } return r.data || {}; }
  /* 18 Dec 2026: the wallet pass lasts up to 3 hours. Phones pause timers while asleep, so a pass can go stale while the portal is open:
     every money screen asks for a fresh one first, and the pass is renewed whenever the app comes back to the screen. */
  async function freshToken(force){
    if(!force && WL.tok && Date.now() - (WL.at || 0) < 40 * 60 * 1000) return WL.tok;
    var n = await walletToken(); if(!n || !n.token) return WL.tok;
    WL.tok = n.token; WL.at = Date.now(); if(n.caps) WL.caps = n.caps;
    try{ WL.w && WL.w.update({ accessToken:n.token }); }catch(e){} try{ WL.d && WL.d.update({ accessToken:n.token }); }catch(e){} try{ WL.wp && n.people_token && WL.wp.update({ accessToken:n.people_token }); }catch(e){}
    return WL.tok;
  }
  document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "visible" && WL.w && Date.now() - (WL.at || 0) > 30 * 60 * 1000) freshToken(true).catch(function(){}); });
  function theme(){ var light = H.getAttribute("data-theme") === "light"; return { theme:{ appearance:light ? "light" : "dark", accentColor:"blue", grayColor:"gray", successColor:"grass" }, variables:{ "--radius":"14px" } }; }
  X.unwallet = function(){ clearTimeout(WL.t); ["s","x","w","wp","d","v"].forEach(function(k){ try{ WL[k] && WL[k].destroy && WL[k].destroy(); }catch(e){} WL[k] = null; }); };
  /* ---------- Pay: choose who (your team, recent, anyone by email, a link, a bank account, mobile money, crypto),
     then the wallet's own amount and confirm screens move the money, then a "Money sent" screen ---------- */
  SV.bank = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9.5 12 4l8.5 5.5M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3.5 20h17"/></svg>';
  SV.coin = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.5 8.5h3.8a2 2 0 0 1 0 4H9.5h4.3a2 2 0 0 1 0 4H9.5zM11 7v1.5M11 16.5V18M13 7v1.5M13 16.5V18"/></svg>';
  SV.ads = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4a1.5 1.5 0 0 0 1.5 1.5H8l6 4V4.5l-6 4H5.5A1.5 1.5 0 0 0 4 10zM18 8.5a5 5 0 0 1 0 7"/></svg>';
  var TEAM = null;
  async function team(force){ if(TEAM && !force) return TEAM; try{ var r = await sb().rpc("my_partner_team"); TEAM = r.data || {}; }catch(e){ TEAM = {}; } return TEAM; }
  function recents(){ try{ return JSON.parse(localStorage.getItem("p3-pay-recent") || "[]").slice(0, 8); }catch(e){ return []; } }
  function keepRecent(r){ if(!r || !r.id || r.kind === "bill_pay") return; try{ var l = recents().filter(function(x){ return x.id !== r.id; }); l.unshift({ id:r.id, name:r.name || null, username:r.username || null, profilePicUrl:r.profilePicUrl || null, kind:r.kind || "user" }); localStorage.setItem("p3-pay-recent", JSON.stringify(l.slice(0, 8))); }catch(e){} }
  var PAYP = {};
  function bub(key, nm, sub, photo){ return '<button class="p3-pbub" data-p="' + E(key) + '">' + OX.face(nm || "?", photo || null, null, null, key) + "<b>" + E(String(nm || "").split(" ")[0] || sub || "") + "</b>" + (sub ? "<small>" + E(sub) + "</small>" : "") + "</button>"; }
  /* ---------- Pay (22 Dec 2026, bill pay): choose who, see the exact fee and the day it arrives, send. Anyone with a bank account, no
     account needed on their side. Bank numbers go straight through our server to the payment company; nothing of them stays here. ---------- */
  var BP = { at:0, r:[], o:[], max:null, verify:false }, RCV = null;
  function bpLoad(limit){ return setup({ action:"pay_book", limit:!!limit }).then(function(d){ if(!d.ok) throw d; BP.r = d.recipients || []; BP.o = d.payments || []; BP.at = Date.now(); if(limit){ BP.max = d.available; BP.verify = !!d.verify; } return BP; }); }
  function rcName(r){ return r.label || (r.first_name + " " + r.last_name); }
  function rcSub(r){ return (r.label ? r.first_name + " " + r.last_name + " \u00b7 " : "") + r.method_name + (r.last4 ? " \u00b7 " + r.last4 : ""); }
  function shy(el){ el = el.closest(".p3-rw,.bp-f") || el; el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); cue("error"); }
  X.send = X.pay = async function(pre){
    if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true);
    var pw = null; if(!WL.w){ if(!pre) OX.go("wallet", "wallet"); var w0 = 0; await new Promise(function(ok){ (function t(){ if(document.getElementById("p3-w-act") || pre || ++w0 > 60) return ok(); setTimeout(t, 50); })(); }); var pg = document.getElementById("p3-w-act"); if(pg) pw = walletEls(pg.parentNode); }
    var F = flow("Send to"), cp = WL.caps || {}, mine = me().id || P().id; PAYP = {};
    var p = F.page("Send to", '<div class="p3-search bp-q">' + I("search") + '<input type="search" autocomplete="off" autocapitalize="none" placeholder="Name, label or email" aria-label="Search your recipients"></div>'
      + '<div class="p3-gr bp-top">'
      + ('<button type="button" class="p3-rw p3-rw-2" data-go="link"' + (cp.links ? "" : " hidden") + '><i class="bp-ic b">' + SV.link + "</i><span>Send money with a link<small>They choose how to get it</small></span>" + chev() + "</button>")
      + '<button type="button" class="p3-rw p3-rw-2" data-go="add"><i class="bp-ic b">' + (SV.bill || I("doc")) + "</i><span>Pay a bill<small>To any bank account, in their own currency</small></span>" + chev() + "</button></div>"
      + '<div class="bp-l"><div class="bp-sk"></div><div class="bp-sk"></div></div><div class="bp-m"></div>', { cls:"bp" });
    var q = p.querySelector("input"), L = p.querySelector(".bp-l"), M = p.querySelector(".bp-m"), ppl = [], rc = recents();
    function match(t, v){ return !v || t.toLowerCase().indexOf(v) > -1; }
    function draw(){
      var v = q.value.trim().toLowerCase(), l = BP.r.filter(function(r){ return match(rcName(r) + " " + r.first_name + " " + r.last_name + " " + r.email, v); }), t = ppl.filter(function(m){ return match((m.name || "") + " " + m.email, v); }), c = rc.filter(function(r){ return match((r.name || "") + " " + (r.username || ""), v); }), mail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v);
      p.querySelector(".bp-top").hidden = !!v;
      L.innerHTML = (l.length ? '<h4 class="p3-hd">Saved recipients</h4><div class="p3-gr">' + l.map(function(r){ return '<button type="button" class="p3-rw p3-rw-2" data-r="' + E(r.id) + '">' + OX.face(rcName(r), null, null, null, r.id) + "<span>" + E(rcName(r)) + "<small>" + E(rcSub(r)) + "</small></span>" + chev() + "</button>"; }).join("") + "</div>" : "")
        + (t.length || c.length ? '<h4 class="p3-hd">' + (t.length ? "Your team" : "Recent") + '</h4><div class="p3-pstrip">' + t.map(function(m){ return bub("t:" + m.id, m.name || m.email, null, m.photo); }).join("") + c.map(function(r){ return bub("r:" + r.id, r.name || r.username || "Recipient", r.username ? "@" + r.username : null, r.profilePicUrl); }).join("") + "</div>" : "")
        + (v && mail ? '<div class="p3-gr" style="margin-top:14px"><button type="button" class="p3-rw p3-rw-2" data-mail="' + E(v) + '"><i class="bp-ic b">' + I("send") + "</i><span>Pay " + E(v) + "<small>We email them how to get it</small></span>" + chev() + "</button></div>" : "")
        + (v && !l.length && !t.length && !c.length && !mail ? '<p class="p3-hint">Nobody by that name yet. <button type="button" class="p3-lnk" data-go="add">Add them</button></p>' : "");
      var live = BP.o.slice(0, 3), ways = [["person", I("user"), "Someone on myORBUNI", "Find them by name", !!WL.wp], ["momo", I("phone"), "Mobile money", "M-Pesa, MTN, Airtel and more", !!WL.w], ["crypto", SV.coin, "Crypto", "Pay a wallet in USDC and other coins", !!WL.w]].filter(function(w){ return w[4]; });
      M.innerHTML = v ? "" : (live.length ? '<h4 class="p3-hd bp-hr"><span>Payments</span>' + (BP.o.length > 3 ? '<button type="button" class="p3-lnk" data-go="all">See all</button>' : "") + '</h4><div class="p3-gr">' + live.map(poRow).join("") + "</div>" : "")
        + (ways.length ? '<h4 class="p3-hd">Other ways</h4><div class="p3-gr">' + ways.map(function(w){ return '<button type="button" class="p3-rw p3-rw-2" data-way="' + w[0] + '">' + w[1] + "<span>" + w[2] + "<small>" + w[3] + "</small></span>" + chev() + "</button>"; }).join("") + "</div>" : "");
    }
    p.__show = draw; q.oninput = draw; if(pw) pw.then(function(){ if(!p.isConnected) return; var lk = p.querySelector('[data-go="link"]'); if(lk) lk.hidden = !(WL.caps && WL.caps.links); draw(); });
    p.addEventListener("click", function(e){ var b = e.target.closest("[data-go],[data-r],[data-p],[data-way],[data-mail],[data-o]"); if(!b) return; var g = b.getAttribute("data-go"), r = b.getAttribute("data-r"), k = b.getAttribute("data-p"), w = b.getAttribute("data-way"), m = b.getAttribute("data-mail"), o = b.getAttribute("data-o"); cue("tick");
      if(g === "add") return bpAdd(F); if(g === "all") return poAll(F); if(o) return poPage(F, o);
      if(r) return bpAmount(F, BP.r.filter(function(x){ return x.id === r; })[0]);
      var pg = F.page(g === "link" ? "Send with a link" : w === "momo" ? "Mobile money" : w === "crypto" ? "Crypto" : "Pay", '<div class="p3-pay"></div>'), el = pg.firstChild; pg.__leave = function(){ try{ WL.s && WL.s.destroy && WL.s.destroy(); }catch(_){} WL.s = null; };
      if(g === "link") return payLink(el); if(k) return paySend(el, { initialRecipient:PAYP[k] }); if(m) return paySend(el, { initialRecipient:{ id:m, name:m, username:null, profilePicUrl:null, kind:"email" } }); paySend(el, w === "person" ? { title:"Who are you paying?" } : {}, w); });
    var t = team().then(function(t){ if(t.owner && t.owner.id && t.owner.id !== mine && t.owner.email) ppl.push(t.owner); (t.members || []).forEach(function(m){ if(m.id !== mine && m.email) ppl.push(m); }); ppl.forEach(function(m){ PAYP["t:" + m.id] = { id:m.email, name:m.name || m.email, username:null, profilePicUrl:null, kind:"email" }; }); }, function(){});
    rc.forEach(function(r){ PAYP["r:" + r.id] = r; });
    await Promise.all([t, bpLoad().catch(function(){})]); if(!p.isConnected) return; draw(); bpLoad(true).then(function(){ if(p.isConnected && F.at() === 1) draw(); }, function(){});
    if(pre && pre.payment) return poPage(F, pre.payment); if(pre && pre.recipient){ var one = BP.r.filter(function(x){ return x.id === pre.recipient; })[0]; if(one) bpAmount(F, one); }
  };
  /* --- a new recipient --- */
  var CCS = "NG TR US GB GH KE ZA CM UG TZ RW SN CI ET EG MA AE SA QA PK IN BD DE FR NL IT ES BE AT IE PT CA AU AR AM AZ BH BJ BW BR BG BF KH CL CN CO HR CY CZ DK DO EC EE FI GM GE GR GT GN HK HU ID IQ IL JM JP JO KZ KW KG LV LB LR LT LU MW MY ML MT MX MD MN ME MZ NA NP NZ NE NO OM PA PY PE PH PL RO RS SG SL SK SI SO KR LK SE CH TW TJ TH TG TN UA UY UZ VN ZM ZW".split(" ");
  var NGB = [["044","Access Bank"],["063","Access Bank (Diamond)"],["023","Citibank"],["050","Ecobank"],["070","Fidelity Bank"],["011","First Bank"],["214","FCMB"],["058","GTBank"],["301","Jaiz Bank"],["082","Keystone Bank"],["076","Polaris Bank"],["101","Providus Bank"],["221","Stanbic IBTC"],["068","Standard Chartered"],["232","Sterling Bank"],["100","SunTrust Bank"],["032","Union Bank"],["033","UBA"],["215","Unity Bank"],["035","Wema Bank"],["057","Zenith Bank"]];
  function flag(c){ return String.fromCodePoint.apply(null, c.split("").map(function(x){ return 127397 + x.charCodeAt(0); })); }
  function country(c){ try{ return new Intl.DisplayNames(["en"], { type:"region" }).of(c); }catch(e){ return c; } }
  function when(d){ if(!d) return ""; var t = new Date(d), n = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 864e5); return n <= 0 ? "Today" : n === 1 ? "Tomorrow" : t.toLocaleDateString("en-GB", { day:"numeric", month:"long" }); }
  function cash2(n, c){ try{ return new Intl.NumberFormat("en-US", { style:"currency", currency:String(c || "usd").toUpperCase(), currencyDisplay:"narrowSymbol" }).format(n); }catch(e){ return Number(n).toFixed(2) + " " + String(c).toUpperCase(); } }
  function bpNeedId(p){ p.innerHTML = '<div class="p3-end"><span class="p3-end-w">' + I("shield") + '</span><h2>Verify your identity</h2><p>Banks ask for it once before you can send money. Have your passport or ID ready, it takes about two minutes.</p><div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full"><span>Verify now</span></button></div></div>'; p.querySelector(".p3-blue").onclick = function(){ OX.closeSheet(true); X.verify(); }; }
  function bpAdd(F){
    var ag = String(((C && C.ag) || {}).country || ""), cc = CCS.filter(function(c){ return country(c).toLowerCase() === ag.toLowerCase(); })[0] || (/nigeria/i.test(ag) ? "NG" : /t[uü]rk/i.test(ag) ? "TR" : "NG");
    RCV = { cc:cc, m:null, ms:null, f:null, v:{}, key:(crypto.randomUUID ? crypto.randomUUID() : null), addr:false };
    var p = F.page("Add recipient", '<div class="bp-form"><label class="bp-f"><small>Email</small><input name="email" type="email" inputmode="email" autocomplete="off" autocapitalize="none" maxlength="50" placeholder="Where we tell them it is on the way"></label>'
      + '<button type="button" class="bp-f bp-s" data-pick="cc"><small>Bank country</small><b></b>' + chev() + '</button><button type="button" class="bp-f bp-s" data-pick="m"><small>How to pay</small><b></b>' + chev() + '</button>'
      + '<div class="bp-2"><label class="bp-f"><small>First name</small><input name="first" autocomplete="off" maxlength="60"></label><label class="bp-f"><small>Last name</small><input name="last" autocomplete="off" maxlength="60"></label></div>'
      + '<label class="bp-f"><small>Label <i>optional</i></small><input name="label" autocomplete="off" maxlength="40" placeholder="Landlord, Printer, Driver"></label><div class="bp-x"></div></div><p class="p3-hint bp-safe">' + I("lock") + 'Bank details go to the payment company over a secure line. We only keep the last 4 digits.</p><div class="p3-fw-ft bp-stick"><button type="button" class="p3-btn p3-blue full" disabled><span>Add recipient</span></button></div>', { cls:"bp" });
    var go = p.querySelector(".p3-fw-ft .p3-blue"), X2 = p.querySelector(".bp-x");
    function val(n){ var i = p.querySelector('[name="' + n + '"]'); return i ? i.value.trim() : ""; }
    function good(){ if(!RCV.m || !RCV.f || !val("first") || !val("last") || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(val("email"))) return false; if(RCV.addr && (!val("line1") || !val("city"))) return false; return RCV.f.every(function(f){ var v = val(f.id); if(!v) return !f.required; try{ return !f.rule || new RegExp(f.rule).test(v); }catch(e){ return true; } }); }
    function check(){ go.disabled = !good(); }
    function head(){ p.querySelector('[data-pick="cc"] b').innerHTML = '<i class="bp-fl">' + flag(RCV.cc) + "</i>" + E(country(RCV.cc)); p.querySelector('[data-pick="m"] small').textContent = RCV.banks ? "Their bank" : "How to pay"; var b = p.querySelector('[data-pick="m"] b'); b.innerHTML = RCV.m ? SV.bank + "<span>" + E(RCV.m.name) + " \u00b7 " + E(RCV.m.currency.toUpperCase()) + "<em>" + E(feeWord(RCV.m)) + "</em></span>" : RCV.ms ? '<span class="bp-ph">' + (RCV.banks ? "Choose their bank" : "Choose") + "</span>" : '<span class="p3-spin"></span>'; }
    function fields(){ var l = RCV.f || [];
      X2.innerHTML = l.map(function(f){ if(RCV.cc === "NG" && f.type === "bank_routing_number") return '<label class="bp-f"><small>Bank</small><select name="' + E(f.id) + '"><option value="">Choose their bank</option>' + NGB.map(function(b){ return '<option value="' + b[0] + '">' + b[1] + "</option>"; }).join("") + "</select></label>";
        if(f.options) return '<label class="bp-f"><small>' + E(f.label) + '</small><select name="' + E(f.id) + '">' + (f.required ? "" : "<option></option>") + f.options.map(function(o){ return "<option>" + E(typeof o === "string" ? o : o.label || o.value) + "</option>"; }).join("") + "</select></label>";
        return '<label class="bp-f"><small>' + E(f.label.charAt(0) + f.label.slice(1).toLowerCase().replace(/\b(iban|swift|bic|cbn|ifsc|clabe|cbu|cvu|cnic)\b/g, function(x){ return x.toUpperCase(); })) + (f.required ? "" : " <i>optional</i>") + '</small><input name="' + E(f.id) + '" ' + (/digits/i.test(f.hint) ? 'inputmode="numeric" ' : "") + 'autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="140" placeholder="' + E(f.type === "bill_reference_number" ? "Shown on their bank statement" : f.hint) + '"></label>'; }).join("")
        + (RCV.addr ? '<label class="bp-f"><small>Their street and number</small><input name="line1" autocomplete="off" maxlength="120"></label><div class="bp-2"><label class="bp-f"><small>City</small><input name="city" autocomplete="off" maxlength="80"></label><label class="bp-f"><small>Postcode</small><input name="postal" autocomplete="off" maxlength="20"></label></div>' : "");
      check(); }
    async function form(){ RCV.f = null; X2.innerHTML = '<div class="bp-sk"></div><div class="bp-sk"></div>'; check(); var m = RCV.m, d = await setup({ action:"pay_fields", method:m.id, country:RCV.cc, currency:m.currency }); if(!p.isConnected || RCV.m !== m) return; if(!d.ok){ X2.innerHTML = '<p class="p3-hint">' + E(d.error) + ' <button type="button" class="p3-lnk" data-again>Try again</button></p>'; return; } RCV.f = d.fields; RCV.addr = false; fields(); }
    async function methods(){ RCV.m = RCV.ms = RCV.f = null; var ob = p.querySelector("[data-idv]"); if(ob) ob.remove(); RCV.banks = false; X2.innerHTML = ""; head(); check(); var c = RCV.cc, d = await setup({ action:"pay_methods", country:c, amount:100 }); if(!p.isConnected || RCV.cc !== c) return;
      if(d.verify) return bpNeedId(p); RCV.ms = d.methods || []; if(!RCV.ms.length){ if(BP.max == null) await bpLoad(true).catch(function(){}); if(!p.isConnected || RCV.cc !== c) return; head();
        /* before the ID check the payment company lists no bank at all: say that, with the way on, never "not available" (31 Dec) */
        if(BP.verify && !d.error){ p.querySelector('[data-pick="m"] b').textContent = "After your ID check"; var iv = document.createElement("div"); iv.innerHTML = '<button type="button" class="p3-wd-id" data-idv>' + I("shield") + "<span><b>Verify your identity to pay bills</b><small>Once, with your passport or ID. About two minutes</small></span>" + chev() + "</button>"; var ib = iv.firstChild, bf = p.querySelector(".bp-form"); bf.insertBefore(ib, bf.firstChild); ib.onclick = function(e){ e.stopPropagation(); cue("tick"); OX.closeSheet(true); X.verify(); }; return; }
        p.querySelector('[data-pick="m"] b').textContent = "Not available"; X2.innerHTML = '<p class="p3-hint">' + E(d.error || "Bank transfers to " + country(c) + " aren\u2019t open yet. Send with a link instead.") + "</p>"; return; } if(d.banks){ RCV.banks = true; head(); return; } RCV.m = RCV.ms[0]; head(); form(); }
    p.__show = function(){ head(); };
    p.addEventListener("input", check); p.addEventListener("change", check);
    p.addEventListener("click", function(e){ if(e.target.closest("[data-again]")) return form(); var b = e.target.closest("[data-pick]"); if(!b) return; cue("tick"); if(b.getAttribute("data-pick") === "cc") return bpCountry(F, function(c){ if(c === RCV.cc) return; RCV.cc = c; methods(); }); if(RCV.ms && RCV.ms.length) bpMethod(F, function(m){ if(RCV.m && m.id === RCV.m.id && m.currency === RCV.m.currency) return; RCV.m = m; head(); form(); }); });
    go.onclick = async function(){ if(!good()) return; var f = {}; RCV.f.forEach(function(x){ if(val(x.id)) f[x.id] = val(x.id); }); busy(go, true, "Checking the details\u2026");
      var d = await setup({ action:"pay_add", method:RCV.m.id, method_name:RCV.m.name, country:RCV.cc, currency:RCV.m.currency, first:val("first"), last:val("last"), email:val("email"), label:val("label"), fields:f, key:RCV.key, address:RCV.addr ? { line1:val("line1"), city:val("city"), postal_code:val("postal") } : undefined });
      busy(go, false); if(!p.isConnected) return; RCV.key = crypto.randomUUID ? crypto.randomUUID() : null;
      if(!d.ok){ if(d.verify) return bpNeedId(p); if(d.address && !RCV.addr){ var keep = {}; X2.querySelectorAll("[name]").forEach(function(i){ keep[i.name] = i.value; }); RCV.addr = true; fields(); Object.keys(keep).forEach(function(k){ var i = X2.querySelector('[name="' + k + '"]'); if(i) i.value = keep[k]; }); check(); X2.querySelector("[name=line1]").focus(); } if(d.field) shy(p.querySelector('[name="' + d.field + '"]')); return OX.toast(d.error || "It didn\u2019t save. Try again.", true); }
      BP.r.unshift(d.recipient); cue("tick"); bpAmount(F, d.recipient, RCV.m, true); };
    methods(); }
  function feeWord(m){ return (m.fee ? usd(m.fee) + " fee" : "No fee") + (m.eta ? " \u00b7 " + when(m.eta) : ""); }
  function bpCountry(F, ok){
    var p = F.page("Bank country", '<div class="p3-search bp-q">' + I("search") + '<input type="search" autocomplete="off" placeholder="Search" aria-label="Search countries"></div><div class="p3-gr"></div>'), g = p.querySelector(".p3-gr"), q = p.querySelector("input"), top = CCS.slice(0, 6), rest = CCS.slice(6).sort(function(a, b){ return country(a).localeCompare(country(b)); });
    function draw(){ var v = q.value.trim().toLowerCase(); g.innerHTML = top.concat(rest).filter(function(c){ return !v || country(c).toLowerCase().indexOf(v) > -1; }).map(function(c){ return '<button type="button" class="p3-rw p3-rw-2" data-c="' + c + '"><i class="bp-fl">' + flag(c) + "</i><span>" + E(country(c)) + "</span>" + (RCV.cc === c ? I("check", "p3-tk") : "") + "</button>"; }).join("") || '<p class="p3-hint">No country by that name.</p>'; }
    draw(); q.oninput = draw; g.onclick = function(e){ var b = e.target.closest("[data-c]"); if(b){ F.back(); ok(b.getAttribute("data-c")); } }; }
  function bpMethod(F, ok){
    var big = RCV.ms.length > 8, p = F.page(RCV.banks ? "Their bank" : "How to pay", (big ? '<div class="p3-search bp-q">' + I("search") + '<input type="search" autocomplete="off" placeholder="Search" aria-label="Search banks"></div>' : "") + '<div class="p3-gr"></div><p class="p3-hint">Fees shown for a $100 payment. You see the exact one before you send.</p>'), g = p.querySelector(".p3-gr"), q = p.querySelector("input");
    function draw(){ var v = q ? q.value.trim().toLowerCase() : ""; g.innerHTML = RCV.ms.map(function(m, i){ return v && (m.name + " " + m.currency).toLowerCase().indexOf(v) < 0 ? "" : '<button type="button" class="p3-rw p3-rw-2" data-m="' + i + '">' + SV.bank + "<span>" + E(m.name) + "<small>" + E(m.currency.toUpperCase()) + (m.min > 1 ? " \u00b7 from " + E(usd(m.min)) : "") + '</small></span><em class="bp-fee">' + (m.fee ? E(usd(m.fee)) : "Free") + "<small>" + E(when(m.eta)) + "</small></em></button>"; }).join("") || '<p class="p3-hint">No bank by that name.</p>'; }
    draw(); if(q) q.oninput = draw; g.onclick = function(e){ var b = e.target.closest("[data-m]"); if(b){ F.back(); ok(RCV.ms[+b.getAttribute("data-m")]); } }; }
  /* --- how much --- */
  function bpAmount(F, r, m, fresh){
    if(!r) return; var v = "", nm = rcName(r);
    var p = F.page("Pay " + nm, amount() + '<div class="p3-am-o"><button type="button" class="p3-am-p" data-max hidden></button><span class="p3-am-p">' + SV.bank + E(r.method_name + (r.last4 ? " \u00b7 " + r.last4 : "")) + '</span></div><div class="p3-am-row"><div class="p3-am-q">' + [50, 100, 500].map(function(n){ return '<button type="button" data-q="' + n + '">$' + n + "</button>"; }).join("") + '</div><button type="button" class="p3-btn p3-blue p3-am-nx" tabindex="-1">Continue</button></div><div class="p3-pad">' + ["1","2","3","4","5","6","7","8","9",".","0","del"].map(function(k){ return '<button type="button" data-k="' + k + '"' + (k === "del" ? ' aria-label="Delete"' : "") + ">" + (k === "del" ? SV.del : k) + "</button>"; }).join("") + "</div>", { cls:"p3-fw-key bp-key" });
    var am = p.querySelector(".p3-am"), row = p.querySelector(".p3-am-row"), nx = p.querySelector(".p3-am-nx"), mx = p.querySelector("[data-max]");
    function draw(){ roll(am, v); var ok = Number(v || 0) >= 1; row.classList.toggle("on", ok); nx.tabIndex = ok ? 0 : -1; p.querySelectorAll("[data-q]").forEach(function(b){ b.tabIndex = ok ? -1 : 0; }); if(BP.max != null){ mx.hidden = false; mx.innerHTML = E(usd(BP.max)) + " available"; mx.classList.toggle("low", Number(v || 0) > BP.max); } }
    function no(){ am.classList.remove("shake"); void am.offsetWidth; am.classList.add("shake"); cue("error"); }
    function key(k){ if(k === "del"){ if(!v) return; v = v.slice(0, -1); if(v === "0") v = ""; } else if(k === "."){ if(v.indexOf(".") > -1) return; v = (v || "0") + "."; } else { var n = (v === "0" ? "" : v) + k; if(/\.\d{3}$/.test(n) || n === "0" || Number(n) > 50000) return no(); v = n; } cue("key"); draw(); }
    p.onclick = function(e){ var k = e.target.closest("[data-k]"), q = e.target.closest("[data-q]"); if(k) return key(k.getAttribute("data-k")); if(q){ v = q.getAttribute("data-q"); cue("key"); return draw(); } if(e.target.closest("[data-max]") && BP.max > 0){ v = String(Math.floor(Math.max(0, BP.max - ((m && m.fee) || 0)) * 100) / 100); cue("key"); draw(); } };
    document.addEventListener("keydown", function kd(e){ if(!p.isConnected || p.__gone) return document.removeEventListener("keydown", kd); if(p.style.display === "none" || F.top() !== p || /input|textarea|select/i.test((e.target || {}).tagName || "") || e.metaKey || e.ctrlKey) return; if(/^[0-9.]$/.test(e.key)) key(e.key); else if(e.key === "Backspace") key("del"); else if(e.key === "Enter" && !(e.target.closest && e.target.closest("button"))) nx.click(); });
    nx.onclick = async function(){ if(!(Number(v || 0) >= 1)) return no(); if(BP.verify) return bpNeedId(F.page("Pay " + nm, "")); busy(nx, true, "Getting the price"); var d = await setup({ action:"pay_quote", recipient:r.id, amount:Number(v), eta:(m || {}).eta || undefined }); busy(nx, false); if(!p.isConnected || F.top() !== p) return; if(!d.ok){ if(d.verify) return bpNeedId(F.page("Pay " + nm, "")); no(); if(d.add) return bpShort(F, d.error); return OX.toast(d.error || "The price didn\u2019t come back. Try again.", true); } bpConfirm(F, r, d.quote, Number(v)); };
    if(fresh) OX.toast(nm + " is saved"); draw(); if(BP.max == null) bpLoad(true).then(function(){ if(p.isConnected) draw(); }, function(){}); }
  function bpShort(F, msg){ var p = F.page("Pay", '<div class="p3-end"><span class="p3-end-w">' + I("wallet") + "</span><h2>Not enough in your wallet</h2><p>" + E(msg) + '</p><div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full" data-a><span>Add money</span></button><button type="button" class="p3-btn soft full" data-b><span>Change the amount</span></button></div></div>'); p.querySelector("[data-a]").onclick = function(){ OX.closeSheet(true); X.go2("deposit"); }; p.querySelector("[data-b]").onclick = function(){ F.back(); }; }
  /* --- check it, send it --- */
  function bpConfirm(F, r, q, asked){
    var fx = q.dest_currency && q.dest_currency !== "usd", tell = true, full = r.first_name + " " + r.last_name;
    var p = F.page("Confirm payment", '<div class="p3-am-sm">' + amount("sm") + "<small>" + E(rcName(r)) + " \u00b7 " + E(r.method_name) + '</small></div><div class="p3-gr p3-inf"><div class="p3-rw"><span>' + E(r.first_name) + " receives</span><em>" + E(fx && q.dest_amount ? cash2(q.dest_amount, q.dest_currency) : cash2(q.amount, "usd")) + (fx ? "<small>$1 = " + E(Number(q.rate).toLocaleString("en-US", { maximumFractionDigits:q.rate > 20 ? 2 : 4 })) + " " + E(q.dest_currency.toUpperCase()) + "</small>" : "") + '</em></div><div class="p3-rw"><span>Fee</span><em>' + (q.fee ? E(cash2(q.fee, "usd")) : "Free") + '</em></div><div class="p3-rw"><span>Total</span><em>' + E(cash2(q.total, "usd")) + "</em></div>" + (q.eta ? '<div class="p3-rw"><span>Arrives</span><em>' + E(when(q.eta)) + "</em></div>" : "")
      + '</div><div class="p3-gr" style="margin-top:12px"><label class="p3-rw p3-rw-n">' + SV.edit + '<textarea class="p3-rq-n" maxlength="140" rows="1" placeholder="Add a note"></textarea></label><div class="p3-rw" data-tell>' + SV.tag.replace(/<path[\s\S]*<\/svg>/, '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 7.5 7.5 6 7.5-6"/></svg>') + "<span>Email " + E(r.first_name) + "<small>" + E(r.email) + "</small></span>" + sw(true, "tell", "Email them") + '</div></div><div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full bp-go"><span>Pay ' + E(full) + "</span></button></div>", { cls:"p3-fw-more bp-cf" });
    roll(p.querySelector(".p3-am"), String(q.total), true); var go = p.querySelector(".bp-go"), ta = p.querySelector("textarea"), dead = Date.now() + (q.good_for || 60) * 1000; ta.oninput = function(){ this.style.height = "auto"; this.style.height = this.scrollHeight + "px"; };
    p.querySelector("[data-tell]").style.cursor = "pointer"; p.querySelector("[data-tell]").onclick = function(){ tell = !tell; flip(p.querySelector("[data-sw]"), tell); cue("tick"); };
    async function again(){ busy(go, true, "Refreshing the price"); var d = await setup({ action:"pay_quote", recipient:r.id, amount:asked }); busy(go, false); if(!d.ok){ OX.toast(d.error || "Try again.", true); return false; } var nt = ta.value, same = d.quote.total === q.total && d.quote.dest_amount === q.dest_amount; q = d.quote; dead = Date.now() + (q.good_for || 60) * 1000; if(same) return true; F.swap(function(){ var n = bpConfirm(F, r, q, asked); n.querySelector("textarea").value = nt; }); OX.toast("The price changed a little. Check it once more."); return false; }
    go.onclick = async function(){ if(Date.now() > dead - 4000 && !(await again())) return; busy(go, true, "Sending\u2026"); if(sh()) sh().style.pointerEvents = "none"; var d = await setup({ action:"pay_send", id:q.id, note:ta.value.trim(), tell:tell }); if(sh()) sh().style.pointerEvents = ""; busy(go, false);
      if(d.expired){ if(await again()) go.click(); return; } if(d.payment && !d.error) return bpSent(F, r, d.payment, tell); if(d.wait) return bpSent(F, r, d.payment || q, false, d.error); if(d.verify) return bpNeedId(F.page("Pay", "")); if(d.add) return bpShort(F, d.error); cue("error"); OX.toast(d.error || "We couldn\u2019t tell if it went. Look in Payments before you try again.", true); };
    function sh(){ return p.closest(".ox-sheet"); }
    return p; }
  function bpSent(F, r, o, told, wait){
    BP.at = 0; BP.max = null; var nm = r.first_name + " " + r.last_name;
    var p = F.page("", '<div class="p3-end">' + (wait ? '<span class="p3-end-w">' + I("clock") + "</span>" : PAIDTICK) + "<h2>" + (wait ? "Still sending" : "On its way") + "</h2><p>" + (wait ? E(wait) : E(cash2(o.amount, "usd")) + " to " + E(nm) + "." + (o.eta ? " It should arrive " + E(/Today|Tomorrow/.test(when(o.eta)) ? when(o.eta).toLowerCase() : "by " + when(o.eta)) + "." : "") + (told ? " We told them by email." : "")) + '</p><div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full" data-d><span>Done</span></button><button type="button" class="p3-btn soft full" data-t><span>Track it</span></button></div></div>', { end:1 });
    cue(wait ? "notify" : "money"); p.querySelector("[data-d]").onclick = function(){ OX.closeSheet(); }; p.querySelector("[data-t]").onclick = function(){ poPage(F, o.id); }; refreshWallet(); }
  /* --- payments already sent --- */
  var POS = { sending:["Sending", "wait"], requested:["Sent", "wait"], in_review:["In review", "wait"], processing:["On its way", "wait"], completed:["Arrived", "ok"], reversed:["Came back", "bad"], canceled:["Stopped", "mute"], failed:["Didn\u2019t go", "bad"], denied:["Didn\u2019t go", "bad"] };
  function poRow(o){ var r = BP.r.filter(function(x){ return x.id === o.recipient_id; })[0], s = POS[o.status] || POS.requested, n = r ? rcName(r) : "Removed recipient"; return '<button type="button" class="p3-rw p3-rw-2" data-o="' + E(o.id) + '">' + OX.face(n, null, null, null, o.recipient_id) + "<span>" + E(n) + '<small class="bp-st ' + s[1] + '">' + s[0] + "</small></span><em class=\"bp-fee\">" + E(cash2(o.amount, "usd")) + "<small>" + E(new Date(o.sent_at || o.created_at).toLocaleDateString("en-GB", { day:"numeric", month:"short" })) + "</small></em></button>"; }
  function poAll(F){ var p = F.page("Payments", '<div class="p3-gr">' + BP.o.map(poRow).join("") + "</div>"); p.onclick = function(e){ var b = e.target.closest("[data-o]"); if(b) poPage(F, b.getAttribute("data-o")); }; }
  function poPage(F, id){
    var o = BP.o.filter(function(x){ return x.id === id; })[0], p = F.page("Payment", '<div class="bp-sk" style="height:120px"></div>', { cls:"bp" }), n = 0;
    function draw(){ if(!o) return; var r = BP.r.filter(function(x){ return x.id === o.recipient_id; })[0] || { first_name:"Removed", last_name:"recipient", method_name:"", email:"" }, s = POS[o.status] || POS.requested, i = { sending:0, requested:0, in_review:1, processing:2, completed:3 }[o.status], bad = i == null;
      var steps = bad ? [["Sent", o.sent_at], [s[0], o.finished_at]] : [["Sent", o.sent_at], ["Checked", null], ["With the bank", null], ["Arrived", o.finished_at]];
      p.innerHTML = '<div class="p3-am-sm">' + amount("sm") + "<small>" + E(rcName(r)) + '</small></div><ol class="bp-tl' + (bad ? " bad" : "") + '">' + steps.map(function(x, k){ var on = bad || k <= i, now = !bad && k === i && i < 3; return '<li class="' + (on ? "on" : "") + (now ? " now" : "") + '"><i></i><b>' + x[0] + "</b><small>" + (x[1] ? E(new Date(x[1]).toLocaleString("en-GB", { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" })) : k === 3 && o.eta ? "Expected " + E(when(o.eta).toLowerCase()) : "") + "</small></li>"; }).join("") + "</ol>" + (o.fail_reason ? '<p class="p3-hint bp-why">' + E(o.fail_reason) + "</p>" : "")
        + '<div class="p3-gr p3-inf"><div class="p3-rw"><span>They receive</span><em>' + E(o.dest_currency && o.dest_currency !== "usd" && o.dest_amount ? cash2(o.dest_amount, o.dest_currency) : cash2(o.amount, "usd")) + '</em></div><div class="p3-rw"><span>Fee</span><em>' + (Number(o.fee) ? E(cash2(o.fee, "usd")) : "Free") + '</em></div><div class="p3-rw"><span>Total</span><em>' + E(cash2(o.total, "usd")) + '</em></div><div class="p3-rw"><span>To</span><em>' + E(r.first_name + " " + r.last_name) + (r.method_name ? "<small>" + E(r.method_name + (r.last4 ? " \u00b7 " + r.last4 : "")) + "</small>" : "") + "</em></div>" + (o.note ? '<div class="p3-rw"><span>Note</span><em>' + E(o.note) + "</em></div>" : "") + '<div class="p3-rw"><span>Reference</span><em>' + E(String(o.code || "").slice(0, 10).toUpperCase()) + '</em></div></div><div class="p3-fw-ft"><button type="button" class="p3-btn soft full" data-s>' + I("copy") + "<span>Copy the tracking link</span></button>" + (/^(requested|in_review)$/.test(o.status) ? '<button type="button" class="p3-btn soft full bp-stop" data-x><span>Stop this payment</span></button>' : bad && r.id ? '<button type="button" class="p3-btn p3-blue full" data-re><span>Send again</span></button>' : "") + "</div>"; roll(p.querySelector(".p3-am"), String(Number(o.amount))); }
    function keep(d){ if(!d.payment) return; o = d.payment; BP.o = BP.o.map(function(x){ return x.id === o.id ? o : x; }); if(!BP.o.some(function(x){ return x.id === o.id; })) BP.o.unshift(o); draw(); }
    (function look(){ setup({ action:"pay_state", id:id }).then(function(d){ if(!p.isConnected || p.__gone) return; keep(d); if(!o) p.innerHTML = '<p class="p3-hint">' + E(d.error || "Not found.") + "</p>"; else if(/^(sending|requested|in_review|processing)$/.test(o.status) && ++n < 20) setTimeout(look, 9000); }); })();
    draw(); p.onclick = async function(e){ if(e.target.closest("[data-s]")) return X.copy(o.url); if(e.target.closest("[data-re]")){ var r = BP.r.filter(function(x){ return x.id === o.recipient_id; })[0]; return r && bpAmount(F, r); } var x = e.target.closest("[data-x]"); if(x){ if(!x.dataset.sure){ x.dataset.sure = 1; x.innerHTML = "<span>Tap again to stop it</span>"; return cue("tick"); } busy(x, true, "Stopping\u2026"); var d = await setup({ action:"pay_cancel", id:id }); if(d.error) OX.toast(d.error, true); keep(d); } }; }
  X.payment = function(id){ X.pay({ payment:id }); };
  /* one money screen inside the sheet: our own "Opening" shows until the screen has really painted, then goes */
  function payMount(el, w, kind, opts, title){
    el.innerHTML = '<button class="p3-pay-back">' + I("back") + '<span>Back</span></button>' + (title ? '<p class="p3-pay-t">' + title + "</p>" : "")
      + '<div class="p3-wload" id="p3-send-l"><span class="p3-spin"></span><div><b>Opening</b></div></div><div id="p3-send" class="p3-wslot"></div>';
    el.querySelector(".p3-pay-back").onclick = function(){ try{ WL.s && WL.s.destroy && WL.s.destroy(); }catch(_){} WL.s = null; X.pay(); };
    try{ if(WL.s && WL.s.destroy) WL.s.destroy(); }catch(e){}
    var ld = el.querySelector("#p3-send-l"), tries = 0;
    function shown(){ if(ld && ld.parentNode) ld.remove(); }
    function make(){
      WL.s = w.create(kind, Object.assign({
        onDone:function(){ try{ OX.closeSheet(true); }catch(_){} refreshWallet(); },
        onReady:shown,
        onError:function(){ if(!tries++){ freshToken(true).then(function(){ try{ WL.s && WL.s.destroy && WL.s.destroy(); }catch(_){} make(); }, fail); return; } fail(); } }, opts || {}));
      WL.s.mount("#p3-send");
    }
    function fail(){ shown(); var x = el.querySelector("#p3-send"); if(x) x.innerHTML = '<div class="p3-calm"><b>That didn\u2019t open</b><small>Nothing was sent. Go back and try again.</small></div>'; }
    try{ make(); }catch(e){ fail(); }
    var n = 0, t = setInterval(function(){ var f = el.querySelector("#p3-send iframe"); if(++n > 40 || !el.isConnected) return clearInterval(t), shown(); if(f && f.offsetHeight > 80){ clearInterval(t); setTimeout(shown, 500); } }, 200);
  }
  async function paySend(el, opts, way){
    if(way === "link") return payLink(el);
    try{ await freshToken(); }catch(e){}
    if(way === "bank" || way === "momo" || way === "crypto"){
      var W = { bank:"Add the bank account you\u2019re paying, or pick one you saved.", momo:"Choose Mobile money, then the number you\u2019re paying.", crypto:"Choose Crypto, then the wallet address you\u2019re paying." };
      return payMount(el, WL.w, "withdraw", {}, W[way]);
    }
    payMount(el, WL.wp || WL.w, "send", Object.assign({ canSearchRecipients:!!WL.wp, canCreateLink:false,
      onSendCompleted:function(d){ keepRecent(d && d.recipient); paid(el, d || {}); } }, opts || {}));
  }
  /* a link anyone can claim: amount, check, then our server makes it from this wallet. One key per attempt, so a second tap never pays twice */
  function payLink(el){
    var v = "", key = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, function(c){ return (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16); });
    var keys = ["1","2","3","4","5","6","7","8","9",".","0","del"];
    el.innerHTML = '<button class="p3-pay-back">' + I("back") + '<span>Back</span></button><div class="p3-rq p3-cl"><div class="p3-rq-amt z">$0</div><p class="p3-dim p3-cl-n">Anyone with the link can claim it once. If nobody does in 7 days, it comes back to your wallet.</p>'
      + '<div class="p3-rq-quick">' + [10, 25, 50].map(function(n){ return '<button data-q="' + n + '">$' + n + "</button>"; }).join("") + "</div>"
      + '<div class="p3-rq-pad">' + keys.map(function(k){ return '<button data-k="' + k + '"' + (k === "del" ? ' aria-label="Delete"' : "") + ">" + (k === "del" ? I("back") : k) + "</button>"; }).join("") + "</div>"
      + '<button class="p3-btn gold full p3-cl-go">' + SV.link + "<span>Continue</span></button></div>";
    el.querySelector(".p3-pay-back").onclick = function(){ X.pay(); };
    var box = el.querySelector(".p3-cl"), amt = box.querySelector(".p3-rq-amt"), go = box.querySelector(".p3-cl-go"), sure = false;
    function draw(){ amt.textContent = "$" + (v || "0"); amt.classList.toggle("z", !v); sure = false; go.innerHTML = SV.link + "<span>Continue</span>"; }
    box.onclick = function(e){ var k = e.target.closest("[data-k]"), q = e.target.closest("[data-q]"); if(!k && !q) return;
      if(q) v = q.getAttribute("data-q"); else { k = k.getAttribute("data-k"); if(k === "del") v = v.slice(0, -1); else if(k === "."){ if(v.indexOf(".") < 0) v = (v || "0") + "."; } else { if(/\.\d\d$/.test(v) || v.replace(".", "").length >= 6) return; v = (v === "0" ? "" : v) + k; } }
      try{ orbTap("tick"); }catch(_){} draw(); };
    go.onclick = async function(){
      var n = Number(v || 0); if(!(n >= 1)){ amt.classList.remove("shake"); void amt.offsetWidth; amt.classList.add("shake"); return; }
      if(!sure){ sure = true; go.innerHTML = I("check") + "<span>Send " + E(money(n)) + " from my wallet</span>"; return; }
      busy(go, true, "Making your link\u2026");
      try{ var r = await sb().functions.invoke("partner-setup", { body:{ action:"claim_link", amount:n, key:key } }), d = r.data || {};
        if(!d.ok){ if(!d.error && r.error){ try{ d = await r.error.context.json(); }catch(_){ d = {}; } } throw d; }
        linkMade(el, { claimUrl:d.url, amount:d.amount, redeemableCount:1 });
      }catch(d){ busy(go, false); draw(); if(d && d.verify){ OX.toast(d.error, true); return X.verify(); } OX.toast((d && d.error) || "The link couldn\u2019t be made. Check your internet and try again.", true); }
    };
  }
  function refreshWallet(){ try{ WL.w && WL.w.refresh && WL.w.refresh(); }catch(e){} }
  /* the moment money leaves: a blue screen, the amount counting up, coins dropping in */
  function paid(el, d){
    try{ WL.s && WL.s.destroy && WL.s.destroy(); }catch(e){} WL.s = null;
    var r = d.recipient || {}, nm = r.name || (r.username ? "@" + r.username : "") || r.methodName || "your recipient", cur = String(d.currency || "usd").toUpperCase(), amt = Number(d.amount) || 0;
    var sh = el.closest(".ox-sheet,.ox-sh,[role=dialog]") || el.parentNode; if(sh) sh.classList.add("p3-sent-on");
    var coins = ""; for(var i = 0; i < 14; i++) coins += '<i style="--x:' + (Math.round((i * 37) % 100)) + '%;--d:' + (i * 0.07).toFixed(2) + 's;--r:' + ((i * 53) % 360) + 'deg;--s:' + (0.7 + (i % 4) * 0.12).toFixed(2) + '">$</i>';
    el.innerHTML = '<div class="p3-sent"><div class="p3-coins" aria-hidden="true">' + coins + '</div><div class="p3-sent-ic">' + I("check") + '</div><small>Money sent</small><b class="p3-sent-amt">' + E(OX.money(0, cur)) + '</b><p>to <strong>' + E(nm) + "</strong>" + (r.kind === "bill_pay" && r.after ? "<br><span>" + E(r.after) + "</span>" : "") + '</p><button class="p3-btn full p3-sent-done">Done</button></div>';
    try{ orbTap("success"); }catch(e){}
    var a = el.querySelector(".p3-sent-amt"), t0 = performance.now(), dur = reduced() ? 1 : 900;
    (function tick(t){ var k = Math.min(1, (t - t0) / dur), e2 = 1 - Math.pow(1 - k, 3); a.textContent = fmtAmt(amt * e2, cur); if(k < 1) requestAnimationFrame(tick); })(t0);
    el.querySelector(".p3-sent-done").onclick = function(){ if(sh) sh.classList.remove("p3-sent-on"); try{ OX.closeSheet(true); }catch(_){} };
    refreshWallet();
  }
  function fmtAmt(n, cur){ try{ return new Intl.NumberFormat(undefined, { style:"currency", currency:cur, minimumFractionDigits:2, maximumFractionDigits:2 }).format(n); }catch(e){ return "$" + n.toFixed(2); } }
  function linkMade(el, d){
    try{ WL.s && WL.s.destroy && WL.s.destroy(); }catch(e){} WL.s = null;
    rqDone(el, { url:d.claimUrl, amount:d.amount, title:"Money for you", billing:"one_time", claim:true, count:d.redeemableCount });
    refreshWallet();
  }
  /* ---------- Team: seats by level (max 5), what each person can do, pay them in one tap ---------- */
  var PERM = [["students","Students","Add and manage students, see their documents"],["messages","Messages","Chat in Space with students and myORBUNI"],["links","Payment links","Create and share payment links"],["money","Money","Wallet, paying people, withdrawals and earnings"],["ai","myORBUNI AI","Use AI and Do it for me"]];
  function permChips(p){ return (p || []).map(function(k){ var x = PERM.filter(function(z){ return z[0] === k; })[0]; return x ? '<span class="p3-pill grey">' + E(x[1]) + "</span>" : ""; }).join(""); }
  X.team = async function(into){
    var c = into && into.nodeType ? into : OX.push("Your team", '<div class="p3-pg"><div class="p3-card p3-wload"><span class="p3-spin"></span><div><b>Loading your team</b></div></div></div>'); if(!c) return;
    c.classList.add("p3-push");
    var t = await team(true); if(!t || !t.tier){ c.innerHTML = '<div class="p3-pg"><div class="p3-card p3-calm">' + I("users") + "<b>Your team didn\u2019t load</b><small>Try again in a minute.</small></div></div>"; return; }
    var used = (t.members || []).length + (t.invites || []).length, seats = Number(t.seats || 0), owner = !!t.is_owner, full = used >= seats;
    var dots = ""; for(var i = 0; i < 5; i++) dots += '<i class="' + (i < used ? "on" : i < seats ? "" : "lock") + '"></i>';
    var html = '<div class="p3-pg p3-team">'
      + '<section class="p3-card p3-seats p3-r"><div><small>' + E(t.level || "Free") + ' plan</small><b>' + used + " of " + seats + " seat" + (seats === 1 ? "" : "s") + ' used</b><p>' + (seats >= 5 ? "You have the most seats." : "Higher plans unlock more seats, up to 5.") + '</p></div><div class="p3-dots" aria-hidden="true">' + dots + "</div>"
      + (seats < 5 && owner ? '<button class="p3-btn soft sm" onclick="OXP3.plans()">' + I("star") + "<span>More seats</span></button>" : "") + "</section>"
      + '<section class="p3-card p3-r"><header><h2>People</h2>' + (owner ? '<button class="p3-btn gold sm" ' + (full ? 'data-full="1" ' : "") + 'onclick="OXP3.teamAdd(this)">' + I("plus") + "<span>Add</span></button>" : "") + "</header>"
      + (t.owner ? '<div class="p3-li">' + OX.face(t.owner.name || t.owner.email, t.owner.photo, null, null, t.owner.id) + "<span><b>" + E(t.owner.name || t.owner.email) + '</b><small>Owner \u00b7 can do everything</small></span></div>' : "")
      + (t.members || []).map(function(m){ return '<button class="p3-li" ' + (owner ? 'onclick="OXP3.teamMember(\'' + J(m.id) + '\')"' : "") + ">" + OX.face(m.name || m.email, m.photo, null, null, m.id) + "<span><b>" + E(m.name || m.email) + '</b><small class="p3-chips">' + permChips(m.perms) + "</small></span>" + (owner ? chev() : "") + "</button>"; }).join("")
      + (t.invites || []).map(function(v){ return '<div class="p3-li">' + OX.face(v.name || v.email, null, null, null, v.id) + "<span><b>" + E(v.name || v.email) + "</b><small>Invited \u00b7 " + E(v.email) + "</small></span>" + (owner ? '<button class="p3-lnk" onclick="OXP3.teamRevoke(\'' + J(v.id) + '\',this)">Cancel</button>' : "") + "</div>"; }).join("")
      + (!(t.members || []).length && !(t.invites || []).length ? '<p class="p3-dim p3-team-empty">' + (seats ? "Add a counsellor or an assistant. You choose what they can see; money stays with you unless you allow it." : "Team members come with the Verified plan and up.") + "</p>" : "")
      + "</section>"
      + (!owner ? '<p class="p3-pw">' + I("lock") + "<span>Only the agency owner can change the team.</span></p>" : '<p class="p3-pw">' + I("shield") + "<span>Each person signs in with their own email. Remove someone and they lose access straight away.</span></p>")
      + "</div>";
    c.innerHTML = html; after(c);
  };
  function teamCall(body){ return sb().functions.invoke("partner-setup", { body:body }).then(async function(r){ var d = r.data || {}; if(r.error && !r.data){ try{ d = await r.error.context.json(); }catch(e){ d = {}; } } return d; }); }
  function permPick(sel){ return '<div class="p3-perms">' + PERM.map(function(p){ var on = sel.indexOf(p[0]) >= 0; return '<label class="p3-perm"><span><b>' + E(p[1]) + "</b><small>" + E(p[2]) + '</small></span><input type="checkbox" value="' + p[0] + '"' + (on ? " checked" : "") + '><i class="p3-sw"></i></label>'; }).join("") + "</div>"; }
  function permsOf(el){ return [].slice.call(el.querySelectorAll(".p3-perm input:checked")).map(function(i){ return i.value; }); }
  X.teamAdd = function(btn){
    if(btn && btn.getAttribute("data-full")) return X.upsell("More team seats");
    OX.sheet('<div class="p3-tadd"><label class="p3-fld"><small>First name</small><input class="p3-in" name="fn" maxlength="60" autocomplete="off" placeholder="e.g. Amina"></label><label class="p3-fld"><small>Email</small><input class="p3-in" name="em" type="email" inputmode="email" autocomplete="off" placeholder="amina@youragency.com"></label><h4 class="p3-mh">What can they do?</h4>' + permPick(["students","messages"]) + '<button class="p3-btn gold full p3-tadd-go">' + I("send") + "<span>Send invite</span></button></div>", { title:"Add a team member" });
    var el = [].slice.call(document.querySelectorAll(".p3-tadd")).pop(); if(!el) return;
    el.querySelector(".p3-tadd-go").onclick = async function(){
      var b = this, fn = el.querySelector("[name=fn]").value.trim(), em = el.querySelector("[name=em]").value.trim(), pm = permsOf(el);
      if(!fn || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)) return OX.toast(!fn ? "Add their first name" : "Enter a real email", true);
      if(!pm.length) return OX.toast("Choose at least one thing they can do", true);
      busy(b, true, "Inviting " + fn + "\u2026");
      var d = await teamCall({ action:"team_invite", first_name:fn, email:em, perms:pm });
      if(!d.ok){ busy(b, false); if(d.upgrade) return X.upsell("More team seats"); return OX.toast(d.error || "The invite didn\u2019t send", true); }
      done(b, d.sent ? "Invite sent to " + em : "Added. Their email didn\u2019t send"); try{ orbTap("success"); }catch(e){}
      setTimeout(function(){ try{ OX.closeSheet(true); }catch(e){} TEAM = null; X.teamRefresh(); }, 1300);
    };
  };
  X.teamRefresh = function(){ var top = document.querySelector(".p3-team"); if(top && top.parentNode) X.team(top.parentNode); };
  X.teamMember = async function(id){
    var t = await team(), m = (t.members || []).filter(function(x){ return x.id === id; })[0]; if(!m) return;
    OX.sheet('<div class="p3-tmem"><div class="p3-tmem-h">' + OX.face(m.name || m.email, m.photo, "lg", null, m.id) + "<b>" + E(m.name || m.email) + "</b><small>" + E(m.email) + "</small></div>"
      + '<div class="p3-tmem-acts"><button class="p3-btn gold" data-a="pay">' + I("send") + '<span>Pay</span></button><button class="p3-btn soft" data-a="chat">' + I("mail") + "<span>Email</span></button></div>"
      + '<h4 class="p3-mh">What they can do</h4>' + permPick(m.perms || []) + '<button class="p3-btn soft full" data-a="save">' + I("check") + '<span>Save changes</span></button><button class="p3-btn full p3-danger" data-a="rm">' + I("x") + "<span>Remove from team</span></button></div>", { title:"Team member" });
    var el = [].slice.call(document.querySelectorAll(".p3-tmem")).pop(); if(!el) return;
    el.onclick = async function(e){
      var b = e.target.closest("[data-a]"); if(!b) return; var a = b.getAttribute("data-a");
      if(a === "chat"){ location.href = "mailto:" + m.email; return; }
      if(a === "pay"){ try{ OX.closeSheet(true); }catch(_){} if(!WL.w){ OX.go("wallet", "wallet"); return OX.toast("Open your wallet, then tap Pay"); } setTimeout(function(){ OX.sheet('<div class="p3-pay"></div>', { title:"Pay " + String(m.name || "").split(" ")[0] }); var pe = [].slice.call(document.querySelectorAll(".p3-pay")).pop(); paySend(pe, { initialRecipient:{ id:m.email, name:m.name || m.email, username:null, profilePicUrl:null, kind:"email" } }); }, 320); return; }
      if(a === "save"){ var pm = permsOf(el); if(!pm.length) return OX.toast("Leave at least one", true); busy(b, true, "Saving\u2026"); var d = await teamCall({ action:"team_perms", profile_id:id, perms:pm }); if(!d.ok){ busy(b, false); return OX.toast(d.error || "Didn\u2019t save", true); } done(b, "Saved"); TEAM = null; setTimeout(function(){ try{ OX.closeSheet(true); }catch(_){} X.teamRefresh(); }, 900); return; }
      if(a === "rm"){ if(!b.dataset.sure){ b.dataset.sure = "1"; b.innerHTML = I("x") + "<span>Tap again to remove " + E(String(m.name || "them").split(" ")[0]) + "</span>"; return; } busy(b, true, "Removing\u2026"); var r = await teamCall({ action:"team_remove", profile_id:id }); if(!r.ok){ busy(b, false); return OX.toast(r.error || "Didn\u2019t remove", true); } done(b, "Removed"); TEAM = null; setTimeout(function(){ try{ OX.closeSheet(true); }catch(_){} X.teamRefresh(); }, 900); }
    };
  };
  X.teamRevoke = async function(id, b){ busy(b, true, "\u2026"); var d = await teamCall({ action:"team_revoke", id:id }); if(!d.ok){ busy(b, false); return OX.toast(d.error || "Didn\u2019t cancel", true); } TEAM = null; X.teamRefresh(); };
  /* ---------- You (the profile photo): every tool in one place, like the team's More tools, Whop-style ---------- */
  var TICK = '<svg class="p3-tick" viewBox="0 0 24 24" aria-label="Verified partner"><path fill="#1d9bf0" d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91C2.63 9.33 1.75 10.57 1.75 12s.88 2.67 2.19 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34z"/><path fill="#fff" d="m10.54 16.2-3.6-3.6 1.42-1.42 2.18 2.19 5.3-5.3 1.41 1.42z"/></svg>';
  X.tick = function(){ return PLAN && PLAN.lvl >= 1 ? TICK : ""; };
  var TOOLS = [
    ["Money", [
      ["wallet", I("wallet"), "Wallet", "OX.go('wallet','wallet')", "#f4b740"],
      ["pay", I("send"), "Pay", "OXP3.go2pay()", "#2f7bff"],
      ["request", SV.link, "Request", "OXP3.go2('request')", "#34c759"],
      ["withdraw", SV.down, "Withdraw", "OXP3.go2('withdrawW')", "#ff9f0a"],
      ["links", SV.bill, "Bills and links", "OXP3.bills()", "#5e5ce6"],
      ["report", I("chart"), "Money report", "OXP3.report()", "#30d158"],
      ["summary", SV.bill, "Balance summary", "OXP3.summary()", "#0a84ff"],
      ["rules", I("shield"), "Payment rules", "OXP3.rules()", "#ff9f0a"],
      ["convert", SWAP, "Convert", "OXP3.go2('convert')", "#f7931a"],
      ["statements", I("doc"), "Statements", "OXP3.statements()", "#64d2ff", "growth"],
      ["deposit", I("plus"), "Deposit", "OXP3.go2('deposit')", "#30d158"]
    ]],
    ["Grow", [
      ["ai", SV.spark, "<i>my</i>ORBUNI AI", "OX.go('ai')", "#f4b740", "ai"],
      ["share", SV.link, "Share link", "OXP3.share()", "#34c759"],
      ["ads", SV.ads, "Ads", "OXP3.ads()", "#ff375f", "beta"],
      ["feed", I("globe"), "Feed", "OX.go('home')", "#2f7bff"],
      ["progs", I("cap"), "Programmes", "OX.go('progs')", "#64d2ff"],
      ["plan", I("star"), "Your plan", "OXP3.plans()", "#ffd60a"]
    ]],
    ["Agency", [
      ["team", I("users"), "Your team", "OXP3.team()", "#5e5ce6"],
      ["students", I("user"), "Students", "OX.go('students')", "#30d158"],
      ["apps", I("chart"), "Applications", "OX.go('apps')", "#ff9f0a"],
      ["space", I("chat"), "Space", "OX.go('spaces')", "#2f7bff"],
      ["analytics", I("chart"), "Analytics", "OXP3.etab('analytics')", "#64d2ff"],
      ["customers", I("users"), "Customers", "OXP3.customers()", "#bf5af2", "beta"]
    ]]
  ];
  X.go2 = function(fn){ OX.go("wallet", "wallet"); var n = 0, t = setInterval(function(){ if(document.getElementById("p3-w-act") || ++n > 60){ clearInterval(t); X[fn](); } }, 50); };
  X.go2pay = function(){ X.go2("pay"); };
  X.soon = function(t, sub, k){
    OX.sheet('<div class="p3-adsx"><div class="p3-loop" aria-hidden="true"><span class="p3-loop-ring"></span><span class="p3-loop-dot"></span><b>' + I("clock") + '</b></div><em class="p3-beta big">Coming soon</em><h2>' + E(t) + "</h2><p>" + E(sub) + '</p><button class="p3-btn gold full p3-soon-join">' + I("bell") + "<span>Tell me when it\u2019s ready</span></button></div>", { title:t });
    var b = [].slice.call(document.querySelectorAll(".p3-soon-join")).pop(); if(!b) return;
    b.onclick = async function(){ busy(b, true, "Saving\u2026"); try{ var r = await sb().rpc("join_waitlist", { p_feature:k === "cards" ? "cards" : "agencies" }); if(r.error) throw r.error; b.classList.remove("p3-busy"); b.innerHTML = I("check") + "<span>You\u2019re on the list</span>"; b.disabled = true; }catch(e){ busy(b, false); OX.toast("That didn\u2019t save. Try again.", true); } };
  };
  async function hubNotes(el){
    try{
      var r = await sb().from("notification_recipients").select("read_at,notifications(id,title,body,created_at)").eq("profile_id", me().id).order("notification_id", { ascending:false }).limit(12);
      var l = (r.data || []).map(function(x){ return Object.assign({ read:!!x.read_at }, x.notifications || {}); }).filter(function(x){ return x.id; }).sort(function(a, b){ return String(b.created_at).localeCompare(String(a.created_at)); }).slice(0, 3);
      var un = (r.data || []).filter(function(x){ return !x.read_at; }).length;
      el.innerHTML = '<header><h2>Notifications' + (un ? ' <em class="p3-unb">' + un + "</em>" : "") + '</h2><button class="p3-lnk" onclick="OX.go(\'alerts\')">See all</button></header>'
        + (l.length ? l.map(function(n){ return '<button class="p3-li p3-nli' + (n.read ? "" : " un") + '" onclick="OX.go(\'alerts\')"><span class="p3-ic">' + I("bell") + "</span><span><b>" + E(n.title || "Update") + "</b><small>" + E(String(n.body || "").slice(0, 90)) + "</small></span><time>" + E(OX.ago(n.created_at)) + "</time></button>"; }).join("") : '<p class="p3-dim" style="margin:4px 0 2px">You\u2019re all caught up.</p>');
    }catch(e){ el.hidden = true; }
  }
  /* 18 Dec 2026 (owner): You is the team's "More tools", for partners. A search box, plain groups, a thin line icon, one grey line and a
     chevron on every row. No coloured tiles, no cards. The profile row at the top changes the photo. */
  var PILL = function(t, tone){ return '<span class="oc-more-pill' + (tone ? " " + tone : "") + '">' + t + "</span>"; };
  function hubGroups(lvl){
    var lock = lvl < 2 ? PILL(I("lock") + "Growth") : "", beta = PILL("Beta", "beta");
    var app = window.OXAPP && !OXAPP.standalone();
    return [
      ["Money", [
        ["OX.go('wallet','wallet')", I("wallet"), "Wallet", "Your balance and every payment"],
        ["OXP3.go2pay()", I("send"), "Pay", "Your team, a person, a bank, mobile money or crypto"],
        ["OXP3.go2('request')", SV.link, "Request money", "Send a payment link to anyone"],
        ["OXP3.go2('withdrawW')", SV.down, "Withdraw", "To your bank, mobile money or crypto"],
        ["OXP3.go2('deposit')", I("plus"), "Deposit", "Add money to your wallet"],
        ["OXP3.summary()", SV.bill, "Balance summary", "What came in, what it cost, what went out"],
        ["OXP3.statements()", I("doc"), "Statements", "Download your history", lock]
      ]],
      ["Students", [
        ["OX.go('students')", I("users"), "Students", "Everyone you brought, by stage"],
        ["OXP3.add()", I("plus"), "Add a student", "Name, email and WhatsApp"],
        ["window.ORBAUTO&&ORBAUTO.open()", SV.bolt, "Automations", "Reminders and follow-ups that work by themselves"],
        ["OX.go('apps')", I("doc"), "Applications", "Every application and offer"],
        ["OXP3.housing()", I("home"), "Student housing", "Residences to show your students"],
        ["OX.go('progs')", I("cap"), "Programmes", "Courses, fees and scholarships"]
      ]],
      ["Grow", [
        ["OX.go('market')", I("grid"), "Marketplace", "Sell your services: bank account, translation, airport and more", beta],
        ["OXP3.customers()", I("users"), "Customers", "People who bought your services", beta],
        ["OXP3.share()", SV.link, "Share your link", "Everyone who signs up through it is yours"],
        ["OXP3.site()", I("globe"), "Websites", "Your own website, or our button on yours", beta],
        ["OX.go('ai')", SV.spark, "<i>my</i>ORBUNI AI", "Ask about your students and programmes", lock],
        ["OX.go('home')", I("globe"), "Feed", "News from myORBUNI"],
        ["OXP3.ads()", SV.ads, "Ads", "Find students with paid ads", beta],
        ["OXP3.planOrGift()", I("star"), "Your plan", '<span id="p3-hub-plan">' + E(planName()) + " \u00b7 the blue tick and more</span>"]
      ]],
      ["Agency", [
        ["OXP3.paySet('verify')", I("shield"), "Verification", "Prove who you are, so you can withdraw your money"],
        ["OXP3.team()", I("users"), "Your team", "Up to 5 people, each with their own permissions"],
        ["OX.go('spaces')", I("chat"), "Space", "Your chats with the myORBUNI team and your people"],
        ["OXP3.etab('analytics')", I("chart"), "Analytics", "Your earnings and students in numbers"]
      ]],
      ["Support", [
        ["OXP3.coun(this)", I("chat"), "Message the myORBUNI team", "Students, documents or payments"],
        ["orbHelp()", I("help"), "Help and support", "Answers, contact and report a problem"],
        ["OXP3.tour(true)", I("play"), "Replay the welcome tour", "A quick look around the portal"]
      ]],
      ["Account", [
        ["OX.go('alerts')", I("bell"), "Notifications", "Updates on your students and payments", '<span id="p3-hub-un"></span>'],
        app ? ["OXAPP.open()", I("phone"), "Get the app", "Add myORBUNI to your home screen"] : null,
        ["OXP3.settings()", I("gear"), "Settings", "Verification, payments, checkout, risk, tax, legal and your profile"],
        ["OX.signOut()", I("out"), "Sign out", "", "", "bad"]
      ].filter(Boolean)]
    ];
  }
  function mrow(r){ return '<div class="ox-li oc-more-row' + (r[5] ? " " + r[5] : "") + '" role="button" tabindex="0" onclick="' + r[0] + '"><span class="ox-ib">' + r[1] + "</span><div><b>" + r[2] + "</b>" + (r[3] ? "<small>" + r[3] + "</small>" : "") + "</div>" + (r[4] || "") + (r[5] === "bad" ? "" : I("chev", "ox-chev")) + "</div>"; }
  function hubHtml(){
    var p = P(), nm = OX.name(p) || "Partner", ag = (C && C.ag) || {}, lvl = PLAN ? PLAN.lvl : 0;
    return '<div class="p3-hub2">'
      + '<div class="p3-hme"><button class="p3-hme-ph" onclick="OXP3.photo()" aria-label="Change your profile photo">' + OX.face(nm, p.photo_path, "lg", null, p.id) + '<i class="p3-hme-cam" aria-hidden="true">' + I("camera") + "</i></button>"
      + '<div class="p3-hme-tx"><b>' + E(nm) + X.tick() + "</b><small>" + E(ag.agency_name || p.email || "") + " \u00b7 " + E(planName()) + " partner</small>" + (lvl < 1 ? '<button class="p3-lnk" onclick="OXP3.plans()">Get the blue tick</button>' : "") + "</div>"
      + '<button class="p3-hme-ed" onclick="OXP3.settings()">Settings</button><button class="p3-hme-ed" onclick="OXP3.me()">Edit</button></div>'
      + '<label class="oc-more-search">' + I("search") + '<input type="search" placeholder="Search tools" aria-label="Search tools"></label>'
      + hubGroups(lvl).map(function(g){ return '<h2 class="oc-more-g">' + g[0] + "</h2>" + g[1].map(mrow).join(""); }).join("")
      + '<p class="p3-pw">' + I("shield") + "<span>Protected payments and private student files. myORBUNI never shares your details.</span></p></div>";
  }
  function hubSearch(b){ var c = b.querySelector(".p3-hub2"), inp = c && c.querySelector(".oc-more-search input"); if(!inp) return;
    inp.addEventListener("input", function(){ var q = inp.value.trim().toLowerCase();
      c.querySelectorAll(".oc-more-row").forEach(function(r){ r.style.display = !q || r.textContent.toLowerCase().indexOf(q) > -1 ? "" : "none"; });
      c.querySelectorAll(".oc-more-g").forEach(function(h){ var n = h.nextElementSibling, any = false; while(n && !n.classList.contains("oc-more-g")){ if(n.classList.contains("oc-more-row") && n.style.display !== "none") any = true; n = n.nextElementSibling; } h.style.display = any ? "" : "none"; }); });
    c.addEventListener("keydown", function(e){ var r = e.target.closest && e.target.closest(".oc-more-row"); if(r && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); r.click(); } }); }
  async function hubFill(b){
    try{ var r = await sb().from("notification_recipients").select("notification_id", { count:"exact", head:true }).eq("profile_id", me().id).is("read_at", null);
      var el = b.querySelector("#p3-hub-un"); if(el && r.count) el.outerHTML = PILL(r.count > 99 ? "99+" : String(r.count), "red"); }catch(e){}
    try{ var g = await gift(); var el3 = b.querySelector("#p3-hub-plan"); if(el3 && g && !g.paid) el3.textContent = g.trial_on ? "Welcome gift: Growth free, " + g.days_left + " day" + (g.days_left === 1 ? "" : "s") + " left" : "Keep Growth at 50% off for 3 months"; }catch(e){}
  }
  async function hub(b){ await Promise.all([plan(), load().catch(function(){})]); b.innerHTML = hubHtml(); hubSearch(b); hubFill(b); }
  /* profile photo (18 Dec): a square 640px JPEG in the avatars bucket, under the person's own folder */
  function shrink(f, max){ return new Promise(function(res, rej){ var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function(){ var s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = (img.height - s) / 2, d = Math.min(max, s); var c = document.createElement("canvas"); c.width = d; c.height = d;
      c.getContext("2d").drawImage(img, sx, sy, s, s, 0, 0, d, d); URL.revokeObjectURL(url); c.toBlob(function(bl){ bl ? res(bl) : rej(new Error("That photo couldn\u2019t be read")); }, "image/jpeg", 0.88); };
    img.onerror = function(){ URL.revokeObjectURL(url); rej(new Error("That file isn\u2019t a photo we can read")); }; img.src = url; }); }
  X.photo = function(){ var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.style.display = "none"; document.body.appendChild(inp);
    inp.onchange = async function(){ var f = inp.files && inp.files[0]; inp.remove(); if(!f) return;
      if(!/^image\//.test(f.type || "")) return OX.toast("Choose a photo (JPG or PNG)", true);
      var ph = document.querySelector(".p3-hme-ph"); if(ph) ph.classList.add("p3-busy");
      try{ OX.toast("Uploading your photo\u2026"); var bl = await shrink(f, 640), uid = me().id || P().id, path = uid + "/profile_photo-" + Date.now() + ".jpg";
        var up = await sb().storage.from("avatars").upload(path, bl, { contentType:"image/jpeg", upsert:true }); if(up.error) throw up.error;
        var u = await sb().from("profiles").update({ photo_path:path }).eq("id", uid); if(u.error) throw u.error;
        try{ OX.prof().photo_path = path; }catch(e){}
        OX.toast("Profile photo updated"); try{ if(OX.refresh) OX.refresh(); }catch(e){}
      }catch(e){ OX.toast((e && e.message) || "Couldn\u2019t upload that photo. Try again.", true); }
      finally{ var ph2 = document.querySelector(".p3-hme-ph.p3-busy"); if(ph2) ph2.classList.remove("p3-busy"); } };
    inp.click(); };
  X._shrink = shrink;
  /* student housing (18 Dec): the same residences students see, so partners can show them */
  X.housing = function(){ try{ if(window.OCS && OCS.housing) return OCS.housing(); }catch(e){} location.href = "/housing/"; };

  /* ---------- Settings, arranged for the phone ---------- */
  /* Settings is one page with everything (24 Dec 2026, owner on his laptop: "I can't even see all those things like verification"); the profile is one line of it */
  X.me = function(c){ if(!c) return OX.go("more", "settings"); c.classList.add("p3-push"); c.innerHTML = '<div class="p3-me-in"></div>'; settingsPage(c.firstChild); };
  X.settings = function(){ X.paySet(); };
  X.paySet = function(at){ orbSettings({ at:at, name:(C && C.ag || {}).agency_name || "", cls:"p3-push", me:X.me, rules:function(){ X.rules(); }, verify:function(){ X.verify(); }, bell:function(){ OX.go("alerts"); }, wallet:function(){ OX.go("wallet", "wallet"); } }); };
  async function settingsPage(b){
    var p = P(), ag = (C && C.ag) || {};
    var th = (function(){ try{ return localStorage.getItem("orb-theme") || "dark"; }catch(e){ return "dark"; } })(), lang = (document.documentElement.lang || "en").slice(0, 2);
    function fld(n, l, v, t){ return '<label class="p3-fld"><small>' + l + '</small><input class="p3-in" name="' + n + '" ' + (t ? 'type="' + t + '" ' : "") + 'value="' + E(v || "") + '" autocomplete="off"></label>'; }
    function seg(id, opts, on){ return '<div class="p3-seg" id="' + id + '">' + opts.map(function(o){ return '<button data-v="' + o[0] + '"' + (o[0] === on ? ' class="on"' : "") + ">" + o[1] + "</button>"; }).join("") + "</div>"; }
    b.innerHTML = '<div class="p3-pg p3-set"><div class="p3-set-h p3-r"><button class="p3-ib" aria-label="Back" onclick="OX.go(\'more\')">' + I("back") + '</button><h1 class="p3-title">Your profile</h1></div>'
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Your agency\u2019s account</h4>' + [["", "gear", "All settings", "Logo, payments, checkout, risk, tax and legal"], ["verify", "shield", "Verification", "Prove who you are, so you can withdraw"]].map(function(x){ return '<button class="p3-li p3-mi" onclick="OXP3.paySet(\'' + x[0] + '\')"><span class="p3-ic">' + I(x[1]) + "</span><span><b>" + x[2] + "</b><small>" + x[3] + "</small></span>" + chev() + "</button>"; }).join("") + "</section>"
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Your profile</h4><div class="p3-set-me"><button class="p3-hme-ph sm" onclick="OXP3.photo()" aria-label="Change your profile photo">' + OX.face(OX.name(p), p.photo_path, "lg", null, p.id) + '<i class="p3-hme-cam" aria-hidden="true">' + I("camera") + '</i></button><div><b>' + E(OX.name(p) || "") + X.tick() + "</b><small>" + E(p.email || "") + '</small><button class="p3-lnk" onclick="OXP3.photo()">Change photo</button></div></div>'
      + '<div class="p3-2">' + fld("first_name", "First name", p.first_name) + fld("last_name", "Last name", p.last_name) + "</div>" + '<div class="p3-2">' + fld("phone", "Phone", p.phone, "tel") + fld("whatsapp", "WhatsApp", p.whatsapp, "tel") + "</div>"
      + '<button class="p3-btn gold full" id="p3-set-save">' + I("check") + "<span>Save profile</span></button></section>"
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Agency</h4>' + [["Agency", ag.agency_name], ["Country", ag.country], ["Email", ag.email], ["Commission rate", ag.commission_rate != null ? ag.commission_rate + "%" : ""], ["Plan", planName()]].filter(function(x){ return x[1]; }).map(function(x){ return '<div class="p3-kv"><small>' + x[0] + "</small><b>" + E(String(x[1])) + "</b></div>"; }).join("")
      + '<p class="p3-dim" style="margin:10px 0 0">To change agency details, message the myORBUNI partner team in <a href="#x/spaces">Space</a>.</p></section>'
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Password</h4>' + fld("pw1", "New password", "", "password") + fld("pw2", "Type it again", "", "password") + '<button class="p3-btn soft full" id="p3-set-pw">' + I("lock") + "<span>Change password</span></button></section>"
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Appearance</h4>' + seg("p3-th", [["dark", "Dark"], ["light", "Light"], ["system", "Automatic"]], th) + '<h4 class="p3-mh" style="margin-top:16px">Language</h4>' + seg("p3-lg", [["en", "English"], ["fr", "Fran\u00e7ais"], ["ar", "\u0627\u0644\u0639\u0631\u0628\u064a\u0629"]], lang) + "</section>"
      + '<section class="p3-card p3-r">' + '<button class="p3-li p3-mi" onclick="OX.classic(\'settings\',\'Agency settings\')"><span class="p3-ic">' + I("gear") + "</span><span><b>More settings</b><small>Agency details and everything else</small></span>" + chev() + '</button><button class="p3-li p3-mi bad" onclick="OX.signOut()"><span class="p3-ic">' + I("out") + "</span><span><b>Sign out</b></span></button></section></div>";
    after(b);
    var v = function(n){ var i = b.querySelector('[name="' + n + '"]'); return i ? i.value.trim() : ""; };
    b.querySelector("#p3-set-save").onclick = async function(){ var btn = this; busy(btn, true, "Saving\u2026");
      var up = { first_name:v("first_name") || null, last_name:v("last_name") || null, phone:v("phone") || null, whatsapp:v("whatsapp") || null };
      var r = await sb().from("profiles").update(up).eq("id", me().id || p.id); if(r.error){ busy(btn, false); return OX.toast("Didn\u2019t save. Try again.", true); }
      try{ Object.assign(OX.prof(), up); }catch(e){} done(btn, "Saved"); };
    b.querySelector("#p3-set-pw").onclick = async function(){ var btn = this, a = v("pw1"), c = v("pw2");
      if(a.length < 8) return OX.toast("Use at least 8 characters", true); if(a !== c) return OX.toast("The two passwords don\u2019t match", true);
      busy(btn, true, "Changing\u2026"); var r = await sb().auth.updateUser({ password:a }); if(r.error){ busy(btn, false); return OX.toast(r.error.message || "Didn\u2019t change", true); }
      b.querySelector('[name="pw1"]').value = ""; b.querySelector('[name="pw2"]').value = ""; done(btn, "Password changed"); };
    b.querySelectorAll("#p3-th button").forEach(function(x){ x.onclick = function(){ b.querySelectorAll("#p3-th button").forEach(function(y){ y.classList.toggle("on", y === x); }); try{ th7Set(x.dataset.v); }catch(e){ try{ localStorage.setItem("orb-theme", x.dataset.v); }catch(_){} H.setAttribute("data-theme", x.dataset.v === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : x.dataset.v); } }; });
    b.querySelectorAll("#p3-lg button").forEach(function(x){ x.onclick = function(){ if(typeof window.orbSetLang === "function") window.orbSetLang(x.dataset.v); b.querySelectorAll("#p3-lg button").forEach(function(y){ y.classList.toggle("on", y === x); }); }; });
  }

  /* ---------- Overview photo: five, one every two days ---------- */
  var HERO = [
    ["/assets/img/hd/c-istanbul-p1200.webp"],
    ["https://images.unsplash.com/photo-1623613229313-5e59f698526f?auto=format&fit=crop&w=1400&q=72"],
    ["https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?auto=format&fit=crop&w=1400&q=72"],
    ["https://images.unsplash.com/photo-1738334383330-cce0db3cdee1?auto=format&fit=crop&w=1400&q=72"],
    ["https://images.unsplash.com/photo-1623439845420-6eb167001b2a?auto=format&fit=crop&w=1400&q=72"]
  ];
  /* what the new Home (look.js, private preview) needs; it reads, it never changes anything */
  X.lk = { ready:async function(){ await load(true); await plan(); return { ok:approved(), ag:C.ag || {}, students:C.students, need:C.students.filter(needs), com:await moneyLoad(true) }; }, row:rowHtml, ask:setup, moves:moves, mv:mvRow, mvOpen:mvSheet, after:after, locked:locked };
  X.hero = function(){ var i = Math.floor(Date.now() / (2 * 864e5)) % HERO.length; return HERO[i]; };
  /* ---------- First open: a short guided tour, one card at a time (phone first). Once per person; replay from You. ---------- */
  X.tour = async function(force){
    var p = P(), seen = false;
    try{ seen = !!localStorage.getItem("p3-tour-v1") || !!((p.ui_seen || {}).p3tour); }catch(e){}
    if(seen && !force) return;
    if(document.getElementById("p3-tour")) return;
    /* ask the account itself, not this browser: someone who saw it on another phone, or months ago, is not welcomed again */
    if(!force){
      try{ var uid = me().id || p.id, q = await sb().from("profiles").select("ui_seen").eq("id", uid).maybeSingle();
        if(!q || q.error || !q.data) return; var was = q.data.ui_seen || {};
        if(was.p3tour || (was.ls || {})["p3-tour-v1"]){ try{ localStorage.setItem("p3-tour-v1", "1"); }catch(e){} return; }
        sb().from("profiles").update({ ui_seen:{ p3tour:new Date().toISOString() } }).eq("id", uid).then(function(){}, function(){});
        if(document.getElementById("p3-tour")) return;
      }catch(e){ return; }
    }
    var ref = refUrl(), fn = first(), cc = await counsellor(), CN = cc && cc.id ? counName(cc) : "";
    var S = [
      { ic:GLOBE, k:"Welcome", t:"Welcome to <i>my</i>ORBUNI, " + E(fn), s:"You\u2019re an approved partner. This one-minute tour shows you where everything is.", x:'<span class="p3-tour-ok">' + I("check") + "<span>Approved partner</span></span>" },
      { ic:I("home"), k:"Overview", t:"Your day at a glance", s:"Your students, your commission and anything that needs you, on one screen. It\u2019s the first tab at the bottom." },
      { ic:I("users"), k:"Students", t:"Add a student in 30 seconds", s:"Name, email and WhatsApp. They get a sign-in link, and you follow every step: documents, application, offer, visa, enrolled. Our counsellors do the paperwork." },
      { ic:SV.link, k:"Your link", t:"Share your link", s:"Everyone who signs up through your link is your student, automatically.", x:ref ? '<div class="p3-tour-link"><code>' + E(ref.replace("https://", "")) + '</code><button class="p3-btn soft sm" onclick="OXP3.copy(\'' + J(ref) + '\')">' + I("copy") + "<span>Copy</span></button></div>" : "" },
      { ic:I("wallet"), k:"Earnings", t:"Your own wallet", s:"The university commission for your students is yours. Only " + cf() + " comes off for processing. It lands in your myORBUNI wallet, and you withdraw to your bank, mobile money or crypto. Verify your ID once before your first withdrawal." },
      { ic:I("chat"), k:"myORBUNI team", t:"The whole team, one message away", s:"Write to the myORBUNI team any time in Space: students, documents or payments. Tap your photo (top right) for every tool and settings." },
      { ic:I("star"), k:"Ready", t:"You\u2019re all set", s:"Start with one student or share your link today. We\u2019ll handle everything from A to Z.", end:true }
    ];
    var o = document.createElement("div"); o.id = "p3-tour"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Welcome tour");
    o.innerHTML = '<div class="p3-tour-bg"></div><div class="p3-tour-c"><div class="p3-tour-top"><div class="p3-tour-dots">' + S.map(function(_, i){ return "<i data-i=\"" + i + "\"></i>"; }).join("") + '</div><button class="p3-tour-skip">Skip</button></div><div class="p3-tour-track">'
      + S.map(function(s, i){ return '<section class="p3-tour-s" data-i="' + i + '"><span class="p3-tour-ic' + (i === 0 ? " logo" : "") + '">' + s.ic + '</span><small>' + E(s.k) + "</small><h2>" + s.t + "</h2><p>" + s.s + "</p>" + (s.x || "")
        + (s.end ? '<div class="p3-tour-end"><button class="p3-btn gold full" data-go="add">' + I("plus") + '<span>Add my first student</span></button><button class="p3-btn soft full" data-go="share">' + SV.link + '<span>Share my link</span></button><button class="p3-lnk" data-go="done">Explore on my own</button></div>' : "") + "</section>"; }).join("")
      + '</div><div class="p3-tour-nav"><button class="p3-btn soft p3-tour-back" aria-label="Back">' + I("back") + '</button><button class="p3-btn gold p3-tour-next"><span>Next</span>' + I("chev") + "</button></div></div>";
    document.body.appendChild(o); H.classList.add("p3-touring");
    var i = 0, tr = o.querySelector(".p3-tour-track");
    function show(n){ i = Math.max(0, Math.min(S.length - 1, n)); tr.style.transform = "translateX(" + (-i * 100) + "%)";
      o.querySelectorAll(".p3-tour-s").forEach(function(x, k){ x.classList.toggle("on", k === i); x.setAttribute("aria-hidden", k === i ? "false" : "true"); });
      o.querySelectorAll(".p3-tour-dots i").forEach(function(x, k){ x.classList.toggle("on", k === i); x.classList.toggle("past", k < i); });
      o.querySelector(".p3-tour-back").style.display = i ? "" : "none"; o.querySelector(".p3-tour-nav").style.display = S[i].end ? "none" : "";
      o.querySelector(".p3-tour-next span").textContent = i === 0 ? "Show me" : "Next"; try{ orbTap("tick"); }catch(e){} }
    function close(go){ try{ localStorage.setItem("p3-tour-v1", String(Date.now())); }catch(e){}
      try{ var u = { p3tour:new Date().toISOString() }; sb().from("profiles").update({ ui_seen:u }).eq("id", me().id || P().id).then(function(){}, function(){}); }catch(e){}
      o.classList.add("out"); H.classList.remove("p3-touring"); setTimeout(function(){ o.remove(); }, 450);
      if(go === "add") setTimeout(function(){ X.add(); }, 300);
      if(go === "share") setTimeout(function(){ X.share(); }, 300); }
    o.querySelector(".p3-tour-next").onclick = function(){ show(i + 1); };
    o.querySelector(".p3-tour-back").onclick = function(){ show(i - 1); };
    o.querySelector(".p3-tour-skip").onclick = function(){ close(); };
    o.querySelectorAll("[data-go]").forEach(function(b){ b.onclick = function(){ close(b.getAttribute("data-go")); }; });
    var x0 = null, y0 = 0; o.addEventListener("touchstart", function(e){ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive:true });
    o.addEventListener("touchend", function(e){ if(x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1)); x0 = null; }, { passive:true });
    requestAnimationFrame(function(){ o.classList.add("on"); show(0); });
  };
  /* ---------- Ads (beta): coming soon, people can join the list ---------- */
  function adsCard(){ return '<button class="p3-card p3-ads p3-r" onclick="OXP3.ads()"><span class="p3-ads-l"><span class="p3-ic">' + SV.ads + '</span><span><b>Ads <em class="p3-beta">Beta</em></b><small>Turn your earnings into more students. Coming soon.</small></span></span>' + chev() + "</button>"; }
  X.ads = async function(){
    var steps = [["money","Get paid","Commission lands in your wallet"],["ads","Run ads","Pay for ads from your balance"],["globe","Reach more","Shown across Instagram, TikTok, Google and more"],["chart","Watch it work","See who signs up from each ad"]];
    OX.sheet('<div class="p3-adsx"><div class="p3-loop" aria-hidden="true"><span class="p3-loop-ring"></span><span class="p3-loop-dot"></span><b>' + SV.ads + "</b></div><em class=\"p3-beta big\">Beta \u00b7 Coming soon</em><h2>Grow with ads</h2><p>Reinvest what you earn into ads that bring you more students, all from your wallet.</p>"
      + '<ol>' + steps.map(function(s, i){ return '<li style="--i:' + i + '"><span class="p3-ic">' + (s[0] === "ads" ? SV.ads : I(s[0])) + "</span><span><b>" + s[1] + "</b><small>" + s[2] + "</small></span></li>"; }).join("") + "</ol>"
      + '<button class="p3-btn gold full p3-ads-join">' + I("bell") + "<span>Tell me when it\u2019s ready</span></button></div>", { title:"Ads" });
    var el = [].slice.call(document.querySelectorAll(".p3-adsx")).pop(), b = el && el.querySelector(".p3-ads-join"); if(!b) return;
    try{ if(localStorage.getItem("p3-ads-wait")) done(b, "You\u2019re on the list"); }catch(e){}
    b.onclick = async function(){ busy(b, true, "Saving\u2026"); try{ var r = await sb().rpc("join_waitlist", { p_feature:"ads" }); if(r.error) throw r.error; try{ localStorage.setItem("p3-ads-wait", "1"); }catch(_){} b.classList.remove("p3-busy"); b.innerHTML = I("check") + "<span>You\u2019re on the list</span>"; b.disabled = true; try{ orbTap("tick"); }catch(_){} }catch(e){ busy(b, false); OX.toast("That didn\u2019t save. Try again.", true); } };
  };
  async function wsheet(title, kind, opts, F){
    if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true);
    var hold = '<div id="p3-ws" class="p3-wslot tall"><div class="p3-wload"><span class="p3-spin"></span><div><b>Opening securely</b></div></div></div>'; if(F) F.page(title, hold); else OX.sheet(hold, { title:title });
    var slot = [].slice.call(document.querySelectorAll("#p3-ws")).pop();
    if(!WL.w){ var pg = document.getElementById("p3-w-act"); if(!pg){ OX.closeSheet(true); return X.go2(kind === "withdraw" ? "withdrawW" : kind === "deposit" && opts ? opts.initialStep ? "dep_crypto" : "dep_bank" : kind); } await walletEls(pg.parentNode); }
    else try{ await freshToken(); }catch(e){}
    if(!slot.isConnected) return;
    if(!WL.w || kind === "convert" && WL.caps && WL.caps.convert === false){ slot.innerHTML = '<div class="p3-calm"><b>' + E(WL.w ? "Convert isn\u2019t open for your wallet yet" : WL.why || "Your wallet didn\u2019t load. Check your internet and try again.") + '</b><button type="button" class="p3-btn soft"><span>' + (WL.w ? "Close" : "Try again") + "</span></button></div>"; slot.querySelector("button").onclick = function(){ OX.closeSheet(true); if(!WL.w) setTimeout(function(){ wsheet(title, kind, opts); }, 60); }; return; }
    slot.innerHTML = "";
    try{ if(WL.x && WL.x.destroy) WL.x.destroy(); }catch(e){}
    try{ WL.x = WL.w.create(kind, Object.assign(kind === "deposit" ? { confirmCryptoDeposit:true, onIdentityVerificationRequested:function(){ try{ if(!document.getElementById("ox-sheet")) return; }catch(e){} X.verify(); }, onDepositConfirmed:function(){ try{ OX.closeSheet(true); }catch(e){} OX.toast("Thank you. It shows here as soon as it arrives."); } } : {}, { onDone:function(){ try{ OX.closeSheet(true); }catch(e){} OX.toast("Done"); X.wfresh && X.wfresh(); } }, opts || {})); WL.x.mount(slot); }catch(e){ OX.closeSheet(true); OX.toast("That couldn\u2019t open. Try again.", true); }
  }
  /* two plain ways first (owner, 31 Dec 2026: "I can't see an option to deposit crypto"): it used to sit behind the amount */
  var CO = function(bg, d){ return '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="12" fill="' + bg + '"/>' + d + "</svg>"; }, CT = function(t){ return '<text x="12" y="16.600" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#fff">' + t + "</text>"; };
  var COINS = CO("#26a17b", CT("\u20ae")) + CO("#2775ca", CT("$")) + CO("#f7931a", CT("\u20bf")) + CO("#627eea", '<path d="M12 4.500 7.500 12.200 12 14.900l4.500-2.700zM7.500 13.300 12 19.500l4.500-6.200L12 16z" fill="#fff"/>') + CO("#111", '<path d="M8.600 7h8.400l-1.800 2H6.800zM6.800 11h8.400l1.800 2H8.600zM8.600 15h8.400l-1.800 2H6.800z" fill="#4fe3b2"/>') + CO("#e5232b", '<path d="m6.500 7 11 2-5.500 9.500zM12 18.500l1-7.500 4.500-2M13 11 6.500 7" fill="none" stroke="#fff" stroke-width="1.300" stroke-linejoin="round"/>');
  /* our own crypto page (31 Dec 2026, "the deposit of crypto is still not working"): the addresses come from our server, so nothing of another window has to load. Coin and network, QR code, the whole
     address, copy. A coin sent on the wrong network is lost, so the network is named three times. */
  var DWS = {}, DWP = [["USDT","Tron"],["USDT","Ethereum"],["USDT","BNB Smart Chain"],["USDC","Solana"],["USDC","Base"],["BTC","Bitcoin"],["ETH","Ethereum"],["SOL","Solana"]], CICO = { USDT:0, USDC:1, BTC:2, ETH:3, SOL:4, TRX:5 };
  function coinIc(c){ var l = COINS.split(/(?=<svg)/); return CICO[c] != null ? l[CICO[c]] : CO("#3a3a42", CT(E(c.charAt(0)))); }
  X.dep_crypto = function(F0){ if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true); depCrypto(F0, DEP); };
  async function depCrypto(F0, o){ var S = DWS[o.key] = DWS[o.key] || {}, DW = S.d || null;
    var F = F0 && F0.page ? F0 : flow("Deposit crypto"), pick = null, p; F.el.classList.add("tall"); try{ pick = JSON.parse(localStorage.getItem("p3-dep-coin")); }catch(e){} if(!(pick && pick[0] && pick[1])) pick = null;
    /* the whole page is there at once, only the code itself is still loading: nothing jumps when it arrives */
    function face(a){ var n = pick ? pick[0] + " on " + pick[1] : "Loading\u2026"; return '<button type="button" class="p3-dc-p"' + (a ? "" : " disabled") + ' data-net aria-label="Coin and network: ' + E(n) + '. Change">' + (pick ? coinIc(pick[0]) : "") + "<span>" + E(n) + "</span>" + chev() + '</button><div class="p3-qr p3-dc-q' + (a ? " in" : "") + '"><span class="p3-spin"></span></div><button type="button" class="p3-dc-a"' + (a ? "" : " disabled") + ' data-copy><code>' + (a ? E(a) : "&nbsp;") + "</code><span>" + I("copy") + "<b>Copy address</b></span></button>"
        + '<div class="p3-gr p3-inf"><div class="p3-rw"><span>Send only</span><em>' + E(pick ? pick[0] : "\u2026") + '</em></div><div class="p3-rw"><span>Network</span><em>' + E(pick ? pick[1] : "\u2026") + '</em></div><div class="p3-rw"><span>Smallest amount</span><em>' + E(usd(DW && DW.min || 10)) + '</em></div><div class="p3-rw"><span>Arrives</span><em>Usually in a few minutes</em></div></div><p class="p3-hint">Another coin or another network can be lost for good. Check both before you send.</p><div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full"' + (a ? "" : " disabled") + ' data-sent><span>I have sent it</span></button></div>'; }
    p = F.page("Deposit crypto", face(), { cls:"p3-dc" });
    async function get(){ var ask = S.q; S.q = null; var d = DW && Date.now() - DW.at < 6e5 ? DW : await (ask || o.ask({ action:"deposit_ways" })); if(!p.isConnected) return; if(!d.ok || !(d.ways || []).length){ p.innerHTML = '<div class="p3-calm"><b>' + E(d.error || "Your address didn\u2019t load. Check your internet and try again.") + '</b><button type="button" class="p3-btn soft"><span>Try again</span></button></div>'; p.querySelector("button").onclick = function(){ p.innerHTML = face(); get(); }; return; } d.at = d.at || Date.now(); DW = S.d = d; if(!pick || !way(pick)) pick = DWP.filter(way)[0] || [d.ways[0].coins[0], d.ways[0].net]; draw(); }
    function way(x){ return DW.ways.filter(function(w){ return w.net === x[1] && w.coins.indexOf(x[0]) > -1; })[0]; }
    function draw(){
      var a = way(pick).address; p.innerHTML = face(a);
      var q = p.querySelector(".p3-dc-q"); qrLib().then(function(Q){ var qr = Q(0, "M"); qr.addData(a); qr.make(); if(q.isConnected) q.innerHTML = qr.createSvgTag({ cellSize:5, margin:2, scalable:true }); }, function(){ if(q.isConnected) q.hidden = true; });
    }
    p.onclick = function(e){ var b = e.target.closest("button"); if(!b || !DW) return; if(b.hasAttribute("data-net")){ cue("tick"); return list(); }
      if(b.hasAttribute("data-copy")){ var a = way(pick).address, t = b.querySelector("b"), ok = function(){ cue("success"); t.textContent = "Copied"; setTimeout(function(){ if(t.isConnected) t.textContent = "Copy address"; }, 1800); }, no = function(){ var r = document.createRange(); r.selectNodeContents(b.querySelector("code")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); OX.toast("Press and hold the address to copy it"); }; try{ navigator.clipboard.writeText(a).then(ok, no); }catch(_){ no(); } return; }
      if(b.hasAttribute("data-sent")){ OX.closeSheet(true); OX.toast("Thank you. It shows here as soon as it arrives."); o.fresh && o.fresh(); } };
    function list(){
      var row = function(x){ return '<button type="button" class="p3-rw p3-rw-2" data-c="' + E(x[0]) + '" data-n="' + E(x[1]) + '"><i class="p3-dc-i">' + coinIc(x[0]) + "</i><span>" + E(x[0]) + "<small>" + E(x[1]) + "</small></span>" + (pick[0] === x[0] && pick[1] === x[1] ? I("check", "p3-tk") : "") + "</button>"; }, pop = DWP.filter(way), rest = [];
      DW.ways.forEach(function(w){ w.coins.forEach(function(c){ if(!pop.some(function(x){ return x[0] === c && x[1] === w.net; })) rest.push([c, w.net]); }); });
      var g = F.page("Coin and network", '<div class="p3-gr">' + pop.map(row).join("") + "</div>" + (rest.length ? '<h4 class="p3-hd">More</h4><div class="p3-gr">' + rest.map(row).join("") + "</div>" : ""), { up:1 });
      g.onclick = function(e){ var b = e.target.closest("[data-c]"); if(!b) return; pick = [b.getAttribute("data-c"), b.getAttribute("data-n")]; try{ localStorage.setItem("p3-dep-coin", JSON.stringify(pick)); }catch(_){} draw(); F.back(); };
    }
    get();
  }
  X.dep_bank = function(F){ wsheet("Bank transfer", "deposit", { preferredMethodId:"bank" }, F && F.page && F); };
  X.deposit = function(){
    if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true);
    X.addMoney(DEP);
  };
  var DEP = { key:"p", ask:setup, bank:X.dep_bank, fresh:function(){ X.wfresh && X.wfresh(); } };
  /* the same Add money for every wallet (owner, 31 Dec 2026: "also for the team and all accounts"): o = { key, ask, bank(F), fresh } */
  X.addMoney = function(o){
    var S = DWS[o.key] = DWS[o.key] || {}; S.q = S.d && Date.now() - S.d.at < 6e5 ? null : o.ask({ action:"deposit_ways" }); /* asked for while they read the two ways, so the address is there when the page opens */
    var F = flow("Add money"); F.el.classList.add("tall"); var p = F.page("Add money", '<div class="p3-ways"><button type="button" data-dep="bank"><b>Bank transfer</b><small>1 to 3 business days</small><span class="p3-ways-i">' + SV.bank + '</span></button><button type="button" data-dep="crypto"><b>Crypto</b><small>Usually under a minute, from $10</small><span class="p3-ways-i" aria-hidden="true">' + COINS + "</span></button></div>");
    p.onclick = function(e){ var b = e.target.closest("[data-dep]"); if(!b || F.top() !== p) return; cue("tick"); if(b.getAttribute("data-dep") === "bank") o.bank(F); else depCrypto(F, o); };
  };
  X.convert = function(){ wsheet("Convert", "convert"); };
  function MX(o){ return Object.assign({ ask:setup, key:"p", name:agencyName(), cls:"p3-push", go:{ cards:function(){ X.etab("cards"); }, ads:function(){ X.ads(); }, market:function(){ OX.go("market"); } } }, o || {}); }
  X.rules = function(){ if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true); orbMoneyGo("rules", MX()); };
  X.level = function(){ orbMoneyGo("level", MX()); };
  X.summary = function(){ if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true); orbMoneyGo("summary", MX({ may:async function(){ await plan(); if(PLAN.lvl >= 2) return true; X.upsell("Statements"); return false; }, go:{ statements:function(){ X.statements(); } } })); };
  X.customers = function(){ if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true); orbMoneyGo("customers", MX()); };
  /* Withdraw (owner, 31 Dec 2026, his recording of 29 Dec): how much on a number pad, "Withdraw up to", then "Withdraw to" with your accounts and the ways to add one.
     The payment company has no withdrawal methods for an account before its ID check, and its own screen then only said "not available". So until then this is our screen and it leads to the check;
     once verified its own screen opens, which is this same flow with the real accounts. The demo agency walks through all of it with sample accounts and nothing is sent. */
  var WD = null, WDW = [["bank", "Bank transfer", "To your own bank account"], ["momo", "Mobile money", "M-Pesa, MTN, Airtel and more"], ["crypto", "Crypto wallet", "USDT, USDC, Bitcoin and more"], ["paypal", "PayPal", "Where PayPal pays out"]];
  function wdIc(k){ return k === "bank" ? SV.bank : k === "momo" ? I("phone") : k === "crypto" ? SV.coin : I("wallet"); }
  X.withdrawW = async function(){
    if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true);
    if(!demo() && BP.max == null){ OX.sheet('<div class="p3-wslot tall"><div class="p3-wload" data-wdw><span class="p3-spin"></span><div><b>Opening securely</b></div></div></div>', { title:"Withdraw" }); var ok = await bpLoad(true).then(function(){ return true; }, function(){ return false; }), el = document.querySelector("[data-wdw]"); if(!el || !el.isConnected) return; OX.closeSheet(true); await new Promise(function(z){ setTimeout(z, 60); }); if(!ok) return wsheet("Withdraw", "withdraw"); }
    if(!demo() && !BP.verify) return wsheet("Withdraw", "withdraw");
    var usdH = (WH.d && WH.d.hold || []).filter(function(x){ return x.symbol === "USD"; })[0], F = flow("Withdraw");
    WD = { v:"", max:demo() ? Math.max(0, 2000 + DR.x) : Number(usdH ? usdH.ready : BP.max) || 0, to:demo() ? { k:"bank", n:"GTBank", s:"Account ending 4821" } : null };
    var p = F.page("Withdraw", amount() + '<p class="p3-wd-up">Withdraw up to ' + E(usd2(WD.max)) + '</p><div class="p3-wd-r">' + (demo() ? "" : '<button type="button" class="p3-wd-id" data-id>' + I("shield") + "<span><b>Verify your identity to withdraw</b><small>Once, with your passport or ID. About two minutes</small></span>" + chev() + "</button>")
      + '<div class="p3-rw p3-rw-2">' + USF + "<span>USD<small>" + E(usd2(WD.max)) + '</small></span></div><button type="button" class="p3-rw p3-rw-2" data-to></button></div><div class="p3-am-row"><div class="p3-am-q"><button type="button" class="p3-wd-m" data-max>Max</button></div><button type="button" class="p3-btn p3-blue p3-am-nx" tabindex="-1">Continue</button></div>'
      + '<div class="p3-pad">' + ["1","2","3","4","5","6","7","8","9",".","0","del"].map(function(k){ return '<button type="button" data-k="' + k + '"' + (k === "del" ? ' aria-label="Delete"' : "") + ">" + (k === "del" ? SV.del : k) + "</button>"; }).join("") + "</div>", { cls:"p3-fw-key p3-wd" });
    var am = p.querySelector(".p3-am"), row = p.querySelector(".p3-am-row"), nx = p.querySelector(".p3-am-nx"), to = p.querySelector("[data-to]");
    function no(){ am.classList.remove("shake"); void am.offsetWidth; am.classList.add("shake"); cue("error"); }
    function draw(){ roll(am, WD.v); var ok = Number(WD.v || 0) >= 1; row.classList.toggle("on", ok); nx.tabIndex = ok ? 0 : -1; to.innerHTML = '<i class="bp-ic b">' + (WD.to ? wdIc(WD.to.k) : I("plus")) + "</i><span>" + E(WD.to ? WD.to.n : "Withdraw to") + "<small>" + E(WD.to ? WD.to.s : "Bank, mobile money, crypto or PayPal") + "</small></span>" + chev(); }
    function key(k){ if(k === "del"){ if(!WD.v) return; WD.v = WD.v.slice(0, -1); if(WD.v === "0") WD.v = ""; } else if(k === "."){ if(WD.v.indexOf(".") > -1) return; WD.v = (WD.v || "0") + "."; } else { var n = (WD.v === "0" ? "" : WD.v) + k; if(/\.\d{3}$/.test(n) || n === "0" || Number(n) > WD.max) return no(); WD.v = n; } cue("key"); draw(); }
    p.__show = draw;
    p.onclick = function(e){ var k = e.target.closest("[data-k]"); if(k) return key(k.getAttribute("data-k")); if(e.target.closest("[data-id]")){ cue("tick"); return wdId(F); } if(e.target.closest("[data-to]")){ cue("tick"); return wdTo(F); } if(e.target.closest("[data-max]")){ if(!(WD.max >= 1)) return no(); WD.v = String(WD.max); cue("key"); return draw(); } };
    nx.onclick = function(){ if(!(Number(WD.v || 0) >= 1)) return no(); if(!demo()) return wdId(F); if(!WD.to) return wdTo(F); wdSure(F); };
    document.addEventListener("keydown", function kd(e){ if(!p.isConnected || p.__gone) return document.removeEventListener("keydown", kd); if(p.style.display === "none" || F.top() !== p || e.metaKey || e.ctrlKey) return; if(/^[0-9.]$/.test(e.key)) key(e.key); else if(e.key === "Backspace") key("del"); else if(e.key === "Enter" && !(e.target.closest && e.target.closest("button"))) nx.click(); });
    draw();
  };
  function wdId(F){ bpNeedId(F.page("Withdraw", "")); F.top().querySelector("p").textContent = "It is asked once, before your first withdrawal, and it keeps your money safe. Have your passport or ID ready, it takes about two minutes."; }
  function wdTo(F){
    var mine = demo() ? [{ k:"bank", n:"GTBank", s:"Account ending 4821" }, { k:"crypto", n:"My USDT wallet", s:"USDT on Tron" }] : [], r = function(k, n, s, at){ return '<button type="button" class="p3-rw p3-rw-2" ' + at + '><i class="bp-ic b">' + wdIc(k) + "</i><span>" + E(n) + "<small>" + E(s) + "</small></span>" + chev() + "</button>"; };
    var p = F.page("Withdraw to", (mine.length ? '<h4 class="p3-hd">My accounts</h4><div class="p3-gr">' + mine.map(function(m, i){ return r(m.k, m.n, m.s, 'data-m="' + i + '"'); }).join("") + "</div>" : "") + '<h4 class="p3-hd">Add account</h4><div class="p3-gr">' + WDW.map(function(w){ return r(w[0], w[1], w[2], 'data-add="' + w[0] + '"'); }).join("") + '</div><p class="p3-hint">Use an account in your own name. Withdrawing to somebody else\u2019s account can put the payment on hold.</p>');
    p.onclick = function(e){ var m = e.target.closest("[data-m]"), a = e.target.closest("[data-add]"); if(m){ WD.to = mine[+m.getAttribute("data-m")]; return F.back(); } if(!a) return; cue("tick"); if(!demo()) return wdId(F); OX.toast("This is the demo account. In a real account you add it here."); };
  }
  function wdSure(F){
    var n = Number(WD.v), rw = function(a, b){ return '<div class="p3-rw"><span>' + a + "</span><em>" + E(b) + "</em></div>"; }, p = F.page("Confirm withdrawal", '<div class="p3-am-sm">' + amount("sm") + "<small>" + E(WD.to.n) + " \u00b7 " + E(WD.to.s) + '</small></div><div class="p3-gr p3-inf">' + rw("From", "USD balance") + rw("To", WD.to.n) + rw("Arrives", WD.to.k === "crypto" ? "Usually within the hour" : "1 to 3 business days") + rw("Fee", "Shown here before you confirm") + '</div><div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full"><span>Withdraw ' + E(usd2(n)) + "</span></button></div>", { cls:"p3-fw-more" });
    roll(p.querySelector(".p3-am"), WD.v, true); p.querySelector(".p3-blue").onclick = function(){ cue("success"); var q = F.page("", '<div class="p3-end">' + PAIDTICK + "<h2>That is all it takes</h2><p>This is the demo account, so nothing was sent. In a real account " + E(usd2(n)) + ' would now be on its way.</p><div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full"><span>Done</span></button></div></div>', { end:1 }); q.querySelector(".p3-blue").onclick = function(){ OX.closeSheet(); }; };
  }
  /* ---------- Request money (22 Dec 2026, after the owner's recordings): amount on a keypad, then what it is for, ways to pay and
     "Make it a bill"; a bill goes to one person by our own email and says Sent, Opened, Paid by itself. ---------- */
  SV.bill = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12v17l-2.4-1.6-2 1.6-1.6-1.6-1.6 1.6-2-1.6L6 20.5z"/><path d="M9.2 8.5h5.6M9.2 12.5h5.6"/></svg>';
  SV.tag = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.8 12.4V5.6a1.8 1.8 0 0 1 1.8-1.8h6.8l7.6 7.6a1.8 1.8 0 0 1 0 2.6l-6 6a1.8 1.8 0 0 1-2.6 0z"/><circle cx="8.3" cy="8.3" r="1.1"/></svg>';
  SV.later = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  SV.cal = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/></svg>';
  SV.del = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.6 5.5h9.6A1.8 1.8 0 0 1 20 7.3v9.4a1.8 1.8 0 0 1-1.8 1.8H8.6L3 12zM11.2 9.6l4.8 4.8M16 9.6l-4.8 4.8"/></svg>';
  var WAYS = [["card", SV.card, "Cards", "Visa, Mastercard, Verve and more"], ["bank", SV.bank, "Bank transfer", "From banks in Nigeria, Europe, the US and more"], ["phone", null, "Phone wallets", "Apple Pay, Google Pay, OPay, M-Pesa"], ["later", SV.later, "Pay in parts", "They pay in parts, you get it all now"], ["crypto", SV.coin, "Crypto", "USDC and other coins"]];
  var RQ = null, BL = null;
  function usd(n){ n = Number(n) || 0; return "$" + n.toLocaleString("en-US", n % 1 ? { minimumFractionDigits:2, maximumFractionDigits:2 } : {}); }
  function isoDay(k){ var d = new Date(Date.now() + k * 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dayWord(iso, long){ try{ return new Date(iso + (String(iso).length < 11 ? "T12:00:00" : "")).toLocaleDateString(undefined, long ? { day:"numeric", month:"long", year:"numeric" } : { day:"numeric", month:"short" }); }catch(e){ return iso; } }
  function cue(k){ try{ window.orbCue ? orbCue(k) : window.orbTap && orbTap(k); }catch(e){} }
  function setup(b){ if(demo() && b.action === "pay_book") return setupReal(b).then(function(d){ if(d && d.ok && d.available != null) d.available = Math.max(0, 2000 + DR.x); return d; }); if(demo() && /^(wallet(_line|_moves|_stats)?|money_now)$/.test(b.action)) return demoReal(b); return setupReal(b); }
  function setupReal(b){ return sb().functions.invoke("partner-setup", { body:b }).then(async function(r){ var d = r.data || {}; if(r.error && !r.data){ try{ d = await r.error.context.json(); }catch(e){ d = {}; } if(!d.error) d.error = "That didn\u2019t work. Check your internet and try again."; } return d; }, function(){ return { error:"That didn\u2019t work. Check your internet and try again." }; }); }
  /* the big number, measured on his recording: the new digit grows out of a small soft one in 0.2 s, a removed one shrinks away, and the $ and the other digits glide to their new place */
  function roll(el, v, still){
    var p = String(v || "0").split("."), t = Number(p[0] || 0).toLocaleString("en-US") + (p.length > 1 ? "." + p[1] : ""), row = el.querySelector(".p3-am-n"), sg = el.querySelector("i"), old = [].slice.call(row.children), was = row.textContent;
    el.classList.toggle("z", !v); el.setAttribute("aria-label", t + " US dollars"); if(was === t && old.length === t.length) return;
    still = still || reduced() || !row.animate; var d = 0, commas = (t.split(".")[0].match(/,/g) || []).length, keys = t.split("").map(function(c){ return c === "," ? "c" + commas-- : "d" + d++; }), had = {}, box = el.getBoundingClientRect(), at = new Map();
    old.concat(sg).forEach(function(x){ if(x.getAttribute("data-g")) had[x.getAttribute("data-g") + x.textContent] = x; at.set(x, x.getBoundingClientRect()); }); if(was === "0" && old[0]) had = {};
    var fresh = [], now = keys.map(function(k, i){ var x = had[k + t[i]]; if(!x){ x = document.createElement("b"); x.setAttribute("data-g", k); x.textContent = t[i]; fresh.push(x); } return x; });
    old.forEach(function(x){ if(now.indexOf(x) > -1) return; var a = at.get(x); x.remove(); if(still) return; x.className = "out"; x.setAttribute("aria-hidden", "true"); x.style.cssText = "left:" + (a.left - box.left) + "px;top:" + (a.top - box.top) + "px"; el.appendChild(x); var n = x.animate([{ transform:"none", opacity:1, filter:"blur(0)" }, { transform:"scale(.55)", opacity:0, filter:"blur(5px)" }], { duration:150, easing:"ease-in", fill:"forwards" }); n.onfinish = n.oncancel = function(){ x.remove(); }; });
    now.forEach(function(x){ row.appendChild(x); }); el.style.setProperty("--fs", t.length > 9 ? ".58" : t.length > 7 ? ".72" : t.length > 5 ? ".86" : "1"); if(still) return;
    now.concat(sg).forEach(function(x){ if(fresh.indexOf(x) > -1) return void x.animate([{ transform:"scale(.45)", opacity:0, filter:"blur(6px)" }, { transform:"scale(.86)", opacity:.75, filter:"blur(1.500px)", offset:.5 }, { transform:"none", opacity:1, filter:"blur(0)" }], { duration:210, delay:40, easing:"cubic-bezier(.25,.8,.3,1)", fill:"backwards" }); var m = at.get(x).left - x.getBoundingClientRect().left; if(Math.abs(m) > .5) x.animate([{ transform:"translateX(" + m + "px)" }, { transform:"none" }], { duration:240, easing:"cubic-bezier(.25,.8,.3,1)" }); });
  }
  function amount(cls){ return '<div class="p3-am z ' + (cls || "") + '" role="status"><i>$</i><span class="p3-am-n"><b data-g="d0">0</b></span></div>'; }
  /* pages inside one sheet: the next one slides in from the side, the back arrow slides it away again */
  function flow(title){
    OX.sheet('<div class="p3-fw"></div>', { title:title });
    var root = [].slice.call(document.querySelectorAll(".p3-fw")).pop(), sh = root.closest(".ox-sheet"), x = sh.querySelector(".ox-sh-h .ox-ib"), h = sh.querySelector(".ox-sh-h b"), st = [], F = { el:root };
    sh.classList.add("p3-flow"); root.closest(".ox-sh-b").classList.add("p3-flow-b");
    function top(){ var c = st[st.length - 1], deep = st.length > 1 && !c.end; x.innerHTML = I(deep && !c.up ? "back" : "x"); x.setAttribute("aria-label", deep && !c.up ? "Back" : "Close"); x.setAttribute("onclick", deep ? "" : "OX.closeSheet()"); x.onclick = deep ? function(e){ e.preventDefault(); F.back(); } : function(){ OX.closeSheet(); }; if(h.textContent !== c.title){ h.textContent = c.title; if(h.animate && !reduced()) h.animate([{ opacity:0, transform:st.length < 2 && !F.went ? "none" : c.up || F.up ? "translateY(14px)" : "translateX(" + (F.went < 0 ? -56 : 56) + "px)" }, { opacity:1, transform:"none" }], { duration:420, easing:"cubic-bezier(.32,.72,0,1)" }); } }
    /* as in his recording: the new page is a solid sheet that comes over the old one from the side, the old one moves a little and goes darker. "up": it rises from below and the page behind steps back */
    function slide(a, b, dir, up){ if(!a) return; if(reduced() || !b.animate){ a.style.display = "none"; return; }
      var o = { duration:up ? 440 : 420, easing:"cubic-bezier(.32,.72,0,1)" }, on = dir > 0 ? b : a, un = dir > 0 ? a : b, far = up ? "translateY(calc(100% + 40px))" : "translateX(calc(100% + 24px))", near = up ? "scale(.95)" : "translateX(-30%)"; root.style.setProperty("--fw", getComputedStyle(sh).backgroundColor); a.classList.add("p3-fw-go"); on.classList.add("p3-fw-on"); if(up) on.classList.add("up");
      var k = [{ transform:far }, { transform:"none" }], u = [{ transform:"none", opacity:1 }, { transform:near, opacity:.35 }]; if(dir < 0){ k.reverse(); u.reverse(); }
      un.animate(u, o); var an = on.animate(k, o); an.onfinish = an.oncancel = function(){ a.classList.remove("p3-fw-go"); on.classList.remove("p3-fw-on", "up"); a.style.display = "none"; if(a.__gone) a.remove(); }; }
    F.page = function(t, html, o){ var p = document.createElement("div"); p.className = "p3-fw-p " + ((o && o.cls) || ""); p.innerHTML = html; root.appendChild(p); var prev = st.length && st[st.length - 1].p; if(prev && !(o && o.end)) root.style.minHeight = root.offsetHeight + "px"; /* the sheet keeps its height while pages come and go */ st.push({ p:p, title:t, end:o && o.end, up:o && o.up }); F.went = prev ? 1 : 0; F.up = 0; if(o && o.end) st = [st[st.length - 1]]; top(); slide(prev, p, 1, o && o.up); sh.scrollTop = 0; root.closest(".ox-sh-b").scrollTop = 0; return p; };
    F.back = function(){ if(st.length < 2) return OX.closeSheet(); var c = st.pop(), n = st[st.length - 1]; n.p.style.display = ""; c.p.__gone = 1; if(c.p.__leave) c.p.__leave(); F.went = -1; F.up = c.up; top(); cue("tick"); slide(c.p, n.p, -1, c.up); if(reduced()) c.p.remove(); if(n.p.__show) n.p.__show(); };
    F.at = function(){ return st.length; };
    F.top = function(){ return st.length ? st[st.length - 1].p : null; };
    F.swap = function(make){ var c = st.pop(); c.p.__gone = 1; c.p.remove(); make(); };
    return F;
  }
  function sw(on, k, label){ return '<button type="button" class="p3-tog' + (on ? " on" : "") + '" role="switch" aria-checked="' + !!on + '" aria-label="' + E(label) + '" data-sw="' + k + '"><i></i></button>'; }
  function flip(b, on){ b.classList.toggle("on", on); b.setAttribute("aria-checked", String(on)); }

  try{ localStorage.setItem("p3-own", "1"); }catch(e){} /* looking at your own bill never counts as "Opened" */
  X.request = function(pre){
    pre = pre || {}; if(!approved()) return OX.toast("Your agency is still being checked. This opens once you are approved.", true);
    RQ = { v:"", billing:"one_time", title:"", ways:WAYS.map(function(w){ return w[0]; }), bill:!!pre.student, sid:pre.student || null, name:"", email:"", due:pre.student ? isoDay(7) : "", note:"", fee:false, auto:true };
    if(pre.student && C && C.by[pre.student]){ var s0 = C.by[pre.student]; RQ.name = OX.name(s0); RQ.email = s0.email || ""; }
    var F = flow(pre.student ? "Bill for " + (RQ.name.split(" ")[0] || "student") : "Request payment");
    var p = F.page(pre.student ? "Bill for " + (RQ.name.split(" ")[0] || "student") : "Request payment", amount() + '<div class="p3-am-o"><button type="button" class="p3-am-p" data-b aria-live="polite">One-time</button><span class="p3-am-p">USD</span></div>'
      + '<div class="p3-am-row"><div class="p3-am-q">' + [25, 50, 100].map(function(n){ return '<button type="button" data-q="' + n + '">$' + n + "</button>"; }).join("") + '</div><button type="button" class="p3-btn p3-blue p3-am-nx" tabindex="-1">Next</button></div>'
      + '<div class="p3-pad">' + ["1","2","3","4","5","6","7","8","9",".","0","del"].map(function(k){ return '<button type="button" data-k="' + k + '"' + (k === "del" ? ' aria-label="Delete"' : "") + ">" + (k === "del" ? SV.del : k) + "</button>"; }).join("") + "</div>", { cls:"p3-fw-key" });
    var am = p.querySelector(".p3-am"), row = p.querySelector(".p3-am-row"), nx = p.querySelector(".p3-am-nx");
    function draw(){ roll(am, RQ.v); var ok = Number(RQ.v || 0) >= 1; row.classList.toggle("on", ok); nx.tabIndex = ok ? 0 : -1; p.querySelectorAll("[data-q]").forEach(function(b){ b.tabIndex = ok ? -1 : 0; }); var b = p.querySelector("[data-b]"); b.textContent = RQ.billing === "monthly" ? "Every month" : "One-time"; }
    function key(k){ if(k === "del"){ if(!RQ.v) return; RQ.v = RQ.v.slice(0, -1); if(RQ.v === "0") RQ.v = ""; } else if(k === "."){ if(RQ.v.indexOf(".") > -1) return; RQ.v = (RQ.v || "0") + "."; } else { var n = (RQ.v === "0" ? "" : RQ.v) + k; if(/\.\d{3}$/.test(n) || (n === "0") || Number(n) > 2500){ if(Number(n) > 2500) OX.toast("One payment can be up to $2,500. Ask for the rest in a second bill."); am.classList.remove("shake"); void am.offsetWidth; am.classList.add("shake"); return cue("error"); } RQ.v = n; } cue("key"); draw(); }
    p.onclick = function(e){ var k = e.target.closest("[data-k]"), q = e.target.closest("[data-q]"), b = e.target.closest("[data-b]"); if(k) return key(k.getAttribute("data-k")); if(q){ RQ.v = q.getAttribute("data-q"); return draw(); } if(b){ RQ.billing = RQ.billing === "monthly" ? "one_time" : "monthly"; b.animate && !reduced() && b.animate([{ transform:"scale(.9)" }, { transform:"none" }], { duration:260, easing:"cubic-bezier(.22,1.6,.36,1)" }); return draw(); } };
    nx.onclick = function(){ if(Number(RQ.v || 0) >= 1) rqMore(F); };
    document.addEventListener("keydown", function kd(e){ if(!p.isConnected) return document.removeEventListener("keydown", kd); if(F.at() !== 1 || /input|textarea|select/i.test((e.target || {}).tagName || "") || e.metaKey || e.ctrlKey) return; if(/^[0-9.]$/.test(e.key)) key(e.key); else if(e.key === "Backspace") key("del"); else if(e.key === "Enter" && !(e.target.closest && e.target.closest("button"))) nx.click(); });
    draw();
  };
  function rqMore(F){
    var p = F.page("Request payment", '<div class="p3-am-sm">' + amount("sm") + (RQ.billing === "monthly" ? "<small>every month</small>" : "") + '</div><div class="p3-gr">'
      + '<label class="p3-rw">' + SV.tag + '<span>For</span><input aria-label="What is it for?" class="p3-rq-t" maxlength="80" enterkeyhint="done" autocomplete="off" placeholder="Application fee" value="' + E(RQ.title) + '"></label>'
      + '<button type="button" class="p3-rw" data-w="ways">' + SV.card + '<span>Ways to pay</span><em class="p3-rq-ws"></em>' + chev() + "</button>"
      + '<div class="p3-rw" data-w="bill">' + SV.bill + "<span>Make it a bill<small>For one person, sent by email</small></span>" + sw(RQ.bill, "bill", "Make it a bill") + '</div></div>'
      + '<div class="p3-ex"><div><div class="p3-gr">'
      + '<button type="button" class="p3-rw" data-w="who">' + I("user") + '<span>Who pays</span><em class="p3-rq-who"></em>' + chev() + "</button>"
      + '<div class="p3-rw p3-rw-d">' + SV.cal + '<span>Pay by</span><div class="p3-due">' + [["7", "1 week"], ["14", "2 weeks"], ["30", "1 month"], ["", "Any time"]].map(function(d){ return '<button type="button" data-d="' + d[0] + '">' + d[1] + "</button>"; }).join("") + '<label class="p3-due-p"><span>Pick a day</span><input type="date" min="' + isoDay(0) + '" max="' + isoDay(365) + '" aria-label="Pick a day"></label></div></div>'
      + '<label class="p3-rw p3-rw-n">' + SV.edit + '<textarea class="p3-rq-n" maxlength="300" rows="1" placeholder="Add a note (optional)">' + E(RQ.note) + '</textarea></label>'
      + '<div class="p3-rw" data-w="fee">' + SV.card + '<span>They pay the fee<small class="p3-rq-f"></small></span>' + sw(RQ.fee, "fee", "They pay the fee") + '</div><div class="p3-rw" data-w="auto">' + I("bell") + '<span>Remind them by itself<small>3, 7 and 14 days after the pay-by day</small></span>' + sw(RQ.auto, "auto", "Remind them by itself") + "</div></div></div></div>"
      + '<div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full p3-rq-ok"></button></div>', { cls:"p3-fw-more" });
    roll(p.querySelector(".p3-am"), RQ.v, true);
    var ex = p.querySelector(".p3-ex"), ok = p.querySelector(".p3-rq-ok");
    function draw(){
      var n = RQ.ways.length; p.querySelector(".p3-rq-ws").textContent = n === WAYS.length ? "All" : n === 1 ? WAYS.filter(function(w){ return w[0] === RQ.ways[0]; })[0][2] : n + " of " + WAYS.length;
      var w = p.querySelector(".p3-rq-who"); w.textContent = RQ.name || "Choose"; w.classList.toggle("ask", !RQ.name);
      p.querySelector(".p3-rq-f").textContent = RQ.fee ? "They pay " + usd2(Math.round(Number(RQ.v) * 105) / 100) + " in total" : "Adds 5% for processing";
      ex.classList.toggle("on", RQ.bill); ex.inert = !RQ.bill; var pick = true; p.querySelectorAll("[data-d]").forEach(function(b){ var d = b.getAttribute("data-d"), on = d ? RQ.due === isoDay(+d) : !RQ.due; if(on) pick = false; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      var dp = p.querySelector(".p3-due-p"); dp.classList.toggle("on", pick); dp.querySelector("span").textContent = pick ? dayWord(RQ.due) : "Pick a day";
      ok.innerHTML = "<span>" + (RQ.bill ? "Send bill" + (RQ.name ? " to " + E(RQ.name.split(" ")[0]) : "") : "Create payment link") + "</span>";
    }
    p.__show = draw; draw();
    p.querySelector(".p3-rq-t").oninput = function(){ RQ.title = this.value; }; p.querySelector(".p3-rq-t").onkeydown = function(e){ if(e.key === "Enter"){ e.preventDefault(); this.blur(); } };
    var ta = p.querySelector(".p3-rq-n"); ta.oninput = function(){ RQ.note = this.value; this.style.height = "auto"; this.style.height = this.scrollHeight + "px"; };
    p.querySelector("input[type=date]").onchange = function(){ if(this.value){ RQ.due = this.value; draw(); } };
    p.onclick = function(e){
      var s = e.target.closest("[data-sw]"), d = e.target.closest("[data-d]"), w = e.target.closest("[data-w]");
      if(d){ RQ.due = d.getAttribute("data-d") ? isoDay(+d.getAttribute("data-d")) : ""; return draw(); }
      if(w && w.getAttribute("data-w") === "bill"){ RQ.bill = !RQ.bill; if(RQ.bill && !RQ.due) RQ.due = isoDay(7); flip(p.querySelector("[data-sw]"), RQ.bill); if(s) cue("tick"); draw(); if(RQ.bill) setTimeout(function(){ try{ ex.scrollIntoView({ block:"nearest", behavior:"smooth" }); }catch(_){} }, 300); return; }
      if(w && /^(fee|auto)$/.test(w.getAttribute("data-w"))){ var fk = w.getAttribute("data-w"); RQ[fk] = !RQ[fk]; flip(w.querySelector("[data-sw]"), RQ[fk]); cue("tick"); return draw(); }
      if(w && w.getAttribute("data-w") === "ways") return rqWays(F);
      if(w && w.getAttribute("data-w") === "who") return rqWho(F);
    };
    ok.onclick = async function(){
      if(RQ.bill && !RQ.name) return rqWho(F);
      busy(ok, true, RQ.bill ? "Sending\u2026" : "Creating\u2026");
      var d = await setup({ action:"request", amount:Number(RQ.v), billing:RQ.billing, title:RQ.title.trim(), methods:RQ.ways, pay_fee:RQ.bill && RQ.fee || undefined, auto_remind:RQ.bill && RQ.auto || undefined, bill:RQ.bill ? { student_id:RQ.sid || undefined, name:RQ.name, email:RQ.email, due:RQ.due || undefined, note:RQ.note.trim() } : undefined });
      if(!d.ok){ busy(ok, false); return OX.toast(d.error || "That couldn\u2019t be made. Try again.", true); }
      BL = null; rqEnd(F, d); linksCard();
    };
  }
  function rqWays(F){
    var p = F.page("Ways to pay", '<div class="p3-gr">' + WAYS.map(function(w){ return '<div class="p3-rw p3-rw-2" data-way="' + w[0] + '">' + (w[1] || I("phone")) + "<span>" + w[2] + "<small>" + w[3] + "</small></span>" + sw(RQ.ways.indexOf(w[0]) > -1, w[0], w[2]) + "</div>"; }).join("") + '</div><p class="p3-hint">Each person only sees the ones that work in their country.</p>');
    p.onclick = function(e){ var w = e.target.closest("[data-way]"); if(!w) return; var k = w.getAttribute("data-way"), i = RQ.ways.indexOf(k); if(i > -1 && RQ.ways.length === 1) return OX.toast("Leave at least one way to pay on.", true); if(i > -1) RQ.ways.splice(i, 1); else RQ.ways = WAYS.map(function(x){ return x[0]; }).filter(function(x){ return x === k || RQ.ways.indexOf(x) > -1; }); flip(w.querySelector("[data-sw]"), i < 0); if(!e.target.closest("[data-sw]")) cue("tick"); };
  }
  function rqWho(F){
    var list = (C && C.students || []).filter(function(s){ return s.email; });
    var p = F.page("Who pays", '<div class="p3-gr p3-who-n"><label class="p3-rw">' + I("user") + '<input class="p3-wn" maxlength="60" autocomplete="off" placeholder="Name" value="' + E(RQ.sid ? "" : RQ.name) + '"></label><label class="p3-rw">' + '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 7.5 7.5 6 7.5-6"/></svg>' + '<input class="p3-we" type="email" inputmode="email" autocomplete="off" autocapitalize="none" maxlength="120" placeholder="Email" value="' + E(RQ.sid ? "" : RQ.email) + '"></label></div>'
      + '<div class="p3-who-b" hidden><h4 class="p3-hd">Billed before</h4><div class="p3-chips" data-noswipe></div></div>'
      + (list.length ? '<h4 class="p3-hd">Your students</h4>' + (list.length > 6 ? '<div class="p3-search p3-who-q">' + I("search") + '<input type="search" placeholder="Search your students"></div>' : "") + '<div class="p3-gr p3-who-l"></div>' : "") + '<div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full p3-who-ok"><span>Done</span></button></div>');
    function draw(q){ var b = p.querySelector(".p3-who-l"); if(!b) return; b.innerHTML = list.filter(function(s){ return !q || (OX.name(s) + " " + s.email).toLowerCase().indexOf(q) > -1; }).slice(0, 60).map(function(s){ return '<button type="button" class="p3-rw p3-rw-2" data-s="' + E(s.id) + '">' + face(s) + "<span>" + E(OX.name(s) || s.email) + "<small>" + E(s.email) + "</small></span>" + (RQ.sid === s.id ? I("check", "p3-tk") : "") + "</button>"; }).join("") || '<p class="p3-hint">Nobody with that name.</p>'; }
    draw(""); var q = p.querySelector(".p3-who-q input"); if(q) q.oninput = function(){ draw(this.value.trim().toLowerCase()); };
    p.addEventListener("click", function(e){ var b = e.target.closest("[data-s]"); if(!b) return; var s = C.by[b.getAttribute("data-s")]; RQ.sid = s.id; RQ.name = OX.name(s) || s.email; RQ.email = s.email; F.back(); });
    bills().then(function(l){ var seen = {}, L = []; l.forEach(function(x){ if(x.kind !== "bill" || !x.to_email || x.to_profile && C && C.by[x.to_profile]) return; var k = x.to_email; if(seen[k]) return void seen[k].n++; seen[k] = { n:1, m:k, t:x.to_name }; L.push(seen[k]); }); if(!L.length || !p.isConnected) return; L = L.sort(function(a, b){ return b.n - a.n; }).slice(0, 8); var h = p.querySelector(".p3-who-b"); h.hidden = false; h.querySelector(".p3-chips").innerHTML = L.map(function(x, i){ return '<button type="button" data-was="' + i + '">' + E(x.t) + "</button>"; }).join(""); h.onclick = function(e){ var b = e.target.closest("[data-was]"); if(!b) return; var x = L[+b.getAttribute("data-was")]; cue("tick"); RQ.sid = null; RQ.name = x.t; RQ.email = x.m; F.back(); }; }, function(){});
    p.querySelector(".p3-who-ok").onclick = function(){ var n = p.querySelector(".p3-wn").value.trim(), m = p.querySelector(".p3-we").value.trim().toLowerCase(); if(!n && !m && RQ.sid) return F.back();
      var bad = !n ? ".p3-wn" : !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(m) ? ".p3-we" : ""; if(bad){ var i = p.querySelector(bad), r = i.closest(".p3-rw"); r.classList.remove("shake"); void r.offsetWidth; r.classList.add("shake"); i.focus(); return cue("error"); }
      RQ.sid = null; RQ.name = n; RQ.email = m; F.back(); };
  }
  var PAIDTICK = '<svg class="p3-gtk" viewBox="0 0 96 96" aria-hidden="true"><circle class="rg" cx="48" cy="48" r="44"/><circle cx="48" cy="48" r="44"/><path d="m30 49.5 12.5 12.5L67 36"/></svg>';
  function rqEnd(F, d){
    if(d.kind !== "bill"){ var q = F.page("Payment link", '<div class="p3-rq p3-rq-end"></div>', { end:1 }); return rqDone(q.firstChild, d); }
    var p = F.page("", '<div class="p3-end">' + (d.mailed ? PAIDTICK : '<span class="p3-end-w">' + I("clock") + "</span>") + "<h2>" + (d.mailed ? "Bill sent" : "Bill ready") + "</h2><p>" + (d.mailed ? E(usd(d.amount)) + " to " + E(d.to) + ". You will know when it is opened and when it is paid." : "The email to " + E(d.to) + " didn\u2019t go. Send them the link yourself.") + "</p>" + acts(d) + '<div class="p3-fw-ft"><button type="button" class="p3-btn p3-blue full"><span>Done</span></button><button type="button" class="p3-btn soft full" data-see><span>See this bill</span></button></div></div>', { end:1 });
    cue(d.mailed ? "send" : "notify"); p.querySelector(".p3-blue").onclick = function(){ OX.closeSheet(); }; p.querySelector("[data-see]").onclick = function(){ OX.closeSheet(true); setTimeout(function(){ X.bill(d.code); }, 260); };
  }
  function acts(d){ var t = d.kind === "bill" ? (d.title + ": " + usd(d.amount) + ". Pay here: " + d.url) : (d.title + " \u2014 " + usd(d.amount) + ": " + d.url), s = d.to_profile && C && C.by[d.to_profile], ph = s && String(s.whatsapp || s.phone || "").replace(/\D/g, "");
    return '<div class="p3-rq-acts"><button type="button" onclick="OXP3.copy(\'' + J(d.url) + '\')">' + I("copy") + '<small>Copy link</small></button><button type="button" onclick="OXP3.shareUrl(\'' + J(d.url) + "','" + J(d.title) + '\')">' + SV.link + '<small>Share</small></button><a target="_blank" rel="noopener" href="https://wa.me/' + (ph && ph.length > 8 ? ph : "") + "?text=" + encodeURIComponent(t) + '">' + I("wa") + "<small>WhatsApp</small></a></div>"; }

  /* ---------- the list: every bill and link, what state it is in, and what to do about it ---------- */
  async function bills(force){ if(BL && !force && Date.now() - BL.at < 20000) return BL.l; var d = await setup({ action:"links" }); if(!d.links) throw new Error(d.error || ""); BL = { at:Date.now(), l:d.links }; return BL.l; }
  function bst(l){
    if(l.kind !== "bill") return l.disabled_at ? ["Closed", "grey", "off"] : l.payments ? [l.payments + " paid", "green", "paid"] : ["Active", "blue", "wait"];
    if(l.refunded && l.refunded >= l.amount) return ["Refunded", "grey", "off"]; if(l.paid_at) return ["Paid", "green", "paid"]; if(l.disabled_at) return ["Cancelled", "grey", "off"];
    if(l.due_on && l.due_on < isoDay(0)) return ["Overdue", "red", "late"]; if(l.opened_at) return ["Opened", "blue", "wait"]; return l.sent_at ? ["Sent", "amber", "wait"] : ["Not emailed", "amber", "wait"];
  }
  function bRow(l){ var s = bst(l), sub = l.kind === "bill" ? [l.title, l.paid_at ? "paid " + dayWord(l.paid_at) : l.disabled_at ? "" : l.due_on ? "pay by " + dayWord(l.due_on) : ""] : ["Payment link", OX.ago(l.created_at)];
    return '<button type="button" class="p3-li p3-bl" onclick="OXP3.bill(\'' + J(l.code) + '\')">' + (l.kind === "bill" ? OX.face(l.to_name || "?", (C && C.by[l.to_profile] || {}).photo_path || null, null, null, l.to_email || l.code) : '<span class="p3-ic">' + SV.link + "</span>") + "<span><b>" + E(l.kind === "bill" ? l.to_name : l.title) + "</b><small>" + E(sub.filter(Boolean).join(" \u00b7 ")) + '</small></span><span class="p3-row-r p3-bl-r"><b>' + E(usd(l.amount)) + (l.billing === "monthly" ? "<i>/mo</i>" : "") + "</b>" + pill(s[0], s[1]) + "</span></button>"; }
  async function linksCard(){
    var c = document.getElementById("p3-w-links"); if(!c) return;
    try{ var l = await bills(true); if(!c.isConnected) return; c.hidden = false;
      c.querySelector("#p3-w-ll").innerHTML = l.length ? l.filter(function(x){ return !x.disabled_at || x.paid_at; }).concat(l.filter(function(x){ return x.disabled_at && !x.paid_at; })).slice(0, 5).map(bRow).join("") + (l.length > 5 ? '<button type="button" class="p3-more" onclick="OXP3.bills()">See all ' + l.length + "</button>" : "") : '<div class="p3-bl-0">' + SV.bill + '<span><b>Bill a student in seconds</b><small>They get an email from you and pay on a myORBUNI page. You see when it is opened and paid.</small></span></div><button type="button" class="p3-btn p3-blue full" onclick="OXP3.request()"><span>Request a payment</span></button>';
    }catch(e){ c.hidden = true; }
  }
  X.bills = async function(){
    var c = OX.push("Bills and links", '<div class="p3-pg"><div class="p3-card p3-wload"><span class="p3-spin"></span><div><b>Loading</b></div></div></div>'); if(!c) return; c.classList.add("p3-push");
    var f = "all", l; try{ l = await bills(); }catch(e){ c.innerHTML = '<div class="p3-pg"><div class="p3-card p3-calm">' + SV.bill + "<b>Your bills didn\u2019t load</b><small>" + E(e.message || "Try again in a minute.") + "</small></div></div>"; return; }
    function draw(){
      l = (BL && BL.l) || l; var is = function(x, k){ var s = bst(x)[2]; return k === "all" || s === k || (k === "wait" && s === "late"); }, sum = function(k, g){ return l.filter(function(x){ return x.kind === "bill" && is(x, k); }).reduce(function(n, x){ return n + Number(g(x)); }, 0); };
      var FL = [["all", "All"], ["wait", "Waiting"], ["late", "Overdue"], ["paid", "Paid"]], rows = l.filter(function(x){ return is(x, f); });
      c.innerHTML = '<div class="p3-pg p3-bls"><div class="p3-bl-t"><div class="p3-card"><small>Waiting</small><b>' + E(usd(sum("wait", function(x){ return x.amount; }))) + '</b></div><div class="p3-card"><small>Received</small><b>' + E(usd(l.reduce(function(n, x){ return n + Number(x.received || 0); }, 0))) + '</b></div></div><div class="p3-chips" data-noswipe>' + FL.map(function(x){ return '<button type="button" data-f="' + x[0] + '"' + (f === x[0] ? ' class="on"' : "") + ">" + x[1] + " <em>" + l.filter(function(y){ return is(y, x[0]); }).length + "</em></button>"; }).join("") + '</div><section class="p3-card">' + (rows.length ? rows.map(bRow).join("") : '<div class="p3-calm">' + SV.bill + "<b>Nothing here</b><small>" + (l.length ? "Try another filter." : "Your bills and payment links will show here.") + "</small></div>") + '</section><button type="button" class="p3-btn p3-blue full" onclick="OXP3.request()">' + I("plus") + "<span>New request</span></button></div>";
    }
    draw(); c.addEventListener("click", function(e){ var b = e.target.closest("[data-f]"); if(b){ f = b.getAttribute("data-f"); draw(); } }); c.__draw = draw; X._bl = c;
  };
  function blFresh(n){ if(BL && n) BL.l = BL.l.map(function(x){ return x.code === n.code ? n : x; }); if(X._bl && X._bl.isConnected) X._bl.__draw(); var w = document.querySelector("#p3-w-ll"); if(w && BL && n){ var o = w.querySelector('[onclick*="' + n.code + '"]'); if(o){ var t = document.createElement("div"); t.innerHTML = bRow(n); o.replaceWith(t.firstChild); } } }
  X.bill = async function(code){
    var l = BL && BL.l.filter(function(x){ return x.code === code; })[0];
    OX.sheet('<div class="p3-bd"><div class="p3-wload"><span class="p3-spin"></span><div><b>Opening</b></div></div></div>', { title:l && l.kind !== "bill" ? "Payment link" : "Bill" });
    var el = [].slice.call(document.querySelectorAll(".p3-bd")).pop(); try{ await load(); }catch(e){}
    if(l) draw(l);
    var d = await setup({ action:"bill_act", code:code, do:"check" }); if(!el.isConnected) return; if(d.link){ var was = l && l.paid_at; l = d.link; draw(l); blFresh(l); if(!was && l.paid_at && BL) cue("money"); } else if(!l) el.innerHTML = '<div class="p3-calm">' + SV.bill + "<b>That didn\u2019t open</b><small>" + E(d.error || "Try again in a minute.") + "</small></div>";
    function draw(l){
      var s = bst(l), bill = l.kind === "bill", open = !l.disabled_at && !(bill && l.paid_at), step = function(on, t, w){ return '<li class="' + (on ? "on" : "") + '"><i>' + (on ? I("check") : "") + "</i><b>" + t + "</b><small>" + (w || "") + "</small></li>"; }, tm = function(x){ return x ? E(OX.ago(x)) : ""; };
      var info = []; if(bill){ info.push(["To", E(l.to_name) + "<small>" + E(l.to_email) + "</small>"]); if(l.due_on) info.push(["Pay by", E(dayWord(l.due_on, true))]); if(l.bill_no) info.push(["Bill number", String(l.bill_no).padStart(4, "0")]); } else info.push(["Payments", String(l.payments)]); if(l.received) info.push(["Received", E(usd(l.received))]); if(Number(l.buyer_fee)) info.push(["Fee they pay", E(usd2(l.buyer_fee))]); if(open && bill) info.push(["Reminders", l.auto_remind ? "By itself" + (l.reminders ? ", " + l.reminders + " sent" : "") : "Only when you send one"]);
      info.push(["Ways to pay", l.methods ? E(WAYS.filter(function(w){ return l.methods.indexOf(w[0]) > -1; }).map(function(w){ return w[2]; }).join(", ")) : "All"]);
      el.innerHTML = '<div class="p3-bd-h"><small>' + E(l.title) + "</small><b>" + E(usd(l.amount)) + (l.billing === "monthly" ? "<i> a month</i>" : "") + "</b>" + pill(s[0], s[1]) + "</div>"
        + (bill && !l.disabled_at ? '<ol class="p3-tl3">' + step(l.sent_at, l.sent_at ? "Sent" : "Not emailed", l.sent_at ? tm(l.sent_at) : "Share the link") + step(l.opened_at, "Opened", l.opened_at ? tm(l.opened_at) : "Not yet") + step(l.paid_at, "Paid", l.paid_at ? tm(l.paid_at) : "Not yet") + "</ol>" : "")
        + (open ? acts(l) : "") + '<div class="p3-gr p3-inf">' + info.map(function(x){ return '<div class="p3-rw"><span>' + x[0] + "</span><em>" + x[1] + "</em></div>"; }).join("") + "</div>" + (l.note ? '<p class="p3-hint p3-bd-n">' + E(l.note) + "</p>" : "") + '<div class="p3-rcs"></div>'
        + (open ? '<div class="p3-fw-ft">' + (bill ? '<button type="button" class="p3-btn p3-blue full" data-a="remind">' + I("bell") + "<span>Send a reminder</span></button>" : "") + (bill ? '<button type="button" class="p3-btn soft full" data-a="auto"><span>' + (l.auto_remind ? "Stop the automatic reminders" : "Remind them by itself") + "</span></button>" : "") + '<button type="button" class="p3-btn soft full p3-redtx" data-a="cancel"><span>' + (bill ? "Cancel this bill" : "Close this link") + "</span></button></div>" : "");
      if(l.payments) sb().from("pay_sales").select("payment_id,amount,refunded,paid_at").eq("code", l.code).order("paid_at", { ascending:false }).limit(30).then(function(r){ var h = el.querySelector(".p3-rcs"), R = r.data || []; if(!h || !R.length) return;
        h.innerHTML = R.map(function(x, i){ return '<button type="button" class="p3-btn soft full" data-rc="' + i + '">' + SV.bill + "<span>" + (R.length > 1 ? "Receipt, " + E(dayWord(x.paid_at)) + ", " + E(usd2(x.amount)) : "Get the receipt") + "</span></button>"; }).join("");
        h.onclick = function(e){ var b = e.target.closest("[data-rc]"); if(!b) return; var x = R[+b.getAttribute("data-rc")], back = Number(x.refunded) || 0; orbSlip({ status:back >= Number(x.amount) ? "Sent back" : "Paid", due:back >= Number(x.amount), amount:usd2(x.amount - back), sub:"Paid on " + longDay(x.paid_at), lines:[[l.title, usd2(x.amount)]].concat(back ? [["Sent back", "\u2212" + usd2(back)]] : []), total:["Total", usd2(x.amount - back)], facts:[["Paid to", agencyName()], ["Billed to", bill ? l.to_name : ""], ["Email", bill ? l.to_email : ""], ["Bill number", l.bill_no ? String(l.bill_no).padStart(4, "0") : ""]], ref:String(x.payment_id).slice(-10).toUpperCase(), note:"Paid through myORBUNI for " + agencyName() + "." }); }; }, function(){});
      el.querySelectorAll("[data-a]").forEach(function(b){ b.onclick = async function(){ var a = b.getAttribute("data-a");
        if(a === "cancel" && !b.dataset.sure){ b.dataset.sure = "1"; b.firstChild.textContent = bill ? "Tap again to cancel it" : "Tap again to close it"; setTimeout(function(){ if(b.isConnected && b.dataset.sure && !b.disabled){ delete b.dataset.sure; b.firstChild.textContent = bill ? "Cancel this bill" : "Close this link"; } }, 3500); return; }
        busy(b, true, a === "remind" ? "Sending\u2026" : "One moment\u2026"); var r = await setup({ action:"bill_act", code:l.code, do:a, on:a === "auto" ? !l.auto_remind : undefined }); if(r.link){ l = r.link; draw(l); blFresh(l); } if(!r.ok){ if(b.isConnected) busy(b, false); return OX.toast(r.error || "That didn\u2019t work. Try again.", true); }
        OX.toast(a === "auto" ? (l.auto_remind ? "Reminders go by themselves now" : "Automatic reminders are off") : a === "remind" ? "Reminder sent" : bill ? "Bill cancelled" : "Link closed"); }; });
    }
  };

  /* ---------- Money report: in above the line, out below it, the line is what was left; tap a month, tap a row ---------- */
  var RP = { range:"6M" };
  X.report = async function(){
    var c = OX.push("Money report", ""); if(!c) return; c.classList.add("p3-push"); var D = null, sel = -1, pick = null, more = {};
    c.innerHTML = '<div class="p3-pg p3-rp"><div class="p3-rp-h" aria-live="polite"></div><section class="p3-card p3-rp-c"><div class="p3-rp-g"></div><div class="p3-rp-k"><span><i class="in"></i>In</span><span><i class="out"></i>Out</span><span><i class="net"></i>What was left</span><button type="button" class="p3-rp-st p3-rp-sk">' + SV.down + 'Download statements and activity</button></div></section><div class="p3-seg p3-rp-s" role="tablist" data-noswipe>' + [["1M", "1M"], ["6M", "6M"], ["1Y", "1Y"], ["ALL", "All"]].map(function(r){ return '<button type="button" role="tab" data-r="' + r[0] + '">' + r[1] + "</button>"; }).join("") + '</div><div class="p3-rp-b"></div></div>';
    var g = c.querySelector(".p3-rp-g"), hd = c.querySelector(".p3-rp-h"), bd = c.querySelector(".p3-rp-b");
    function when(b, long){ return new Date(b.d + "T12:00:00Z").toLocaleDateString(undefined, D.by === "day" ? { day:"numeric", month:"short" } : long ? { month:"long", year:"numeric" } : { month:"short" }); }
    function vals(b){ if(!pick) return [b.in, b.out]; var v = (b.c || {})[pick.dir + pick.k] || 0; return pick.dir === "in" ? [v, 0] : [0, v]; }
    function sign(n){ return (n > 0 ? "+" : n < 0 ? "\u2212" : "") + usd(Math.abs(Math.round(n * 100) / 100)); }
    function head(){ var i = sel > -1 ? vals(D.bars[sel]) : D.bars.reduce(function(a, b){ var v = vals(b); return [a[0] + v[0], a[1] + v[1]]; }, [0, 0]), t = pick ? pick.name + (pick.dir === "in" ? " in" : " out") : "Money left after everything out", n = i[0] - i[1]; hd.innerHTML = "<small>" + E(t) + (sel > -1 ? " \u00b7 " + E(when(D.bars[sel], true)) : "") + '</small><b>' + E(sign(n)) + "</b>" + (pick || sel > -1 ? '<button type="button" class="p3-lnk" data-all>Show everything</button>' : ""); }
    function chart(anim){
      var W = Math.max(280, g.clientWidth || 340), HH = 210, B = D.bars, n = B.length, up = 0, dn = 0; B.forEach(function(b){ var v = vals(b); up = Math.max(up, v[0]); dn = Math.max(dn, v[1]); }); if(!(up + dn)){ up = 1; dn = .35; }
      var top = 12, H2 = HH - 34, k = (H2 - top) / (up + dn), y0 = top + up * k, st = W / n, bw = Math.max(3, Math.min(st - 2, n > 14 ? st * .74 : Math.min(46, st * .62))), rd = Math.min(4, bw / 2), s = "", pts = [], every = Math.ceil(n / (W < 400 ? 6 : 10));
      B.forEach(function(b, i){ var v = vals(b), x = i * st + (st - bw) / 2, h1 = v[0] * k, h2 = v[1] * k, off = sel > -1 && sel !== i ? ' class="dim"' : ""; s += "<g" + off + ">";
        if(h1 > .5){ var r = Math.min(rd, h1); s += '<path class="in" style="--i:' + i + '" d="M' + x + " " + (y0 - 1) + "V" + (y0 - h1 + r) + "q0 " + -r + " " + r + " " + -r + "H" + (x + bw - r) + "q" + r + " 0 " + r + " " + r + "V" + (y0 - 1) + 'z"/>'; }
        if(h2 > .5){ var q = Math.min(rd, h2); s += '<path class="out" style="--i:' + i + '" d="M' + x + " " + (y0 + 1) + "V" + (y0 + h2 - q) + "q0 " + q + " " + q + " " + q + "H" + (x + bw - q) + "q" + q + " 0 " + q + " " + -q + "V" + (y0 + 1) + 'z"/>'; }
        s += "</g>"; pts.push([i * st + st / 2, y0 - (v[0] - v[1]) * k]); if(i % every === 0 || i === n - 1 && (n - 1) % every > every / 2) s += '<text x="' + Math.min(W - 16, Math.max(16, i * st + st / 2)) + '" y="' + (HH - 6) + '">' + E(when(b)) + "</text>"; });
      if(!pick && n <= 14) s += '<polyline class="net" points="' + pts.map(function(p){ return p.join(","); }).join(" ") + '"/>' + pts.map(function(p){ return '<circle class="net" cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>'; }).join("");
      g.innerHTML = '<svg class="' + (anim && !reduced() ? "go" : "") + '" viewBox="0 0 ' + W + " " + HH + '" width="100%" height="' + HH + '" role="group" aria-label="Money in and out"><line class="base" x1="0" x2="' + W + '" y1="' + y0 + '" y2="' + y0 + '"/>' + s + B.map(function(b, i){ var v = vals(b); return '<rect class="hit" data-i="' + i + '" x="' + i * st + '" y="0" width="' + st + '" height="' + HH + '" tabindex="0" role="button" aria-label="' + E(when(b, true)) + ": in " + usd(v[0]) + ", out " + usd(v[1]) + '"/>'; }).join("") + "</svg>";
      var sv = g.querySelector("svg"); sv.style.setProperty("--y0", y0 + "px"); if(anim) setTimeout(function(){ sv.classList.remove("go"); }, 1400); /* finished bars are plain drawings again: some browsers lose one that stays animated */
    }
    function table(dir, t){ var l = D.cats.filter(function(x){ return x.dir === dir; }), sum = D[dir], m = Math.max.apply(null, l.map(function(x){ return x.amount; }).concat(1)); return '<section class="p3-card p3-rp-t"><header><h2>' + t + "</h2><b>" + E((dir === "in" ? "+" : "\u2212") + usd(sum)) + "</b></header>" + (l.length ? l.map(function(x){ var on = pick && pick.k === x.k && pick.dir === dir, mk = dir + x.k; return '<button type="button" class="p3-rp-r' + (on ? " on" : "") + '" data-c="' + mk + '" aria-expanded="' + !!on + '"><span>' + E(x.name) + '</span><small>' + Math.round(x.amount / sum * 100) + '%</small><i><u class="' + dir + '" style="width:' + Math.max(3, x.amount / m * 100) + '%"></u></i><b>' + E(usd(x.amount)) + "</b></button>" + (on && more[mk] ? '<div class="p3-rp-m">' + (more[mk] === 1 ? '<span class="p3-spin"></span>' : more[mk].length ? more[mk].map(function(y){ return "<p><span>" + E(y.name) + "</span><b>" + E(usd(y.amount)) + "</b></p>"; }).join("") : "<p><span>Nothing more to show.</span></p>") + "</div>" : ""); }).join("") : '<p class="p3-hint">Nothing ' + (dir === "in" ? "came in" : "went out") + " in this time.</p>") + "</section>"; }
    function body(){ bd.innerHTML = '<div class="p3-rp-2">' + table("in", "Money in") + table("out", "Money out") + '</div><section class="p3-card p3-inf"><div class="p3-rw"><span>At the start</span><em>' + E(usd(D.start)) + '</em></div><div class="p3-rw"><span>Now</span><em>' + E(usd(D.end)) + '</em></div></section><div class="p3-rp-f"><button type="button" class="p3-btn p3-blue full p3-rp-su" onclick="OXP3.summary()">' + SV.bill + '<span>Balance summary</span></button><button type="button" class="p3-btn soft full p3-rp-st">' + SV.bill + '<span>Statements and activity</span></button><button type="button" class="p3-btn soft full p3-rp-d">' + SV.down + "<span>Download this report</span></button></div>"; }
    async function go(r){ RP.range = r; sel = -1; pick = null; more = {}; c.querySelectorAll("[data-r]").forEach(function(b){ var on = b.getAttribute("data-r") === r; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
      if(!D){ hd.innerHTML = "<small>Reading your wallet</small><b>&nbsp;</b>"; g.innerHTML = '<div class="p3-rp-w"><span class="p3-spin"></span></div>'; } else g.classList.add("wait");
      var d = await setup({ action:"report", range:r }); if(!c.isConnected || RP.range !== r) return; g.classList.remove("wait"); if(d.ok && !Array.isArray(d.bars)) d = { ok:false }; if(!d.ok){ if(D) return OX.toast(d.error, true); hd.innerHTML = ""; c.querySelector(".p3-rp-k").hidden = true; g.innerHTML = '<div class="p3-calm">' + I("chart") + "<b>The report didn\u2019t open</b><small>" + E(d.error || "Try again in a minute.") + '</small><button type="button" class="p3-btn soft" data-again><span>Try again</span></button></div>'; return; }
      c.querySelector(".p3-rp-k").hidden = false; D = d; head(); chart(true); body(); }
    c.addEventListener("click", async function(e){ var r = e.target.closest("[data-r]"), h = e.target.closest("[data-i]"), k = e.target.closest("[data-c]");
      if(r) return go(r.getAttribute("data-r")); if(e.target.closest("[data-again]")) return go(RP.range); if(e.target.closest("[data-all]")){ sel = -1; pick = null; head(); chart(); return body(); }
      if(h){ var i = +h.getAttribute("data-i"); sel = sel === i ? -1 : i; cue("tick"); head(); return chart(); }
      if(k){ var mk = k.getAttribute("data-c"), x = D.cats.filter(function(y){ return y.dir + y.k === mk; })[0]; pick = pick && pick.dir + pick.k === mk ? null : x; sel = -1; head(); chart(true); if(pick && !more[mk] && /^(payments|refunds|transfers|withdrawals|disputes)$/.test(x.k)){ more[mk] = 1; body(); var m = await setup({ action:"report_more", bucket:x.k, dir:x.dir, from:D.from, to:D.to }); more[mk] = m.items || []; if(!c.isConnected) return; } return body(); }
      if(e.target.closest(".p3-rp-st")){ cue("tick"); return X.statements(D.since); }
      var dl = e.target.closest(".p3-rp-d"); if(dl){ await plan(); if(PLAN.lvl < 2) return X.upsell("Statements"); var q = function(v){ v = String(v); if(/^[=+\-@]/.test(v) && isNaN(Number(v))) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, csv = [["Period", "Money in", "Money out", "Left"]].concat(D.bars.map(function(b){ return [b.d, b.in, b.out, Math.round((b.in - b.out) * 100) / 100]; }), [[], ["Kind", "Direction", "Amount (USD)"]], D.cats.map(function(y){ return [y.name, y.dir === "in" ? "In" : "Out", y.amount]; })).map(function(z){ return z.map(q).join(","); }).join("\n"), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type:"text/csv" })); a.download = "myorbuni-money-report-" + isoDay(0) + ".csv"; a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000); OX.toast("Report downloaded"); } });
    g.addEventListener("keydown", function(e){ if((e.key === "Enter" || e.key === " ") && e.target.closest("[data-i]")){ e.preventDefault(); var i = +e.target.getAttribute("data-i"); sel = sel === i ? -1 : i; head(); chart(); var b = g.querySelector('[data-i="' + i + '"]'); b && b.focus(); } });
    if(window.matchMedia && matchMedia("(hover:hover)").matches){ g.addEventListener("mousemove", function(e){ var h = e.target.closest && e.target.closest("[data-i]"), t = g.querySelector(".p3-rp-x"); if(!h || !D){ t && t.remove(); return; } var b = D.bars[+h.getAttribute("data-i")], v = vals(b); if(!t){ t = document.createElement("div"); t.className = "p3-rp-x"; g.appendChild(t); } t.innerHTML = "<b>" + E(when(b, true)) + "</b><span>In " + E(usd(v[0])) + "</span><span>Out " + E(usd(v[1])) + "</span>"; var r = g.getBoundingClientRect(); t.style.left = Math.min(r.width - 130, Math.max(4, e.clientX - r.left + 12)) + "px"; }); g.addEventListener("mouseleave", function(){ var t = g.querySelector(".p3-rp-x"); t && t.remove(); }); }
    var rz; window.addEventListener("resize", function f(){ if(!c.isConnected) return window.removeEventListener("resize", f); clearTimeout(rz); rz = setTimeout(function(){ D && chart(); }, 160); });
    go(RP.range);
  };
  function qrLib(){ return new Promise(function(ok, no){ if(window.qrcode) return ok(window.qrcode); var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js"; s.onload = function(){ window.qrcode ? ok(window.qrcode) : no(); }; s.onerror = no; document.head.appendChild(s); }); }
  async function rqDone(el, d){
    el.innerHTML = '<div class="p3-rq-done"><small>' + E(d.title) + '</small><b>' + E(money(d.amount)) + (d.billing === "monthly" ? " a month" : " one-time") + '</b><div class="p3-qr" id="p3-qr"><span class="p3-spin"></span></div>'
      + '<code>' + E(String(d.url).replace("https://", "")) + '</code><div class="p3-rq-acts"><button onclick="OXP3.copy(\'' + J(d.url) + '\')">' + I("copy") + '<small>Copy link</small></button><button onclick="OXP3.shareUrl(\'' + J(d.url) + "','" + J(d.title) + '\')">' + I("send") + '<small>Share link</small></button><a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(d.title + " \u2014 " + money(d.amount) + ": " + d.url) + '">' + I("wa") + "<small>WhatsApp</small></a></div></div>";
    try{ orbTap("success"); }catch(e){}
    try{ var Q = await qrLib(), qr = Q(0, "M"); qr.addData(d.url); qr.make(); el.querySelector("#p3-qr").innerHTML = qr.createSvgTag({ cellSize:5, margin:2, scalable:true }); }catch(e){ el.querySelector("#p3-qr").innerHTML = '<small class="p3-dim">QR code didn\u2019t load</small>'; }
  }
  X.shareUrl = function(u, t){ if(navigator.share) navigator.share({ title:t || "Payment", url:u }).catch(function(){}); else X.copy(u); };
  /* identity check in a sheet (Whop's own KYC screen) */
  X.verify = async function(){
    var W; try{ W = await whopLib(); }catch(e){ return OX.toast("The identity check didn’t load", true); }
    var sh = OX.sheet('<div id="p3-kyc" class="p3-wslot tall"><div class="p3-wload"><span class="p3-spin"></span><div><b>Opening the identity check</b><small>Have your passport or ID ready.</small></div></div></div>', { title:"Verify your identity" });
    try{ WL.v = W({ appearance:theme() }).verifications.create({ accountId:WL.acc, appearance:theme(), getToken:function(){ return walletToken().then(function(x){ return x.token; }); } });
      WL.v.create("kyc", { onCompleted:function(){ OX.toast("Identity verified"); try{ OX.closeSheet(true); }catch(e){} OX.go("wallet", "wallet"); } }).mount("#p3-kyc"); }catch(e){ OX.toast("The identity check couldn’t open", true); }
  };
  X.csv = async function(btn){ if(!MON) return; await plan(); if(PLAN.lvl < 2) return X.upsell("Statements"); busy(btn, true, "Preparing…");
    setTimeout(function(){ var rows = [["Date","Description","Status","Amount","Currency"]].concat(MON.all.map(function(x){ return [x.occurred_on || "", (x.description || "Commission").replace(/"/g, "'"), x.status || "", x.amount, x.currency || MON.cur]; }));
      var csv = rows.map(function(r){ return r.map(function(c){ return '"' + String(c) + '"'; }).join(","); }).join("\n"), a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type:"text/csv" })); a.download = "myorbuni-commission.csv"; document.body.appendChild(a); a.click(); a.remove(); done(btn, "Downloaded"); }, 450); };

  /* ---------- myORBUNI AI with "Do it for me" tasks (Growth plan and up; the server re-checks) ---------- */
  var TASK = null;
  async function aiPage(box){
    await load();
    var ok = await hasAi(), chips = ["How are my students doing?", "Who is missing documents?", "Find a cheap English-taught Computer Engineering bachelor", "Write a WhatsApp message telling a parent the offer arrived"];
    if(!ok){ aiLocked(box); return; }
    OX.ai(box, "partner", chips);
    var root = box.querySelector(".aix") || box.querySelector(".ox-ai"); if(!root) return; root.classList.add("p3-ai"); var aix = root.classList.contains("aix");
    var hi = '<div class="p3-ai-hi"><h1>' + words("Hi " + first() + ", what can I help with?") + "</h1><p>Ask about leads, students, documents, programmes or anything else.</p></div>";
    var log = root.querySelector(".ox-ai-log");
    function hello(){ var e = log.querySelector(".ox-ai-empty"); if(e){ e.outerHTML = hi; } else if(!ok && !log.querySelector(".p3-ai-hi")) log.innerHTML = hi + '<div class="p3-card p3-ai-lock"><b>Chat comes with the Growth plan</b><p>The “Do it for me” tasks below work on every plan.</p><button class="p3-btn soft sm" onclick="OXP3.plans()">' + I("star") + "<span>See plans</span></button></div>"; }
    if(!aix && log){ hello(); new MutationObserver(hello).observe(log, { childList:true }); }
    var bot = root.querySelector(".aix-bot,.ox-ai-bot"), form = root.querySelector(".aix-bar,.ox-ai-bar"); if(!bot) return;
    var tk = document.createElement("div"); tk.id = "p3-task"; bot.insertBefore(tk, bot.firstChild);
    var dfm = document.createElement("div"); dfm.className = "p3-dfm";
    dfm.innerHTML = "<small>Do it for me</small><div>" + [["add","plus","Add a student"],["remind","chat","Remind a student"],["share","link","Share my link"],["offers","star","Check offers"]].map(function(x){ return '<button data-t="' + x[0] + '">' + (x[1] === "link" ? SV.link : I(x[1])) + "<span>" + x[2] + "</span></button>"; }).join("") + "</div>";
    if(form) bot.insertBefore(dfm, form); else bot.appendChild(dfm);
    dfm.onclick = function(e){ var b = e.target.closest("button[data-t]"); if(b) X.task(b.getAttribute("data-t")); };
    var inp = root.querySelector("#ox-ai-in"); if(inp) inp.placeholder = "Ask myORBUNI anything";
    if(aix){ after(root); return; }
    var ft = document.createElement("p"); ft.className = "p3-ai-ft"; ft.innerHTML = "<i>my</i>ORBUNI AI checks before it answers. Anything it drafts waits for your OK."; bot.appendChild(ft);
    after(root);
  }
  function aiLocked(box){
    var pr = price("growth"), need = C.students.filter(needs).slice(0, 2).map(function(x){ return x.first_name; }).filter(Boolean);
    var demoA = need.length ? need.join(" and ") + (need.length > 1 ? " still need" : " still needs") + " documents. Want me to remind " + (need.length > 1 ? "them" : "them") + " on WhatsApp?" : "Everyone is on track. Two offers are waiting for a decision \u2014 want me to draft the messages?";
    box.innerHTML = '<div class="p3-pg p3-ail"><button type="button" class="p3-ib p3-fl p3-ail-bk" aria-label="Back" onclick="history.length>1&&OX.cameFrom?history.back():OX.go(OX.R.home)">' + I("back", "ox-flip") + '</button>'
      + '<section class="p3-ail-hero p3-r"><div class="p3-aurora" aria-hidden="true"><i></i><i></i><i></i></div><span class="p3-lockchip big">' + I("lock") + '<span>Growth plan</span></span>'
      + "<h1>" + words("myORBUNI AI works for your agency") + "</h1><p>It knows your students, finds programmes and does the follow-ups for you. Subscribe to switch it on.</p>"
      + '<div class="p3-demo"><div class="me">Who is missing documents?</div><div class="ai"><span>' + GLOBE + "</span><p>" + E(demoA) + '</p></div><div class="p3-demo-b"><span>' + I("wa") + "Remind on WhatsApp</span><span>" + I("plus") + "Add a student</span></div></div>"
      + '<button class="p3-btn gold full" onclick="OXP3.plans()">' + I("star") + "<span>Unlock with Growth" + (pr ? " \u00b7 " + E(pr) : "") + "</span></button></section>"
      + '<section class="p3-card p3-r"><h4 class="p3-mh">What you get</h4>' + [["chat","Ask anything","Your students, documents, programmes and fees, answered in seconds"],["bolt","Do it for me","Add students, send reminders and follow up, step by step"],["wa","Messages written for you","WhatsApp texts for students and parents, ready to send"],["doc","Statements","Download your commission for your records"]].map(function(x){ return '<div class="p3-li"><span class="p3-ic">' + (x[0] === "bolt" ? SV.bolt : I(x[0])) + "</span><span><b>" + x[1] + "</b><small>" + x[2] + "</small></span></div>"; }).join("") + "</section>"
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Do it for me</h4><div class="p3-dfm locked"><div>' + [["plus","Add a student"],["chat","Remind a student"],["star","Check offers"]].map(function(x){ return '<button onclick="OXP3.upsell(\'Do it for me\')">' + I(x[0]) + "<span>" + x[1] + "</span>" + I("lock", "p3-l") + "</button>"; }).join("") + '</div></div><p class="p3-dim">You can still add students yourself from Overview \u2014 that\u2019s free on every plan.</p></section></div>';
    after(box);
  }
  /* each task is a short guided card: one question per step, a review, then live processing steps with ticks */
  var TASKS = {
    add:{ title:"Add a student", steps:[["fn","What is the student’s first name?","First name","text"],["ln","And their last name?","Last name","text"],["em","Their email address?","name@example.com","email"],["wa","Their WhatsApp number?","+234 800 000 0000","tel"],["pg","Any programme in mind? (optional)","e.g. Computer Engineering","text",1]] },
    remind:{ title:"Remind a student", steps:[["sid","Who should I remind?","","student"],["msg","Here’s a message. Change anything you like.","","textarea"]] }
  };
  X.task = async function(k){
    if(k === "share"){ X.share(); return; }
    if(!(await hasAi())){ X.upsell("Do it for me"); return; }
    if(k === "offers"){ OX.go("students", "~offers"); return; }
    TASK = { k:k, i:0, v:{} }; paintTask();
  };
  X.taskClose = function(){ TASK = null; var t = document.getElementById("p3-task"); if(t){ t.classList.add("out"); setTimeout(function(){ t.innerHTML = ""; t.classList.remove("out"); }, 260); } };
  function paintTask(){
    var host = document.getElementById("p3-task"); if(!host || !TASK) return;
    var T = TASKS[TASK.k], n = T.steps.length, s = T.steps[TASK.i], v = TASK.v;
    var head = '<header><span class="p3-tag">Task</span><b>' + E(T.title) + "</b><small>" + (s ? "Step " + (TASK.i + 1) + " of " + n : "Review") + '</small><button class="p3-ib" aria-label="Close" onclick="OXP3.taskClose()">' + I("x") + '</button></header><div class="p3-steps">' + Array.apply(null, Array(n + 1)).map(function(_, i){ return "<i" + (i <= TASK.i ? ' class="on"' : "") + "></i>"; }).join("") + "</div>";
    var body = "";
    if(s){
      if(s[3] === "student"){ body = "<h3>" + E(s[1]) + '</h3><div class="p3-pick">' + (C.students.slice().sort(function(a, b){ return needs(b) - needs(a); }).slice(0, 8).map(function(x){ var st = statusOf(x); return '<button data-sid="' + E(x.id) + '"' + (v.sid === x.id ? ' class="on"' : "") + ">" + face(x, "sm") + "<span><b>" + E(OX.name(x)) + "</b><small>" + E(st.t) + "</small></span></button>"; }).join("") || '<p class="p3-dim">No students yet.</p>') + "</div>"; }
      else if(s[3] === "textarea"){ var stu = C.by[v.sid] || {}; if(v.msg == null) v.msg = "Hi " + (stu.first_name || "") + ", it’s " + ((C.ag && C.ag.agency_name) || "your agent") + ". " + nextStep(stu).wa; body = "<h3>" + E(s[1]) + '</h3><textarea id="p3-tin" rows="4">' + E(v.msg) + "</textarea>"; }
      else body = "<h3>" + E(s[1]) + '</h3><input id="p3-tin" type="' + s[3] + '" placeholder="' + E(s[2]) + '" value="' + E(v[s[0]] || "") + '" autocomplete="off">';
      body += '<p class="p3-terr" id="p3-terr"></p><div class="p3-tact"><button class="p3-btn soft" onclick="' + (TASK.i ? "OXP3.taskBack()" : "OXP3.taskClose()") + '">' + (TASK.i ? "Back" : "Cancel") + '</button><button class="p3-btn gold" onclick="OXP3.taskNext()"><span>' + (s[4] ? "Continue or skip" : "Continue") + "</span>" + I("chev") + "</button></div>";
    } else {
      body = "<h3>Check it, then I’ll do it</h3>" + reviewHtml() + '<div class="p3-proc" id="p3-proc"></div><div class="p3-tact"><button class="p3-btn soft" onclick="OXP3.taskBack()">Back</button><button class="p3-btn gold" id="p3-go" onclick="OXP3.taskRun(this)">' + SV.bolt + "<span>" + (TASK.k === "add" ? "Add and invite" : "Send on WhatsApp") + "</span></button></div>";
    }
    host.innerHTML = '<div class="p3-taskc">' + head + '<div class="p3-tb">' + body + "</div></div>";
    var f = host.querySelector("#p3-tin"); if(f){ setTimeout(function(){ try{ f.focus({ preventScroll:true }); }catch(e){} }, 80); f.onkeydown = function(e){ if(e.key === "Enter" && f.tagName === "INPUT"){ e.preventDefault(); X.taskNext(); } }; }
    host.querySelectorAll(".p3-pick button").forEach(function(b){ b.onclick = function(){ v.sid = b.getAttribute("data-sid"); v.msg = null; X.taskNext(); }; });
  }
  function reviewHtml(){ var v = TASK.v;
    if(TASK.k === "add") return '<dl class="p3-rev"><dt>Name</dt><dd>' + E(v.fn + " " + v.ln) + "</dd><dt>Email</dt><dd>" + E(v.em) + "</dd><dt>WhatsApp</dt><dd>" + E(v.wa) + "</dd>" + (v.pg ? "<dt>Interested in</dt><dd>" + E(v.pg) + "</dd>" : "") + '</dl><p class="p3-dim">I’ll add them to your agency and email them a link to set their password.</p>';
    var s = C.by[v.sid] || {}; return '<dl class="p3-rev"><dt>To</dt><dd>' + E(OX.name(s)) + "</dd><dt>Message</dt><dd>" + E(v.msg) + '</dd></dl><p class="p3-dim">WhatsApp opens with this message ready. You press send.</p>'; }
  X.taskBack = function(){ grab(); TASK.i = Math.max(0, TASK.i - 1); paintTask(); };
  function grab(){ var f = document.getElementById("p3-tin"), s = TASK && TASKS[TASK.k].steps[TASK.i]; if(f && s) TASK.v[s[0]] = f.value.trim(); }
  X.taskNext = function(){
    grab(); var s = TASKS[TASK.k].steps[TASK.i], v = TASK.v, er = document.getElementById("p3-terr"), bad = "";
    if(s){ var val = v[s[0]] || "";
      if(!s[4] && !val) bad = s[3] === "student" ? "Pick a student." : "Please fill this in.";
      else if(s[3] === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) bad = "That email doesn’t look right.";
      else if(s[3] === "tel" && String(val).replace(/\D/g, "").length < 7) bad = "Add the full number with the country code.";
      else if(s[3] === "student"){ var st = C.by[val]; if(st && !(st.whatsapp || st.phone)) bad = "There’s no WhatsApp number for " + (st.first_name || "them") + ". Use Space instead."; } }
    if(bad){ if(er){ er.textContent = bad; var c = er.closest(".p3-taskc"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); } return; }
    TASK.i++; paintTask();
  };
  function proc(list){ var el = document.getElementById("p3-proc"); if(!el) return { step:function(){}, ok:function(){}, bad:function(){} };
    el.innerHTML = list.map(function(t, i){ return '<div data-i="' + i + '"><i></i><span>' + E(t) + "</span></div>"; }).join("");
    return { step:function(i){ var r = el.querySelector('[data-i="' + i + '"]'); if(r) r.className = "run"; }, ok:function(i){ var r = el.querySelector('[data-i="' + i + '"]'); if(r) r.className = "ok"; }, bad:function(i, m){ var r = el.querySelector('[data-i="' + i + '"]'); if(r){ r.className = "bad"; r.querySelector("span").textContent = m; } } };
  }
  function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  X.taskRun = async function(btn){
    var v = TASK.v; busy(btn, true, "Working…");
    if(TASK.k === "remind"){
      var pr = proc(["Getting the message ready", "Opening WhatsApp"]); pr.step(0); await wait(380); pr.ok(0); pr.step(1);
      var s = C.by[v.sid] || {}; window.open("https://wa.me/" + String(s.whatsapp || s.phone || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(v.msg), "_blank", "noopener");
      await wait(300); pr.ok(1); done(btn, "Ready in WhatsApp"); setTimeout(X.taskClose, 1800); return;
    }
    var p = proc(["Adding " + v.fn + " to your agency", "Emailing " + v.em + " a sign-in link", "Showing them on your Overview"]);
    try{
      p.step(0);
      var ins = await sb().from("pending_students").insert({ email:v.em, first_name:v.fn, last_name:v.ln, phone:v.wa, created_by:me().id, partner_id:P().partner_id || null, counsellor_id:(C && C.ag && C.ag.counsellor_id) || null, status:"invited", details:v.pg ? { programme_interest:v.pg } : {} }).select("id").single();
      if(ins.error) throw ins.error; p.ok(0); p.step(1);
      var inv = await sb().functions.invoke("invite-student-login", { body:{ pending_id:ins.data.id } });
      if((inv.data && inv.data.error) || inv.error){ p.bad(1, "The record is saved, but the email didn’t send. Try again from Students."); busy(btn, false); return; }
      p.ok(1); p.step(2); C = null; await wait(350); p.ok(2);
      done(btn, v.fn + " is added"); try{ orbTap("tick"); }catch(e){}
      setTimeout(X.taskClose, 2200);
    }catch(e){ p.bad(0, OX.err ? OX.err(e) : "Couldn’t add them"); busy(btn, false); }
  };

  /* ---------- More (Whop-style grouped list) ---------- */
  function moreHtml(){
    function it(go, ic, t, sub){ return '<button class="p3-li p3-mi" onclick="' + go + '"><span class="p3-ic">' + ic + "</span><span><b>" + t + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</span>" + chev() + "</button>"; }
    return '<div class="p3-pg p3-more"><h1 class="p3-title p3-r">More</h1>'
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Grow</h4>' + it("OXP3.share()", SV.link, "Share your link", "Everyone who signs up through it is yours") + it("OX.go('home')", I("home"), "Feed", "News and posts from myORBUNI and partners") + it("OX.go('progs')", I("cap"), "Find a programme", "Fees, scholarships and languages") + it("OXP3.ads()", SV.ads, "Ads <em class=\"p3-beta\">Beta</em>", "Coming soon: turn earnings into more students") + it("OXP3.plans()", I("star"), "Your plan \u00b7 " + planName(), PLAN && PLAN.lvl >= 2 ? "myORBUNI AI and Do it for me are on" : "Subscribe to unlock myORBUNI AI and Do it for me") + "</section>"
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Work</h4>' + it("OXP3.team()", I("users"), "Your team", "Add up to 5 people and choose what they can do") + it("window.ORBAUTO&&ORBAUTO.open()", SV.bolt, "Automations", "Reminders and follow-ups that work by themselves") + it("OX.go('wallet','wallet');setTimeout(function(){OXP3.pay()},900)", I("send"), "Pay someone", "Your team, anyone by email, bank, mobile money or crypto") + it("OX.go('apps')", I("chart"), "Applications", "Every application and where it is") + it("OX.go('spaces')", I("chat"), "Space", "The myORBUNI team and your people") + it("OX.go('alerts')", I("bell"), "Notifications", "") + it("OX.search()", I("search"), "Search", "Students and programmes") + "</section>"
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Account</h4>' + it("OX.classic('settings','Agency settings')", I("gear"), "Agency details and password", "") + it("OX.meMenu()", I("sun"), "Appearance and language", "") + it("orbHelp()", I("help"), "Help and support", "") + it("OX.signOut()", I("out"), "Sign out", "") + "</section></div>";
  }

  /* ---------- registration ---------- */
  function sec(o){ var s = R.byId[o.id]; if(!s){ s = { id:o.id }; R.sections.push(s); R.byId[o.id] = s; } Object.keys(o).forEach(function(k){ s[k] = o[k]; }); return s; }
  sec({ id:"overview", label:"Overview", tab:"Overview", icon:"home", noHead:true, wide:true, render:overview });
  sec({ id:"students", label:"Students", tab:"Students", icon:"users", nav:true, noHead:true, wide:true, render:studentsPage });
  sec({ id:"updates", label:"Updates", tab:"Updates", icon:"inbox", wide:true, render:function(b, a, c){ var al = R.byId.alerts; return al && al.render ? al.render(b, a, c) : null; } });
  sec({ id:"ai", label:"myORBUNI AI", tab:"AI", icon:"star", nav:true, noHead:true, wide:true, render:aiPage });
  sec({ id:"wallet", label:"Earnings", tab:"Earnings", icon:"wallet", nav:true, noHead:true, wide:true, render:earnings });
  sec({ id:"more", label:"You", tab:"More", icon:"grid", noHead:true, wide:true, render:async function(b, a){ if(a === "apps"){ window.__plSwap = 1; location.replace(location.href.replace(/#.*$/, "") + "#x/apps"); return; } if(a === "settings") return settingsPage(b);
    if(X.phone()){ history.replaceState(null, "", location.pathname + location.search + "#x/overview"); dispatchEvent(new HashChangeEvent("hashchange")); setTimeout(X.menu, 60); return; } return hub(b); } });
  if(!OX.go.__p3m){ var go0 = OX.go; OX.go = function(id, arg){ if(id === "more" && !arg && OX.role === "partner" && OX.el && X.phone()) return X.menu(); return go0.apply(this, arguments); }; Object.keys(go0).forEach(function(k){ try{ OX.go[k] = go0[k]; }catch(e){} }); OX.go.__p3m = 1;
    document.addEventListener("click", function(e){ var t = e.target.closest && e.target.closest('#ox.role-partner a[href="#x/more"]'); if(!t || !X.phone() || e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); X.menu(); }, true); }
  R.home = "overview";
  /* the old plan card named the payment company: every way to "Plan" opens the new page */
  if(R.byId.profile && R.byId.profile.render && !R.byId.profile.render.__sub){ var pf0 = R.byId.profile.render; R.byId.profile.render = function(b, a){ if(a === "plan"){ history.replaceState(null, "", location.pathname + location.search + "#x/overview"); dispatchEvent(new HashChangeEvent("hashchange")); setTimeout(function(){ X.plans(); }, 450); return; } return pf0.apply(this, arguments); }; R.byId.profile.render.__sub = 1; }
  /* 18 Dec 2026 (owner, like Whop): the last tab is More, every tool in one place. Feed lives in More and in the myORBUNI switcher */
  R.tabs = ["overview", "students", "spaces", "wallet", "more"];
  if(R.byId.home){ R.byId.home.tab = "Feed"; R.byId.home.icon = "globe"; }
  if(R.byId.spaces){ R.byId.spaces.tab = "Space"; R.byId.spaces.icon = "chat"; }
  R.side = function(el){ el.innerHTML = ""; };
  ["apps","progs","alerts","spaces","home","profile","search"].forEach(function(k){ if(R.byId[k]) R.byId[k].wide = true; });
  if(R.byId.home) R.byId.home.label = "Feed";

  var NAV = [["overview","Overview"],["students","Students"],["home","Feed"],["spaces","Space"],["wallet","Earnings"],["ai","<i>my</i>ORBUNI AI"],["more","More"]];
  new MutationObserver(function(){ if(WL.w && !document.getElementById("p3-w-act")) X.unwallet(); }).observe(document.documentElement, { attributes:true, attributeFilter:["class"] });
  R.after = function(){
    if(!OX.el) return;
    OX.el.classList.add("no-fab", "p3"); H.classList.add("p3-on");
    /* iPhone zooms the whole page when a small text box inside the wallet gets focus, and the page is left zoomed and
       sliding sideways. Keep the page at its own width: no auto-zoom (pinch zoom on iPhone still works). */
    try{ var vm = document.querySelector('meta[name="viewport"]'); /* only iPhones zoom into a field by themselves (and still allow pinching); Android keeps pinch to zoom */ if(vm && !/maximum-scale/.test(vm.content) && /iP(hone|ad|od)/.test(navigator.userAgent)) vm.setAttribute("content", "width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"); }catch(e){}
    var p = P(), nm = OX.name(p);
    var top = document.createElement("header"); top.className = "p3-top";
    top.innerHTML = '<button class="p3-ib p3-fl p3-bk" aria-label="Back" onclick="OXP3.fromBack()">' + I("back", "ox-flip") + '</button><button class="p3-ib p3-fl p3-plus" aria-label="Create" onclick="OXP3.create()">' + I("plus") + '</button>'
      + '<button class="p3-swt" aria-label="myORBUNI: switch section or search" onclick="OXP3.switcher()">' + GLOBE + '<b class="p3-wm"><i>my</i>ORBUNI</b>' + I("chev", "p3-swt-ch") + '</button>'
      + '<a class="p3-logo" href="#x/overview" aria-label="myORBUNI home">' + GLOBE + '<span><b class="p3-wm"><i>my</i>ORBUNI</b><small>Partner portal</small></span></a>'
      + '<nav class="p3-nav" aria-label="Sections">' + NAV.map(function(x){ return '<a href="#x/' + x[0] + '" data-id="' + x[0] + '">' + x[1] + (x[0] === "spaces" ? '<em class="ox-nb" data-b="spaces" hidden></em>' : "") + "</a>"; }).join("") + "</nav>"
      + '<div class="p3-tr"><button class="p3-ib" aria-label="Search" onclick="OX.search()">' + I("search") + '</button><button class="p3-ib p3-aib" aria-label="myORBUNI AI" onclick="OX.go(\'ai\')">' + SV.spark + '</button><button class="p3-ib" aria-label="Notifications" onclick="OX.go(\'updates\')">' + I("bell") + '<em class="ox-nb" data-b="alerts" hidden></em></button><button class="p3-me" aria-label="You: tools and settings" onclick="OX.go(\'more\')">' + OX.face(nm, p.photo_path, "sm", null, p.id) + "</button></div>";
    OX.el.insertBefore(top, OX.el.firstChild);
    /* tab labels under the icons, like the reference */
    OX.el.querySelectorAll(".ox-tabs a[data-id]").forEach(function(a){ var s = R.byId[a.getAttribute("data-id")]; if(s && !a.querySelector(".p3-tl")){ var l = document.createElement("span"); l.className = "p3-tl"; l.textContent = s.tab || s.label; a.appendChild(l); } });
    var mt = OX.el.querySelector('.ox-tabs a[data-id="more"]'); if(mt && !mt.dataset.hb){ mt.dataset.hb = "1"; var ic = mt.querySelector("svg"); if(ic) ic.outerHTML = '<svg class="oxi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'; }
    function mark(){ var id = OX.el && OX.el.getAttribute("data-sec"); top.querySelectorAll(".p3-nav a").forEach(function(a){ a.classList.toggle("on", a.getAttribute("data-id") === id); }); var tb = OX.el && OX.el.querySelector(".ox-tabs a.on"); if(OX.bub) OX.bub(); }
    new MutationObserver(mark).observe(OX.el, { attributes:true, attributeFilter:["data-sec"] }); mark();
    /* pushed pages (a student, a form) bring their own back bar: our top pill and tab bar step aside */
    var stk = OX.el.querySelector("#ox-stack"); if(stk){ var deep = function(){ H.classList.toggle("p3-deep", stk.children.length > 1); }; new MutationObserver(deep).observe(stk, { childList:true }); deep(); }
    /* phone, scrolling down: the tab bar shrinks to its icons and, once the big amount has scrolled away, the amount moves into
       the pill at the top. Scrolling up (or the top of the page) brings the labels and the name back. Nothing disappears. */
    var ly = scrollY, tbar = OX.el.querySelector(".ox-tabs"), pill = top.querySelector(".p3-swt"), mt = 0;
    function slim(on){ if(!tbar || tbar.classList.contains("p3-min") === on) return; tbar.classList.toggle("p3-min", on); clearInterval(mt); var t0 = Date.now(); mt = setInterval(function(){ if(OX.bub) OX.bub(true); if(Date.now() - t0 > 460) clearInterval(mt); }, 16); }
    function pillAmt(){ var b = innerWidth < 900 && OX.el && OX.el.getAttribute("data-sec") === "overview" ? OX.el.querySelector(".p3-total b[data-count],.lk-n") : null, on = !!b && b.getBoundingClientRect().bottom < 62;
      if(on){ var a = pill.querySelector(".p3-swt-a"); if(!a){ a = document.createElement("b"); a.className = "p3-swt-a"; pill.insertBefore(a, pill.querySelector(".p3-swt-ch")); } a.textContent = b.className === "lk-n" ? b.textContent : money(Number(b.getAttribute("data-count")) || 0, b.getAttribute("data-cur")); }
      pill.classList.toggle("amt", on); }
    addEventListener("scroll", function(){ if(!OX.el || !OX.el.contains(top)) return; var y = scrollY, dn = y > ly + 2, up = y < ly - 2, ph = innerWidth < 900;
      if(dn && y > 90 && ph) slim(true); else if(up || y < 60 || !ph) slim(false);
      top.classList.toggle("p3-sc", y > 8); pillAmt(); ly = y; }, { passive:true });
    addEventListener("hashchange", function(){ slim(false); setTimeout(pillAmt, 60); });
    /* first open: the welcome tour, once the sign-in moment has finished */
    (function tourWhenReady(n){ if(document.getElementById("oc-in") || document.getElementById("orb-welcome") || !C){ if(n < 60) setTimeout(function(){ tourWhenReady(n + 1); }, 300); if(!C) load().catch(function(){}); return; } setTimeout(function(){ X.tour(); }, 500); })(0);
    /* the profile photo anywhere opens You: every tool, notifications and settings */
    if(!OX.__p3acc){ OX.__p3acc = OX.account; OX.account = function(ev){ if(OX.role === "partner"){ try{ ev && ev.stopPropagation && ev.stopPropagation(); }catch(e){} return OX.go("more"); } return OX.__p3acc.apply(this, arguments); }; }
    /* a small lock on "AI" until they subscribe */
    plan().then(function(p){ if(p.lvl >= 2 || !OX.el) return; OX.el.querySelectorAll('.p3-nav a[data-id="ai"], .ox-tabs a[data-id="ai"]').forEach(function(a){ if(!a.querySelector(".p3-navlock")){ var l = document.createElement("span"); l.className = "p3-navlock"; l.innerHTML = I("lock"); a.appendChild(l); } }); });
    /* the unread count for Space, as far as the counters already know it */
    try{ var b = OX.el.querySelector('.ox-nav .ox-nb[data-b="spaces"]'); if(b && !b.hidden) OX.setBadge("spaces", parseInt(b.textContent, 10) || 0); }catch(e){}
  };
  /* earlier hash routes still land somewhere sensible */
  if(/^#x\/home\/?$/.test(location.hash) && !/fx=/.test(location.search)) try{ history.replaceState(null, "", location.pathname + location.search + "#x/overview"); }catch(e){}
  /* late load: remount with the new shape if the old one is already on screen */
  if(OX.el && OX.role === "partner"){ OX.mountedFor = null; OX.unmount(); }
  }
})();

/* ===== Team: one-tap Accept for partner applications (16 Dec 2026) =====
   "Approve" on Partner requests now runs the whole set-up, one step at a time, each with a live tick:
   approve the agency -> create their own Whop wallet (sub-account) -> send their portal sign-in -> identity check ready.
   Every step runs on the server (partner-setup) with the platform key; a step that fails says why and can be retried. */
(function(){
  "use strict";
  if(window.__p3acc) return; window.__p3acc = 1;
  var STEPS = [["approve", "Approve the agency", "Opens their chat with the myORBUNI team"], ["whop", "Create their Whop wallet", "Their own account under myORBUNI"], ["invite", "Send their welcome", "Login, step-by-step email and portal notice. WhatsApp follows within the hour"], ["ready", "Identity check ready", "They verify their ID once, inside their portal"]];
  function E(x){ return String(x == null ? "" : x).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
  function S(){ return (window.OX && OX.sb) ? OX.sb() : window.sb; }
  function toast(m, bad){ try{ (window.OX && OX.toast ? OX.toast : window.toast)(m, bad); }catch(e){} }
  async function call(step, id){
    var r = await S().functions.invoke("partner-setup", { body:{ action:"accept", partner_id:id, step:step } });
    if(r.data && r.data.ok) return r.data;
    var m = (r.data && r.data.error) || ""; if(!m && r.error){ try{ m = (await r.error.context.json()).error; }catch(e){ m = r.error.message; } }
    throw new Error(m || "That step didn’t work.");
  }
  var RUN = null;
  async function open(id){
    var p = (await S().from("partners").select("id,agency_name,contact_name,email,country,status,whop_account_id").eq("id", id).maybeSingle()).data;
    if(!p) return toast("That application no longer exists.", true);
    var html = '<div class="p3-acc"><div class="p3-acc-h"><span class="p3-acc-av">' + E((p.agency_name || "?").slice(0, 2).toUpperCase()) + "</span><div><b>" + E(p.agency_name || "Agency") + "</b><small>" + E([p.contact_name, p.email, p.country].filter(Boolean).join(" · ")) + "</small></div></div>"
      + '<div class="p3-acc-steps">' + STEPS.map(function(s, i){ return '<div class="p3-acc-s" data-s="' + s[0] + '"><i></i><span><b>' + E(s[1]) + "</b><small>" + E(s[2]) + "</small></span></div>"; }).join("") + "</div>"
      + '<p class="p3-acc-err" id="p3-acc-err"></p>'
      + '<button class="p3-acc-go" id="p3-acc-go">Accept and set everything up</button><p class="p3-acc-fine">Only admins can do this. Whop asks the partner to verify their ID themselves before their first withdrawal.</p></div>';
    if(window.OX && OX.sheet) OX.sheet(html, { title:"Accept partner" });
    else { var d = document.createElement("div"); d.className = "p3-acc-modal"; d.innerHTML = '<div class="p3-acc-card">' + html + '<button class="p3-acc-x" onclick="this.closest(\'.p3-acc-modal\').remove()">Close</button></div>'; document.body.appendChild(d); }
    var root = document.querySelector(".p3-acc:last-of-type") || document.querySelector(".p3-acc");
    var all = document.querySelectorAll(".p3-acc"); root = all[all.length - 1];
    function mark(step, cls, note){ var r = root.querySelector('[data-s="' + step + '"]'); if(!r) return; r.className = "p3-acc-s " + cls; if(note){ var sm = r.querySelector("small"); sm.textContent = note; } }
    if(p.status === "approved") mark("approve", "ok", "Already approved");
    if(p.whop_account_id) mark("whop", "ok", "Wallet ready");
    var go = root.querySelector("#p3-acc-go"), err = root.querySelector("#p3-acc-err");
    go.onclick = async function(){
      if(RUN) return; RUN = 1; go.disabled = true; go.textContent = "Setting up…"; err.textContent = "";
      var at = null;
      try{
        for(var i = 0; i < STEPS.length; i++){
          var st = STEPS[i][0]; at = st;
          if(root.querySelector('[data-s="' + st + '"]').classList.contains("ok")) continue;
          mark(st, "run");
          if(st === "ready"){ await new Promise(function(r){ setTimeout(r, 450); }); mark(st, "ok", "They’ll see “Verify your identity” in their wallet"); continue; }
          var out = await call(st, id);
          mark(st, "ok", st === "whop" ? "Wallet created" + (out.already ? " (already there)" : "") : st === "invite" ? (out.already ? (out.note || "Already signed in") : "Sent to " + (out.sent_to || p.email)) : out.already ? "Already approved" : "Approved");
        }
        go.textContent = "Done — " + (p.agency_name || "partner") + " is set up"; go.classList.add("ok");
        try{ orbTap("success"); }catch(e){}
        toast((p.agency_name || "Partner") + " is accepted and set up.");
        try{ if(typeof window.aGo === "function") setTimeout(function(){ window.aGo("partners"); }, 900); }catch(e){}
      }catch(e){
        mark(at, "bad", e.message); err.textContent = "Stopped at “" + (STEPS.filter(function(s){ return s[0] === at; })[0] || [0, "a step"])[1] + "”. Fix it and press Try again — finished steps are kept.";
        go.disabled = false; go.textContent = "Try again";
      }finally{ RUN = null; }
    };
  }
  window.OXACC = { open:open };
  /* approved partners without a wallet get a "Set up wallet" button; those with one get a small badge */
  async function decorate(){
    try{ var r = await S().from("partners").select("id,status,whop_account_id").eq("status", "approved"); (r.data || []).forEach(function(p){
      var b = document.querySelector('button[onclick*="aPartnerOpen(\'' + p.id + '\')"]'); if(!b || b.parentNode.querySelector(".p3-acc-tag")) return;
      var x = document.createElement(p.whop_account_id ? "span" : "button"); x.className = "p3-acc-tag" + (p.whop_account_id ? " ok" : " btn btn-p btn-s");
      if(p.whop_account_id) x.textContent = "Wallet ✓"; else { x.textContent = "Set up wallet"; x.onclick = function(ev){ ev.stopPropagation(); open(p.id); }; }
      b.parentNode.insertBefore(x, b.nextSibling); b.parentNode.insertBefore(document.createTextNode(" "), x); }); }catch(e){}
  }
  function hook(){
    if(typeof window.aPartner === "function" && !window.aPartner.__acc){ var o = window.aPartner; window.aPartner = function(id, st){ if(st === "approved") return open(id); return o.apply(this, arguments); }; window.aPartner.__acc = 1; }
    if(typeof window.aPartners === "function" && !window.aPartners.__acc){ var op = window.aPartners; window.aPartners = async function(){ var r = await op.apply(this, arguments); decorate(); return r; }; window.aPartners.__acc = 1; }
  }
  hook(); setInterval(hook, 1500);
})();


/* ===== Referrals for everyone (17 Dec 2026) =====
   1) Whoever opened a myorbuni.com/r/<code> link carries the orb_ref cookie (set by the edge worker). When they are a
      signed-in student, claim_referral() links them to the partner or student who sent it, once. The cookie is then cleared.
   2) Students get "Refer & earn": their own link, friends who joined, and the reward they've earned (my_referrals()). */
(function(){
  "use strict";
  if(window.__p3ref) return; window.__p3ref = 1;
  function ck(){ var m = /(?:^|;\s*)orb_ref=([ps]-[0-9a-f]{8})/i.exec(document.cookie || ""); return m ? m[1].toLowerCase() : null; }
  function clear(){ document.cookie = "orb_ref=; Max-Age=0; Path=/; Secure; SameSite=Lax"; }
  var tries = 0;
  function claim(){
    var c = ck(); if(!c) return;
    if(!window.OX || !OX.sb || !OX.role){ if(++tries < 60) setTimeout(claim, 1000); return; }
    if(OX.role !== "student"){ return; }
    OX.sb().rpc("claim_referral", { p_code:c }).then(function(r){ if(r && !r.error) clear(); }, function(){});
  }
  setTimeout(claim, 1500);
  /* 22 Dec 2026: the form at the end of the quiz carries the partner's code too, so the name, email and phone belong to that partner
     for good, also when the person leaves and comes back on another phone (the database keeps it: partner_holds). */
  (function tag(n){ var s = window.orbSB; if(!s){ if(n < 200) setTimeout(function(){ tag(n + 1); }, 150); return; } if(s.__refTag) return; s.__refTag = 1; var from = s.from;
    s.from = function(t){ var q = from.apply(s, arguments); if(t === "leads"){ var ins = q.insert; q.insert = function(v, o){ var c = ck(); if(c && v) v = Array.isArray(v) ? v.map(function(x){ return Object.assign({ ref_code:c }, x); }) : Object.assign({ ref_code:c }, v); return ins.call(q, v, o); }; } return q; }; })(0);
  function E(x){ return String(x == null ? "" : x).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
  var D = null;
  async function data(){ var c = await OX.sb().rpc("my_ref_code"); var r = await OX.sb().rpc("my_referrals"); D = r.data || {}; D.code = c.data || D.code; return D; }
  function url(){ return D && D.code ? "https://myorbuni.com/r/" + D.code : ""; }
  function usd(n){ try{ return new Intl.NumberFormat(undefined, { style:"currency", currency:"USD", maximumFractionDigits:0 }).format(Number(n) || 0); }catch(e){ return "$" + Math.round(n || 0); } }
  window.OXREF = {
    copy:function(){ var u = url(); try{ navigator.clipboard.writeText(u); OX.toast("Link copied"); }catch(e){ prompt("Copy your link", u); } },
    share:function(){ var u = url(); var t = "I'm applying to study abroad with myORBUNI. Start your free assessment here:"; if(navigator.share) navigator.share({ title:"myORBUNI", text:t, url:u }).catch(function(){}); else window.open("https://wa.me/?text=" + encodeURIComponent(t + " " + u), "_blank", "noopener"); }
  };
  function card(compact){
    var f = (D && D.friends) || [], rw = usd(D && D.reward);
    return '<section class="rf-card' + (compact ? " sm" : "") + '"><div class="rf-glow" aria-hidden="true"></div><small>Refer &amp; earn</small><h2>Earn ' + E(rw) + ' for every friend</h2><p>Share your link. When a friend joins and pays their service fee, you get ' + E(rw) + '.</p>'
      + '<code>' + E(url().replace("https://", "")) + '</code><div class="rf-acts"><button class="rf-b gold" onclick="OXREF.share()">Share link</button><button class="rf-b" onclick="OXREF.copy()">Copy</button></div>'
      + (compact ? (f.length ? '<p class="rf-mini">' + f.length + " friend" + (f.length > 1 ? "s" : "") + " joined \u00b7 " + E(usd(D.earned)) + " earned</p>" : "") + '<button class="rf-more" onclick="OX.go(\'refer\')">See your referrals \u203a</button>'
        : '<div class="rf-stats"><div><b>' + f.length + '</b><small>Friends joined</small></div><div><b>' + E(usd(D.earned)) + '</b><small>Earned</small></div><div><b>' + E(usd(D.paid)) + '</b><small>Paid to you</small></div></div>'
          + (f.length ? '<div class="rf-list">' + f.map(function(x){ return '<div class="rf-row"><span class="rf-av">' + E((x.name || "?").slice(0, 1)) + "</span><span><b>" + E(x.name) + "</b><small>Joined " + E(x.joined ? new Date(x.joined).toLocaleDateString() : "") + "</small></span><em class=\"" + (x.paid ? "ok" : "") + "\">" + (x.paid ? "Reward earned" : "Joined") + "</em></div>"; }).join("") + "</div>" : '<p class="rf-mini">No friends yet. Your first ' + E(rw) + " is one share away.</p>")
          + '<p class="rf-fine">Rewards are paid by bank transfer or mobile money once they clear. Friends must be new to myORBUNI and join within 30 days of opening your link.</p>')
      + "</section>";
  }
  function hook(){
    if(!window.OX || !OX.roles || !OX.roles.student || OX.roles.student.__ref) return;
    var R = OX.roles.student; R.__ref = 1;
    var s = { id:"refer", label:"Refer & earn", icon:"heart", nav:false, render:async function(box){ box.innerHTML = '<div style="padding:16px"><span class="orb-loader"></span></div>'; try{ await data(); box.innerHTML = '<div style="padding:12px 16px 40px">' + card(false) + "</div>"; }catch(e){ box.innerHTML = '<p style="padding:20px">Couldn\u2019t load your referrals. Try again.</p>'; } } };
    if(!R.byId.refer){ R.sections.push(s); R.byId.refer = s; }
    var lib = R.byId.library; if(lib && !lib.__ref){ lib.__ref = 1; var o = lib.render; lib.render = async function(box, arg, col){ var out = await o.apply(this, arguments); try{ if(!arg){ await data(); if(D.code){ var d = document.createElement("div"); d.className = "rf-lib"; d.innerHTML = card(true); box.appendChild(d); } } }catch(e){} return out; }; }
  }
  hook(); var hn = 0, ht = setInterval(function(){ hook(); if(++hn > 40) clearInterval(ht); }, 500);
})();

/* The team sees which page a partner has open right now (25 Dec 2026): only the name of the page and the time, nothing typed, one row that is written over. */
(function(){var L="",T=0;function go(){try{if(document.hidden||!window.OX||OX.role!=="partner"||!OX.sb||!OX.me||!OX.me())return;var p=(/^#x\/([a-z][a-z-]{0,19})/.exec(location.hash)||[])[1]||"home",n=Date.now();if(p===L&&n-T<55000)return;if(n-T<4000)return void setTimeout(go,4100-(n-T));L=p;T=n;OX.sb().rpc("partner_here",{p_place:p}).then(function(){},function(){})}catch(e){}}
  addEventListener("hashchange",function(){setTimeout(go,600)});document.addEventListener("visibilitychange",go);setInterval(go,20000);setTimeout(go,5000)})();
