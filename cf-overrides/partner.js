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
  async function moneyLoad(force){
    if(MON && !force && Date.now() - MON.at < 30000) return MON;
    await load();
    var r = C && C.ag ? await sb().from("finance_transactions").select("id,kind,amount,currency,status,description,occurred_on,created_at").eq("partner_id", C.ag.id).order("occurred_on", { ascending:false }).limit(500) : { data:[] };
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
      var to = Number(el.getAttribute("data-count")) || 0, cur = el.getAttribute("data-cur") || "", fmt = function(v){ return cur ? money(v, cur) : String(Math.round(v)); };
      if(reduced() || to === 0){ el.textContent = fmt(to); return; }
      var t0 = performance.now(), d = Math.min(1400, 700 + String(Math.round(to)).length * 90);
      (function step(now){ var p = Math.max(0, Math.min(1, (now - t0) / d)), e = 1 - Math.pow(2, -10 * p); el.textContent = fmt(to * (p >= 1 ? 1 : e)); if(p < 1) requestAnimationFrame(step); })(t0);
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
  /* their own button for their own website: one line to paste, their link is already inside */
  X.site = function(){ var u = refUrl(); if(!u) return OX.toast("Your link is not ready yet. Try again in a minute.", true); var code = '<script async src="https://myorbuni.com/widget.js" data-partner="' + u.split("/").pop() + '"></' + 'script>';
    OX.sheet('<div class="p3-web"><div class="p3-web-v" aria-hidden="true"><i></i><i></i><i></i><span><img src="/assets/brand/app-icon-192.png" alt=""><b>Study abroad</b></span></div><p>A small button in the corner of your website. Everyone who starts from it is recorded as your student.</p><ol><li><b>Copy this line</b></li></ol><code>' + E(code) + '</code><button type="button" class="p3-btn gold full" id="p3-web-c">' + I("copy") + '<span>Copy</span></button><ol start="2"><li><b>Paste it into your website</b>, just before &lt;/body&gt;. If someone else looks after your website, send them this line.</li></ol></div>', { title:"On your website" });
    var b = document.getElementById("p3-web-c"); if(b) b.onclick = function(){ var t = this; function ok(){ done(t, "Copied"); if(window.orbTap) orbTap("success"); } try{ navigator.clipboard.writeText(code).then(ok, function(){ prompt("Copy this line", code); }); }catch(e){ prompt("Copy this line", code); } }; };
  X.withdraw = function(){ if(typeof window.payoutsX === "function") window.payoutsX(); else OX.go("wallet"); };
  X.student = function(id){ if(innerWidth >= 900){ OX.go("students", id); return; } detailPush(id); };
  X.space = async function(id, btn){ busy(btn, true, "Opening Space…"); try{ var r = await sb().rpc("open_partner_student", { p_student:id }); if(r.error) throw r.error; var ch = typeof r.data === "string" ? r.data : (r.data && (r.data.id || r.data.channel_id)); done(btn, "Opened"); setTimeout(function(){ OX.go("spaces", ch || ""); }, 350); }catch(e){ busy(btn, false); OX.toast(OX.err ? OX.err(e) : "Couldn’t open Space", true); } };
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
    wallet:["Your wallet", "This is your own myORBUNI wallet. Commission you withdraw from <b>Commission</b> arrives here once two people in our finance team approve it. From here you can withdraw to your bank, mobile money or crypto. You verify your identity once before your first withdrawal — it keeps your money safe."],
    payout:["Getting paid", "Ask for a withdrawal any time your balance is paid out. myORBUNI sends it to your myORBUNI wallet, and from there to your bank or mobile money; two people on our finance team approve every payout."]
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
    var d = new Date().toLocaleDateString(undefined, { weekday:"long", month:"long", day:"numeric" }), r = rate();
    var asks = ["“Who is missing documents?”", "“How are my students doing?”", "“Find a cheap English-taught bachelor”"];
    box.innerHTML = '<div class="p3-pg p3-ov">'
      + '<section class="p3-hero"><div class="p3-hero-bg" aria-hidden="true" style="background-image:url(' + X.hero()[0] + ')"></div>' + (X.hero()[1] ? '<a class="p3-hero-cr" target="_blank" rel="noopener" href="https://unsplash.com/?utm_source=myorbuni&utm_medium=referral">Photo: ' + E(X.hero()[1]) + ' / Unsplash</a>' : '') + '<div class="p3-hero-in">'
      + '<div class="p3-hero-top"><small>' + E(d) + " · " + E(ag.agency_name || "") + '</small><button class="p3-btn glass sm" onclick="OXP3.withdraw()">Withdraw</button></div>'
      + '<h1 class="p3-greet">' + words(hello() + ", " + first()) + X.tick() + "</h1>"
      + '<div class="p3-money"><div class="p3-total"><small>Commission' + (r != null ? " · " + E(r) + "% rate" : "") + ' <button class="p3-info" aria-label="How commission works" onclick="event.stopPropagation();OXP3.info(\'commission\')">i</button></small><b data-count="' + m.total + '" data-cur="' + E(m.cur) + '">' + E(money(m.total, m.cur)) + "</b></div>"
      + '<div class="p3-sub"><span><small>On the way</small><b data-count="' + m.pending + '" data-cur="' + E(m.cur) + '">' + E(money(m.pending, m.cur)) + '</b></span><span><small>Paid to you</small><b data-count="' + m.paid + '" data-cur="' + E(m.cur) + '">' + E(money(m.paid, m.cur)) + "</b></span></div></div>"
      + '<div class="p3-acts"><button class="p3-btn gold" onclick="OXP3.add()">' + I("plus") + '<span>Add a student</span></button><button class="p3-btn glass" onclick="OXP3.share(this)">' + SV.link + '<span>Share link</span></button><button class="p3-btn glass p3-wide" onclick="OX.go(\'wallet\')">' + SV.card + "<span>Earnings</span></button></div>"
      + "</div></section>"
      + '<div class="p3-tiles">'
      + '<button class="p3-tile p3-r" onclick="OX.go(\'students\')"><small>Active students</small><b data-count="' + active + '">' + active + "</b><span>" + need.length + " need your action</span></button>"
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
  X.dr = function(f){ var ran = 0; function run(){ if(ran++) return; removeEventListener("popstate", run); setTimeout(f, 0); } addEventListener("popstate", run); X.closeMenu(); setTimeout(run, 320); };
  /* 22 Dec 2026 (owner): this is the one menu on a phone. "More" and the profile photo slide it in from the side; the old full-screen
     tools page is gone there (tablets and laptops keep it, they have the room). Same groups as that page, one calm line each. */
  X.drawerHtml = function(){
    var cur = OX.el && OX.el.getAttribute("data-sec"), ag = (C && C.ag) || {}, p = P(), nm = OX.name(p) || "You", lvl = PLAN ? PLAN.lvl : 0;
    var pill = function(t, k){ return '<em class="oc-more-pill' + (k ? " " + k : "") + '">' + t + "</em>"; }, lock = lvl < 2 ? pill(I("lock") + "Growth") : "";
    function row(id, go, ic, t, more){ more = more || {}; return '<button type="button" class="p3-dr-r' + (id && id === cur ? " on" : "") + (more.bad ? " bad" : "") + '" data-k="' + E((t + " " + (more.k || "")).replace(/<[^>]+>/g, "").toLowerCase()) + '" onclick="OXP3.dr(function(){' + go + '})">' + ic + "<span>" + t + (more.sub ? "<small" + (more.id ? ' id="' + more.id + '"' : "") + ">" + more.sub + "</small>" : "") + "</span>" + (more.pill || "") + (more.bad ? "" : chev()) + "</button>"; }
    function sec(id, ic, t, more){ return row(id, "OX.go(\'" + id + "\')", ic, t, more); }
    var app = window.OXAPP && !OXAPP.standalone();
    return '<div class="p3-dr"><div class="p3-dr-me"><button type="button" class="p3-dr-ph" onclick="OXP3.photo()" aria-label="Change your profile photo">' + OX.face(nm, p.photo_path, "lg", null, p.id) + '<i aria-hidden="true">' + I("camera") + '</i></button><span><b>' + E(nm) + X.tick() + "</b><small>" + E(ag.agency_name || "Your agency") + " \u00b7 " + E(planName()) + '</small></span><button type="button" class="p3-dr-ed" onclick="OXP3.dr(function(){OXP3.settings()})">Edit</button></div>'
      + '<label class="p3-dr-q">' + I("search") + '<input type="search" placeholder="Search" aria-label="Search the menu, students and programmes" autocomplete="off" enterkeyhint="search"></label>'
      + '<button type="button" class="p3-dr-r p3-dr-all" hidden>' + I("search") + "<span></span>" + chev() + "</button>"
      + sec("overview", I("home"), "Overview") + sec("students", I("users"), "Students", { k:"everyone you brought" }) + sec("spaces", I("chat"), "Space", { k:"chats messages" }) + sec("home", I("globe"), "Feed", { k:"news posts" }) + sec("ai", SV.spark, "<i>my</i>ORBUNI AI", { pill:lock, k:"ask assistant" })
      + "<h4>Money</h4>" + sec("wallet", I("chart"), "Earnings", { k:"commission" }) + row("", "OX.go(\'wallet\',\'wallet\')", I("wallet"), "Wallet", { k:"balance payments" }) + row("", "OXP3.go2pay()", I("send"), "Pay", { k:"send money bank mobile crypto" }) + row("", "OXP3.go2(\'request\')", SV.link, "Request money", { k:"payment link invoice" }) + row("", "OXP3.go2(\'withdrawW\')", SV.down, "Withdraw", { k:"bank payout cash out" }) + row("", "OXP3.go2(\'deposit\')", I("plus"), "Deposit", { k:"add money" }) + row("", "OXP3.statements()", I("doc"), "Statements", { pill:lock, k:"download history" })
      + "<h4>For students</h4>" + row("", "OXP3.add()", I("plus"), "Add a student") + sec("apps", I("doc"), "Applications", { k:"offers" }) + sec("progs", I("cap"), "Programmes", { k:"courses fees scholarships" }) + row("", "OXP3.housing()", I("home"), "Student housing", { k:"residence room" })
      + "<h4>Grow</h4>" + sec("market", I("grid"), "Marketplace", { pill:pill("New"), k:"sell services" }) + row("", "OXP3.share()", SV.link, "Share your link", { k:"refer invite" }) + row("", "OXP3.site()", I("globe"), "On your website", { pill:pill("New"), k:"widget button code embed site" }) + row("", "OXP3.ads()", SV.ads, "Ads", { pill:pill("Beta", "beta") }) + row("", "OXP3.planOrGift()", I("star"), "Your plan", { sub:E(planName()), id:"p3-dr-plan", k:"blue tick upgrade" })
      + "<h4>Agency</h4>" + row("", "OXP3.team()", I("users"), "Your team", { k:"people permissions" }) + row("", "OXP3.soon(\'Analytics\',\'Sign-ups, offers and earnings by month, by source and by programme.\',\'analytics\')", I("chart"), "Analytics", { pill:pill("Soon") }) + row("", "OXP3.soon(\'Customers\',\'Everyone who paid one of your payment links, with their history.\',\'customers\')", I("users"), "Customers", { pill:pill("Soon") })
      + "<h4>Support</h4>" + row("", "OXP3.coun()", I("chat"), "myORBUNI team", { sub:"Message us any time", k:"counsellor help chat message" }) + row("", "orbHelp()", I("help"), "Help and support", { k:"report problem contact" }) + row("", "OXP3.tour(true)", I("play"), "Replay the welcome tour")
      + "<h4>Account</h4>" + sec("alerts", I("bell"), "Notifications", { pill:'<em id="p3-dr-un"></em>' }) + (app ? row("", "OXAPP.open()", I("phone"), "Get the app", { k:"home screen install" }) : "") + row("", "OXP3.settings()", I("gear"), "Settings", { k:"profile password appearance language" }) + row("", "OX.signOut()", I("out"), "Sign out", { bad:1 }) + "</div>";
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
  X.statements = function(){ OX.go("wallet"); var n = 0, t = setInterval(function(){ var b = document.querySelector("#ox [onclick*='OXP3.csv']"); if(b || ++n > 40){ clearInterval(t); if(b) b.click(); } }, 150); };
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
    window.addEventListener("popstate", function(){ if(MD.on && MD.target !== 0){ MD.hist = false; X.closeMenu(true); } });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape" && MD.on) X.closeMenu(); });
    window.addEventListener("resize", function(){ if(MD.on && innerWidth >= 700){ MD.hist = false; MD.target = 0; mdFree(); } });
    /* a finger from the left edge opens it, a finger on the page or the menu closes it; it sits under the finger the whole way */
    window.addEventListener("touchstart", function(e){ g = null; if(e.touches.length > 1 || !window.OX || !mdPhone()) return; var t = e.touches[0], strip = e.target && e.target.id === "ox-edge", free = !document.getElementById("ox-sheet") && !H.classList.contains("ox-deep") && !document.querySelector(".fx-lb,.oxc,#lb.on,#wsx.on");
      if(!MD.on && (t.clientX >= 24 || !free)) return; if(!MD.on && !strip) e.stopPropagation(); g = { x:t.clientX, y:t.clientY, p:MD.on ? mdAt() : 0, was:MD.on, ax:"", lx:t.clientX, lt:performance.now(), v:0 }; if(!MD.on) mdFill(); }, { capture:true, passive:true });
    window.addEventListener("touchmove", function(e){ if(!g) return; var t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
      if(!g.ax){ if(Math.abs(dx) < 8 && Math.abs(dy) < 8) return; g.ax = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; if(g.ax === "y"){ g = null; return; } if(!g.was && dx < 0){ g = null; return; } mdLock(); g.x = t.clientX; g.p = mdAt(); MD.key = null; MD.target = -1; H.classList.remove("pth-feeds-on"); mdRun(0, 1, { duration:1000, easing:"linear", fill:"both" }); MD.an.forEach(function(a){ a.pause(); }); dx = 0; }
      if(e.cancelable) e.preventDefault(); var n = performance.now(), dt = Math.max(1, n - g.lt); g.v = .8 * ((t.clientX - g.lx) / dt) + .2 * g.v; g.lx = t.clientX; g.lt = n; var p = Math.max(0, Math.min(1, g.p + dx / mdW())); g.at = p; MD.an.forEach(function(a){ a.currentTime = p * 1000; }); }, { capture:true, passive:false });
    function lift(e){ var k = g; g = null; if(!k || k.ax !== "x") return; if(performance.now() - k.lt > 90) k.v = 0; var open = e.type === "touchcancel" ? k.was : k.at + k.v * 120 / mdW() > .5; if(open){ mdGo(1, k.v); mdHist(); if(!k.was) drawerLive(mdBox()); } else { mdGo(0, k.v); if(MD.hist){ MD.hist = false; if(history.state && history.state.pth === "feeds"){ OX._skipPop = true; history.back(); } } } }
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
      + '<p class="p3-dim" style="margin:12px 0 0;font-size:13px">Your students, your link and your full university commission stay free on every plan.</p></div>', { title:"Welcome gift" });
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
  function detailHtml(id){
    var s = C.by[id]; if(!s) return '<div class="p3-calm"><b>Student not found</b></div>';
    var sg = stageOf(id).i, ap = C.apps.filter(function(a){ return a.profile_id === id; }), dc = C.docs.filter(function(d){ return d.profile_id === id; }), ns = nextStep(s), cs = s.counsellor_id && C.staff[s.counsellor_id];
    return '<div class="p3-dh">' + face(s, "lg") + '<div><h2>' + E(OX.name(s) || "Student") + "</h2><small>Added " + E(OX.date(s.created_at)) + '</small></div><button class="p3-btn soft sm" onclick="OXP3.space(\'' + J(id) + '\',this)">' + I("chat") + '<span>Space</span></button><button class="p3-ib" aria-label="More" onclick="OXP3.more(\'' + J(id) + '\')">' + I("more") + "</button></div>"
      + '<ol class="p3-track">' + STAGES.map(function(x, i){ return '<li class="' + (i < sg ? "done" : i === sg ? "now" : "") + '" style="--i:' + i + '"><i>' + (i < sg ? I("check") : "") + "</i><small>" + E(x[0]) + "</small></li>"; }).join("") + "</ol>"
      + '<div class="p3-box"><h3>Applications</h3>' + (ap.length ? ap.map(function(a){ var pg = a.programmes || {}, u = (pg.universities || {}).name; return '<div class="p3-li">' + I("cap") + "<span><b>" + E(pg.course || "Programme") + "</b><small>" + E([u, a.choice_rank ? "Choice " + a.choice_rank : ""].filter(Boolean).join(" · ")) + "</small></span>" + pill(ST[a.status] || a.status, TONE[a.status]) + "</div>"; }).join("") : '<p class="p3-dim">No application yet.</p>') + "</div>"
      + '<div class="p3-box"><h3>Documents</h3>' + (dc.length ? dc.map(function(d){ var t = DOCS[d.status] || ["In review", "amber"]; return '<div class="p3-li">' + I("doc") + "<span><b>" + E(DOCK[d.kind] || (d.kind ? String(d.kind).replace(/_/g, " ").replace(/^./, function(c){ return c.toUpperCase(); }) : "Document")) + "</b><small>" + E(d.uploaded_at ? OX.ago(d.uploaded_at) : "") + "</small></span>" + pill(t[0], t[1]) + "</div>"; }).join("") : '<p class="p3-dim">Nothing uploaded yet.</p>') + "</div>"
      + '<div class="p3-box p3-next"><h3>Next step</h3><p>' + E(ns.t) + '</p><div class="p3-acts"><button class="p3-btn gold full" onclick="OXP3.space(\'' + J(id) + '\',this)">' + I("chat") + "<span>" + E(ns.b) + "</span></button>" + ((s.whatsapp || s.phone) ? '<button class="p3-btn soft" onclick="OXP3.wa(\'' + J(id) + '\')">' + I("wa") + "<span>WhatsApp</span></button>" : "") + "</div></div>"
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
  function usd(n){ return "$" + (n % 1 ? n.toFixed(2) : n); }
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
        + (cur ? '<button type="button" class="p3-pln-help">Change or stop your plan</button>' : '<p class="p3-pln-fine">It renews every month until you stop it: write to the myORBUNI team and we do it the same day. Your students, your link and your full university commission stay free on every plan.</p>');
      var go = foot.querySelector(".p3-pln-go"); go.onclick = function(){ X.buyPlan(t, off, first, go); }; var h = foot.querySelector(".p3-pln-help"); if(h) h.onclick = function(){ X.coun(h); }; }
    seg.onclick = function(e){ var b = e.target.closest("[data-t]"); if(!b || b.dataset.t === sel) return; var d = TIER[b.dataset.t] - TIER[sel]; sel = b.dataset.t; draw(d); };
    var x0 = 0, y0 = 0; body.addEventListener("touchstart", function(e){ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive:true }); body.addEventListener("touchend", function(e){ var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if(x0 < 34 || Math.abs(dx) < 60 || Math.abs(dy) > 50) return; var n = PT.findIndex(function(t){ return t.id === sel; }) + (dx < 0 ? 1 : -1); if(!PT[n]) return; sel = PT[n].id; draw(dx < 0 ? 1 : -1); try{ orbTap("tick"); }catch(_){} }, { passive:true });
    draw(); };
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
  var EFACE = "commission";
  async function earnings(box, arg){
    if(arg === "wallet") EFACE = "wallet";
    box.innerHTML = '<div class="p3-pg p3-earn"><div class="p3-earn-top p3-r p3-on"><h1 class="p3-title">Earnings</h1>' + seg("p3-face", [["commission","Commission"],["wallet","Wallet"]], EFACE) + '</div><div id="p3-eface"></div></div>';
    var fc = box.querySelector("#p3-face"), host = box.querySelector("#p3-eface");
    requestAnimationFrame(function(){ segMove(fc, true); });
    fc.onclick = function(e){ var b = e.target.closest("button[data-v]"); if(!b || b.getAttribute("data-v") === EFACE) return; EFACE = b.getAttribute("data-v"); fc.querySelectorAll("button").forEach(function(x){ x.classList.toggle("on", x === b); }); segMove(fc); try{ history.replaceState(history.state, "", location.pathname + location.search + "#x/wallet" + (EFACE === "wallet" ? "/wallet" : "")); }catch(_){} host.classList.remove("p3-swap"); void host.offsetWidth; host.classList.add("p3-swap"); paintFace(); };
    function paintFace(){ X.unwallet(); if(EFACE === "wallet") return walletPane(host); return commission(host); }
    return paintFace();
  }
  async function commission(box){
    box.innerHTML = skel("list");
    await load(); if(!approved()) return locked(box);
    var m = await moneyLoad(true); await plan();
    if(m.err){ box.innerHTML = OX.fail ? OX.fail(m.err, { title:"Earnings didn’t load" }) : "Earnings didn’t load"; return; }
    var r = rate(), tot = m.total || 0, pp = tot ? m.paid / tot : 0, ag = C.ag || {};
    var pend = m.t.filter(function(x){ return x.status !== "paid"; }), oldest = pend.map(function(x){ return x.occurred_on || x.created_at; }).sort()[0];
    function series(){
      var now = new Date(), n = RANGE === "1m" ? 30 : RANGE === "3m" ? 13 : 12, out = [];
      for(var i = n - 1; i >= 0; i--){
        var a, b, lab, full;
        if(RANGE === "1m"){ a = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); b = new Date(a.getTime() + 864e5); lab = i % 5 ? "" : a.getDate(); full = a.toLocaleDateString(undefined, { month:"short", day:"numeric" }); }
        else if(RANGE === "3m"){ a = new Date(now.getTime() - (i + 1) * 7 * 864e5); b = new Date(a.getTime() + 7 * 864e5); lab = ""; full = "Week of " + a.toLocaleDateString(undefined, { month:"short", day:"numeric" }); }
        else { a = new Date(now.getFullYear(), now.getMonth() - i, 1); b = new Date(now.getFullYear(), now.getMonth() - i + 1, 1); lab = a.toLocaleDateString(undefined, { month:"short" }).slice(0, 1); full = a.toLocaleDateString(undefined, { month:"long", year:"numeric" }); }
        var v = m.t.filter(function(x){ var d = new Date((x.occurred_on || x.created_at || "") + (x.occurred_on && x.occurred_on.length === 10 ? "T12:00:00" : "")); return d >= a && d < b; }).reduce(function(s, x){ return s + Number(x.amount || 0); }, 0);
        out.push({ v:v, lab:lab, full:full });
      }
      if(RANGE === "all"){ var by = {}; m.t.forEach(function(x){ var k = String(x.occurred_on || x.created_at || "").slice(0, 7); if(k) by[k] = (by[k] || 0) + Number(x.amount || 0); }); var ks = Object.keys(by).sort(); if(ks.length) out = ks.map(function(k){ return { v:by[k], lab:"", full:new Date(k + "-01T12:00:00").toLocaleDateString(undefined, { month:"long", year:"numeric" }) }; }); }
      return out;
    }
    var S = [];
    function pick(i){ var x = S[i]; if(!x) return; box.querySelectorAll("#p3-bars span").forEach(function(b, j){ b.classList.toggle("sel", j === i); }); var o = box.querySelector("#p3-pick"); o.innerHTML = "<b>" + E(money(x.v, m.cur)) + "</b><small>" + E(x.full) + "</small>"; }
    function chart(){
      S = series(); var mx = Math.max.apply(null, S.map(function(x){ return x.v; }).concat([1])), sum = S.reduce(function(a, x){ return a + x.v; }, 0), last = 0;
      S.forEach(function(x, i){ if(x.v) last = i; });
      var bars = box.querySelector("#p3-bars"); bars.style.setProperty("--n", S.length);
      bars.innerHTML = S.map(function(x, i){ return '<span data-i="' + i + '" style="--h:' + Math.max(x.v ? 8 : 3, Math.round(x.v / mx * 100)) + '%;--i:' + i + '"' + (x.v ? "" : ' class="z"') + "><i></i><small>" + E(x.lab) + "</small></span>"; }).join("");
      box.querySelector("#p3-csum").textContent = money(sum, m.cur);
      bars.classList.remove("go"); void bars.offsetWidth; requestAnimationFrame(function(){ bars.classList.add("go"); }); pick(last);
    }
    var acts = [["withdraw", SV.down, "Withdraw", "OXP3.withdraw()"], ["share", SV.link, "Share link", "OXP3.share(this)"], ["csv", I("doc"), "Statement", "OXP3.csv(this)"], ["plan", I("star"), planName(), "OXP3.plans()"]];
    box.innerHTML = '<div class="p3-pg">'
      + '<p class="p3-deal p3-r">' + (r != null ? "You earn <b>" + E(r) + "%</b> of every service fee your students pay." : "You earn commission on every service fee your students pay.") + ' Commission clears once the university confirms enrolment. <button class="p3-info" aria-label="Getting paid" onclick="OXP3.info(\'payout\')">i</button></p>'
      + '<section class="p3-wcard p3-r" id="p3-wcard"><div class="p3-wc-mesh" aria-hidden="true"></div><div class="p3-wc-sheen" aria-hidden="true"></div>'
      + '<div class="p3-wc-head">' + GLOBE + '<b class="p3-wm"><i>my</i>ORBUNI</b><span>Partner</span></div>'
      + '<div class="p3-wc-mid"><small>Commission balance</small><b data-count="' + tot + '" data-cur="' + E(m.cur) + '">' + E(money(tot, m.cur)) + "</b></div>"
      + '<div class="p3-wc-foot"><span>' + E(String(ag.agency_name || "").toUpperCase()) + "</span><span>" + E(money(m.paid, m.cur)) + " paid</span></div></section>"
      + '<div class="p3-wact p3-r">' + acts.map(function(a){ return '<button onclick="' + a[3] + '"><span class="p3-wact-ic' + (a[0] === "withdraw" ? " gold" : "") + '">' + a[1] + (a[0] === "csv" && PLAN.lvl < 2 ? '<em class="p3-mini-lock">' + I("lock") + "</em>" : "") + "</span><small>" + E(a[2]) + "</small></button>"; }).join("") + "</div>"
      + '<section class="p3-card p3-split p3-r"><header><h2>Where your money is</h2></header><div class="p3-sbar"><i class="paid" style="--w:' + (pp * 100).toFixed(1) + '%"></i><i class="way" style="--w:' + ((1 - pp) * 100).toFixed(1) + '%"></i></div>'
      + '<div class="p3-leg"><div><span class="dot paid"></span><small>Paid to you</small><b data-count="' + m.paid + '" data-cur="' + E(m.cur) + '">' + E(money(m.paid, m.cur)) + '</b></div><div><span class="dot way"></span><small>On the way</small><b data-count="' + m.pending + '" data-cur="' + E(m.cur) + '">' + E(money(m.pending, m.cur)) + "</b></div></div></section>"
      + '<section class="p3-card p3-next2 p3-r">' + ring(pp) + '<div><small>Next payout</small><b>' + E(money(m.pending, m.cur)) + " on the way</b><p>" + (pend.length ? pend.length + " commission" + (pend.length > 1 ? "s" : "") + " clearing" + (oldest ? " · oldest from " + E(OX.date(oldest)) : "") + ". Paid out once the university confirms enrolment." : "Nothing waiting. New commission shows up here the moment a student pays.") + '</p><button class="p3-paym" onclick="OXP3.withdraw()"><span class="p3-ic">' + SV.card + "</span><span><b>Payout method</b><small>Your wallet, bank or mobile money</small></span>" + chev() + "</button></div></section>"
      + '<section class="p3-card p3-chart p3-r"><header><div><small class="p3-dim">Earned</small><h2 id="p3-csum"></h2></div>' + seg("p3-range", [["1m","1M"],["3m","3M"],["1y","1Y"],["all","All"]], RANGE) + '</header><div class="p3-pick" id="p3-pick"></div><div class="p3-bars" id="p3-bars"></div></section>'
      + '<section class="p3-card p3-tx p3-r"><header><h2>Latest activity</h2></header>'
      + (m.all.length ? m.all.slice(0, 40).map(function(x){ var paid = x.status === "paid", vd = x.status === "void", nm = who(x) || "Commission";
          return '<div class="p3-txr">' + OX.face(nm, null, null, null, null) + '<span class="p3-txm"><b>' + E(nm) + "</b><small>" + E((x.description || "Commission").replace(/\s*·.*$/, "")) + " · " + E(x.occurred_on ? OX.date(x.occurred_on) : "") + '</small></span><span class="p3-txa"><b class="' + (vd ? "void" : paid ? "paid" : "way") + '">+' + E(money(x.amount, x.currency || m.cur)) + "</b><small>" + (vd ? "Cancelled" : paid ? "Paid" : "On the way") + "</small></span></div>"; }).join("")
        : '<div class="p3-calm">' + I("money") + "<b>No commission yet</b><small>It appears here the moment a student you referred pays.</small></div>")
      + "</section></div>";
    chart();
    var rg = box.querySelector("#p3-range"); requestAnimationFrame(function(){ segMove(rg, true); });
    rg.onclick = function(e){ var b = e.target.closest("button[data-v]"); if(!b) return; RANGE = b.getAttribute("data-v"); rg.querySelectorAll("button").forEach(function(x){ x.classList.toggle("on", x === b); }); segMove(rg); chart(); };
    var bars = box.querySelector("#p3-bars");
    function scrub(e){ var t = document.elementFromPoint(e.clientX, e.clientY), s = t && t.closest && t.closest("#p3-bars span"); if(s) pick(Number(s.getAttribute("data-i"))); }
    bars.addEventListener("pointerdown", function(e){ scrub(e); bars.setPointerCapture && bars.setPointerCapture(e.pointerId); }); bars.addEventListener("pointermove", function(e){ if(e.buttons || e.pointerType === "mouse") scrub(e); });
    tilt(box.querySelector("#p3-wcard"));
    after(box);
    setTimeout(function(){ box.querySelectorAll(".p3-sbar i").forEach(function(i){ i.classList.add("go"); }); var fg = box.querySelector(".p3-ring .fg"); if(fg) fg.classList.add("go"); }, 250);
  }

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
  async function walletPane(box){
    box.innerHTML = '<div class="p3-pg p3-wall"><div class="p3-card p3-wload p3-r"><span class="p3-spin"></span><div><b>Opening your wallet</b><small>Connecting securely…</small></div></div></div>';
    after(box);
    var tk;
    try{ tk = await walletToken(); }catch(e){ return walletMsg(box, "alert", "Your wallet didn’t open", (e && e.message) || "Try again in a minute.", true); }
    if(!tk.ready) return walletMsg(box, "clock", "Your wallet is being set up", "myORBUNI is creating your wallet. It appears here as soon as it’s ready — usually the same day you’re approved.");
    var W; try{ W = await whopLib(); }catch(e){ return walletMsg(box, "alert", "The wallet didn’t load", "Check your connection and try again.", true); }
    box.innerHTML = '<div class="p3-pg p3-wall">'
      + '<p class="p3-deal p3-r">Your own myORBUNI wallet. Commission lands here when it’s paid out; withdraw it to your bank, mobile money or crypto whenever you like. <button class="p3-info" aria-label="How your wallet works" onclick="OXP3.info(\'wallet\')">i</button></p>'
      + '<div id="p3-w-act" class="p3-wslot p3-wslot-a p3-r"></div>'
      + '<section class="p3-card p3-wcardw p3-r"><div id="p3-w-bal" class="p3-wslot"></div><div class="p3-wrow" id="p3-w-row"></div></section>'
      + '<section class="p3-card p3-r" id="p3-w-links" hidden><header><h2>Payment links</h2><button class="p3-lnk" onclick="OXP3.request()">New</button></header><div id="p3-w-ll"></div></section>'
      + '<section class="p3-card p3-r"><header><h2>Activity</h2></header><div id="p3-w-acts" class="p3-wslot tall"></div></section>' + adsCard()
      + '<p class="p3-pw p3-r">' + I("shield") + '<span>Protected payments. Your bank details are encrypted and never shown to anyone at myORBUNI.</span></p></div>';
    after(box);
    try{
      var wh = W({ appearance:theme() });
      var acc = tk.account_id, at = tk.token; WL.tok = at; WL.at = Date.now();
      WL.d = wh.dashboard.create({ accountId:acc, accessToken:at, appearance:theme() });
      WL.d.create("required-actions", { kind:"individual" }).mount("#p3-w-act");
      WL.w = wh.wallet.create({ accountId:acc, accessToken:at, appearance:theme(), onIdentityVerificationRequested:function(){ X.verify(); } });
      WL.w.create("balances").create("balance").mount("#p3-w-bal");
      var cp = tk.caps || {}; WL.caps = cp;
      /* paying people needs its own pass (Whop refuses its people list to a sub-account's pass, and the bank list to this one) */
      if(tk.people_token) WL.wp = wh.wallet.create({ accountId:acc, accessToken:tk.people_token, appearance:theme(), onIdentityVerificationRequested:function(){ X.verify(); } });
      /* Send opens in our own sheet so it only offers what this wallet is allowed to do */
      /* the money row, like the one people know: Send, Request, Deposit, Withdraw */
      var row = [["send", I("send"), "Pay", "OXP3.pay()", cp.send], ["request", SV.down.replace('M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14', 'M12 20V9M7.5 13.5 12 9l4.5 4.5M5 4.5h14'), "Request", "OXP3.request()", true], ["deposit", I("plus"), "Deposit", "OXP3.deposit()", true], ["withdraw", SV.down, "Withdraw", "OXP3.withdrawW()", true]];
      document.getElementById("p3-w-row").innerHTML = row.filter(function(x){ return x[4]; }).map(function(x){ return '<button onclick="' + x[3] + '"><span class="p3-wact-ic' + (x[0] === "withdraw" ? " gold" : "") + '">' + x[1] + "</span><small>" + x[2] + "</small></button>"; }).join("");
      linksCard();
      WL.w.create("activity", { maxItems:25 }).mount("#p3-w-acts");
      WL.acc = acc;
      /* tokens last an hour: refresh quietly before then */
      var again = function(){ WL.t = setTimeout(async function(){ try{ await freshToken(true); }catch(e){} again(); }, 40 * 60 * 1000); }; again();
    }catch(e){ walletMsg(box, "alert", "Your wallet didn’t open", "It couldn’t open right now. Try again in a minute.", true); }
  }
  function walletMsg(box, ic, t, sub, retry){ box.innerHTML = '<div class="p3-pg p3-wall"><div class="p3-card p3-calm p3-r">' + I(ic === "alert" ? "help" : ic) + "<b>" + E(t) + "</b><small>" + E(sub) + "</small>" + (retry ? '<button class="p3-btn soft" onclick="OX.go(\'wallet\',\'wallet\')">' + I("refresh") + "<span>Try again</span></button>" : "") + "</div></div>"; after(box); }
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
  X.send = X.pay = async function(){
    if(!WL.w) return OX.go("wallet", "wallet");
    var cp = WL.caps || {};
    OX.sheet('<div class="p3-pay"><div class="p3-wload"><span class="p3-spin"></span><div><b>Getting your people</b></div></div></div>', { title:"Pay" });
    var el = [].slice.call(document.querySelectorAll(".p3-pay")).pop(); if(!el) return;
    var t = await team(), mine = me().id || P().id; PAYP = {};
    var ppl = [];
    if(t.owner && t.owner.id && t.owner.id !== mine && t.owner.email) ppl.push(t.owner);
    (t.members || []).forEach(function(m){ if(m.id !== mine && m.email) ppl.push(m); });
    ppl.forEach(function(m){ PAYP["t:" + m.id] = { id:m.email, name:m.name || m.email, username:null, profilePicUrl:null, kind:"email" }; });
    var rc = recents(); rc.forEach(function(r){ PAYP["r:" + r.id] = r; });
    var ways = [["link", SV.link, "Send with a link", "Anyone can claim it \u00b7 share on WhatsApp", cp.links],
      ["person", I("user"), "Someone on myORBUNI", "Find them by name or username", !!WL.wp],
      ["bank", SV.bank, "Bank transfer", "Add the account once, then send in its currency", true],
      ["momo", I("phone"), "Mobile money", "M-Pesa, MTN, Airtel and more", true],
      ["crypto", SV.coin, "Crypto", "Pay a wallet in USDC and other coins", true]];
    el.innerHTML = '<label class="p3-pay-q">' + I("search") + '<input type="email" inputmode="email" autocomplete="off" placeholder="Pay by email address"><button type="button" class="p3-pay-go" aria-label="Continue">' + I("chev") + "</button></label>"
      + '<div class="p3-pay-h"><b>Your team</b><button class="p3-lnk" data-w="team">' + (ppl.length ? "Manage" : "Add people") + "</button></div>"
      + '<div class="p3-pstrip">' + (ppl.length ? ppl.map(function(m){ return bub("t:" + m.id, m.name || m.email, null, m.photo); }).join("") : "") + '<button class="p3-pbub add" data-w="team"><span class="p3-padd">' + I("plus") + "</span><b>Add</b></button></div>"
      + (rc.length ? '<div class="p3-pay-h"><b>Recent</b></div><div class="p3-pstrip">' + rc.map(function(r){ return bub("r:" + r.id, r.name || r.username || "Recipient", r.username ? "@" + r.username : null, r.profilePicUrl); }).join("") + "</div>" : "")
      + '<div class="p3-pay-h"><b>Ways to pay</b></div><div class="p3-ways">' + ways.filter(function(w){ return w[4]; }).map(function(w){ return '<button class="p3-li" data-w="' + w[0] + '"><span class="p3-ic">' + w[1] + "</span><span><b>" + w[2] + "</b><small>" + w[3] + "</small></span>" + chev() + "</button>"; }).join("") + "</div>"
      + '<p class="p3-pw">' + I("shield") + "<span>You see the name and the amount before anything is sent.</span></p>";
    var q = el.querySelector(".p3-pay-q input");
    function byEmail(){ var v = q.value.trim().toLowerCase(); if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v)){ q.parentNode.classList.remove("shake"); void q.offsetWidth; q.parentNode.classList.add("shake"); q.focus(); return; } paySend(el, { initialRecipient:{ id:v, name:v, username:null, profilePicUrl:null, kind:"email" } }); }
    q.onkeydown = function(e){ if(e.key === "Enter"){ e.preventDefault(); byEmail(); } };
    el.querySelector(".p3-pay-go").onclick = byEmail;
    el.onclick = function(e){
      var p = e.target.closest("[data-p]"), w = e.target.closest("[data-w]");
      if(p && PAYP[p.getAttribute("data-p")]){ try{ orbTap("tick"); }catch(_){} return paySend(el, { initialRecipient:PAYP[p.getAttribute("data-p")] }); }
      if(!w) return; w = w.getAttribute("data-w");
      if(w === "team"){ try{ OX.closeSheet(true); }catch(_){} return X.team(); }
      paySend(el, w === "person" ? { title:"Who are you paying?" } : {}, w);
    };
  };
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
      ["links", SV.link, "Payment links", "OX.go('wallet','wallet')", "#5e5ce6"],
      ["statements", I("doc"), "Statements", "OX.go('wallet');setTimeout(function(){var b=document.querySelector('[onclick*=\\'OXP3.csv\\']');b&&b.click()},900)", "#64d2ff", "growth"],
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
      ["analytics", I("chart"), "Analytics", "OXP3.soon('Analytics','Sign-ups, offers and earnings by month, by source and by programme.','analytics')", "#64d2ff", "soon"],
      ["customers", I("users"), "Customers", "OXP3.soon('Customers','Everyone who paid one of your payment links, with their history.','customers')", "#bf5af2", "soon"]
    ]]
  ];
  X.go2 = function(fn){ OX.go("wallet", "wallet"); var n = 0, t = setInterval(function(){ if(WL.w || ++n > 40){ clearInterval(t); if(WL.w) X[fn](); } }, 150); };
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
    var lock = lvl < 2 ? PILL(I("lock") + "Growth") : "", beta = PILL("Beta", "beta"), soon = PILL("Soon");
    var app = window.OXAPP && !OXAPP.standalone();
    return [
      ["Money", [
        ["OX.go('wallet','wallet')", I("wallet"), "Wallet", "Your balance and every payment"],
        ["OXP3.go2pay()", I("send"), "Pay", "Your team, a person, a bank, mobile money or crypto"],
        ["OXP3.go2('request')", SV.link, "Request money", "Send a payment link to anyone"],
        ["OXP3.go2('withdrawW')", SV.down, "Withdraw", "To your bank, mobile money or crypto"],
        ["OXP3.go2('deposit')", I("plus"), "Deposit", "Add money to your wallet"],
        ["OX.go('wallet');setTimeout(function(){var b=document.querySelector('[onclick*=\\'OXP3.csv\\']');b&&b.click()},900)", I("doc"), "Statements", "Download your history", lock]
      ]],
      ["Students", [
        ["OX.go('students')", I("users"), "Students", "Everyone you brought, by stage"],
        ["OXP3.add()", I("plus"), "Add a student", "Name, email and WhatsApp"],
        ["OX.go('apps')", I("doc"), "Applications", "Every application and offer"],
        ["OXP3.housing()", I("home"), "Student housing", "Residences to show your students"],
        ["OX.go('progs')", I("cap"), "Programmes", "Courses, fees and scholarships"]
      ]],
      ["Grow", [
        ["OX.go('market')", I("grid"), "Marketplace", "Sell your services: bank account, translation, airport and more", PILL("New")],
        ["OXP3.share()", SV.link, "Share your link", "Everyone who signs up through it is yours"],
        ["OXP3.site()", I("globe"), "On your website", "A button with your link inside, one line to paste"],
        ["OX.go('ai')", SV.spark, "<i>my</i>ORBUNI AI", "Ask about your students and programmes", lock],
        ["OX.go('home')", I("globe"), "Feed", "News from myORBUNI"],
        ["OXP3.ads()", SV.ads, "Ads", "Find students with paid ads", beta],
        ["OXP3.planOrGift()", I("star"), "Your plan", '<span id="p3-hub-plan">' + E(planName()) + " \u00b7 the blue tick and more</span>"]
      ]],
      ["Agency", [
        ["OXP3.team()", I("users"), "Your team", "Up to 5 people, each with their own permissions"],
        ["OX.go('spaces')", I("chat"), "Space", "Your chats with the myORBUNI team and your people"],
        ["OXP3.soon('Analytics','Sign-ups, offers and earnings by month, by source and by programme.','analytics')", I("chart"), "Analytics", "Sign-ups, offers and earnings", soon],
        ["OXP3.soon('Customers','Everyone who paid one of your payment links, with their history.','customers')", I("users"), "Customers", "Everyone who paid your links", soon]
      ]],
      ["Support", [
        ["OXP3.coun(this)", I("chat"), "Message the myORBUNI team", "Students, documents or payments"],
        ["orbHelp()", I("help"), "Help and support", "Answers, contact and report a problem"],
        ["OXP3.tour(true)", I("play"), "Replay the welcome tour", "A quick look around the portal"]
      ]],
      ["Account", [
        ["OX.go('alerts')", I("bell"), "Notifications", "Updates on your students and payments", '<span id="p3-hub-un"></span>'],
        app ? ["OXAPP.open()", I("phone"), "Get the app", "Add myORBUNI to your home screen"] : null,
        ["OXP3.settings()", I("gear"), "Settings", "Profile, password, appearance and language"],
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
      + '<button class="p3-hme-ed" onclick="OXP3.settings()">Edit</button></div>'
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
  X.settings = function(){ OX.go("more", "settings"); };
  async function settingsPage(b){
    var p = P(), ag = (C && C.ag) || {};
    var th = (function(){ try{ return localStorage.getItem("orb-theme") || "dark"; }catch(e){ return "dark"; } })(), lang = (document.documentElement.lang || "en").slice(0, 2);
    function fld(n, l, v, t){ return '<label class="p3-fld"><small>' + l + '</small><input class="p3-in" name="' + n + '" ' + (t ? 'type="' + t + '" ' : "") + 'value="' + E(v || "") + '" autocomplete="off"></label>'; }
    function seg(id, opts, on){ return '<div class="p3-seg" id="' + id + '">' + opts.map(function(o){ return '<button data-v="' + o[0] + '"' + (o[0] === on ? ' class="on"' : "") + ">" + o[1] + "</button>"; }).join("") + "</div>"; }
    b.innerHTML = '<div class="p3-pg p3-set"><div class="p3-set-h p3-r"><button class="p3-ib" aria-label="Back" onclick="OX.go(\'more\')">' + I("back") + '</button><h1 class="p3-title">Settings</h1></div>'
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
    ["/assets/img/hd/c-istanbul-p1200.webp", ""],
    ["https://images.unsplash.com/photo-1623613229313-5e59f698526f?auto=format&fit=crop&w=1400&q=72", "Ibrahim Uzun"],
    ["https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?auto=format&fit=crop&w=1400&q=72", "RUT MIIT"],
    ["https://images.unsplash.com/photo-1738334383330-cce0db3cdee1?auto=format&fit=crop&w=1400&q=72", "Ahmet Kahveci"],
    ["https://images.unsplash.com/photo-1623439845420-6eb167001b2a?auto=format&fit=crop&w=1400&q=72", "Ibrahim Uzun"]
  ];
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
      { ic:I("wallet"), k:"Earnings", t:"Your own wallet", s:"You keep the full university commission for your students. It lands in your myORBUNI wallet, and you withdraw to your bank, mobile money or crypto. Verify your ID once before your first withdrawal." },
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
  async function wsheet(title, kind, opts){
    if(!WL.w) return OX.go("wallet", "wallet");
    try{ await freshToken(); }catch(e){}
    OX.sheet('<div id="p3-ws" class="p3-wslot tall"></div>', { title:title });
    try{ if(WL.x && WL.x.destroy) WL.x.destroy(); }catch(e){}
    try{ WL.x = WL.w.create(kind, Object.assign({ onDone:function(){ try{ OX.closeSheet(true); }catch(e){} OX.toast("Done"); } }, opts || {})); WL.x.mount("#p3-ws"); }catch(e){ OX.toast("That couldn\u2019t open", true); }
  }
  X.deposit = function(){ wsheet("Add money", "deposit"); };
  X.withdrawW = function(){ wsheet("Withdraw", "withdraw"); };
  /* Request: amount on a keypad, one-time or monthly, then a payment link with a QR code */
  var RQ = { v:"", billing:"one_time" };
  function rqAmt(){ var v = RQ.v || "0"; return "$" + v; }
  function rqPaint(el){ el.querySelector(".p3-rq-amt").textContent = rqAmt(); el.querySelector(".p3-rq-amt").classList.toggle("z", !RQ.v);
    el.querySelectorAll(".p3-rq-bill button").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-b") === RQ.billing); }); }
  X.request = function(){
    RQ = { v:"", billing:"one_time" };
    var keys = ["1","2","3","4","5","6","7","8","9",".","0","del"];
    OX.sheet('<div class="p3-rq"><div class="p3-rq-amt z">$0</div><div class="p3-rq-bill"><button data-b="one_time" class="on">One-time</button><button data-b="monthly">Monthly</button></div>'
      + '<div class="p3-rq-quick">' + [25, 50, 100].map(function(n){ return '<button data-q="' + n + '">$' + n + "</button>"; }).join("") + "</div>"
      + '<input class="p3-rq-for" maxlength="80" placeholder="What is it for? e.g. Application fee">'
      + '<div class="p3-rq-pad">' + keys.map(function(k){ return '<button data-k="' + k + '">' + (k === "del" ? I("back") : k) + "</button>"; }).join("") + "</div>"
      + '<button class="p3-btn gold full p3-rq-go">' + SV.link + "<span>Create payment link</span></button></div>", { title:"Request payment" });
    var el = [].slice.call(document.querySelectorAll(".p3-rq")).pop(); if(!el) return;
    el.onclick = function(e){
      var k = e.target.closest("[data-k]"), q = e.target.closest("[data-q]"), b = e.target.closest("[data-b]");
      if(k){ k = k.getAttribute("data-k"); if(k === "del") RQ.v = RQ.v.slice(0, -1); else if(k === "." ){ if(RQ.v.indexOf(".") < 0) RQ.v = (RQ.v || "0") + "."; } else { if(/\.\d\d$/.test(RQ.v) || RQ.v.replace(".", "").length >= 7) return; RQ.v = (RQ.v === "0" ? "" : RQ.v) + k; } try{ orbTap("tick"); }catch(_){} }
      if(q) RQ.v = q.getAttribute("data-q");
      if(b) RQ.billing = b.getAttribute("data-b");
      if(k || q || b) rqPaint(el);
    };
    el.querySelector(".p3-rq-go").onclick = async function(){
      var amt = Number(RQ.v || 0), btn = this;
      if(!(amt >= 1)){ var a = el.querySelector(".p3-rq-amt"); a.classList.remove("shake"); void a.offsetWidth; a.classList.add("shake"); return; }
      busy(btn, true, "Creating link\u2026");
      try{
        var r = await sb().functions.invoke("partner-setup", { body:{ action:"request", amount:amt, billing:RQ.billing, title:el.querySelector(".p3-rq-for").value.trim() } });
        var d = r.data || {}; if(!d.ok){ var m = d.error || ""; if(!m && r.error){ try{ m = (await r.error.context.json()).error; }catch(_){ } } throw new Error(m || "The link couldn\u2019t be made."); }
        rqDone(el, d); linksCard();
      }catch(e){ busy(btn, false); OX.toast(e.message, true); }
    };
  };
  function qrLib(){ return new Promise(function(ok, no){ if(window.qrcode) return ok(window.qrcode); var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js"; s.onload = function(){ window.qrcode ? ok(window.qrcode) : no(); }; s.onerror = no; document.head.appendChild(s); }); }
  async function rqDone(el, d){
    el.innerHTML = '<div class="p3-rq-done"><small>' + E(d.title) + '</small><b>' + E(money(d.amount)) + (d.billing === "monthly" ? " a month" : " one-time") + '</b><div class="p3-qr" id="p3-qr"><span class="p3-spin"></span></div>'
      + '<code>' + E(String(d.url).replace("https://", "")) + '</code><div class="p3-rq-acts"><button onclick="OXP3.copy(\'' + J(d.url) + '\')">' + I("copy") + '<small>Copy link</small></button><button onclick="OXP3.shareUrl(\'' + J(d.url) + "','" + J(d.title) + '\')">' + I("send") + '<small>Share link</small></button><a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(d.title + " \u2014 " + money(d.amount) + ": " + d.url) + '">' + I("wa") + "<small>WhatsApp</small></a></div></div>";
    try{ orbTap("success"); }catch(e){}
    try{ var Q = await qrLib(), qr = Q(0, "M"); qr.addData(d.url); qr.make(); el.querySelector("#p3-qr").innerHTML = qr.createSvgTag({ cellSize:5, margin:2, scalable:true }); }catch(e){ el.querySelector("#p3-qr").innerHTML = '<small class="p3-dim">QR code didn\u2019t load</small>'; }
  }
  X.shareUrl = function(u, t){ if(navigator.share) navigator.share({ title:t || "Payment", url:u }).catch(function(){}); else X.copy(u); };
  async function linksCard(){
    var c = document.getElementById("p3-w-links"); if(!c) return;
    try{ var r = await sb().functions.invoke("partner-setup", { body:{ action:"links" } }); var l = (r.data && r.data.links) || [];
      if(!l.length){ c.hidden = true; return; } c.hidden = false;
      c.querySelector("#p3-w-ll").innerHTML = l.slice(0, 8).map(function(x){ return '<div class="p3-li"><span class="p3-ic">' + SV.link + "</span><span><b>" + E(x.title) + "</b><small>" + E(money(x.amount) + (x.billing === "monthly" ? " a month" : "")) + " \u00b7 " + E(OX.ago(x.created_at)) + '</small></span><button class="p3-ib" aria-label="Copy" onclick="OXP3.copy(\'' + J(x.url) + '\')">' + I("copy") + "</button></div>"; }).join("");
    }catch(e){ c.hidden = true; }
  }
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
    box.innerHTML = '<div class="p3-pg p3-ail">'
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
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Work</h4>' + it("OXP3.team()", I("users"), "Your team", "Add up to 5 people and choose what they can do") + it("OX.go('wallet','wallet');setTimeout(function(){OXP3.pay()},900)", I("send"), "Pay someone", "Your team, anyone by email, bank, mobile money or crypto") + it("OX.go('apps')", I("chart"), "Applications", "Every application and where it is") + it("OX.go('spaces')", I("chat"), "Space", "The myORBUNI team and your people") + it("OX.go('alerts')", I("bell"), "Notifications", "") + it("OX.search()", I("search"), "Search", "Students and programmes") + "</section>"
      + '<section class="p3-card p3-r"><h4 class="p3-mh">Account</h4>' + it("OX.classic('settings','Agency settings')", I("gear"), "Agency details and password", "") + it("OX.meMenu()", I("sun"), "Appearance and language", "") + it("orbHelp()", I("help"), "Help and support", "") + it("OX.signOut()", I("out"), "Sign out", "") + "</section></div>";
  }

  /* ---------- registration ---------- */
  function sec(o){ var s = R.byId[o.id]; if(!s){ s = { id:o.id }; R.sections.push(s); R.byId[o.id] = s; } Object.keys(o).forEach(function(k){ s[k] = o[k]; }); return s; }
  sec({ id:"overview", label:"Overview", tab:"Overview", icon:"home", noHead:true, wide:true, render:overview });
  sec({ id:"students", label:"Students", tab:"Students", icon:"users", nav:true, noHead:true, wide:true, render:studentsPage });
  sec({ id:"updates", label:"Updates", tab:"Updates", icon:"inbox", wide:true, render:function(b, a, c){ var al = R.byId.alerts; return al && al.render ? al.render(b, a, c) : null; } });
  sec({ id:"ai", label:"myORBUNI AI", tab:"AI", icon:"star", nav:true, noHead:true, wide:true, render:aiPage });
  sec({ id:"wallet", label:"Earnings", tab:"Earnings", icon:"wallet", nav:true, noHead:true, wide:true, render:earnings });
  sec({ id:"more", label:"You", tab:"More", icon:"grid", noHead:true, wide:true, render:async function(b, a){ if(a === "apps"){ OX.go("apps"); return; } if(a === "settings") return settingsPage(b);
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
  new MutationObserver(function(){ if(WL.w && !document.getElementById("p3-w-bal")) X.unwallet(); }).observe(document.documentElement, { attributes:true, attributeFilter:["class"] });
  R.after = function(){
    if(!OX.el) return;
    OX.el.classList.add("no-fab", "p3"); H.classList.add("p3-on");
    /* iPhone zooms the whole page when a small text box inside the wallet gets focus, and the page is left zoomed and
       sliding sideways. Keep the page at its own width: no auto-zoom (pinch zoom on iPhone still works). */
    try{ var vm = document.querySelector('meta[name="viewport"]'); if(vm && !/maximum-scale/.test(vm.content)) vm.setAttribute("content", "width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"); }catch(e){}
    var p = P(), nm = OX.name(p);
    var top = document.createElement("header"); top.className = "p3-top";
    top.innerHTML = '<button class="p3-ib p3-fl p3-plus" aria-label="Create" onclick="OXP3.create()">' + I("plus") + '</button>'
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
    function pillAmt(){ var b = innerWidth < 900 && OX.el && OX.el.getAttribute("data-sec") === "overview" ? OX.el.querySelector(".p3-total b[data-count]") : null, on = !!b && b.getBoundingClientRect().bottom < 62;
      if(on){ var a = pill.querySelector(".p3-swt-a"); if(!a){ a = document.createElement("b"); a.className = "p3-swt-a"; pill.insertBefore(a, pill.querySelector(".p3-swt-ch")); } a.textContent = money(Number(b.getAttribute("data-count")) || 0, b.getAttribute("data-cur")); }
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
    var lib = R.byId.library; if(lib && !lib.__ref){ lib.__ref = 1; var o = lib.render; lib.render = async function(box, arg, col){ var out = await o.apply(this, arguments); try{ if(!arg){ await data(); if(D.code){ var d = document.createElement("div"); d.style.padding = "12px 16px 0"; d.innerHTML = card(true); box.insertBefore(d, box.firstChild); } } }catch(e){} return out; }; }
  }
  hook(); var hn = 0, ht = setInterval(function(){ hook(); if(++hn > 40) clearInterval(ht); }, 500);
})();
