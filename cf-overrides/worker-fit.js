
/* Fit (11 Dec 2026): 1) the "More in ..." rails sat 20px past both screen edges (margin:0 -20px outside .wrap), so phones could pan
   sideways ("dangling") and the first card was cut off; now they line up with the page. 2) A YouTube card plays inside that card:
   .nbvid had no position, so its player (position:absolute) jumped to the top of the page; and the hero "Campus film" button now
   scrolls to the video card and plays it there instead of a separate pop-up. */
const __FIT_CSS="<style id=\"fit-css\">.v6s>.v6rail{margin-left:0;margin-right:0;padding-left:max(40px,calc((100% - 1180px)/2 + 40px));padding-right:max(40px,calc((100% - 1180px)/2 + 40px));scroll-padding-inline:max(40px,calc((100% - 1180px)/2 + 40px))}@media (max-width:760px){.v6s>.v6rail{padding-left:20px;padding-right:20px;scroll-padding-inline:20px}}.nbvid,.vbox{position:relative}.yt-f{display:block;border-radius:inherit;background:#000}.yt-cell{position:relative}</style>";
const __FIT_JS="<script id=\"fit-js\">(function(){document.addEventListener(\"click\",function(e){var b=e.target.closest&&e.target.closest(\"[data-yt]\");if(!b)return;if(b.classList.contains(\"yt-lite\")){var p=b.parentElement;if(p&&getComputedStyle(p).position===\"static\")p.classList.add(\"yt-cell\");return}var c=document.querySelector('.yt-lite[data-yt=\"'+(b.dataset.yt||\"\").replace(/\"/g,\"\")+'\"]');if(!c)return;e.preventDefault();e.stopImmediatePropagation();var rm=matchMedia(\"(prefers-reduced-motion: reduce)\").matches;c.scrollIntoView({behavior:rm?\"auto\":\"smooth\",block:\"center\",inline:\"nearest\"});setTimeout(function(){c.click()},rm?0:450);},true);})();</script>";
function __fit(t){if(!t||t.indexOf('id="fit-css"')>=0||t.indexOf('</head>')<0)return t;
 const h=t.indexOf('</head>');t=t.slice(0,h)+__FIT_CSS+t.slice(h);
 if(t.indexOf('data-yt')>=0){const b=t.lastIndexOf('</body>');t=b>0?t.slice(0,b)+__FIT_JS+t.slice(b):t+__FIT_JS}return t}
