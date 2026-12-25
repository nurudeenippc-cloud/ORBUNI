/* Checks the job application from the outside, exactly like the page does it: a CV goes up with the public key, nobody can read it back, and the file is deleted again. Saves no application. Only with our cron secret. */
const U=Deno.env.get('SUPABASE_URL')!,S=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,C=Deno.env.get('ORB_CRON_SECRET')??'',K='sb_publishable_mG66ec2eJvB1MCkfVTI8vA_6b-cZYmG';
const j=(o:unknown,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
Deno.serve(async(q)=>{
 if(!C||q.headers.get('x-orb-secret')!==C)return j({error:'no'},403);
 const o:Record<string,unknown>={},p='applications/selftest-'+crypto.randomUUID().slice(0,8)+'.pdf',H={apikey:K,authorization:'Bearer '+K};
 const cors=await fetch(U+'/storage/v1/object/cvs/'+p,{method:'OPTIONS',headers:{origin:'https://myorbuni.com','access-control-request-method':'POST','access-control-request-headers':'apikey,authorization,content-type,x-upsert'}});
 o.cors=[cors.status,cors.headers.get('access-control-allow-origin'),cors.headers.get('access-control-allow-headers')];await cors.body?.cancel();
 const up=await fetch(U+'/storage/v1/object/cvs/'+p,{method:'POST',headers:{...H,'content-type':'application/pdf','x-upsert':'false'},body:new TextEncoder().encode('%PDF-1.4\n%%EOF')});o.upload=[up.status,(await up.text()).slice(0,160)];
 const bad=await fetch(U+'/storage/v1/object/cvs/'+p.replace('.pdf','.html'),{method:'POST',headers:{...H,'content-type':'text/html'},body:'<b>x</b>'});o.html=[bad.status,(await bad.text()).slice(0,120)];
 const rd=await fetch(U+'/storage/v1/object/cvs/'+p,{headers:H});o.read=[rd.status];await rd.body?.cancel();
 const ap=await fetch(U+'/rest/v1/rpc/job_apply',{method:'POST',headers:{...H,'content-type':'application/json'},body:JSON.stringify({p:{slug:'student-counsellor',answers:{adult:'no'}}})});o.apply=[ap.status,(await ap.text()).slice(0,160)];
 const del=await fetch(U+'/storage/v1/object/cvs/'+p,{method:'DELETE',headers:{apikey:S,authorization:'Bearer '+S}});o.deleted=[del.status];await del.body?.cancel();
 return j(o);
});
