/* Temporary WhatsApp number switch (edge worker orbuni-edge). Meta disabled the WhatsApp Business account behind
   +1 443 448 1577, so until it is restored every "Chat on WhatsApp" link, tel: link and printed number on the site and
   in the portal points to a working number. Set __WA_TO (digits with country code) and __WA_SHOW (how to print it);
   leave __WA_TO empty to switch it off. ON since 6 Dec 2026: the new number +1 443 702 5942 (Twilio subaccount "ORBUNI WhatsApp 2").
   Routes: myorbuni.com/* and www.myorbuni.com/* so every page and portal file is covered. Text responses only (HTML, JS, JSON, plain text); images and video untouched. */
const __WA_FROM='14434481577',__WA_TO='14437025942',__WA_SHOW='+1 (443) 702-5942';
const __WA_FMT=/\+?1[\s\-. ]\(?443\)?[\s\-. ]448[\s\-. ]1577|\(443\)\s?448[\s\-.]1577|\+1\s?443\s?448\s?1577/g;
function __waText(t){if(!t||t.indexOf('1577')<0)return t;return t.split(__WA_FROM).join(__WA_TO).replace(__WA_FMT,__WA_SHOW||('+'+__WA_TO))}
async function __wa(res){try{if(!__WA_TO)return res;const ct=res.headers.get('content-type')||'';if(res.status!==200||!/text\/|javascript|json|xml/i.test(ct))return res;
 const t=await res.text();const v=__waText(t);const r=new Response(v,res);r.headers.delete('content-length');r.headers.delete('etag');return r}catch(e){return res}}
if(typeof module!=='undefined')module.exports={__waText,__WA_FMT};
