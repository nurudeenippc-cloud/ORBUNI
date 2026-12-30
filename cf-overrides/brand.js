/* myORBUNI wordmark everywhere (owner, 10 Dec 2026): "the name is myORBUNI, with 'my' in cursive like the reference".
   Every visible ORBUNI / Orbuni in the site and the portals becomes  my + ORBUNI  with "my" in a gold script
   (Instrument Serif Italic). A label that is just "ORBUNI" (a logo lockup) gets "my" sitting on top; anywhere else
   "my" sits inline. Skips text boxes, code, web addresses (myorbuni.com) and anything already done. Placeholders
   become plain "myORBUNI". 25 Dec 2026: the word is now written "myORBUNI" in the pages themselves, so both spellings are found (before, "my" had gone white). Loaded by the worker on the public pages and in /app/. Safe to load twice. */
(function () {
  if (window.__orbWM) return; window.__orbWM = 1;
  var D = document, RX = /\b(?:my)?(?:ORBUNI|Orbuni)\b/, RXG = /\b(?:my)?(?:ORBUNI|Orbuni)\b/g;
  var SKIP = 'script,style,noscript,textarea,input,select,option,code,pre,svg,title,[contenteditable="true"],[contenteditable=""],.wm,.wm-top,.wm-in,.wm-my,.wm-i,[data-no-wm]';

  function css() {
    if (D.getElementById('wm2-css')) return;
    var l = D.createElement('link'); l.rel = 'stylesheet'; l.id = 'wm2-font';
    l.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&display=swap';
    var s = D.createElement('style'); s.id = 'wm2-css';
    s.textContent =
      '.wm-in,.wm-top{direction:ltr;unicode-bidi:isolate}.wm-top{position:relative;display:inline-block;line-height:1}' +
      '.wm-top>.wm-my{position:absolute;left:.02em;bottom:74%;font:italic 400 1em/1 "Instrument Serif",Georgia,"Times New Roman",serif;color:var(--gold,#F2B544);' +
      'transform:rotate(-7deg);transform-origin:left bottom;pointer-events:none;white-space:nowrap;letter-spacing:0;text-transform:none}' +
      '.wm-y{color:#F2B544!important;font-family:"Instrument Serif",Georgia,"Times New Roman",serif!important;font-style:italic!important;font-weight:400!important}html[data-theme=light] .wm-y,[data-t=light] .wm-y{color:#B8791A!important}:is(.btn,.ox-btn,.p3-btn,.p3-cd-c) .wm-y{color:inherit!important}.p3-cd-c .wm-y{color:#F2B544!important}' +
      '.wm-in{white-space:nowrap;display:inline!important}' +
      '.wm-in>.wm-i{font-family:"Instrument Serif",Georgia,"Times New Roman",serif;font-style:italic;font-weight:400;font-size:1.12em;line-height:1;' +
      'color:var(--gold,#F2B544);letter-spacing:0;text-transform:none;margin:0 .1em 0 .02em;padding-right:.02em;display:inline-block}' +
      ':is(button,.btn,[role=button]) .wm-in>.wm-i{color:inherit}' +
      'html[data-theme=light] .wm-in>.wm-i,html.light .wm-in>.wm-i,body.light .wm-in>.wm-i,html[data-theme=light] .wm-top>.wm-my,html.light .wm-top>.wm-my{color:#B8791A}';
    (D.head || D.documentElement).appendChild(l); (D.head || D.documentElement).appendChild(s);
  }

  function hiddenOldPage(el) {                 // the old in-app pages are never shown: do not spend time on them
    var p = el.closest && el.closest('main.page');
    return !!(p && !p.classList.contains('on'));
  }

  // "my" on top only where there is room for it: a logo lockup, i.e. the word sits beside the ORBUNI mark
  // (an <img>/<svg> or a .mk/.orb element) or inside something called logo/brand. Everywhere else it goes inline.
  function isLogo(p) {
    for (var el = p, i = 0; el && i < 2; el = el.parentElement, i++) {
      if (/(^|[\s_-])(logo|brand|abrand|wordmark)([\s_-]|$)/i.test(el.className || '')) return true;
      if (el.querySelector && el.querySelector(':scope > img, :scope > svg, :scope > .mk, :scope > .orb')) return true;
    }
    return false;
  }

  function fixText(tn) {
    var s = tn.nodeValue; if (!s || !RX.test(s)) return;
    var p = tn.parentElement; if (!p || p.closest(SKIP) || hiddenOldPage(p)) return;
    // already branded by the server: "<em>my</em>ORBUNI" (the "my" sits in the element just before this text)
    var prev = tn.previousSibling;
    if (prev && /my\s*$/i.test(prev.textContent || '') && /^\s*(ORBUNI|Orbuni)/.test(s)) { if (/^\s*Orbuni/.test(s)) tn.nodeValue = s.replace('Orbuni', 'ORBUNI'); if (prev.nodeType === 1 && /^(I|EM)$/.test(prev.tagName) && prev.textContent === 'my') prev.classList.add('wm-y'); return; }
    var t = s.trim(), f = D.createDocumentFragment();
    if (/^(my)?(ORBUNI|Orbuni)$/.test(t) && isLogo(p)) {   // a real logo (next to the mark): "my" on top
      var lead = s.slice(0, s.indexOf(t)), tail = s.slice(s.indexOf(t) + t.length);
      if (lead) f.appendChild(D.createTextNode(lead));
      var w = D.createElement('span'); w.className = 'wm-top';
      w.innerHTML = '<em class="wm-my" aria-hidden="true">my</em>ORBUNI'; f.appendChild(w);
      if (tail) f.appendChild(D.createTextNode(tail));
      tn.parentNode.replaceChild(f, tn); return;
    }
    var last = 0, m, changed = false; RXG.lastIndex = 0;
    while ((m = RXG.exec(s))) {
      var before = s.slice(0, m.index), after = s.slice(m.index + m[0].length);
      if (/my$/i.test(before) || /^\.(com|org|net)/i.test(after) || /[@\/]$/.test(before)) continue;   // myORBUNI already, urls, emails
      var pre = s.slice(last, m.index).replace(/(^|\s)My\s$/, '$1');   // "My Orbuni" is the brand itself, not "My myORBUNI"
      if (pre) f.appendChild(D.createTextNode(pre));
      var w2 = D.createElement('span'); w2.className = 'wm-in';
      w2.innerHTML = '<em class="wm-i">my</em>ORBUNI'; f.appendChild(w2);
      last = m.index + m[0].length; changed = true;
    }
    if (!changed) return;
    if (last < s.length) f.appendChild(D.createTextNode(s.slice(last)));
    // in a row of boxes every piece would become a box of its own ("What does   myORBUNI   do?"): keep the sentence together
    if (f.childNodes.length > 1 && /flex|grid/.test(getComputedStyle(p).display)) { var one = D.createElement('span'); one.appendChild(f); f = one; }
    tn.parentNode.replaceChild(f, tn);
  }

  function fixPlaceholders(root) {
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder*="ORBUNI"],[placeholder*="Orbuni"]') : [];
    for (var i = 0; i < els.length; i++) {
      var v = els[i].getAttribute('placeholder');
      els[i].setAttribute('placeholder', v.replace(/(^|[^a-z])(ORBUNI|Orbuni)\b/g, function (x, a) { return a + 'myORBUNI'; }));
    }
  }

  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 || root.closest(SKIP) || hiddenOldPage(root)) return;
    var tw = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return RX.test(n.nodeValue) ? 1 : 3; } });
    var list = [], n; while ((n = tw.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) fixText(list[i]);
    fixPlaceholders(root);
  }

  var queue = [], timer = 0;
  function flush() { timer = 0; var q = queue; queue = []; for (var i = 0; i < q.length; i++) if (q[i].isConnected) scan(q[i]); }
  function later(node) { queue.push(node); if (!timer) timer = setTimeout(flush, 60); }

  function start() {
    css();
    var roots = D.getElementById('portal') ? [D.getElementById('portal'), D.getElementById('auth')] : [D.body];
    // in /app/ only the live parts; on the public pages the whole page (it is small)
    if (D.getElementById('portal')) { var on = D.querySelector('main.page.on'); if (on) roots.push(on); }
    roots.forEach(function (r) { if (r) scan(r); });
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'characterData') { if (RX.test(m.target.nodeValue || '')) later(m.target); continue; }
        if (m.type === 'attributes') { if (m.attributeName === 'placeholder' || (m.target.matches && m.target.matches('main.page.on'))) later(m.target); continue; }
        for (var j = 0; j < m.addedNodes.length; j++) later(m.addedNodes[j]);
      }
    }).observe(D.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'placeholder'] });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();

/* Tap feel everywhere (22 Dec 2026, owner's checklist item 1). One feel for every ordinary press (tick, tap, key), success = sent, saved, paid, error = something failed (two buzzes). Android can play all four.
   iPhone: since iOS 26.5 Safari only taps when the person's own finger lands on a real switch or its label; a page can no longer press the
   switch itself (WebKit bug 309082). So every button, tab and icon carries a transparent label of a real switch: the finger lands on it, the
   phone taps, and the press is passed on to the button. One kind of tap there; Apple gives a website no other.
   Never on page load, never while scrolling (Android: one tick as a new card lands), and off when "Tap feel" is off in the menu.
   window.orbTap('key'|'tick'|'tap'|'strong'|'success'|'error'|'send'|'notify'|'money') plays one; student.js plays success and error with each message at the bottom. */
(function () {
  if (window.__orbTap) return; window.__orbTap = 1;
  /* 23 Dec 2026, owner: "I will have the same haptic feel": every ordinary press feels the same (one strength, once); only a result (paid, done, error, sent, new) has its own. */
  var PLAIN = /^(key|tick|tap|select|warn)$/, pressed = 0;
  var D = document, last = 0, lk = '', lab = null, touch = false, V = { key: 16, tick: 16, tap: 16, select: 16, warn: 16, strong: 36, success: [16, 60, 32], error: [40, 70, 40], send: [10, 34, 22], notify: [14, 80, 14, 80, 24], money: [18, 50, 18, 50, 18, 50, 70],
    /* 24 Dec 2026, owner: "every feel is not the same". Moments of their own: a card chosen, a card that lands, the end of the line, a grip, a letter that opens. notch gets stronger along the way */
    pick: 7, snap: [4, 8, 18], edge: [5, 9, 5, 9, 5, 9, 5], grab: [10, 26, 6], crack: [30, 18, 6, 14, 6, 14, 22] };
  try { touch = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  var IOS = !!window.__tapForce || ((/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && 'switch' in D.createElement('input'));
  function on() { try { return localStorage.getItem('orb-haptics') !== 'off'; } catch (e) { return true; } }
  var PICK = '[role=tab],[role=radio],[role=switch],[role=option],input[type=checkbox],input[type=radio],select,summary,.ox-tabs a,.ox-seg button,.fx-tabs button,.p3-seg button,.v6chips button';
  var HIT = PICK + ',a[href],a[onclick],button,label,input[type=submit],[role=button],[role=menuitem],[onclick],.ox-li,.oc-more-row';
  /* older code asks the phone directly: the same off switch counts for it */
  try { var nv = navigator.vibrate; if (nv) navigator.vibrate = function (p) { return on() ? nv.call(navigator, p) : false; }; } catch (e) {}
  function phone() {
    if (!lab) { lab = sw(); lab.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none'; lab.setAttribute('data-tap', ''); D.body.appendChild(lab); }
    lab.click();
  }
  function sw() {
    var l = D.createElement('label'), i = D.createElement('input'); l.setAttribute('aria-hidden', 'true'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; i.setAttribute('aria-hidden', 'true');
    i.style.cssText = 'position:absolute;margin:0;width:1px;height:1px;visibility:hidden'; i.addEventListener('click', function (e) { e.stopPropagation(); }); l.appendChild(i); return l;
  }
  function play(kind, own, q) {
    if (!touch || !on()) return; var n = Date.now(); if (own) pressed = n; else if (PLAIN.test(kind) && n - pressed < 250) return; /* the press itself was felt already */ if (kind === lk ? n - last < 320 && kind !== 'notch' && kind !== 'key' && kind !== 'tick' && kind !== 'tap' || n - last < 50 : n - last < 50 && !/^(success|error|money|notify)$/.test(kind)) return; last = n; lk = kind;
    try { if ('vibrate' in navigator) { navigator.vibrate(kind === 'notch' ? Math.round(5 + 17 * Math.max(0, Math.min(1, q || 0))) : V[kind] || V.tap); return; } } catch (e) {}
    try { phone(); } catch (e) {}
  }
  window.orbTap = function (k, q) { if (/^(pick|snap|edge|grab|notch|crack)$/.test(k) && zone && zone.on && IOS) return window.orbDraw(k === 'crack'); play(k, 0, q); };
  /* ---- the feel of drawing (pull down to refresh, 23 Dec 2026): many tiny ticks that follow the finger, one stronger when it is far enough.
     Android: the phone is asked for each tick, anywhere on the page. iPhone: a page may not ask while a finger moves, but Safari itself ticks each time a finger
     that went down on a REAL switch crosses its middle (WebKit CheckboxSwitch: trusted touches only, from 0.2 s on). So the bar at the top carries one wide, invisible
     switch; while the finger draws, the switch is slid under it, left and right, and every slide is one tick. window.orbDraw(strong), window.orbDrawBar(bar). */
  var zone = null, dl = 0;
  window.orbDraw = function (strong) {
    if (!touch || !on()) return; var n = Date.now(); if (!strong && n - dl < 26) return; dl = n; if (window.__draws) window.__draws.push(strong ? 2 : 1);
    try { if (!IOS && 'vibrate' in navigator) { navigator.vibrate(strong ? 26 : 9); return; } } catch (e) {}
    if (zone && zone.on) { zone.side = 1 - zone.side; zone.place(zone.x); } else try { phone(); } catch (e) {} /* older iPhones still allow asking */
  };
  window.orbDrawBar = function (bar, o) { /* o: {ta: touch-action, z: z-index} for a thing that is pulled itself (cards, sliders, the letter) */ o = o || {};
    if (!IOS || !touch || !bar || bar.__dz && bar.__dz.isConnected) return;
    var h = D.createElement('orb-draw'), i = D.createElement('input'), z = { on: false, side: 0, x: 0 }; h.setAttribute('aria-hidden', 'true'); h.setAttribute('data-tap', ''); h.setAttribute('data-no-tap', '');
    h.style.cssText = 'position:absolute;inset:0;overflow:hidden;display:block;z-index:' + (o.z == null ? -1 : o.z); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; i.setAttribute('aria-hidden', 'true');
    i.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;margin:0;opacity:.001;touch-action:' + (o.ta || 'none') + ';-webkit-tap-highlight-color:transparent';
    z.place = function (x) { var r = h.getBoundingClientRect(); z.x = x; i.style.transform = 'translateX(' + Math.round(x - r.left - r.width * (z.side ? .96 : .04)) + 'px)'; i.getBoundingClientRect(); };
    i.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) return; zone = z; z.on = true; z.side = i.checked ? 1 : 0; z.place(e.touches[0].clientX); }, { passive: true });
    i.addEventListener('touchmove', function (e) { if (z.on) z.place(e.touches[0].clientX); }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (k) { i.addEventListener(k, function () { z.on = false; if (zone === z) zone = null; setTimeout(function () { if (!z.on) i.style.transform = ''; }, 60); }, { passive: true }); });
    ['click', 'input', 'change'].forEach(function (k) { i.addEventListener(k, function (e) { if (!(o.ta && k === 'click')) e.stopPropagation(); /* on a card the tap itself belongs to the card */ }); });
    h.attachShadow({ mode: 'open' }).appendChild(i); bar.__dz = h; bar.appendChild(h);
  };
  /* ---- sounds: made by the phone itself (nothing to download), soft, and only for something that happened, never for a plain press.
     window.orbSound('success'|'error'|'money'|'notify'|'send'); off with "Sounds" in the menu; an iPhone on silent stays silent and music keeps playing. */
  /* 30 Dec, owner on his iPhone: "I click on unmute, it's not even unmuting". An iPhone refuses the microphone while the page's sound is 'ambient' (set below for these small sounds):
     whoever asks for the microphone gets the normal mode first, everywhere in the app */
  try { var md = navigator.mediaDevices, gu = md && md.getUserMedia; if (gu && navigator.audioSession && !md.__orb) { md.__orb = 1; md.getUserMedia = function (q) { if (q && q.audio) { window.__orbMic = 1; try { navigator.audioSession.type = 'auto'; } catch (e) {} } return gu.apply(md, arguments); }; } } catch (e) {}
  var AC = null, sl = 0, sk = '';
  function heard() { try { return localStorage.getItem('orb-sounds') !== 'off'; } catch (e) { return true; } }
  function ctx() { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; if (!AC) { try { if (navigator.audioSession && !window.__orbMic && !document.getElementById('orbmeet')) navigator.audioSession.type = 'ambient'; } catch (e) {} AC = new C(); } if (AC.state === 'suspended') AC.resume(); return AC; }
  function note(c, f, at, len, vol, type, to) { var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + .03); }
  var SO = {
    success: function (c) { note(c, 659.3, 0, .16, .07); note(c, 987.8, .09, .3, .08); },
    error: function (c) { note(c, 311.1, 0, .16, .09, 'triangle'); note(c, 233.1, .13, .28, .1, 'triangle'); },
    money: function (c) { note(c, 1318.5, 0, .4, .12); note(c, 1975.5, .075, .5, .13); note(c, 2637, .16, .7, .05); note(c, 3951, .17, .5, .02); },
    notify: function (c) { note(c, 1046.5, 0, .14, .08); note(c, 1318.5, .12, .14, .08); note(c, 1568, .24, .34, .08); },
    send: function (c) { note(c, 420, 0, .17, .07, 'sine', 1250); }
  };
  var ring = window.orbSound = function (k) { var n = Date.now(); if (!SO[k] || !heard() || D.visibilityState === 'hidden' || n - sl < (k === sk ? 500 : 120)) return; sl = n; sk = k; if (window.__sounds) window.__sounds.push(k); try { var c = ctx(); if (c) SO[k](c); } catch (e) {} };
  /* a phone only lets a page make sound after the first touch: get ready then, silently */
  D.addEventListener('pointerup', function first() { D.removeEventListener('pointerup', first, true); if (heard()) try { ctx(); } catch (e) {} }, true);
  /* feel and sound together: one word for one meaning, everywhere */
  window.orbCue = function (k) { play(k); ring(k); }; /* never through window.orbSound: an older page function has the same name and is the on/off switch */
  D.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.target || !e.target.closest) return;
    var h = e.target.closest(HIT); if (!h || h.disabled || h.getAttribute('aria-disabled') === 'true' || h.closest('[data-tap],[data-no-tap]')) return;
    play('tap', 1);
  }, true);
  if (!IOS || !touch) return;
  /* ---- iPhone: a real switch label under the finger ---- */
  var HOST = '.ox-tabs a,button,a[href],a[onclick],[role=button],[role=tab],[role=menuitem],[role=option],[role=radio],[onclick],.ox-li,.oc-more-row,summary', NO = '[data-no-tap],[data-tap],label,select,[contenteditable],.oxm-mic,.sw-pay,.sw-track,[class*="swipe"],[class$="dim"],[class*="dim "],[class$="-bg"],[class*="scrim"],[class*="backdrop"],.oc-sw,iframe,video,svg';
  var st = D.createElement('style'); st.textContent = '.orb-tl{position:absolute!important;inset:0!important;margin:0!important;padding:0!important;width:auto!important;height:auto!important;min-width:0!important;min-height:0!important;max-width:none!important;display:block!important;background:none!important;border:0!important;opacity:1;z-index:9;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:inherit;transform:none!important;box-shadow:none!important}html.tap-off .orb-tl{display:none!important}.orb-tl::before,.orb-tl::after{content:none!important}';
  D.head.appendChild(st); function sync() { D.documentElement.classList.toggle('tap-off', !on()); } sync(); setInterval(sync, 1500);
  /* a button that draws itself again (a like, a tab, a refreshed list) gets its switch back at once: only the ones that cannot carry one wait */
  function want(h) { if (h.__tl && h.__tl.parentNode === h || h.__tn > Date.now() || h.disabled || !h.offsetWidth && !h.offsetHeight && h.offsetWidth !== undefined) return null; /* still hidden: looked at again the moment it shows, no waiting */ var w = look(h); if (!w) h.__tn = Date.now() + 4000; return w; }
  function look(h) {
    if (h.matches(NO) || h.closest('[data-no-tap],[data-tap]')) return null; if (h.querySelector('input:not([type=hidden]),textarea,select')) return null;
    var cs = getComputedStyle(h), d = cs.display; if (d === 'contents' || d === 'none') return null; if (d === 'inline' && h.getClientRects().length !== 1) return null; /* a link that runs over two lines has no single box */
    if (cs.position === 'static') { /* something inside is placed against an outer box: making this one the reference would move it */ if (getComputedStyle(h, '::after').position === 'absolute' || getComputedStyle(h, '::before').position === 'absolute') return null; for (var k = h.firstElementChild, n = 0; k && n < 8; k = k.nextElementSibling, n++) if (k.nodeName !== 'ORB-TAP' && getComputedStyle(k).position === 'absolute') return null; }
    return { h: h, rel: cs.position === 'static', iso: cs.zIndex === 'auto' && cs.isolation === 'auto' };
  }
  function put(w) {
    var h = w.h; if (!h.isConnected || h.__tl && h.__tl.parentNode === h) return; if (w.rel) h.style.position = 'relative'; if (w.iso) h.style.isolation = 'isolate';
    /* sealed in its own box (shadow root): no form, search or style of the portal ever sees this switch */
    var l = D.createElement('orb-tap'), s = l.attachShadow({ mode: 'open' }), b = sw(), i = b.firstChild; l.className = 'orb-tl'; l.setAttribute('aria-hidden', 'true'); b.style.cssText = 'position:absolute;inset:0;display:block;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
    i.addEventListener('change', function (e) { e.stopPropagation(); if (window.__taps) window.__taps.push(e.isTrusted); pass(l); }); i.addEventListener('input', function (e) { e.stopPropagation(); }); s.appendChild(b);
    h.__tl = l; h.appendChild(l);
  }
  var P = null;
  function pass(l) {
    var p = P; if (!p || p.l !== l || p.done) return; p.done = 1; var h = l.parentNode; if (!h) return; var t = null;
    try { t = D.elementsFromPoint(p.x, p.y).filter(function (e) { return !e.classList.contains('orb-tl') && h.contains(e); })[0]; } catch (e) {}
    (t || h).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: p.x, clientY: p.y, screenX: p.sx, screenY: p.sy }));
  }
  window.addEventListener('click', function (e) {
    var l = e.target; if (l && l.classList && l.classList.contains('orb-tl') && e.composedPath()[0].tagName === 'INPUT') { e.stopImmediatePropagation(); return; } /* the switch's own click: the tab bar would cancel it, and with it the tap */
    if (!e.isTrusted || !l || !l.classList || !l.classList.contains('orb-tl')) return; e.stopImmediatePropagation(); last = pressed = Date.now(); lk = 'tap';
    var h = l.parentNode; if (h && (h.disabled || h.getAttribute('aria-disabled') === 'true')) { e.preventDefault(); return; }
    var p = P = { l: l, x: e.clientX, y: e.clientY, sx: e.screenX, sy: e.screenY, done: 0 }; setTimeout(function () { if (!p.done) { P = p; pass(l); } }, 0);
  }, true);
  /* the tab bar cancels the first touch so it can be dragged; that would also cancel the phone's tap */
  ['pointerdown', 'pointerup'].forEach(function (k) { window.addEventListener(k, function (e) { var l = e.target; if (l && l.classList && l.classList.contains('orb-tl')) try { e.preventDefault = function () {}; var n = l.closest('.ox-tabs'); if (n && !n.__nc) { n.__nc = 1; n.setPointerCapture = function () {}; } } catch (x) {} }, true); });
  var Q = new Set(), T = 0;
  var mv = 0; ['scroll', 'touchmove'].forEach(function (k) { window.addEventListener(k, function () { mv = performance.now(); }, { passive: true, capture: true }); });
  function run() { T = 0; if (performance.now() - mv < 140) { T = setTimeout(run, 170); return; } /* never while something is moving under the finger */ var t0 = performance.now(); var a = [].concat(Array.from(Q)); Q.clear(); var L = [], seen = new Set(); function see(h) { if (seen.has(h)) return; seen.add(h); var w = want(h); if (w) L.push(w); } /* read everything first, then write, so the phone lays the page out once */
    a.forEach(function (r) { if (!r.isConnected) return; if (r.matches && r.matches(HOST)) see(r); if (r.querySelectorAll) r.querySelectorAll(HOST).forEach(see); }); L.forEach(put); var d = performance.now() - t0; if (window.__tapForce) { window.__tapMs = (window.__tapMs || 0) + d; window.__tapN = (window.__tapN || 0) + 1; } }
  function add(n) { if (n.nodeType !== 1 || n.classList.contains('orb-tl')) return; Q.add(n); if (!T) T = setTimeout(run, 60); }
  function go() { add(D.body); new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'attributes') { m.target.__tn = 0; add(m.target); return; } if (m.target.nodeType === 1 && m.target.__tl && m.target.__tl.parentNode !== m.target) add(m.target); m.addedNodes.forEach(add); }); }).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled', 'class', 'data-sec', 'open'] }); }
  /* what a press brings up carries its switch before the next press */
  var pt = 0; window.addEventListener('click', function () { clearTimeout(pt); pt = setTimeout(function () { if (D.body) add(D.body); }, 220); }, true);
  if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
  var sweep = 0, sv = setInterval(function () { if (D.body) add(D.body); if (++sweep > 5) { clearInterval(sv); setInterval(function () { if (!D.hidden && D.body) add(D.body); }, 5000); } }, 1200);
})();

/* 22 Dec 2026: the strip behind the clock follows the page (it stayed black above a white page), and the page reaches under it like an app. */
(function () {
  if (window.__orbBar || !/^\/app\/?/.test(location.pathname)) return; window.__orbBar = 1;
  var H = document.documentElement;
  function light() { var t = H.getAttribute('data-theme'); return t ? t === 'light' : H.classList.contains('light'); }
  function set() {
    var c = light() ? '#ffffff' : '#000000';
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { if (m.content !== c) m.content = c; });
    var v = document.querySelector('meta[name="viewport"]');
    if (v && H.classList.contains('ox-on') && !/viewport-fit/.test(v.content)) v.content = v.content + ',viewport-fit=cover';
  }
  set(); new MutationObserver(set).observe(H, { attributes: true, attributeFilter: ['data-theme', 'class'] });
})();

/* 22 Dec 2026, the public pages move quickly (owner: "swiping is slow"). The page behind Students / Partners / Team and behind any link is fetched
   while the finger is still down; the phone menu follows the finger with no delay; cards settle faster; films nobody can see stop playing. */
(function () {
  if (window.__orbPub || /^\/app(\/|$)/.test(location.pathname)) return; window.__orbPub = 1;
  var D = document, st = D.createElement('style'), got = {}; st.id = 'pub-fast';
  st.textContent = 'html{-webkit-tap-highlight-color:transparent}a,button,summary,[role=button]{touch-action:manipulation}button,summary,[role=button]{-webkit-user-select:none;user-select:none}' + /* no grey flash, no wait for a second tap, no selected button text */
    '.igc{opacity:.72!important;transform:translateZ(0)!important;transition:opacity .2s ease-out!important;contain:layout paint style;will-change:opacity}.igc.on{opacity:1!important}' +
    '.ig-dots i{transition-duration:.18s!important}.igs .ring{transition-duration:.18s!important}' +
    '.wseg .wbub{transition:transform .3s cubic-bezier(.22,1.15,.36,1),width .3s cubic-bezier(.22,1.15,.36,1)}.wseg .wbub.drag{transition:width .15s ease-out}' +
    '@media (max-width:820px){.wbub{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}}' +
    '[data-rv]{transition-duration:.35s,.45s!important;transition-delay:calc(var(--i,0)*35ms)!important}.rv.in{transition-duration:.35s,.45s!important;transition-delay:calc(var(--rv,0)*30ms)!important}' +
    '.mm.orb-drag{transition:none!important}' +
    /* 30 Dec 2026, every first screen by eye: words on a photo always stand on a dark side of it; the WhatsApp button is a small round one that opens on hover, and on a phone it steps away while you read down */
    '.v6h:not(:has(.cr-f))::after{background:linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,.2) 26%,rgba(0,0,0,.5) 58%,rgba(0,0,0,.82))}@media(min-width:761px){.v6h:not(:has(.cr-f))::after{background:linear-gradient(90deg,rgba(0,0,0,.74),rgba(0,0,0,.42) 46%,rgba(0,0,0,0) 78%),linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,.06) 30%,rgba(0,0,0,.6))}[dir=rtl] .v6h:not(:has(.cr-f))::after{background:linear-gradient(270deg,rgba(0,0,0,.74),rgba(0,0,0,.42) 46%,rgba(0,0,0,0) 78%),linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,.06) 30%,rgba(0,0,0,.6))}.hero:has(.crumbs):not(.v6h)::before{background:linear-gradient(90deg,rgba(0,0,0,.6),rgba(0,0,0,.2) 60%,rgba(0,0,0,0)),linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.3) 38%,rgba(0,0,0,.6))}}@media(max-width:760px){.hero:has(.crumbs):not(.v6h)::before{background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,.52) 40%,rgba(0,0,0,.78))}.v6h.v6h:has(.cr-f)::after{background:linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,.04) 22%,rgba(0,0,0,.2) 34%,rgba(0,0,0,.74) 54%,rgba(0,0,0,.92))}}' +
    ':is(.v6h,.hero) :is(.crumbs,.crumbs a,.eyebrow,.v6eb){color:#fff!important;opacity:1!important}:is(.v6h,.hero) :is(.crumbs,.eyebrow,.v6eb,.v6lead,.lead,.hc>p,h1){text-shadow:0 1px 16px rgba(0,0,0,.5)}.hero .hc>p{color:#fff}.hero .hc>.chip{margin-bottom:18px}' +
    '[data-theme] .tile .tt .lnk{color:#fff!important}.fcontact a{display:flex;gap:9px;align-items:center}input:placeholder-shown{text-overflow:ellipsis}[data-theme=light] .hero:has(.proof):has(~.ws):after{background:radial-gradient(60% 45% at 50% 32%,rgba(0,0,0,.4),rgba(0,0,0,0) 100%),linear-gradient(180deg,rgba(0,0,0,.55) 0,rgba(0,0,0,.26) 34%,rgba(0,0,0,.12) 55%,rgba(0,0,0,.62) 86%,rgba(0,0,0,.8) 95%,#000 100%)}' +
    '.hx .hx-hero:after{background:linear-gradient(180deg,rgba(0,0,0,.4) 0%,rgba(0,0,0,.12) 30%,rgba(0,0,0,.62) 56%,rgba(0,0,0,.86) 80%,var(--hx-bg) 100%)}[data-theme=light] .hx .hx-hero:after{background:linear-gradient(180deg,rgba(0,0,0,.4) 0%,rgba(0,0,0,.12) 30%,rgba(0,0,0,.62) 56%,rgba(0,0,0,.86) 80%,rgba(0,0,0,.9) 100%)}.hx-hero-in p{text-shadow:0 1px 14px rgba(0,0,0,.7)}' +
    '#orb-wa.orb-wa{gap:0;padding:14px;transition:transform .32s cubic-bezier(.22,1,.36,1),opacity .2s}#orb-wa.orb-wa span{display:inline-block;max-width:0;overflow:hidden;white-space:nowrap;opacity:0;transition:max-width .3s cubic-bezier(.22,1,.36,1),opacity .2s,margin .3s}@media(hover:hover){#orb-wa.orb-wa:hover span,#orb-wa.orb-wa:focus-visible span{max-width:170px;opacity:1;margin-inline-start:9px}}#orb-wa.orb-wa.away{transform:translateY(130px);opacity:0;pointer-events:none}@media(prefers-reduced-motion:reduce){#orb-wa.orb-wa,#orb-wa.orb-wa span{transition:none}}' +
    /* readable everywhere (23 Dec 2026, measured by tests/public-measure.js): grey text, gold words on white and footer links reach 4.5:1 and 24px; the step numbers on How it works were black on black in dark mode; small headings in normal letters */
    '[data-theme=light]{--t2:#5c5c61!important;--t3:#66666b!important;--dim:#5c5c61!important}:root:not([data-theme=light]){--t3:#98989d!important}' +
    '[data-theme=light] .eyebrow:not(.hero *,.v6h *,.ws *,.ws-dark *),[data-theme=light] .kick,[data-theme=light] .lnk,[data-theme=light] main p a:not(.btn,[class*=btn],.hero *),[data-theme=light] main li>a:not([class]),[data-theme=light] .prose a,[data-theme=light] .note a,[data-theme=light] .nbmuted a,[data-theme=light] .v6note a,[data-theme=light] .vr a,[data-theme=light] .nbrole-go,[data-theme=light] .pcard .pf .off,[data-theme=light] .v6more,[data-theme=light] .v6f.lk>span{color:#855600!important}' +
    ':root:not([data-theme=light]) .v6more,:root:not([data-theme=light]) .v6f.lk>span{color:#f2b544!important}' +
    '.v6more,.crumb a,.hx-credit,.lnk{display:inline-flex;align-items:center;min-height:26px}' +
    '.fbar .legal{gap:6px 18px}.fbar .legal a,.fbar .langs button,.langs button{min-height:28px;display:inline-flex;align-items:center}' +
    '.nbmuted{opacity:.78!important}[data-theme=light] .nbmuted:has(a){opacity:1!important}.nbp-f s{opacity:.72!important}.nbp-f b small{opacity:.8!important}.nbp-f em{color:#3fd49a!important}[data-theme=light] .nbp-f em{color:#00664a!important}[data-theme=light] .an-s.open{color:#0d6a38!important}' +
    '.ws-note{color:#98989d!important}.orb-wa span{color:#04331a!important}.orb-wa svg{color:#04331a}.v6note{opacity:.85!important}.an-t th{opacity:1!important;color:var(--t2)}[data-theme=light] .mq-track span{color:#4f4f54}.hx-pills span,.hx-seg button i{color:currentColor!important;opacity:.9}' +
    '[data-theme=light] .hero:has(.proof):after{background:radial-gradient(60% 45% at 50% 32%,rgba(0,0,0,.4),rgba(0,0,0,0) 100%),linear-gradient(180deg,rgba(0,0,0,.55) 0,rgba(0,0,0,.26) 34%,rgba(0,0,0,.12) 55%,rgba(0,0,0,.62) 86%,rgba(0,0,0,.55) 95%,var(--bg) 100%)}[data-theme=light] .hero .proof span{color:#fff!important}' +
    '.v6ph li i{background:var(--tx,#111)!important;color:var(--bg,#fff)!important}' +
    '.v6eb{letter-spacing:0!important;text-transform:none!important;font-size:15px!important}.toc b,.tl b,.nbfacts small{letter-spacing:0!important;text-transform:none!important;font-size:13px!important}.nbfacts small,.nbchips button small,.nbp-t small{opacity:.75!important}' +
    '@media (prefers-reduced-motion:reduce){.wseg .wbub{transition:none}.igc,.ig-dots i,.igs .ring,[data-rv],.rv.in{transition:none!important}.igc{transform:none!important;opacity:1!important}}';
  D.head.appendChild(st);
  /* ---- next page ready before it is asked for (kept by the phone for a minute) ---- */
  var con = navigator.connection || {}, thrift = con.saveData || /2g/.test(con.effectiveType || '');
  function get(a) {
    try {
      var u = new URL(a.href, location.href); if (u.origin !== location.origin || u.search || !/\/$/.test(u.pathname) || /^\/(app|pay|r|start|welcome)\//.test(u.pathname) || u.pathname === location.pathname) return;
      if (Date.now() - (got[u.pathname] || 0) < 45e3) return; got[u.pathname] = Date.now(); fetch(u.pathname, { credentials: 'same-origin', headers: { accept: 'text/html' } }).then(function (r) { return r.text(); }).catch(function () { got[u.pathname] = 0; });
    } catch (e) {}
  }
  function link(e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a) get(a); }
  ['pointerdown', 'touchstart', 'pointerover'].forEach(function (k) { D.addEventListener(k, link, { passive: true, capture: true }); });
  function ready() {
    var seg = D.querySelector('.wseg'); function worlds() { if (seg && !thrift) seg.querySelectorAll('a[href]').forEach(get); }
    setTimeout(worlds, 1500); if (seg) ['pointerdown', 'touchstart'].forEach(function (k) { seg.addEventListener(k, worlds, { passive: true }); });
    /* ---- the phone menu under the finger ---- */
    var mm = D.querySelector('.mm'), y0 = null, dy = 0;
    if (mm) {
      mm.addEventListener('touchstart', function (e) { y0 = mm.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
      mm.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 0) mm.classList.add('orb-drag'); }, { passive: true });
      var up = function () { if (y0 === null) return; y0 = null; mm.classList.remove('orb-drag'); if (dy > 110) mm.style.transform = 'translateY(100%)'; };
      mm.addEventListener('touchend', up); mm.addEventListener('touchcancel', function () { up(); if (dy <= 110) mm.style.transform = ''; });
    }
    /* ---- the WhatsApp button on a phone: not over the first screen, away while reading down, back when you go up or reach the end ---- */
    var wa = D.getElementById('orb-wa'), small = matchMedia('(max-width:760px),(pointer:coarse)'), ly = scrollY;
    if (wa) {
      var place = function () { var y = Math.max(0, scrollY), H = D.documentElement.scrollHeight, end = y + innerHeight > H - 260, d = y - ly; if (Math.abs(d) < 6 && !end && y > innerHeight * .6) return; ly = y; wa.classList.toggle('away', small.matches && H > innerHeight * 1.4 && !end && (y < innerHeight * .6 || d > 0)); };
      place(); addEventListener('scroll', place, { passive: true }); addEventListener('resize', place, { passive: true });
    }
    /* ---- Android: one tick as the next card lands (an iPhone only taps under a finger that presses) ---- */
    D.querySelectorAll('.ig-rail,.rail,.v6rail').forEach(function (r) {
      var c = -1, hand = false, t = 0; r.addEventListener('touchstart', function () { hand = true; }, { passive: true });
      function now() { var w = r.firstElementChild ? r.firstElementChild.getBoundingClientRect().width : 0; return w ? Math.round(Math.abs(r.scrollLeft) / (w + 14)) : 0; }
      c = 0; r.addEventListener('scroll', function () { if (!hand || t) return; t = setTimeout(function () { t = 0; var n = now(); if (n !== c) { c = n; if ('vibrate' in navigator && window.orbTap) orbTap('tick'); } }, 60); }, { passive: true });
    });
    /* ---- the hero films ---- */
    var hero = D.querySelector('.hero[data-videos]');
    if (hero && 'IntersectionObserver' in window) {
      var seen = true, tidy = function () { hero.querySelectorAll('video.hv').forEach(function (v) { var play = seen && v.classList.contains('on'); if (!play && !v.paused && (!seen || v.__off)) v.pause(); else if (play && v.paused && !v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } v.__off = !v.classList.contains('on'); }); };
      new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; tidy(); }).observe(hero); setInterval(tidy, 2000);
    }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ready); else ready();
})();

/* 23 Dec 2026 (owner: "the partner page is stagnant, the students side has videos"). The partner and team pages open on real moments too: the team's own meeting on film and
   photos from the same day (his Drive), and Istanbul in between. They fade into each other like the student page; photos drift slowly. Nothing loads before the page itself. */
(function () {
  var D = document, me = D.currentScript, page = /^\/(partners|team)\/?$/.exec(location.pathname), hero = page && D.querySelector('.hero'); if (!page || window.__orbHero) return;
  function run() {
    hero = D.querySelector('.hero'); if (!hero || hero.dataset.videos || window.__orbHero) return; window.__orbHero = 1;
    var c = navigator.connection || {}, slow = c.saveData || /(^|-)2g|3g/.test(c.effectiveType || ''), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, m = matchMedia('(max-width:820px)').matches ? '-m' : '';
    if (calm) return; var v = ((me && me.src.match(/[?&]v=([\w-]+)/)) || [])[1] || '', q = v ? '?v=' + v : '', B = '/assets/claude/x/img/brand/hero-', F = '/assets/claude/feed/hero-';
    var film = { v: F + 'meeting' + m + '.mp4' + q, p: B + 'meeting' + m + '.webp' + q, t: 8000 }, city = { v: '/assets/hero/galata' + (m ? '-720' : '-1080') + '.mp4', p: '/assets/hero/galata' + (m ? '-poster-m-800' : '-poster-1600') + '.webp', t: 9000 };
    var pic = function (n, o) { return { i: B + n + m + '.webp' + q, t: 8000, o: o } };
    var S = page[1] === 'partners' ? [film, pic('team', '50% 50%'), city, pic('talk', '50% 50%')] : [pic('us', '50% 50%'), film, pic('talk', '50% 50%'), city];
    if (slow) S = S.filter(function (x) { return x.i });
    var st = D.createElement('style'); st.textContent = '.orbh{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.6s ease-out;z-index:0;pointer-events:none}.orbh.on{opacity:1}img.orbh{transform:scale(1.02);transform-origin:50% 60%}img.orbh.on,img.orbh.go{animation:orbhz 11s linear both}@keyframes orbhz{to{transform:scale(1.1)}}.hero.orb-live:after{background:radial-gradient(70% 46% at 50% 40%,rgba(0,0,0,.5),rgba(0,0,0,.12) 100%),linear-gradient(180deg,rgba(0,0,0,.62) 0,rgba(0,0,0,.34) 34%,rgba(0,0,0,.24) 55%,rgba(0,0,0,.66) 84%,var(--bg) 100%)!important}[data-theme=light] .hero.orb-live:after{background:radial-gradient(70% 46% at 50% 40%,rgba(0,0,0,.5),rgba(0,0,0,.12) 100%),linear-gradient(180deg,rgba(0,0,0,.62) 0,rgba(0,0,0,.34) 34%,rgba(0,0,0,.24) 55%,rgba(0,0,0,.7) 86%,rgba(0,0,0,.6) 95%,var(--bg) 100%)!important}';
    D.head.appendChild(st); hero.classList.add('orb-live'); var at = -1, els = [], T = 0, seen = true;
    function mk(k) { if (els[k]) return els[k]; var s = S[k], e = D.createElement(s.v ? 'video' : 'img'); e.className = 'orbh'; e.setAttribute('aria-hidden', 'true'); if (s.o) e.style.objectPosition = s.o;
      if (s.v) { e.muted = e.defaultMuted = e.playsInline = true; e.setAttribute('muted', ''); e.setAttribute('playsinline', ''); e.preload = 'auto'; e.tabIndex = -1; e.poster = s.p } else { e.alt = ''; e.decoding = 'async' } e.addEventListener('error', function () { e.bad = 1; e.fail && e.fail() }); e.src = s.v || s.i; hero.insertBefore(e, hero.querySelector('.hc')); return els[k] = e }
    function show(k) { var e = mk(k), done = 0, go = function () { if (done) return; done = 1; var old = els[at]; at = k; if (S[k].v) { try { e.currentTime = 0 } catch (x) {} var p = e.play(); p && p.catch && p.catch(function () {}) }
        void e.offsetWidth; e.classList.remove('go'); e.classList.add('on'); if (old && old !== e) { old.classList.add('go'); old.classList.remove('on'); setTimeout(function () { old.classList.remove('go'); if (old.pause) old.pause() }, 1700) }
        if (S.length > 1) { setTimeout(function () { mk((k + 1) % S.length) }, 2500); clearTimeout(T); T = setTimeout(next, S[k].t) } };
      var gone = function () { if (done) return; done = 1; e.remove(); S.splice(k, 1); els.splice(k, 1); if (at > k) at--; if (S.length > 1 || at < 0 && S.length) show(k % S.length) }; e.fail = gone;
      if (e.bad) gone(); else if (S[k].v ? e.readyState >= 3 : e.complete && e.naturalWidth) go(); else { e.addEventListener(S[k].v ? 'canplay' : 'load', go, { once: true }); setTimeout(gone, 12000) } }
    function next() { if (D.hidden || !seen) { T = setTimeout(next, 1500); return } show((at + 1) % S.length) }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { seen = x[0].isIntersecting; var e = els[at]; if (e && e.pause) seen ? e.play().catch(function () {}) : e.pause() }).observe(hero);
    var start = function () { setTimeout(function () { show(0) }, 500) }; D.readyState === 'complete' ? start() : addEventListener('load', start, { once: true });
  }
  D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', run) : run();
})();
