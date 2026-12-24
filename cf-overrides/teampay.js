/* Team pay (24 Dec 2026, owner: "how much we'll pay ... so that he can really arrange it well"). Every amount comes from the database; this file holds none.
   Each person sees their own fees. Operations reports an arrival. Finance confirms, never their own. The 10th is pay day. */
(function(){
  if(window.ORBTP) return; var D = document, S = null, C = null, PK = 1, TM = 0;
  function E(s){ return OX.esc(s == null ? "" : s); }
  function cue(k){ try{ window.orbCue ? orbCue(k) : window.orbTap && orbTap(k); }catch(e){} }
  function M(n){ n = Number(n) || 0; return (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits:n % 1 ? 2 : 0, maximumFractionDigits:2 }); }
  function day(d, y){ if(!d) return ""; var x = new Date(String(d).slice(0, 10) + "T12:00:00"); return x.toLocaleDateString("en-GB", y ? { day:"numeric", month:"long", year:"numeric" } : { day:"numeric", month:"long" }); }
  function who(id){ return (S.team || []).filter(function(p){ return p.id === id; })[0]; }
  function nm(id){ var p = who(id); return p ? (p.id === S.me ? p.name + " (you)" : p.name) : "Somebody"; }
  function rpc(n, a){ return OX.sb().rpc(n, a || {}); }
  function face(n, p, id){ return OX.face(n || "Student", p, null, null, id); }
  var ST = { asked:["To confirm", "am"], due:["Confirmed", "bl"], ready:["Ready", "ok"], paid:["Paid", "ok"], cancelled:["Stopped", ""] };

  function open(){ C = OX.push("Team pay", OX.skel ? OX.skel(4) : ""); if(!C) return; C.classList.add("tp"); S = null; load(); clearInterval(TM);
    TM = setInterval(function(){ if(!C || !C.isConnected){ clearInterval(TM); return; } if(!D.hidden && !D.querySelector(".ox-sheet.on,#orb-ask")) load(true); }, 20000); }
  function load(quiet){ return rpc("team_pay_home").then(function(r){ if(!C || !C.isConnected) return; if(r.error){ if(!quiet) C.innerHTML = OX.empty("Team pay didn’t load", OX.err(r.error), ""); return; }
    var j = JSON.stringify(r.data); if(quiet && j === C.__j) return; C.__j = j; S = r.data; draw(); }); }

  function pill(s){ var x = ST[s] || [s, ""]; return '<span class="tp-p ' + x[1] + '">' + E(x[0]) + "</span>"; }
  function sum(l){ return l.reduce(function(n, i){ return n + Number(i.amount); }, 0); }

  function top(){ var due = S.mine.filter(function(i){ return i.state === "due"; }), rd = S.mine.filter(function(i){ return i.state === "ready"; }), back = Number(S.back || 0);
    var on = due.map(function(i){ return i.pay_on; }).sort()[0] || S.next, next = due.filter(function(i){ return i.pay_on === on; }), later = sum(due) - sum(next), v = Math.max(0, sum(next) - back);
    return '<section class="tp-top"><small>Next pay day, ' + E(day(on)) + '</small><b class="tp-n">' + E(M(v)) + "</b><p>"
      + (next.length ? next.length + (next.length === 1 ? " confirmed fee" : " confirmed fees") + (later > 0 ? ". " + M(later) + " more after that" : "") + "." : "Your fees show here as soon as they are confirmed.")
      + (back > 0 ? " " + M(back) + " comes off for a refund." : "") + "</p>"
      + '<div class="tp-acts">' + (rd.length ? '<button type="button" class="ox-btn" data-w>Withdraw ' + E(M(sum(rd))) + "</button>" : "") + '<button type="button" class="ox-btn ghost" data-ask>Ask for a fee</button></div></section>'; }

  function confirmList(){ var L = S.cases.filter(function(c){ return c.state === "reported"; }), A = S.asks || []; if(!S.finance) return "";
    var h = '<h2 class="tp-h">To confirm' + (L.length + A.length ? ' <i class="tp-c">' + (L.length + A.length) + "</i>" : "") + "</h2>"; if(!L.length && !A.length) return h + '<p class="tp-no">Nothing waiting.</p>';
    return h + L.map(function(c){ var mine = c.by === S.me; return '<div class="tp-r">' + face(c.name, c.photo, c.student) + '<div class="tp-b"><b>' + E(c.name) + "</b><span>" + E(c.pack) + " · " + (c.letter ? "admission letter issued" : "arrived " + E(day(c.on))) + "</span>" + (c.note && !c.letter ? "<span>" + E(c.by_name || "") + ": " + E(c.note) + "</span>" : "") + (mine ? '<span class="tp-am">You reported it, so the other person in finance confirms.</span>' : "") + "</div>" + (mine ? "" : '<button type="button" class="ox-btn" data-cf="' + E(c.id) + '">Check</button>') + "</div>"; }).join("")
      + A.map(function(a){ var p = who(a.person) || {}, own = a.person === S.me || a.by === S.me; return '<div class="tp-r" data-item="' + E(a.id) + '">' + face(p.name, p.photo, a.person) + '<div class="tp-b"><b>' + E(p.name || "Somebody") + " · " + E(M(a.amount)) + "</b><span>" + E(a.label) + (a.who ? " · " + E(a.who) : "") + "</span>" + (a.note ? "<span>" + E(a.note) + "</span>" : "")
        + (own ? '<span class="tp-am">The other person in finance confirms this one.</span></div>' : '<div class="tp-acts"><button type="button" class="ox-btn" data-ok="1">Confirm</button><button type="button" class="ox-btn ghost" data-ok="0">No</button></div></div>') + "</div>"; }).join(""); }

  function waiting(){ if(!S.finance && !S.ops) return ""; var L = S.cases.filter(function(c){ return c.state === "working"; });
    return '<h2 class="tp-h">On the way</h2>' + (L.length ? L.map(function(c){ return '<div class="tp-r">' + face(c.name, c.photo, c.student) + '<div class="tp-b"><b>' + E(c.name) + "</b><span>" + E(c.pack) + " · " + (c.letter ? "waits for the admission letter" : "waits for the arrival") + "</span></div>" + (c.letter ? "" : '<button type="button" class="ox-btn ghost" data-ar="' + E(c.id) + '">Has arrived</button>') + "</div>"; }).join("") : '<p class="tp-no">Students show here by themselves when their service fee is fully paid.</p>'); }

  function mine(){ var L = S.mine; return '<h2 class="tp-h">Your fees</h2>' + (L.length ? L.map(function(i){ return '<div class="tp-r">' + (i.who ? face(i.who, i.photo, i.student) : '<span class="tp-ic">' + OX.i("money") + "</span>") + '<div class="tp-b"><b>' + E(i.label) + "</b><span>" + (i.who ? E(i.who) + " · " + E(i.pack) : E(i.note || "")) + "</span><span>" + (i.state === "asked" ? "Waits for finance" : i.state === "due" ? "Pay day " + E(day(i.pay_on)) : i.state === "ready" ? "Ready since " + E(day(i.pay_on)) : E(day(i.pay_on, 1))) + (Number(i.cut) > 0 ? " · " + E(M(i.cut)) + " taken off for a refund" : "") + '</span></div><div class="tp-e"><b>' + E(M(i.amount)) + "</b>" + pill(i.state) + (i.state === "asked" && !i.who ? '<button type="button" class="tp-x" data-no="' + E(i.id) + '">Take back</button>' : "") + "</div></div>"; }).join("") : '<p class="tp-no">No fees yet.</p>'); }

  function rates(){ var P = ["Standard", "Plus", "Premier"], own = S.rates.filter(function(r){ return !r.pack.Project; }), pr = S.rates.filter(function(r){ return r.pack.Project; }); if(!S.rates.length) return "";
    return '<h2 class="tp-h">What you earn for each student</h2><table class="tp-t"><thead><tr><th></th>' + P.map(function(p){ return '<th scope="col">' + p + "</th>"; }).join("") + "</tr></thead><tbody>" + own.map(function(r){ return '<tr><th scope="row">' + E(r.label) + (r.key === "close" ? "<small>only if you closed the student</small>" : r.key === "housing" ? "<small>only if you booked the housing</small>" : "") + "</th>" + P.map(function(p){ var a = r.pack[p]; return "<td>" + (Number(a) ? E(M(a)) : "–") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>"
      + pr.map(function(r){ return '<p class="tp-no"><b>' + E(M(r.pack.Project)) + "</b> for each " + E(r.label.toLowerCase()) + ".</p>"; }).join("")
      + '<p class="tp-no">Standard is earned when the admission letter is issued. Plus and Premier are earned when the student has arrived. What is confirmed by the 6th is paid on the 10th.</p>'; }

  function everyone(){ if(!S.finance) return ""; return '<h2 class="tp-h">Everybody, not yet paid</h2>' + (S.team || []).map(function(p){ return '<div class="tp-r sm">' + face(p.name, p.photo, p.id) + '<div class="tp-b"><b>' + E(p.name) + "</b><span>" + E(p.job || "") + '</span></div><div class="tp-e"><b>' + E(M(p.due)) + "</b></div></div>"; }).join(""); }

  function plan(){ if(!S.finance || !(S.plan || []).length) return ""; if(PK >= S.plan.length) PK = 0; var p = S.plan[PK], left = p.price - p.fee - p.cost - p.budget - p.team, L = [["Payment fee, about", p.fee, "a"], ["Transport, at most", p.cost, "b"], ["Ads, content and systems", p.budget, "c"], ["Team, if every fee is paid", p.team, "d"], ["Left for the company", left, "e"]].filter(function(x){ return x[1] > 0; });
    return '<h2 class="tp-h">Where a package goes</h2><div class="tp-seg" role="tablist">' + S.plan.map(function(x, i){ return '<button type="button" role="tab" aria-selected="' + (i === PK) + '" data-pk="' + i + '">' + E(x.name) + "</button>"; }).join("") + '</div><div class="tp-pl"><div class="tp-bar" aria-hidden="true">' + L.map(function(x){ return '<i class="' + x[2] + '" style="flex-grow:' + x[1] + '"></i>'; }).join("") + '</div><dl><div class="t"><dt>Student pays</dt><dd>' + E(M(p.price)) + "</dd></div>" + L.map(function(x){ return "<div" + (x[2] === "e" ? ' class="t"' : "") + '><dt><i class="' + x[2] + '"></i>' + x[0] + "</dt><dd>" + E((x[2] === "e" ? "" : "−") + M(x[1])) + "</dd></div>"; }).join("") + "</dl>"
      + '<p class="tp-no">Premier also pays a visa agent when one is needed. After the reserve and the founder capital, the rest is shared every quarter: ' + (S.share || []).map(function(x){ return E(x.name) + " " + E(x.pct) + "%"; }).join(", ") + ".</p></div>"; }

  function done(){ if(!S.finance) return ""; var L = S.cases.filter(function(c){ return c.state === "confirmed"; }); if(!L.length) return ""; return '<h2 class="tp-h">Confirmed students</h2>' + L.map(function(c){ var I = c.items || []; return '<details class="tp-d"><summary class="tp-r">' + face(c.name, c.photo, c.student) + '<div class="tp-b"><b>' + E(c.name) + "</b><span>" + E(c.pack) + (Number(c.back) > 0 ? " · " + Math.round(c.back * 100) + "% refunded" : "") + '</span></div><div class="tp-e"><b>' + E(M(sum(I))) + '</b></div></summary><div class="tp-in">' + I.map(function(i){ return "<p><span>" + E(nm(i.person)) + " · " + E(i.label) + "</span><b>" + E(M(i.amount)) + "</b></p>"; }).join("") + (c.open ? '<button type="button" class="tp-x" data-un="' + E(c.id) + '">Undo this confirmation</button>' : "") + "</div></details>"; }).join(""); }

  function draw(){ var y = C.scrollTop, op = [].map.call(C.querySelectorAll("details[open] [data-un]"), function(b){ return b.dataset.un; });
    C.innerHTML = top() + confirmList() + waiting() + mine() + rates() + done() + everyone() + plan(); C.scrollTop = y;
    op.forEach(function(id){ var b = C.querySelector('[data-un="' + id + '"]'); if(b) b.closest("details").open = true; }); wire(); }

  function act(b, p, okText){ if(b.disabled) return; var t = b.textContent; b.disabled = true; b.textContent = "One moment"; return p.then(function(r){ if(r.error){ b.disabled = false; b.textContent = t; OX.toast(OX.err(r.error), true); return false; } cue("success"); if(okText) OX.toast(okText); return load().then(function(){ return true; }); }, function(){ b.disabled = false; b.textContent = t; OX.toast("That didn’t work. Check your internet and try again.", true); return false; }); }

  function wire(){ function on(q, f){ [].forEach.call(C.querySelectorAll(q), function(b){ b.onclick = function(){ f(b); }; }); }
    on("[data-w]", function(){ payoutsX(); }); on("[data-ask]", ask); on("[data-cf]", function(b){ check(find(b.dataset.cf)); }); on("[data-ar]", function(b){ arrived(find(b.dataset.ar)); });
    on("[data-pk]", function(b){ PK = +b.dataset.pk; cue("select"); draw(); var n = C.querySelector('[data-pk="' + PK + '"]'); if(n) n.focus({ preventScroll:true }); });
    on("[data-ok]", function(b){ act(b, rpc("team_pay_answer", { p_item:b.closest("[data-item]").dataset.item, p_ok:b.dataset.ok === "1" }), b.dataset.ok === "1" ? "Confirmed" : "They are told"); });
    on("[data-no]", function(b){ act(b, rpc("team_pay_answer", { p_item:b.dataset.no, p_ok:false }), "Taken back"); });
    on("[data-un]", function(b){ orbAskYes("Undo this confirmation?", "The fees of this student go back to “To confirm”.", "Undo", true).then(function(y){ if(y) act(b, rpc("team_pay_undo", { p_case:b.dataset.un }), "Undone"); }); }); }
  function find(id){ return S.cases.filter(function(c){ return c.id === id; })[0]; }
  function fail(b, r, go, t){ var e = b.querySelector(".tp-er"); go.disabled = false; go.textContent = t; e.textContent = r && r.error ? OX.err(r.error) : "That didn’t work. Check your internet and try again."; e.hidden = false; cue("error"); }
  function send(b, go, name, args, text){ var t = go.textContent; go.disabled = true; go.textContent = "One moment"; b.querySelector(".tp-er").hidden = true; rpc(name, args).then(function(r){ if(r.error) return fail(b, r, go, t); try{ OX.closeSheet(); }catch(e){} cue("success"); OX.toast(text); load(); }, function(){ fail(b, null, go, t); }); }

  /* finance: who closed the student, who booked the housing, and what everybody gets */
  function check(c){ if(!c) return; var cl = c.agency ? "" : c.closer && who(c.closer) ? c.closer : "", ho = c.housing && who(c.housing) ? c.housing : "";
    function row(k){ return '<div class="tp-who" role="radiogroup" data-k="' + k + '">' + [{ id:"", name:"Nobody" }].concat(S.team).map(function(p){ return '<button type="button" role="radio" data-id="' + E(p.id) + '">' + (p.id ? face(p.name, p.photo, null) : '<span class="tp-none"></span>') + "<span>" + E(p.name) + "</span></button>"; }).join("") + "</div>"; }
    var b = OX.sheet('<div class="tp-f"><div class="tp-r">' + face(c.name, c.photo, null) + '<div class="tp-b"><b>' + E(c.name) + "</b><span>" + E(c.pack) + " · " + (c.letter ? "admission letter issued" : "arrived " + E(day(c.on))) + "</span></div></div>"
      + "<h3>Who closed this student?</h3>" + (c.agency ? '<p class="tp-no">' + E(c.agency) + " brought this student, so there is no closing fee.</p>" : row("c")) + "<h3>Who booked the housing?</h3>" + row("h") + '<dl class="tp-sum"></dl><p class="tp-er" role="alert" hidden></p><button type="button" class="ox-btn wide" data-go></button></div>', { title:"Check and confirm" }); if(!b) return;
    var go = b.querySelector("[data-go]");
    function paint(){ [].forEach.call(b.querySelectorAll(".tp-who"), function(g){ var v = g.dataset.k === "c" ? cl : ho; [].forEach.call(g.querySelectorAll("button"), function(x){ var o = x.dataset.id === v; x.classList.toggle("on", o); x.setAttribute("aria-checked", o); }); });
      var L = (c.fees || []).map(function(f){ var p = f.key === "close" ? cl : f.key === "housing" ? ho : f.person; return p && { p:p, f:f, own:p === S.me && (f.key === "close" || f.key === "housing") }; }).filter(Boolean), t = L.reduce(function(n, x){ return n + x.f.amount * (1 - (c.back || 0)); }, 0);
      b.querySelector(".tp-sum").innerHTML = L.map(function(x){ return "<div><dt>" + E(nm(x.p)) + "<small>" + E(x.f.label) + (x.own ? ". The other person in finance confirms this one" : "") + "</small></dt><dd>" + E(M(x.f.amount * (1 - (c.back || 0)))) + "</dd></div>"; }).join("") + '<div class="t"><dt>Together</dt><dd>' + E(M(t)) + "</dd></div>";
      go.textContent = "Confirm " + M(t); }
    [].forEach.call(b.querySelectorAll(".tp-who button"), function(x){ x.onclick = function(){ if(x.parentNode.dataset.k === "c") cl = x.dataset.id; else ho = x.dataset.id; cue("select"); paint(); }; }); paint();
    go.onclick = function(){ send(b, go, "team_pay_confirm", { p_case:c.id, p_closer:cl || null, p_housing:ho || null }, "Confirmed"); }; }

  function today(){ var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function arrived(c){ if(!c) return; var b = OX.sheet('<div class="tp-f"><div class="tp-r">' + face(c.name, c.photo, null) + '<div class="tp-b"><b>' + E(c.name) + "</b><span>" + E(c.pack) + '</span></div></div><label class="tp-l"><span>Day of arrival</span><input type="date" class="ox-in" max="' + today() + '" value="' + today() + '"></label><label class="tp-l"><span>How do you know?</span><textarea class="ox-in" rows="3" maxlength="400" placeholder="For example: I picked them up at the airport, photo is in the chat"></textarea></label><p class="tp-er" role="alert" hidden></p><button type="button" class="ox-btn wide" data-go disabled>Report the arrival</button><p class="tp-no">Finance confirms it, then the fees are paid on the next pay day.</p></div>', { title:"Student has arrived" }); if(!b) return;
    var go = b.querySelector("[data-go]"), d = b.querySelector("input"), n = b.querySelector("textarea"); function ok(){ go.disabled = !d.value || d.value > today() || n.value.trim().length < 5; } d.oninput = n.oninput = ok;
    go.onclick = function(){ send(b, go, "team_pay_report", { p_case:c.id, p_on:d.value, p_note:n.value.trim() }, "Finance is told"); }; }

  function ask(){ var md = S.media, k = md ? "media" : "extra", rate = md && S.rates.filter(function(r){ return r.key === "media"; })[0]; 
    var b = OX.sheet('<div class="tp-f">' + (md ? '<div class="tp-seg" role="tablist"><button type="button" role="tab" data-k="media">Media project</button><button type="button" role="tab" data-k="extra">Other work</button></div>' : "") + '<label class="tp-l" data-am><span>Amount agreed</span><span class="tp-mo"><i>$</i><input class="ox-in" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Amount in dollars"></span></label><label class="tp-l"><span>What was the work?</span><textarea class="ox-in" rows="3" maxlength="400"></textarea></label><p class="tp-er" role="alert" hidden></p><button type="button" class="ox-btn wide" data-go disabled>Ask</button><p class="tp-no">Agree the amount in writing before you start the work. Finance confirms it here.</p></div>', { title:"Ask for a fee" }); if(!b) return;
    var go = b.querySelector("[data-go]"), a = b.querySelector("[data-am] input"), n = b.querySelector("textarea"); function val(){ var t = a.value.replace(/[$\s]/g, ""); if(/,\d{1,2}$/.test(t) && t.indexOf(".") < 0) t = t.replace(",", "."); t = t.replace(/,/g, ""); return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : NaN; }
    function ok(){ var v = k === "media" ? Number(rate.pack.Project) : val(); b.querySelector("[data-am]").hidden = k === "media"; [].forEach.call(b.querySelectorAll("[data-k]"), function(x){ x.setAttribute("aria-selected", x.dataset.k === k); }); go.textContent = v >= 1 ? "Ask for " + M(v) : "Ask"; go.disabled = !(v >= 1 && v <= 5000) || n.value.trim().length < 5; }
    a.oninput = n.oninput = ok; [].forEach.call(b.querySelectorAll("[data-k]"), function(x){ x.onclick = function(){ k = x.dataset.k; cue("select"); ok(); }; }); ok();
    go.onclick = function(){ send(b, go, "team_pay_ask", { p_what:k, p_amount:k === "media" ? null : val(), p_note:n.value.trim() }, "Finance is asked"); }; }
  window.ORBTP = { open:open };
})();
