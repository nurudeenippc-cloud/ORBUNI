/* a clock that keeps its pace when the meeting stands behind another window (rec.js) */
var t=0;onmessage=function(e){clearInterval(t);if(e.data)t=setInterval(function(){postMessage(1)},e.data)};
