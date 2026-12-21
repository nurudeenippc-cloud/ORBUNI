/* myORBUNI wordmark everywhere (owner, 10 Dec 2026): "the name is myORBUNI, with 'my' in cursive like the reference".
   Every visible ORBUNI / Orbuni in the site and the portals becomes  my + ORBUNI  with "my" in a gold script
   (Instrument Serif Italic). A label that is just "ORBUNI" (a logo lockup) gets "my" sitting on top; anywhere else
   "my" sits inline. Skips text boxes, code, web addresses (myorbuni.com) and anything already done. Placeholders
   become plain "myORBUNI". Loaded by the worker on the public pages and in /app/. Safe to load twice. */
(function () {
  if (window.__orbWM) return; window.__orbWM = 1;
  var D = document, RX = /\b(ORBUNI|Orbuni)\b/, RXG = /\b(ORBUNI|Orbuni)\b/g;
  var SKIP = 'script,style,noscript,textarea,input,select,option,code,pre,svg,title,[contenteditable="true"],[contenteditable=""],.wm,.wm-top,.wm-in,.wm-my,.wm-i,[data-no-wm]';

  function css() {
    if (D.getElementById('wm2-css')) return;
    var l = D.createElement('link'); l.rel = 'stylesheet'; l.id = 'wm2-font';
    l.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&display=swap';
    var s = D.createElement('style'); s.id = 'wm2-css';
    s.textContent =
      '.wm-top{position:relative;display:inline-block;line-height:1}' +
      '.wm-top>.wm-my{position:absolute;left:.02em;bottom:74%;font:italic 400 1em/1 "Instrument Serif",Georgia,"Times New Roman",serif;color:var(--gold,#F2B544);' +
      'transform:rotate(-7deg);transform-origin:left bottom;pointer-events:none;white-space:nowrap;letter-spacing:0;text-transform:none}' +
      '.wm-in{white-space:nowrap}' +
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
    if (prev && /my\s*$/i.test(prev.textContent || '') && /^\s*(ORBUNI|Orbuni)/.test(s)) { if (/^\s*Orbuni/.test(s)) tn.nodeValue = s.replace('Orbuni', 'ORBUNI'); return; }
    var t = s.trim(), f = D.createDocumentFragment();
    if ((t === 'ORBUNI' || t === 'Orbuni') && isLogo(p)) {   // a real logo (next to the mark): "my" on top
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
      if (/my$/i.test(before) && m[0] === 'Orbuni') { f.appendChild(D.createTextNode(s.slice(last, m.index) + 'ORBUNI')); last = m.index + 6; changed = true; continue; }
      if (/my$/i.test(before) || /^\.(com|org|net)/i.test(after) || /[@\/]$/.test(before)) continue;   // myORBUNI already, urls, emails
      if (m.index > last) f.appendChild(D.createTextNode(s.slice(last, m.index)));
      var w2 = D.createElement('span'); w2.className = 'wm-in';
      w2.innerHTML = '<em class="wm-i">my</em>ORBUNI'; f.appendChild(w2);
      last = m.index + m[0].length; changed = true;
    }
    if (!changed) return;
    if (last < s.length) f.appendChild(D.createTextNode(s.slice(last)));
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

/* Tap feel everywhere (22 Dec 2026, owner's checklist item 1). Four feels: tick = choosing or switching (tabs, switches, options), tap =
   ordinary buttons and links, success = sent, saved, paid, error = something failed (two buzzes). Android can play all four. iPhone gives a
   website one kind of tick, only from a real tap, through the system switch; if Apple turns that off it stays silent, nothing breaks.
   Never on page load, never while scrolling, never with reduced motion, and off when "Tap feel" is off in the menu.
   window.orbTap('tick'|'tap'|'success'|'error') plays one; student.js plays success and error with each message at the bottom. */
(function () {
  if (window.__orbTap) return; window.__orbTap = 1;
  var D = document, last = 0, lk = '', lab = null, touch = false, calm = false, V = { tick: 8, tap: 14, success: [14, 60, 26], error: [38, 70, 38] };
  try { touch = matchMedia('(pointer: coarse)').matches; calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function on() { if (calm) return false; try { return localStorage.getItem('orb-haptics') !== 'off'; } catch (e) { return true; } }
  var PICK = '[role=tab],[role=radio],[role=switch],[role=option],input[type=checkbox],input[type=radio],select,summary,.ox-tabs a,.ox-seg button,.fx-tabs button,.p3-seg button,.v6chips button';
  var HIT = PICK + ',a[href],button,label,input[type=submit],[role=button],[role=menuitem],[onclick],.ox-li,.oc-more-row';
  function phone() {
    if (!lab) {
      lab = D.createElement('label'); lab.setAttribute('aria-hidden', 'true'); lab.setAttribute('data-tap', '');
      lab.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      var i = D.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; lab.appendChild(i);
      lab.addEventListener('click', function (e) { e.stopPropagation(); });
      D.body.appendChild(lab);
    }
    lab.click();
  }
  function play(kind) {
    if (!touch || !on()) return; var n = Date.now(); if (kind === lk ? n - last < 320 && kind !== 'tick' && kind !== 'tap' || n - last < 50 : n - last < 50 && kind !== 'success' && kind !== 'error') return; last = n; lk = kind;
    try { if ('vibrate' in navigator) { navigator.vibrate(V[kind] || V.tap); return; } } catch (e) {}
    try { phone(); } catch (e) {}
  }
  window.orbTap = play;
  D.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.target || !e.target.closest) return;
    var h = e.target.closest(HIT); if (!h || h.disabled || h.getAttribute('aria-disabled') === 'true' || h.closest('[data-tap],[data-no-tap]')) return;
    play(e.target.closest(PICK) ? 'tick' : 'tap');
  }, true);
})();
