/* Hiring, in the team portal (25 Dec 2026, owner: hire like Consulting.com). Everybody who applied, their answers in the order they gave them, three scores, one next step.
   The database decides who sees this (nobody with limited access) and who may score, move and pause (only the people who manage hiring). */
(function(){
  if(window.ORBHR) return; var D = document, C = null, S = null, TM = 0, F = "open", JF = "", TAB = "apps", W = null;
  function E(s){ return OX.esc(s == null ? "" : s); }
  function cue(k){ try{ window.orbCue ? orbCue(k) : window.orbTap && orbTap(k); }catch(e){} }
  function rpc(n, a){ return OX.sb().rpc(n, a || {}); }
  function ic(d){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var I = { wa:"M4 20l1.300-4A8 8 0 1 1 8 18.800zM9 8.500c0 4 3 6.500 6 6.500M9 8.500l1.500 2M15 15l-2-1.500", mail:"M3 6h18v12H3zM3 7l9 6 9-6", cv:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4", link:"M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700L12 17", warn:"M12 8v5M12 16.500h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", go:"M9 6l6 6-6 6" };
  var ST = [["new", "New"], ["reviewing", "Reading"], ["task", "Task"], ["call", "Call"], ["offer", "Offer"], ["hired", "Hired"], ["declined", "Not now"]];
  var FL = { agency:"Works with another agency", legal:"Not sure they may freelance", english:"English 5 or lower" };
  var HR = { "0":"Under 5", "5":"5 to 10", "10":"10 to 20", "20":"20 to 30", "30":"More than 30" }, FO = { instagram:"Instagram", tiktok:"TikTok", youtube:"YouTube", facebook:"Facebook", friend:"A friend", university:"Their university", partner:"A partner", other:"Somewhere else" };
  var SC = [["english", "English"], ["proof", "Proof of work"], ["answers", "Answers"]];
  /* the short task for each job: a real piece of the work */
  var TK = {
    "student-counsellor":"A student writes: “I finished school with average grades. I want to study engineering and my father can pay $3,000 a year.” Please send me the exact message or voice note you would answer with.",
    "partner-success-manager":"Please write an email to a school in Kenya that has never heard of us. About 120 words, so that they want a call.",
    "student-support":"Three messages arrive at once: “Where is my offer letter?”, “My mother wants to talk to someone” and “I landed and nobody is here”. Please write your three replies, in the order you would send them.",
    "arrival-and-housing-coordinator":"Four students land on the same night at both Istanbul airports, between 22:00 and 03:00. Please send me your plan.",
    "student-content-creator":"Please film 30 seconds: the thing nobody told you about studying in Türkiye.",
    "short-form-video-editor":"I will send you raw clips. Please make one 20-second Reel with two different openings.",
    "campus-ambassador":"Please write the message you would send to a friend at home who asks how you got in."
  };
  function stage(a){ var s = a.stage || "new"; return s === "replied" ? "reviewing" : s; }
  function sname(k){ return (ST.filter(function(x){ return x[0] === k; })[0] || ["", ""])[1]; }
  function first(a){ return String(a.name || "").trim().split(/\s+/)[0] || ""; }
  function score(a){ var s = a.scores || {}, v = SC.map(function(x){ return +s[x[0]] || 0; }).filter(Boolean); return v.length ? Math.round(v.reduce(function(p, c){ return p + c; }, 0) / v.length * 10) / 10 : 0; }
  function days(a){ return Math.floor((Date.now() - new Date(a.created_at)) / 864e5); }
  function late(a){ return stage(a) === "new" && days(a) >= 5; }
  function by(id){ return (S.apps || []).filter(function(a){ return a.id === id; })[0]; }
  function hit(a){ return (!JF || a.slug === JF || (!a.slug && JF === "old")) && (F === "all" || (F === "open" ? ["hired", "declined"].indexOf(stage(a)) < 0 : stage(a) === F)); }

  function open(id){ C = OX.push("Careers", OX.skel ? OX.skel(4) : ""); if(!C) return; C.classList.add("hr"); F = "open"; JF = ""; TAB = "apps"; load().then(function(){ if(id && by(id)) one(id); }); clearInterval(TM);
    TM = setInterval(function(){ if(!C || !C.isConnected){ clearInterval(TM); return; } if(!D.hidden && !D.querySelector(".hr-1 textarea:focus")) load(true); }, 20000); }
  function load(quiet){ return W || (W = rpc("job_hiring").then(function(r){ W = null; if(!C || !C.isConnected) return; if(r.error){ if(!quiet) C.innerHTML = OX.empty("This didn’t load", OX.err(r.error), ""); return; }
    var j = JSON.stringify(r.data); if(quiet && j === C.__j) return; C.__j = j; S = r.data; draw(); }, function(){ W = null; if(!quiet) C.innerHTML = OX.empty("This didn’t load", "Check your internet and try again.", ""); })); }
  function n(k){ return S.apps.filter(function(a){ return (!JF || a.slug === JF) && (k === "all" || (k === "open" ? ["hired", "declined"].indexOf(stage(a)) < 0 : stage(a) === k)); }).length; }
  function draw(){ if(!C || !S) return; var y = C.scrollTop;
    C.innerHTML = '<nav class="hr-t" role="tablist">' + [["apps", "Applications", S.apps.length], ["jobs", "Jobs", S.roles.length]].map(function(t){ return '<button type="button" role="tab" data-t="' + t[0] + '" aria-selected="' + (TAB === t[0]) + '">' + t[1] + "<em>" + t[2] + "</em></button>"; }).join("") + "</nav>" + (TAB === "apps" ? apps() : jobs());
    C.scrollTop = y; if(!C.__w){ C.__w = 1; C.addEventListener("click", tap); C.addEventListener("change", function(e){ if(e.target.matches("[data-j]")){ JF = e.target.value; draw(); } }); C.addEventListener("keydown", function(e){ if((e.key === "Enter" || e.key === " ") && e.target.matches("[data-a]")){ e.preventDefault(); one(e.target.dataset.a); } }); } }
  function apps(){ if(!S.apps.length) return OX.empty("Nobody has applied yet", "Share a job from the Jobs tab. New applications arrive here with every answer.", '<button type="button" class="ox-btn" data-t="jobs">See the jobs</button>');
    var L = S.apps.filter(hit), U = [["open", "Open"]].concat(ST, [["all", "All"]]);
    return '<div class="hr-f" role="group" aria-label="Step">' + U.map(function(x){ var c = n(x[0]); return '<button type="button" data-f="' + x[0] + '" aria-pressed="' + (F === x[0]) + '"' + (c || F === x[0] || x[0] === "open" || x[0] === "all" ? "" : " hidden") + ">" + x[1] + "<em>" + c + "</em></button>"; }).join("") + '</div><label class="hr-s"><select data-j aria-label="Job"><option value="">All jobs</option>' + S.roles.map(function(r){ return '<option value="' + E(r.slug) + '"' + (JF === r.slug ? " selected" : "") + ">" + E(r.title) + "</option>"; }).join("") + "</select></label>"
      + (L.length ? '<div class="hr-l">' + L.map(row).join("") + "</div>" : '<p class="hr-0">Nobody here.</p>'); }
  function row(a){ var x = a.answers || {}, s = stage(a), k = score(a), d = days(a); return '<article class="hr-r" role="button" tabindex="0" data-a="' + E(a.id) + '">' + OX.face(a.name || "?", null) + '<div><h3>' + E(a.name) + "</h3><p>" + E(a.role_applied || "Open application") + "</p><small>" + E([x.city, x.country].filter(Boolean).join(", ") || a.email) + " · " + (d < 1 ? "today" : d === 1 ? "yesterday" : d + " days ago") + '</small></div><span class="hr-e"><b class="hr-p ' + s + '">' + (late(a) ? "Answer now" : sname(s)) + "</b>" + (k ? "<i>" + k + " of 5</i>" : (a.flags || []).length ? '<i class="am">' + (a.flags.length === 1 ? "1 thing to check" : a.flags.length + " things to check") + "</i>" : "") + "</span></article>"; }
  function jobs(){ return '<div class="hr-l">' + S.roles.map(function(r){ var c = S.apps.filter(function(a){ return a.slug === r.slug; }).length, on = r.status === "open"; return '<article class="hr-j"><div><h3>' + E(r.title) + "</h3><p>" + (c ? c + (c === 1 ? " application" : " applications") : "No applications yet") + (on ? "" : " · not on the website") + '</p></div><button type="button" class="hr-ib" data-copy="' + E(r.slug) + '" aria-label="Copy the link of ' + E(r.title) + '">' + ic(I.link) + '</button><button type="button" class="hr-sw" role="switch" aria-checked="' + on + '" data-sw="' + E(r.slug) + '" aria-label="' + E(r.title) + ' is open"' + (S.can ? "" : " disabled") + "><i></i></button></article>"; }).join("") + '</div><button type="button" class="hr-old" data-old>Team members and other roles' + ic(I.go) + "</button>"; }
  function copy(t){ function ok(){ cue("success"); OX.toast("Link copied"); } function no(){ OX.toast(t); } try{ navigator.clipboard.writeText(t).then(ok, no); }catch(e){ no(); } }
  function tap(e){ var t = e.target, b;
    if((b = t.closest("[data-t]"))){ TAB = b.dataset.t; cue("tick"); C.scrollTop = 0; return draw(); }
    if((b = t.closest("[data-f]"))){ F = b.dataset.f; cue("tick"); var f = C.querySelector(".hr-f"), x = f ? f.scrollLeft : 0; draw(); f = C.querySelector(".hr-f"); if(f) f.scrollLeft = x; return; }
    if((b = t.closest("[data-copy]"))) return copy("https://myorbuni.com/careers/" + b.dataset.copy + "/");
    if((b = t.closest("[data-old]"))) return OX.go("m", "jobs:old");
    if((b = t.closest("[data-sw]"))){ var r = S.roles.filter(function(x){ return x.slug === b.dataset.sw; })[0], was = r.status; r.status = was === "open" ? "paused" : "open"; cue("select"); b.setAttribute("aria-checked", r.status === "open"); b.closest(".hr-j").querySelector("p").textContent = b.closest(".hr-j").querySelector("p").textContent.replace(" · not on the website", "") + (r.status === "open" ? "" : " · not on the website");
      return rpc("job_role_set", { p_slug:r.slug, p_status:r.status }).then(function(q){ if(q.error){ r.status = was; draw(); OX.toast(OX.err(q.error), true); } else C.__j = ""; }, function(){ r.status = was; draw(); OX.toast("That did not save. Check your internet and try again.", true); }); }
    if((b = t.closest("[data-a]"))) one(b.dataset.a); }

  /* one person */
  function hello(a, s){ var f = first(a), me = ""; try{ me = String(OX.prof().first_name || "").trim(); }catch(e){} var h = "Hi " + f + ", " + (me ? "this is " + me + " from myORBUNI. " : "this is myORBUNI. ");
    if(s === "task") return h + "Thank you for your application as " + a.role_applied + ". We like it. Here is a short task: " + (TK[a.slug] || "") + " Two days are fine.";
    if(s === "call") return h + "Well done with the task. Let’s talk for 20 minutes. Which day and time works for you this week?";
    if(s === "offer") return h + "We would like to work with you as " + a.role_applied + ". I will send you the contract to read. Do you have any questions first?";
    if(s === "hired") return h + "Welcome to the team! I will send you your sign-in and the plan for your first days.";
    if(s === "declined") return h + "Thank you for your time and your honest answers. For " + a.role_applied + " we chose someone else this time. You are welcome to apply again.";
    return h + "Thank you for your application as " + a.role_applied + ". I am reading it now and have a question: "; }
  function fact(k, v){ return v ? "<div><dt>" + k + "</dt><dd>" + E(v) + "</dd></div>" : ""; }
  function safe(u){ return /^https?:\/\//i.test(u || "") ? u : ""; }
  function one(id){ var a = by(id); if(!a) return; cue("tick"); var p = OX.push(a.name || "Application", ""); if(!p) return; p.classList.add("hr", "hr-1"); var T = 0, SAVED = "";
    function paint(){ var x = a.answers || {}, s = stage(a), so = String(x.social || "").trim(), h = so.replace(/^@/, "");
      p.innerHTML = '<header class="hr-h">' + OX.face(a.name || "?", null, 64) + "<div><h2>" + E(a.name) + "</h2><p>" + E(a.role_applied || "Open application") + "</p><small>" + E([x.city, x.country].filter(Boolean).join(", ")) + "</small></div></header>"
        + '<div class="hr-c">' + (a.phone ? '<a class="hr-b wa" target="_blank" rel="noopener" href="https://wa.me/' + E(String(a.phone).replace(/\D/g, "")) + "?text=" + encodeURIComponent(hello(a, s)) + '">' + ic(I.wa) + "WhatsApp</a>" : "") + '<a class="hr-b" href="mailto:' + E(a.email) + "?subject=" + encodeURIComponent("Your application at myORBUNI") + "&amp;body=" + encodeURIComponent(hello(a, s)) + '">' + ic(I.mail) + "Email</a>" + (a.cv_path ? '<button type="button" class="hr-b" data-cv>' + ic(I.cv) + "CV</button>" : "") + "</div>"
        + '<div class="hr-g"><div class="hr-m">' + ((a.flags || []).length ? '<ul class="hr-w">' + a.flags.map(function(f){ return "<li>" + ic(I.warn) + E(FL[f] || f) + (f === "agency" && x.agency_note ? ": " + E(x.agency_note) : "") + "</li>"; }).join("") + "</ul>" : "")
        + (a.role_answers || []).map(function(q){ var u = q.k === "link" ? safe(q.a) : ""; return '<section class="hr-q"><h3>' + E(q.q) + "</h3><p>" + (u ? '<a href="' + E(u) + '" target="_blank" rel="noopener noreferrer nofollow">' + E(u.replace(/^https?:\/\/(www\.)?/, "")) + "</a>" : E(q.a)) + "</p></section>"; }).join("")
        + (x.why ? '<section class="hr-q"><h3>Why should we choose you?</h3><p>' + E(x.why) + "</p></section>" : "") + (a.message ? '<section class="hr-q"><h3>Message</h3><p>' + E(a.message) + "</p></section>" : "")
        + '<dl class="hr-d">' + fact("Hours a week", HR[x.hours]) + fact("English", x.english ? x.english + " of 10" : "") + fact("Languages", (x.langs || []).join(", ")) + fact("Studies", x.student === "yes" ? [x.programme, x.university, x.year].filter(Boolean).join(", ") : x.student === "no" ? "Not a student" : "") + fact("Would like to earn", x.expect != null ? "$" + Number(x.expect).toLocaleString("en-US") + " a month" : "") + fact("May freelance", { yes:"Yes", no:"No", unsure:"Not sure" }[x.legal]) + fact("Found us through", FO[x.found]) + fact("Sent by", x.refer) + (so ? "<div><dt>Instagram or TikTok</dt><dd>" + (/^[\w.]{2,40}$/.test(h) ? '<a href="https://instagram.com/' + E(h) + '" target="_blank" rel="noopener noreferrer nofollow">@' + E(h) + "</a>" : E(so)) + "</dd></div>" : "") + fact("WhatsApp", a.phone) + fact("Email", a.email) + fact("Applied", new Date(a.created_at).toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" })) + "</dl></div>"
        + '<aside class="hr-a"><h3>Step</h3><div class="hr-st" role="group" aria-label="Step">' + ST.map(function(q){ return '<button type="button" data-s="' + q[0] + '" aria-pressed="' + (s === q[0]) + '"' + (S.can ? "" : " disabled") + ">" + q[1] + "</button>"; }).join("") + "</div><h3>Score</h3>"
        + SC.map(function(q){ var v = +(a.scores || {})[q[0]] || 0; return '<div class="hr-sc"><span>' + q[1] + '</span><div role="group" aria-label="' + q[1] + '">' + [1, 2, 3, 4, 5].map(function(z){ return '<button type="button" data-q="' + q[0] + '" data-v="' + z + '" aria-pressed="' + (v === z) + '"' + (S.can ? "" : " disabled") + ">" + z + "</button>"; }).join("") + "</div></div>"; }).join("")
        + '<h3>Notes</h3><textarea class="ox-in" rows="4" maxlength="4000" aria-label="Notes" placeholder="Only the people who hire see this"' + (S.can ? "" : " disabled") + ">" + E(a.notes || "") + '</textarea><p class="hr-sv" aria-live="polite">' + (S.can ? (a.reviewer_name ? "Last read by " + E(a.reviewer_name) : "") : "You can read this. Nurudeen scores and decides.") + "</p></aside></div>"; }
    function note(t){ var e = p.querySelector(".hr-sv"); if(e) e.textContent = t; }
    function save(){ clearTimeout(T); var ta = p.querySelector("textarea"), k = JSON.stringify([a.scores, ta.value]); if(k === SAVED) return; SAVED = k; note("Saving"); a.notes = ta.value; var was = a.stage;
      rpc("job_review", { p_id:a.id, p_scores:a.scores || {}, p_notes:ta.value }).then(function(r){ if(r.error){ SAVED = ""; note(""); OX.toast(OX.err(r.error), true); return; } note("Saved"); if(was === "new"){ a.stage = "reviewing"; mark(); } draw(); }, function(){ SAVED = ""; note("Not saved. Check your internet."); }); }
    function mark(){ var s = stage(a); p.querySelectorAll("[data-s]").forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.s === s); }); var w = p.querySelector(".hr-b.wa"); if(w) w.href = w.href.replace(/text=.*/, "text=" + encodeURIComponent(hello(a, s))); }
    paint(); p.addEventListener("click", function(e){ var b;
      if(e.target.closest("[data-cv]")) return window.aOpenCV && aOpenCV(a.cv_path);
      if((b = e.target.closest("[data-q]"))){ a.scores = Object.assign({}, a.scores); var v = +b.dataset.v; if(a.scores[b.dataset.q] === v) delete a.scores[b.dataset.q]; else a.scores[b.dataset.q] = v; cue("select"); p.querySelectorAll('[data-q="' + b.dataset.q + '"]').forEach(function(z){ z.setAttribute("aria-pressed", +z.dataset.v === a.scores[b.dataset.q]); }); clearTimeout(T); T = setTimeout(save, 500); return; }
      if((b = e.target.closest("[data-s]"))){ var to = b.dataset.s, was = a.stage; if(stage(a) === to) return; a.stage = to; cue(to === "hired" ? "success" : "select"); mark(); draw();
        rpc("set_job_stage", { p_id:a.id, p_stage:to }).then(function(r){ if(r.error){ a.stage = was; mark(); draw(); OX.toast(OX.err(r.error), true); return; } C.__j = ""; OX.toast(to === "hired" ? "Hired. Give " + first(a) + " a sign-in under Team members" : ["task", "call", "offer", "declined"].indexOf(to) > -1 ? "Moved. The WhatsApp message is ready to send" : "Moved to " + sname(to)); }, function(){ a.stage = was; mark(); draw(); OX.toast("That did not save. Check your internet and try again.", true); }); } });
    p.addEventListener("input", function(e){ if(e.target.tagName === "TEXTAREA"){ note(""); clearTimeout(T); T = setTimeout(save, 900); } }); p.addEventListener("focusout", function(e){ if(e.target.tagName === "TEXTAREA" && e.target.value !== (a.notes || "")) save(); }); }
  window.ORBHR = { open:open };
})();
