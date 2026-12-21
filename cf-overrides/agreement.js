/* ORBUNI Student Service Agreement — the one source of the text.
   Used by the portal (checkout signing step, the agreement page, the signed copy) and by
   tests/build-agreement-pdf.js, which makes /docs/Orbuni-Student-Service-Agreement.pdf from it.
   Changing a word means changing `version` too, and whop_config.agreement_version to the same value:
   every signature is stored with the version that was signed, and checkout only accepts the current one.
   Changes from 2026-12-05: every package can be paid in monthly parts where the checkout offers it (2.3).
   Changes from 2026-09-24: changing or upgrading a package (2.4–2.6), prices in local currency (2.7),
   refunds after an upgrade (6), how you sign and get your signed copy (10). */
(function(){
var A={
 version:"2026-12-21",
 versionLabel:"21 December 2026",
 previous:"2026-12-05",
 title:"Student Service Agreement",
 plain:"You apply for free. When a university sends you an offer letter, you choose Standard, Plus or Premier and pay Orbuni's service fee for it. You can move up to a bigger package later and pay only the difference. Tuition always goes straight to the university. We cannot promise admission or a visa, because those decisions are not ours. Our team starts working for you the day you pay, so if the service cannot be completed, or you stop, part of the fee comes back: 10% on Standard, 20% on Plus and 30–40% on Premier. If your visa is refused you choose: take that refund, or carry your file over to the next intake for free.",
 keys:[
  ["Applying was free","You pay this fee only because a university has sent you an offer."],
  ["Part of the fee comes back if it cannot be completed","10% on Standard, 20% on Plus, 30–40% on Premier. Visa refused? Take it, or carry over to the next intake free."],
  ["Tuition goes to the university","Never to Orbuni and never to a person. Orbuni cannot promise admission or a visa."]
 ],
 sections:[
  {h:"1. Who this agreement is between",b:"<p>This agreement is between you (the student, or the parent or sponsor paying for the student) and <b>Orbuni</b>, a partnership of Nurudeen Muhammad Abdulkareem and Godfrey Emmanuel Wudaba, operating from Istanbul, Türkiye, at myorbuni.com (\"Orbuni\", \"we\", \"us\"). Payments are processed for us by Whop, which appears on your statement. If Whop cannot take a payment from your country, we may send you a Paystack link in naira instead.</p>"},
  {h:"2. When you pay, and changing your package",b:"<ul>"
   +"<li><b>2.1 Applying is free.</b> Creating an account, choosing programmes and submitting applications cost nothing.</li>"
   +"<li><b>2.2 The service fee is due only after a university sends you an offer letter</b>, when you choose a package.</li>"
   +"<li><b>2.3</b> You pay once, or in <b>equal monthly parts, 30 days apart</b>, as shown at checkout. The total stays the same. You pay each part yourself, with any payment method offered, and you can pay early. We remind you before each part is due. Nothing is taken automatically. Your offer letter opens, and we start, as soon as the first part is paid. Your package is complete when the last part is paid.</li>"
   +"<li><b>2.4 Before you pay</b> you can switch between packages as often as you like. Only the package you pay for counts.</li>"
   +"<li><b>2.5 After you pay you can upgrade</b> — from Standard to Plus or Premier, or from Plus to Premier. Everything you have already paid counts towards the new package, so you pay only the difference. The upgrade starts when the difference is paid.</li>"
   +"<li><b>2.6</b> A package you have paid for cannot be changed for the same or a smaller one, and the difference is not paid back. Cashback you earned in Challenges is taken off your first package only.</li>"
   +"<li><b>2.7 Prices are set in US dollars.</b> Whop may show and charge the price in your own currency (for example naira or Kenyan shillings) at its exchange rate on the day; bank or exchange charges are set by your bank or Whop, not by Orbuni.</li>"
   +"</ul>"},
  {h:"3. What each package includes",b:"<p><b>Standard — $800.</b> University and programme selection; application preparation and submission; every document checked before it is sent; every update from submission to offer letter; acceptance steps after your offer; a named Orbuni counsellor.</p>"
   +"<p><b>Plus — $1,650.</b> Everything in Standard, plus visa assistance (what to prepare and how to apply — Orbuni is not a visa agent), airport pickup when you land in Türkiye, and arrival help in your first days.</p>"
   +"<p><b>Premier — $2,650</b> (or 2 × $1,325). Everything in Plus, plus a trusted visa agent in your own country, escort from the airport to your university for registration, an Orbuni agent with you for up to 2 days after you arrive, residence-permit (ikamet) application support, and help with local registrations.</p>"
   +"<p><b>Extra services.</b> Any package can add extra services from your portal at any time — for example airport pickup ($150) or an escort from the airport to your university for registration ($200). You book the date, pay on the same page, and see who is coming for you.</p>"},
  {h:"4. What is not included",b:"<ul><li><b>University tuition and deposits.</b> These are paid by you directly to the university, into the university's own account, with the university's own receipt. Never to Orbuni and never to a person.</li><li>Government fees — visa, residence permit, translations and notarisation, insurance.</li><li>Flights, rent and living costs.</li></ul>"},
  {h:"5. What we cannot promise",b:"<ul><li>Admission is decided by the university.</li><li>A visa is decided by the consulate or immigration authority.</li><li>A scholarship band is only certain once the university confirms it to you in writing.</li></ul><p>We promise a process, honest advice and the work described in section 3.</p>"},
  {h:"6. Refunds",b:"<p>Our team starts working for you on the day you pay — choosing universities, checking documents, preparing your files — so the service fee is never refunded in full. When a refund is due, this is the share of the fee you paid that comes back:</p>"
   +"<ul><li><b>Standard ($800):</b> 10% — $80.</li><li><b>Plus ($1,650):</b> 20% — $330.</li><li><b>Premier ($2,650):</b> 30% to 40% — $795 to $1,060. The team sets the exact share from the Premier services already delivered: the more that has been done for you (for example housing arranged or a visa agent already working on your file), the closer it is to 30%. We tell you the figure and the reason in writing.</li></ul>"
   +"<p><b>After an upgrade</b>, the share for the package you hold when you ask is applied to everything you have paid for it.</p>"
   +"<p><b>When a refund is due</b></p><ul><li>Orbuni cannot complete the service you paid for — for example, your visa is refused.</li><li>You decide to stop before the service is complete.</li></ul>"
   +"<p><b>If your visa is refused, you choose.</b> Take the refund above, or keep your file open and we carry your service over to the next intake (usually the next academic year) at no extra fee. If you carry it over and later decide to stop, the same refund still applies.</p>"
   +"<p><b>Extra services</b> (airport pickup, escort to your university and similar) are refunded in full if you cancel at least 48 hours before the booked time, and not after the service has taken place.</p>"
   +"<p><b>No refund is due</b> once the service you paid for has been delivered (you are registered at your university), if we stop because a document you gave us was forged or altered, or if you stop replying for 60 days in a row.</p>"
   +"<ul><li>Tuition and deposits paid to a university are refunded only on that university's own terms; we will tell you what they are before you pay and help you claim.</li><li>Ask for a refund by writing to hello@myorbuni.com with the subject \"Refund\". We answer within 5 working days; an approved refund goes back through Whop (or Paystack) to the payment method you used.</li></ul>"},
  {h:"7. What we need from you",b:"<ul><li><b>Genuine documents and true information.</b> A forged or altered document ends the service immediately.</li><li><b>Replies in time.</b> University and visa deadlines are not ours to extend.</li><li><b>Using the Orbuni portal for documents</b> — never WhatsApp.</li></ul>"},
  {h:"8. Your information",b:"<p>We use your details and documents only to deliver this service, as described in our privacy notice at myorbuni.com/privacy/. Partner agencies who referred you can see your application status, never your documents.</p>"},
  {h:"9. Problems and disputes",b:"<p>Tell us first at hello@myorbuni.com with \"Complaint\" in the subject — we reply in writing within 5 working days. Please contact us before opening a dispute with your bank or Whop; most problems are fixed faster that way. This agreement is governed by Turkish law, without removing any protection your own country's consumer law gives you.</p>"},
  {h:"10. How you sign",b:"<ul><li>In your Orbuni portal, before you pay, you read this agreement, confirm the three key points, and <b>sign by typing your full name</b>. Your typed name is your signature.</li>"
   +"<li>We record the version, the date and time, your name and email, the package and amount, and the device you signed on.</li>"
   +"<li><b>Your signed copy</b> is kept in your portal (Services → Your signed agreement) and can be downloaded as a PDF at any time. You can also ask us for a copy.</li>"
   +"<li>If this agreement changes, the new version applies only to payments made after you sign it. The live version is always at myorbuni.com/agreement/.</li></ul>"}
 ]};
window.ORB_AGR=A;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function money(n){n=Number(n)||0;return "$"+n.toLocaleString("en-US",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
/* A whole printable document (the public PDF, or one student's signed copy when `s` is given):
   s = {name, email, when (ISO), pkg, amount, order, device} */
A.docHtml=function(s){
 var css="@page{size:A4;margin:18mm 17mm 20mm}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}"
 +"body{margin:0;font:10.6pt/1.55 Inter,-apple-system,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f;background:#fff}"
 +".top{display:flex;align-items:center;justify-content:space-between;border-bottom:.6pt solid #d2d2d7;padding-bottom:10pt;margin-bottom:22pt}"
 +".brand{display:flex;align-items:center;gap:8pt;font-weight:800;letter-spacing:.06em;font-size:11pt}.dot{width:18pt;height:18pt;border-radius:50%;background:#1d1d1f;color:#fff;display:grid;place-items:center;font-size:9pt;letter-spacing:0}"
 +".ver{font-size:8.6pt;color:#6e6e73;text-align:right}"
 +".eye{font-size:8.6pt;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#6e6e73;margin:0 0 6pt}"
 +"h1{font-size:26pt;line-height:1.08;letter-spacing:-.025em;margin:0 0 6pt;font-weight:800}.sub{color:#6e6e73;margin:0 0 18pt;font-size:11pt}"
 +".plain{background:#f5f5f7;border-radius:12pt;padding:13pt 15pt;margin:0 0 16pt}.plain b{display:block;font-size:9pt;letter-spacing:.08em;text-transform:uppercase;color:#6e6e73;margin-bottom:4pt}"
 +".keys{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8pt;margin:0 0 20pt}.key{border:.6pt solid #d2d2d7;border-radius:10pt;padding:9pt 10pt;font-size:9pt;color:#6e6e73}.key b{display:block;color:#1d1d1f;font-size:9.6pt;margin-bottom:2pt}"
 +"h2{font-size:12.6pt;letter-spacing:-.01em;margin:16pt 0 5pt;font-weight:700;break-after:avoid}p{margin:0 0 6pt}ul{margin:0 0 6pt;padding-left:14pt}li{margin:0 0 3.5pt}"
 +"section{break-inside:auto}.sig{break-inside:avoid;margin-top:24pt;border:.8pt solid #1d1d1f;border-radius:12pt;padding:14pt 16pt}"
 +".sig h3{margin:0 0 10pt;font-size:11pt}.sg{display:grid;grid-template-columns:1.3fr 1fr;gap:6pt 18pt;font-size:9.4pt}.sg span{color:#6e6e73}"
 +".hand{font:30pt/1.1 'Caveat','Snell Roundhand','Segoe Script','Brush Script MT',cursive;border-bottom:.6pt solid #1d1d1f;padding:4pt 2pt 2pt;margin:4pt 0 4pt;min-height:34pt}"
 +"@media screen{body{padding:22px 18px 30px;font-size:15px}h1{font-size:30px}.keys{grid-template-columns:1fr}}"
 +".blank .hand{color:transparent}.foot{margin-top:18pt;font-size:8.4pt;color:#6e6e73;border-top:.6pt solid #d2d2d7;padding-top:8pt}";
 var keys=A.keys.map(function(k){return '<div class="key"><b>'+esc(k[0])+'</b>'+esc(k[1])+'</div>'}).join("");
 var secs=A.sections.map(function(x){return "<section><h2>"+esc(x.h)+"</h2>"+x.b+"</section>"}).join("");
 var when=s&&s.when?new Date(s.when):null;
 var whenTxt=when?when.toLocaleString("en-GB",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Istanbul"})+" (Istanbul time)":"";
 var sig=s?'<div class="sig"><h3>Signed electronically</h3><div class="hand">'+esc(s.name)+'</div><div class="sg">'
   +'<div><span>Signed by</span><br><b>'+esc(s.name)+'</b>'+(s.email?'<br>'+esc(s.email):'')+'</div>'
   +'<div><span>Date and time</span><br><b>'+esc(whenTxt)+'</b></div>'
   +(s.pkg?'<div><span>Package</span><br><b>'+esc(s.pkg)+(s.amount?' · '+esc(money(s.amount)):'')+'</b></div>':'')
   +(s.order?'<div><span>Order</span><br><b>'+esc(String(s.order).slice(0,8).toUpperCase())+'</b></div>':'')
   +'<div><span>Agreement version</span><br><b>'+esc(s.version||A.version)+'</b></div>'
   +'<div><span>For Orbuni</span><br><b>Nurudeen Muhammad Abdulkareem &amp; Godfrey Emmanuel Wudaba</b></div>'
   +'</div></div>'
  :'<div class="sig blank"><h3>How to sign</h3><p>Students sign this agreement in the Orbuni portal before paying, by typing their full name. The signed copy, with the date, time and version, is kept in the portal under Services → Your signed agreement.</p></div>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Orbuni — '+esc(A.title)+(s?' — signed by '+esc(s.name):'')+'</title>'
  +'<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">'
  +'<style>'+css+'</style></head><body>'
  +'<div class="top"><div class="brand"><span class="dot">O</span>ORBUNI</div><div class="ver">Version '+esc(A.version)+'<br>myorbuni.com/agreement/</div></div>'
  +'<p class="eye">Agreement</p><h1>'+esc(A.title)+'</h1><p class="sub">Between you and Orbuni — read before you pay · '+esc(A.versionLabel)+'</p>'
  +'<div class="plain"><b>In one paragraph</b>'+esc(A.plain)+'</div><div class="keys">'+keys+'</div>'
  +secs+sig
  +'<div class="foot">Orbuni · Istanbul, Türkiye · hello@myorbuni.com · Tuition is always paid directly to the university, never to Orbuni or to a person. The live version of this agreement is at myorbuni.com/agreement/.</div>'
  +'</body></html>';
};
/* The public page myorbuni.com/agreement/ shows the whole agreement to everyone, before anyone pays. */
function publicPage(){
 if(!/^\/agreement\/?$/.test(location.pathname))return;
 var vr=document.querySelector(".ph1 .vr span");if(vr)vr.textContent="Version "+A.versionLabel+" · applies to every Orbuni service fee paid on or after that date";
 var sum=document.querySelector(".sum");if(sum)sum.innerHTML="<small>In one paragraph</small><p>"+esc(A.plain)+"</p>";
 var host=sum&&sum.parentNode;if(!host||host.querySelector(".ps.oc-agr"))return;
 var old=host.querySelector(".ps:not(.oc-agr)");
 var html=A.sections.map(function(x,i){var t=x.h.replace(/^\d+\.\s*/,"");return '<section class="ps oc-agr" id="s'+(i+1)+'"><h2><span>'+(i<9?"0":"")+(i+1)+"</span>"+esc(t)+"</h2>"+x.b+"</section>"}).join("")
  +'<div class="ps oc-agr" style="display:flex;gap:10px;flex-wrap:wrap;padding-top:28px"><a class="btn gold" href="/app/#student-in">Sign in to your portal to sign</a><a class="btn ghost" href="/docs/Orbuni-Student-Service-Agreement.pdf?v='+A.version+'" target="_blank" rel="noopener">Download the PDF</a></div>';
 if(old)old.insertAdjacentHTML("beforebegin",html),old.remove();else host.insertAdjacentHTML("beforeend",html);
 [].forEach.call(document.querySelectorAll('a[href*="Orbuni-Student-Service-Agreement.pdf"]'),function(a){a.href="/docs/Orbuni-Student-Service-Agreement.pdf?v="+A.version});
}
if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",publicPage);else publicPage();}
/* the portal's built-in copy (still 2026-09-24) takes this text */
try{if(window.ORB_AGREEMENT){ORB_AGREEMENT.version=A.version;ORB_AGREEMENT.plain=A.plain;ORB_AGREEMENT.sections=A.sections;ORB_AGREEMENT.title=A.title;}}catch(e){}
})();
