// Fake Supabase backend + local mirror of myorbuni.com, for testing the portals with sample data only.
const fs=require('fs'),path=require('path');
const MIR=path.join(__dirname,'..','mirror');
const SCHEMA={};fs.readFileSync(path.join(__dirname,'schema.txt'),'utf8').trim().split('\n').forEach(l=>{const[t,c]=l.split('|');SCHEMA[t]=c.split(',').map(x=>x.split(':'))});
const ENUM={app_status:'draft,submitted,in_review,docs_needed,sent_to_university,offer_received,offer_accepted,deposit_paid,visa_stage,enrolled'.split(','),channel_kind:['direct','team','department','partner','partner_student','enquiry'],doc_status:['uploaded','verified','rejected','uploaded'],doc_type:['passport','transcript','certificate','profile_photo','english_test','offer_letter'],lead_stage:['new','mql','working','opportunity','student','lost'],notif_kind:['status_change','message_received','document_reviewed','payment_received','lead_assigned','team_alert'],user_role:['student','partner','staff','admin']};
const U=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const IDS={student:U(1),staff:U(2),admin:U(3),partnerUser:U(4),partner:U(5),student2:U(6),student3:U(7),staff2:U(8)};
const FN=['Amara','Kwame','Fatima','Musa','Grace','Yusuf','Aylin','Emre','Chidi','Zainab'],LN=['Okafor','Mensah','Bello','Ibrahim','Njoroge','Demir','Kaya','Eze','Yusuf','Sow'];
const UNI=['Istanbul Medipol University','Yeditepe University','Bahcesehir University','Istanbul Aydin University','Altinbas University','Ibn Haldun University'];
const COURSE=['Medicine','Computer Engineering','Pharmacy','Nursing','Business Administration','Architecture','Dentistry','Software Engineering'];
const now=Date.now(),iso=d=>new Date(now-d*3600e3).toISOString();
function val(t,c,ty,i,ctx){
  const k=c.toLowerCase();
  if(ty==='uuid'){ if(k==='id')return U(100+hash(t)*20+i); if(k==='profile_id'||k==='student_id'||k==='claimed_profile_id')return i===0?ctx.me:[IDS.student2,IDS.student3,IDS.student][i%3];
    if(k.match(/owner_id|counsellor_id|host_id|author_id|created_by|actor_id|handled_by|verified_by|uploaded_by|approved_by|invited_by|granted_by|head_id|beneficiary_id|other_member_id|last_author|contacted_by|pinned_by|ended_by|added_by|updated_by/))return [IDS.staff,IDS.admin,IDS.staff2][i%3];
    if(k==='partner_id')return IDS.partner; if(k==='channel_id')return U(100+hash('my_channels')*20+(i%3)); if(k==='notification_id')return U(100+hash('notifications')*20+i);
    if(k==='application_id')return U(100+hash('applications')*20+(i%3)); if(k==='lead_id')return U(100+hash('leads')*20+(i%3)); return U(900+i); }
  if(ENUM[ty])return ENUM[ty][i%ENUM[ty].length];
  if(ty==='boolean')return k.match(/archived|revoked|deleted|banned|must_change|muted|pinned/)?false:(i%2===0);
  if(ty==='timestamptz')return k.match(/deleted_at|archived_at|cancelled_at|ended_at|revoked|claimed_at|pinned_at/)?null:(k.match(/starts_at|next_action|paid_until|expires/)?new Date(now+(i+1)*86400e3).toISOString():iso(i*7+2));
  if(ty==='date')return k.match(/expir|deadline|until/)?new Date(now+(60+i)*86400e3).toISOString().slice(0,10):new Date(now-i*86400e3*30).toISOString().slice(0,10);
  if(ty==='integer'||ty==='smallint'||ty==='bigint'){ if(k==='id'||k.endsWith('_id'))return i+1; if(k.match(/count|unread/))return i*2+1; if(k.match(/score/))return 60+i*10; if(k.match(/sort|rank|tier|step/))return i+1; if(k.match(/minutes|min$/))return 30; if(k.match(/budget/))return 8000; if(k.match(/year/))return 2025; if(k.match(/size/))return 245000; if(k.match(/places/))return 3; return i+1;}
  if(ty==='numeric'){ if(k.match(/pct|rate/))return 10; if(k.match(/amount|price|fee|total|value|remaining/))return [850,1290,2200,5000][i%4]; return 1;}
  if(ty==='array'){ if(k.match(/room_types/))return['Single','Double','Triple']; if(k.match(/amenities/))return['Wi-Fi','Laundry']; if(k.match(/features|duties|reqs/))return['Counsellor review','Document check','Visa support']; if(k.match(/sections/))return['leads']; if(k.match(/ids|invitees|left/))return[]; if(k.match(/languages/))return['English']; if(k.match(/photos/))return[]; return[];}
  if(ty==='jsonb')return k==='payload'?{application_id:U(100+hash('applications')*20)}:{};
  // text
  const f=FN[(i+hash(t))%10],l=LN[(i*3+hash(t))%10];
  if(k==='first_name')return ctx.meRow&&i===0&&t==='profiles'?ctx.meRow.first_name:f; if(k==='last_name')return l; if(k.match(/^name$|student_name|contact_name|user_name|author_name|emergency_name/))return f+' '+l;
  if(k.match(/email/))return (f+'.'+l+'@example.com').toLowerCase(); if(k.match(/phone|whatsapp/))return '+234 800 000 '+String(1000+i);
  if(k.match(/agency/))return 'Lagos Study Hub'; if(k==='university'||k.match(/university_interest/))return UNI[i%6]; if(k.match(/course|programme|program$|programme_interest|field/))return COURSE[i%8];
  if(k.match(/city/))return 'Istanbul'; if(k.match(/country|nationality/))return ['Nigeria','Ghana','Kenya'][i%3]; if(k.match(/district/))return ['Fatih','Kadikoy','Besiktas'][i%3];
  if(k==='title')return ({articles:'What studying in Türkiye costs in 2026',feed_posts:'Offer letters are arriving',notifications:'Your offer has arrived',meetings:'Counselling call',job_openings:'Student Counsellor',webinars:'Scholarship webinar',departments:'Admissions'})[t]||('Sample '+t+' '+(i+1));
  if(k.match(/body|message|blurb|summary|dek|description|topic|note|last_body|tagline|reply/))return 'Sample text for '+t+' row '+(i+1)+'.';
  if(k==='status')return ({finance_transactions:['paid','pending'],student_orders:['paid','pending','cancelled'],whop_payments:['paid','open'],partners:['approved','pending'],housing_interest:['new','assigned'],job_openings:['open'],meetings:['scheduled'],support_requests:['open']})[t]?.[i%2]||'active';
  if(k==='kind')return ({finance_transactions:'commission',support_requests:'help',lead_events:'note'})[t]||'sample';
  if(k==='direction')return i%2?'out':'in'; if(k==='currency')return 'USD'; if(k.match(/level|degree_level|level_of_study/))return ['Bachelor','Master'][i%2]; if(k==='language')return 'English';
  if(k.match(/duration/))return '4 years'; if(k.match(/path|photo|image|logo|cover/))return null; if(k.match(/url|link/))return null; if(k==='slug')return 'sample-'+i; if(k==='category')return 'Fees';
  if(k.match(/stage$/))return 'applied'; if(k==='gender')return ['female','male'][i%2]; if(k.match(/job_title|author_title/))return 'Counsellor'; if(k==='honorific')return null; if(k==='band')return 'B'; if(k==='source')return 'website';
  if(k==='section')return 'leads'; if(k==='provider')return 'google'; if(k==='id')return t+'-'+(i+1); if(k.match(/reference|code/))return 'ORB-'+(1000+i);
  return f;
}
function hash(s){let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))%37;return h}
const FEED=[{id:'02be36b5-b667-425c-9e6d-73596435f91e',author_id:U(3),author_name:'Nurudeen Abdulkareem',author_title:'Founder, Orbuni',author_photo:null,title:'Stronger together: Orbuni × Bâb-ı Âlem',body:'My Orbuni and Bâb-ı Âlem, the International Student Association, are exploring a partnership, led by Nurudeen Muhammad Abdulkareem and Yusuf.\n\nWe will share what it means for students here as it takes shape.',images:[{alt:'Partnership film',src:'/assets/claude/feed/babialem-partnership.mp4',type:'video',poster:'/assets/claude/feed/babialem-partnership-poster.jpg'},{alt:'Handshake',src:'/assets/claude/feed/babialem-1.jpg'},{alt:'Stronger together',src:'/assets/claude/feed/babialem-2.jpg'}],audience:'everyone',pinned:false,like_count:12,comment_count:3,view_count:80,created_at:new Date(Date.now()-3600e3).toISOString(),deleted_at:null},{id:'de0a41df-997d-4515-835f-49defef8e29f',author_id:U(3),author_name:'Nurudeen Abdulkareem',author_title:'Founder, Orbuni',title:'Welcome Mr Lenns, our Creative Director',body:'Please welcome Mr Lenns, who joins the Orbuni team as Creative Director.',images:[{alt:'Welcome film',src:'video/orbuni-welcome-lenns.mp4',type:'video',poster:'video/orbuni-welcome-lenns-poster.jpg'}],audience:'everyone',like_count:31,comment_count:6,created_at:'2026-10-10T21:50:42Z',deleted_at:null},{id:'114f7430-1e60-49b5-beea-ed1d53a71696',author_name:'Godfrey Emmanuel',author_title:'Co-founder, Orbuni',title:'Landing in Türkiye: what can be ready before you arrive',body:'Your first 48 hours set the tone for the whole first term.',images:[{alt:'Arrival',src:'video/housing-poster.jpg'}],audience:'everyone',like_count:18,comment_count:2,created_at:'2026-09-22T22:20:47Z',deleted_at:null}];
function rows(t,ctx,n){if(t==='feed_posts')return JSON.parse(JSON.stringify(FEED));if(t==='feed_likes')return [];const cols=SCHEMA[t];if(!cols)return null;n=n||({profiles:6,applications:4,documents:5,leads:6,my_channels:4,messages:8,notifications:5,notification_recipients:5,programme_search:8,universities:6,finance_transactions:5,housing_listings:4})[t]||3;
  const out=[];for(let i=0;i<n;i++){const r={};cols.forEach(([c,ty])=>r[c]=val(t,c,ty,i,ctx));out.push(r)}
  if(t==='profiles'){out[0]=Object.assign(out[0],ctx.meRow);out[1]=Object.assign(out[1],{id:IDS.staff,role:'staff',first_name:'Godfrey',last_name:'Emmanuel',job_title:'Counsellor'});out[2]=Object.assign(out[2],{id:IDS.admin,role:'admin',first_name:'Nurudeen',last_name:'Abdulkareem',job_title:'CEO',is_owner:true});out[3]=Object.assign(out[3],{id:IDS.student2,role:'student',counsellor_id:IDS.staff});out[4]=Object.assign(out[4],{id:IDS.student3,role:'student',partner_id:IDS.partner,counsellor_id:IDS.staff});out[5]=Object.assign(out[5],{id:IDS.partnerUser,role:'partner',partner_id:IDS.partner});}
  if(t==='partners')out[0].id=IDS.partner,out[0].owner_id=IDS.partnerUser;
  if(t==='universities')out.forEach((r,i)=>{r.id=i+1;r.name=UNI[i%6];r.active=true;r.city='Istanbul';r.country='Türkiye'});
  if(t==='programme_search')out.forEach((r,i)=>{r.university_id=(i%6)+1;r.university=UNI[i%6]});
  if(t==='notifications'||t==='notification_recipients')out.forEach((r,i)=>{if('notification_id'in r)r.profile_id=ctx.me; if(t==='notification_recipients'){r.read_at=i<2?null:iso(1);r.notifications=rows('notifications',ctx,5)[i];}});
  return out}
function parseSelect(sel){ // embedded resources like notifications(*)
  const emb=[];let depth=0,cur='';for(const ch of sel||''){if(ch==='('){depth++}if(ch===')'){depth--}if(ch===','&&depth===0){emb.push(cur);cur=''}else cur+=ch}if(cur)emb.push(cur);return emb}
function applyFilters(list,params){
  for(const[k,v]of params){ if(['select','order','limit','offset','on_conflict','columns'].includes(k))continue; const m=/^(eq|neq|in|is|gte|lte|gt|lt|ilike|like|not)\.(.*)$/.exec(v); if(!m)continue;
    const[_,op,arg]=m; if(op==='eq')list=list.filter(r=>!(k in r)||String(r[k])===arg); if(op==='is'&&arg==='null')list=list.filter(r=>!(k in r)||r[k]==null);
    if(op==='in'){const vals=arg.replace(/^\(|\)$/g,'').split(',').map(s=>s.replace(/"/g,''));list=list.filter(r=>!(k in r)||vals.includes(String(r[k])));}}
  const lim=params.get('limit');if(lim)list=list.slice(0,+lim);return list}
function withEmbeds(t,list,sel,ctx){parseSelect(sel).forEach(part=>{const m=/^(?:([a-z_]+):)?([a-z_]+)(?:![a-z_]+)?\((.*)\)$/.exec(part.trim());if(!m)return;const alias=m[1]||m[2],et=m[2];const er=rows(et,ctx,3)||[{}];list.forEach((r,i)=>{r[alias]=['messages','documents','applications','channel_members','department_members','feed_comments'].includes(et)?er:er[i%er.length]})});return list}
const RPC={profile_card:ctx=>({id:IDS.staff,first_name:'Godfrey',last_name:'Emmanuel',job_title:'Counsellor',role:'staff'}),my_partner_plan:()=>({tier:'pro',paid_until:new Date(now+30*86400e3).toISOString(),revoked:false}),section_grid:ctx=>rows('section_access',ctx,4),my_sections:()=>['leads','applications','finance','housing'],is_staff:ctx=>ctx.role==='staff'||ctx.role==='admin',funnel_stats:()=>({visits:1200,leads:84,students:23}),followup_overview:()=>[],webinar_info:()=>({id:'w1',title:'Scholarship webinar',starts_at:new Date(now+86400e3).toISOString()}),my_courses:()=>[],course_outline:()=>[],connector_status:()=>[],verified_ids:()=>[IDS.staff,IDS.admin]};
module.exports={IDS,SCHEMA,rows,applyFilters,withEmbeds,RPC,MIR,U};
