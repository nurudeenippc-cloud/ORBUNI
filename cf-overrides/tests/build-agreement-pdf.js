// Makes cf-overrides/docs/Orbuni-Student-Service-Agreement.pdf from cf-overrides/agreement.js.
// Usage: node cf-overrides/tests/build-agreement-pdf.js [signed-sample.pdf]
const fs=require('fs'),path=require('path'),vm=require('vm');const {chromium}=require('playwright');
const win={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','agreement.js'),'utf8'),{window:win,document:undefined});
const A=win.ORB_AGR;
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 const out=[[path.join(__dirname,'..','docs','Orbuni-Student-Service-Agreement.pdf'),A.docHtml()]];
 if(process.argv[2])out.push([process.argv[2],A.docHtml({name:'Amara Okafor',email:'amara.okafor@example.com',when:new Date().toISOString(),pkg:'Plus',amount:1650,order:'54ecbe3a-8c1d-487a-9c95-65b2b11ce3cc',version:A.version})]);
 for(const [f,h] of out){await p.setContent(h,{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(500);
  await p.pdf({path:f,format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',
   footerTemplate:'<div style="font:7.5pt Inter,Arial,sans-serif;color:#86868b;width:100%;padding:0 17mm;display:flex;justify-content:space-between"><span>Orbuni — Student Service Agreement · version '+A.version+'</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
   margin:{top:'18mm',bottom:'20mm',left:'17mm',right:'17mm'}});console.log('wrote',f);}
 await b.close();})();
