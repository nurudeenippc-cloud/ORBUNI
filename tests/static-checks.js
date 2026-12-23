/* Fast checks run on every push before anything else: every override script parses, every stylesheet is balanced,
   no secrets or private keys are committed, and files stay within size budgets. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'..'),OVR=path.join(ROOT,'cf-overrides');let bad=0;
function fail(m){console.log('  ✗ '+m);bad++}function pass(m){console.log('  ✓ '+m)}
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{const p=path.join(d,e.name);return e.isDirectory()?(/^(node_modules|out|mirror|\.git)$/.test(e.name)?[]:walk(p)):(e.isFile()?[p]:[])})}
const files=walk(OVR);
console.log('Scripts');files.filter(f=>f.endsWith('.js')).forEach(f=>{try{execFileSync(process.execPath,['--check',f],{stdio:'pipe'});pass(path.relative(ROOT,f))}catch(e){fail(path.relative(ROOT,f)+': '+String(e.stderr||e.message).split('\n').slice(0,4).join(' '))}});
/* cf-overrides/app holds byte-for-byte copies of the original page's own parts: they are not ours to tidy */
console.log('Stylesheets');files.filter(f=>f.endsWith('.css')&&!f.includes(path.sep+'app'+path.sep)).forEach(f=>{const s=fs.readFileSync(f,'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,'""');let d=0,line=1,bl=0;for(const ch of s){if(ch==='\n')line++;if(ch==='{')d++;if(ch==='}'){d--;if(d<0){bl=line;break}}}
 if(d!==0||bl)fail(path.relative(ROOT,f)+': braces do not balance'+(bl?' (extra } near line '+bl+')':' ('+d+' unclosed)'));else pass(path.relative(ROOT,f))});
console.log('Secrets');const SECRET=[[/sb_secret_[A-Za-z0-9_-]{10,}/,'Supabase secret key'],[/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]*cm9sZSI6InNlcnZpY2Vfcm9sZS[A-Za-z0-9_-]*\./,'Supabase service_role key'],[/-----BEGIN (RSA |EC |OPENSSH |)PRIVATE KEY-----/,'private key'],[/AGE-SECRET-KEY-1[0-9A-Z]{20,}/,'age secret key'],[/sk_live_[0-9a-zA-Z]{16,}/,'live payment secret key'],[/AKIA[0-9A-Z]{16}/,'AWS key'],[/ghp_[A-Za-z0-9]{30,}/,'GitHub token'],[/xox[baprs]-[A-Za-z0-9-]{10,}/,'Slack token']];
let found=0;walk(ROOT).filter(f=>!/\.(png|jpe?g|webp|age|tgz|mp4|pdf)$/i.test(f)&&fs.statSync(f).size<5e6).forEach(f=>{const s=fs.readFileSync(f,'utf8');SECRET.forEach(([re,n])=>{if(re.test(s)){fail(n+' in '+path.relative(ROOT,f));found++}})});if(!found)pass('no keys or tokens in the repository');
console.log('Size budgets');[['cf-overrides/student.js',900e3],['cf-overrides/student.css',600e3]].forEach(([f,max])=>{const p=path.join(ROOT,f);if(!fs.existsSync(p))return;const n=fs.statSync(p).size;(n>max?fail:pass)(f+' '+Math.round(n/1024)+' KB (budget '+Math.round(max/1024)+' KB)')});
console.log(bad?'\n'+bad+' problem(s)':'\nAll static checks passed');process.exit(bad?1:0);
