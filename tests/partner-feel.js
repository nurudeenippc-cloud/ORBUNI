/* Owner, 23 Dec 2026 (pictures 16:21): partner Space looks old, wrong logo, empty gap on top; the bar covers buttons on opened pages; the back swipe looks bad.
   Walks into every partner page on a phone, checks: no bottom bar on a page you went into, no empty gap, the website logo, back by arrow and by swipe. */
const {open,waitOn}=require('./harness/browser.js');const path=require('path'),fs=require('fs');
const INJ=process.env.ORB_MIRROR?'<link rel="stylesheet" href="/assets/claude/student.css"><script src="/assets/claude/student.js?v=test"></script>':'';
const OUT=process.env.OUT||path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
module.exports={open,waitOn,INJ,OUT};
