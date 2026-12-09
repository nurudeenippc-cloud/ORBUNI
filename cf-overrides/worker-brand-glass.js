/* Copy of what was added to the live orbuni-edge worker on 9 Dec 2026 (deployed through the Cloudflare API;
   the worker applies these to every public HTML page in __wa(), after __remote()):
     if(/text\/html/i.test(ct)) v = __brand(__glass(v));

   1. __glass: phone menu. A full-width liquid-glass "Sign in" button under the gold "Start your application".
      It opens the existing Students / Partners / Team chooser (moved right under it); the small Sign in pill is hidden.
      Preview switch for screenshots: ?mmpv=1 (opens the menu and the chooser), ?mmpv=2 (same, dark theme).
   2. __brand: the name is myORBUNI. A gold script "my" (Instrument Serif Italic, Google Fonts) sits on top of
      ORBUNI in every logo (header, phone menu, footer); the footer reads "© 2026 myORBUNI".
   3. __RM (remote-team rewrite) no longer prints "Remote team": footer "© 2026 ORBUNI", pin line
      "Serving students worldwide", descriptions "… platform serving students worldwide". */

// __glass
// const m=/(<a class="btn gold" href="\/app\/#start">[^<]*<\/a>\s*)(<div class="mrow">)/.exec(t)
// inserts: <button type="button" class="mm-glass" aria-expanded="false" aria-controls="mm-si">
//            <i data-i="user"></i><span>Sign in</span><i data-i="chd" class="cv"></i></button>
// CSS (in <head>, id="mm-glass-css"): 52px pill, white 20%→7% gradient, 1px white 26% rim, inset top highlight,
//   backdrop-filter blur(22px) saturate(180%), a slow sheen sweep (mmSheen 4.2s), press scale .97,
//   light theme: white 85%→50% with a slate rim; reduced motion: no sheen.
// JS (before </body>, id="mm-glass-js"): click → clicks the hidden [data-signin-toggle] pill, mirrors aria-expanded.

// __brand
// t.replace(/(alt="ORBUNI logo">)ORBUNI(<\/(?:a|span)>)/g,
//   '$1<span class="wm"><em class="wm-my" aria-hidden="true">my</em>ORBUNI</span>$2')
// t.replace(/(<span>©\s*\d{4}\s*)ORBUNI(<\/span>)/g,'$1<em class="wm-i">my</em>ORBUNI$2')
// CSS: .logo .wm{position:relative;display:inline-block;line-height:1}
//      .logo .wm-my{position:absolute;left:.04em;bottom:76%;font:italic 400 1.04em/1 'Instrument Serif',Georgia,serif;
//        color:var(--gold,#F2B544);transform:rotate(-7deg);transform-origin:left bottom;pointer-events:none}
//      .wm-i{font:italic 400 1.14em/1 'Instrument Serif',Georgia,serif;color:var(--gold,#F2B544)}
