/* myorbuni.com/pay/<code> (22 Dec 2026): the bill on one side, the payment form on the other, and a green tick at the end.
   The page never says "paid" by itself: it asks our server, which reads the payment. If the form cannot load, one button opens the
   secure payment page instead. window.__PAY comes from the edge worker (rpc pay_page): no email address, nothing private. */
(function () {
  'use strict';
  var D = document, P = window.__PAY || {}, Q = new URLSearchParams(location.search), root = D.getElementById('pay'), H = D.documentElement;
  var API = 'https://ytsebzdykfeiiuxbdtvr.supabase.co', KEY = 'sb_publishable_mG66ec2eJvB1MCkfVTI8vA_6b-cZYmG';
  function theme() { var t = ''; try { t = localStorage.getItem('orb-theme') || ''; } catch (e) {} if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; H.setAttribute('data-t', t); return t; }
  /* the seller's own look (24 Dec 2026): names from our list, set in Payment settings > Branding. No look chosen: the visitor's own light or dark. */
  var B = P.brand || {}, BGS = { black: '#000000', graphite: '#17181b', navy: '#0a1530', forest: '#0a2017', wine: '#2a0c15', plum: '#1d0f33', white: '#ffffff', cream: '#f8f3e8', sky: '#eaf3ff', mint: '#e8f8ef', rose: '#ffedf1' }, BTS = { blue: '', indigo: '#4f56e3', violet: '#7c4fe0', pink: '#d6409f', red: '#e5484d', orange: '#f76b15', amber: '#ffc53d', green: '#2f9e5b', teal: '#12a594', sky: '#7ce2fe', gray: '#8d8d8d' }, ACC = BTS.hasOwnProperty(B.btn) ? B.btn : 'blue', RAD = { soft: 13, square: 4 }[B.edge] || 14, LOGO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(B.logo || '') ? B.logo : '';
  function dress() {
    var b = BGS.hasOwnProperty(B.bg) ? BGS[B.bg] : '', st = H.style, l = /^(white|cream|sky|mint|rose)$/.test(B.bg);
    if (b) { H.setAttribute('data-t', l ? 'light' : 'dark'); st.setProperty('--bg', b); if (B.bg !== 'black' && !l) { st.setProperty('--card', 'color-mix(in srgb,' + b + ' 93%,#fff)'); st.setProperty('--card2', 'color-mix(in srgb,' + b + ' 87%,#fff)'); } D.querySelectorAll('meta[name=theme-color]').forEach(function (m) { m.content = b; }); }
    if (BTS[ACC]) { st.setProperty('--blue', BTS[ACC]); if (ACC === 'amber' || ACC === 'sky') st.setProperty('--on', '#16130a'); }
    var f = { classic: "Georgia,'Times New Roman',serif", rounded: "ui-rounded,'SF Pro Rounded',Nunito,'Arial Rounded MT Bold',system-ui,sans-serif" }[B.font]; if (f) st.setProperty('--f', f); if (B.edge === 'soft' || B.edge === 'square') H.setAttribute('data-e', B.edge); return H.getAttribute('data-t');
  }
  theme(); var T = dress(), PAY = Q.get('payment') || '';
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n) { n = Number(n) || 0; return n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); }
  function day(d) { return new Date(d + (d.length < 11 ? 'T12:00:00' : '')).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function ini(s) { return String(s || 'O').replace(/\(.*?\)/g, '').replace(/[^\p{L}\p{N} ]/gu, '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase(); }
  function sv(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var LOCK = sv('<rect x="5" y="10.5" width="14" height="9.5" rx="2.6"/><path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/>'), SHIELD = sv('<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6z"/><path d="m9 12 2.2 2.2 3.9-4.2"/>');
  var per = P.billing === 'monthly' ? '<em> a month</em>' : '', bill = P.kind === 'bill', no = P.no ? String(P.no).padStart(4, '0') : '';
  function feel(k) { try { window.orbCue && orbCue(k); } catch (e) {} }
  function head() { return '<header class="py-h"><a href="/"><i>my</i>ORBUNI</a><span>' + LOCK + 'Secure payment</span></header>'; }
  function rows(paid) {
    var r = [['For', E(P.title)]]; if (Number(P.fee)) { r.push(['Price', '$' + num(P.amount - P.fee)]); r.push(['Processing fee', '$' + num(P.fee)]); } if (P.to && bill) r.push(['To', E(P.to)]);
    if (P.due && !paid) { var late = P.due < new Date().toISOString().slice(0, 10); r.push([late ? 'Was due' : 'Pay by', '<span' + (late ? ' class="late"' : '') + '>' + day(P.due) + '</span>']); }
    if (paid) r.push(['Paid to', E(P.agency)]); if (no) r.push(['Bill number', no]);
    return '<dl class="py-r">' + r.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>';
  }
  function home() { var on = false; try { on = Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token/.test(k); }); } catch (e) {} return on ? '<a class="py-b" href="/app/">Back to my portal</a>' : '<a class="py-b soft" href="/">Visit myORBUNI</a>'; }
  /* set by the seller in Settings (24 Dec 2026): where to go afterwards (a button that names the site, never a jump), who to ask, a phone number, a yes to the terms */
  function after() { var u; try { u = new URL(B.after); } catch (e) { return ''; } return u.protocol === 'https:' ? '<a class="py-b" rel="noopener" href="' + E(u.href) + '">Continue to ' + E(u.hostname.replace(/^www\./, '')) + '</a>' : ''; }
  function help() { var h = B.help || {}, x = []; if (/^[^\s@]+@[^\s@]+$/.test(h.email || '')) x.push('<a href="mailto:' + E(h.email) + '">' + E(h.email) + '</a>'); if (/^[0-9+ ]{7,24}$/.test(h.phone || '')) x.push('<a href="tel:' + E(h.phone.replace(/ /g, '')) + '">' + E(h.phone) + '</a>'); return x.length ? '<p class="py-qs">Questions? ' + (h.name ? E(h.name) + ': ' : '') + x.join(' or ') + '</p>' : ''; }
  var TERMS = /^https:\/\/[a-z]+\.supabase\.co\/storage\/v1\/object\/public\/site-media\/terms\/[a-f0-9-]{36}\.pdf$/.test(B.terms || '') ? B.terms : '', AGREE = B.agree === true && TERMS, GATE = false; try { GATE = sessionStorage.getItem('pay-g') === P.code; } catch (e) {}
  function gate(box) {
    box.innerHTML = '<form class="py-q" novalidate><h2>Before you pay</h2>' + (B.phone === true ? '<label><span>Your phone number</span><input type="tel" name="tel" autocomplete="tel" inputmode="tel" maxlength="24" placeholder="+234 800 000 0000"></label>' : '') + (AGREE ? '<label class="ck"><input type="checkbox" name="ok"><span>I accept the <a href="' + E(TERMS) + '" target="_blank" rel="noopener">terms of service</a> of ' + E(P.agency) + '</span></label>' : '') + '<p class="py-e" role="alert" hidden></p><button class="py-b">Continue to payment</button></form>';
    var f = box.querySelector('form'), er = f.querySelector('.py-e'), b = f.querySelector('button'); function bad(t, i) { er.textContent = t; er.hidden = false; if (i) i.focus(); feel('error'); }
    f.onsubmit = function (e) { e.preventDefault(); er.hidden = true; var t = f.tel ? f.tel.value.trim() : '', n = t.replace(/[^0-9+]/g, ''); if (f.tel && !/^\+?[0-9]{7,15}$/.test(n)) return bad('Enter your phone number with the country code.', f.tel); if (f.ok && !f.ok.checked) return bad('Please accept the terms to continue.', f.ok);
      b.disabled = true; b.textContent = 'One moment'; fetch(API + '/rest/v1/rpc/pay_note', { method: 'POST', headers: { 'content-type': 'application/json', apikey: KEY }, body: JSON.stringify({ p_code: P.code, p_phone: n || null, p_agree: !!AGREE }) }).then(function (r) { return r.json(); }).then(function (y) { if (y !== true) throw 0; GATE = true; try { sessionStorage.setItem('pay-g', P.code); } catch (e) {} form(''); }).catch(function () { b.disabled = false; b.textContent = 'Continue to payment'; bad('That did not work. Check your internet and try again.'); }); };
  }
  function done(fresh) {
    root.innerHTML = head() + '<section class="py-c py-done"><svg class="py-ck" viewBox="0 0 96 96" aria-hidden="true"><circle class="rg" cx="48" cy="48" r="44"/><circle cx="48" cy="48" r="44"/><path d="m30 49.5 12.5 12.5L67 36"/></svg><h1 tabindex="-1">Payment accepted</h1><p>$' + num(P.amount) + (P.billing === 'monthly' ? ' a month' : '') + (P.paid_at && !fresh ? ' \u00b7 ' + day(P.paid_at) : '') + '</p>' + (fresh ? '<p>Your receipt is on its way to your email.</p>' : '') + rows(true) + (after() || home()) + help() + '</section>';
    D.title = 'Payment accepted \u00b7 myORBUNI'; scrollTo(0, 0); try { root.querySelector('h1').focus({ preventScroll: true }); } catch (e) {} if (fresh) setTimeout(function () { feel('money'); }, 260);
  }
  function wait(msg, sub) { root.innerHTML = head() + '<section class="py-c py-done"><div class="py-sp" role="status"></div><h1>' + msg + '</h1><p>' + sub + '</p></section>'; }
  function check() { return fetch(API + '/functions/v1/partner-setup', { method: 'POST', headers: { 'content-type': 'application/json', apikey: KEY }, body: JSON.stringify({ action: 'pay_check', code: P.code, payment: PAY || undefined }) }).then(function (r) { return r.json(); }).then(function (j) { return !!j.paid; }).catch(function () { return false; }); }
  /* paid on the form: our server reads the payment. It can take the bank a little while, so say that instead of guessing. */
  function confirm() {
    wait('Checking your payment', 'This takes a few seconds. Keep this page open.'); var n = 0;
    (function again() { check().then(function (ok) { if (ok) return done(true); if (++n < 9) return setTimeout(again, n < 3 ? 3000 : 9000);
      root.innerHTML = head() + '<section class="py-c py-done"><h1>Your payment is on its way</h1><p>Some banks need more time. ' + E(P.agency) + ' sees it as soon as it arrives, and your receipt comes by email. You do not need to pay again.</p>' + rows() + '<button type="button" class="py-b" id="py-ag">Check again</button></section>'; D.getElementById('py-ag').onclick = confirm; }); })();
  }
  function fallback() { var p = D.querySelector('.py-p'); if (!p) return; p.classList.add('on'); p.innerHTML = '<div class="py-f"><b>The payment form did not load here</b><p>Your connection may be slow. The secure payment page works the same way.</p><a class="py-b" href="/pay/' + E(P.code) + '?go=1">Open the payment page</a></div>'; }
  function lib() { return new Promise(function (ok, no) { if (window.WhopElements) return ok(window.WhopElements); var s = D.createElement('script'); s.src = 'https://cdn.whop.com/elements/amber/elements.js'; s.setAttribute('data-whop-elements', ''); s.async = true; s.onerror = no; D.head.appendChild(s); var n = 0, t = setInterval(function () { if (window.WhopElements) { clearInterval(t); ok(window.WhopElements); } else if (++n > 150) { clearInterval(t); no(); } }, 80); }); }
  /* One tap (23 Dec 2026): somebody who paid before, here or in another shop, sees "Pay $20.00 with 4242" right under the amount. The full form stays where
     it is. Its own handle, because one handle carries one element; no own colours or radius, or the button always asks for the details again.
     On since 24 Dec 2026 (owner: "Show it on our payment page"): the server sends P.fast. Nobody sees an empty space: it opens only when there is a button. */
  function fast(W) {
    if (!(P.fast || Q.get('fast') === '1')) return; var at = D.querySelector('.py-a'); if (!at) return;
    var b = D.createElement('div'); b.className = 'py-x'; b.innerHTML = '<div id="pay-x"></div>'; at.insertAdjacentElement('afterend', b); function off() { b.remove(); }
    try {
      var h = W({ appearance: { theme: { appearance: T } } }).checkout.create({ checkoutConfiguration: P.checkout, appearance: { theme: { appearance: T } }, returnUrl: location.origin + '/pay/' + P.code, onComplete: function (r) { if (!r || r.result === 'payment') { PAY = (r && r.paymentId) || ''; confirm(); } } });
      h.create('expressCheckout', { wallets: { applePay: 'never', googlePay: 'never', payPal: 'never' }, onReady: function () { var n = 0; (function look() { var e = b.querySelector('iframe,button'); if (e && e.getBoundingClientRect().height > 30) b.classList.add('on'); else if (++n < 40) setTimeout(look, 150); else off(); })(); }, onError: off }).mount('#pay-x');
      setTimeout(function () { if (!b.classList.contains('on')) off(); }, 15000);
    } catch (e) { off(); }
  }
  function form(problem) {
    root.innerHTML = head() + '<div class="py-g"><section class="py-c py-sum"><div class="py-w"><span class="py-av" aria-hidden="true">' + (LOGO ? '<img src="' + LOGO + '" alt="">' : E(ini(P.agency))) + '</span><div><small>' + (bill ? 'Bill from' : 'Pay') + '</small><b>' + E(P.agency) + '</b></div></div><h1 class="py-a" aria-label="' + num(P.amount) + ' US dollars"><sup>$</sup>' + num(P.amount) + per + '</h1>' + rows() + (P.note ? '<p class="py-n">' + E(P.note) + '</p>' : '') + '<p class="py-s">' + SHIELD + '<span>The payment form is encrypted. ' + E(P.agency) + ' and myORBUNI never see your card details.</span></p></section>'
      + '<section class="py-c py-p" aria-label="Payment form"><div class="py-k" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' + (problem ? '<div class="py-m" role="alert">' + problem + '</div>' : '') + '<div id="pay-el"></div></section></div>';
    var hp = help(), sm = root.querySelector('.py-sum'); if (hp && sm) sm.insertAdjacentHTML('beforeend', hp);
    if ((B.phone === true || AGREE) && !GATE) { var pb = root.querySelector('.py-p'); pb.classList.add('on'); return gate(pb); }
    if (!P.checkout) return fallback();
    lib().then(function (W) {
      var box = D.querySelector('.py-p'), ready = false; function on() { ready = true; box.classList.add('on'); }
      var ap = { theme: { appearance: T, accentColor: ACC, grayColor: 'gray', successColor: 'grass' }, variables: { '--radius': RAD + 'px' } };
      var h = W({ appearance: ap }).checkout.create({ checkoutConfiguration: P.checkout, appearance: ap, returnUrl: location.origin + '/pay/' + P.code, onComplete: function (r) { if (!r || r.result === 'payment') { PAY = (r && r.paymentId) || ''; confirm(); } }, onLoadingChange: function (l) { if (!l) on(); } });
      h.create('checkout', { onReady: on, onError: function () { if (!ready) fallback(); } }).mount('#pay-el');
      setTimeout(function () { if (!ready) { if (box.querySelector('iframe')) on(); else fallback(); } }, 15000);
      fast(W);
    }).catch(fallback);
    /* the sender sees "Opened"; not when they look at their own bill */
    try { if (!localStorage.getItem('p3-own')) setTimeout(function () { if (D.visibilityState === 'visible') fetch(API + '/rest/v1/rpc/pay_opened', { method: 'POST', headers: { 'content-type': 'application/json', apikey: KEY }, body: JSON.stringify({ p_code: P.code }) }).catch(function () {}); }, 1500); } catch (e) {}
  }
  if (P.state === 'paid') return done(false);
  var st = Q.get('status'); if (st || Q.get('paid')) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  if (Q.get('paid') && !/failed|canceled/.test(st || '') || st === 'succeeded') return confirm();
  form(st === 'failed' ? 'That payment did not go through. Nothing was taken. Try again or use another way to pay.' : st === 'canceled' ? 'You stopped before paying. Nothing was taken.' : '');
})();
