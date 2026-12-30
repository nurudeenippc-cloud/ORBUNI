-- Hiring (25 Dec 2026, owner: "you should build these jobs"): seven roles, one application per person and role, checked here and not only on the page.
create table if not exists public.job_roles(
  slug text primary key check (slug ~ '^[a-z0-9-]{3,60}$'), title text not null, min_hours int not null default 0, need_student boolean not null default false,
  place text not null default 'remote' check (place in ('remote','istanbul','turkiye','campus')), status text not null default 'open' check (status in ('open','paused')),
  updated_at timestamptz not null default now(), updated_by uuid);
alter table public.job_roles enable row level security;
drop policy if exists "anyone sees which roles are open" on public.job_roles;
create policy "anyone sees which roles are open" on public.job_roles for select to anon, authenticated using (true);
revoke all on public.job_roles from anon, authenticated;
grant select (slug, title, status) on public.job_roles to anon, authenticated;
insert into public.job_roles(slug,title,min_hours,need_student,place) values
 ('student-counsellor','Student Counsellor',10,false,'remote'),('partner-success-manager','Partner Success Manager',20,false,'remote'),('student-support','Student Support',20,false,'remote'),
 ('arrival-and-housing-coordinator','Arrival and Housing Coordinator',10,false,'istanbul'),('student-content-creator','Student Content Creator',5,true,'turkiye'),
 ('short-form-video-editor','Short-Form Video Editor',10,false,'remote'),('campus-ambassador','Campus Ambassador',0,true,'campus') on conflict (slug) do nothing;

alter table public.job_applications add column if not exists slug text, add column if not exists answers jsonb not null default '{}'::jsonb, add column if not exists role_answers jsonb not null default '[]'::jsonb,
  add column if not exists flags text[] not null default '{}', add column if not exists scores jsonb not null default '{}'::jsonb, add column if not exists notes text, add column if not exists reviewer uuid,
  add column if not exists reviewed_at timestamptz, add column if not exists consent_at timestamptz;
do $$ declare c text; begin select conname into c from pg_constraint where conrelid='public.job_applications'::regclass and contype='c' and pg_get_constraintdef(oid) like '%stage%'; if c is not null then execute 'alter table public.job_applications drop constraint '||quote_ident(c); end if; end $$;
alter table public.job_applications add constraint job_applications_stage_check check (stage in ('new','replied','reviewing','task','call','offer','hired','declined'));
create index if not exists job_applications_email_slug on public.job_applications (lower(email), slug);
-- the old form may still write its own few fields, never the new ones
drop policy if exists "anyone can apply for a job" on public.job_applications;
create policy "anyone can apply for a job" on public.job_applications for insert to public with check (length(name) between 2 and 120 and length(email) <= 160 and (phone is null or length(phone) <= 40) and (role_applied is null or length(role_applied) <= 120)
  and (message is null or length(message) <= 4000) and slug is null and answers = '{}'::jsonb and role_answers = '[]'::jsonb and flags = '{}' and scores = '{}'::jsonb and notes is null and reviewer is null and reviewed_at is null and consent_at is null and stage = 'new');

create or replace function public.job_apply(p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare r public.job_roles; a jsonb := coalesce(p->'answers','{}'::jsonb); q jsonb := coalesce(p->'role','[]'::jsonb); o jsonb := '{}'; x jsonb; ra jsonb := '[]'; fl text[] := '{}'; k text; v text; h int; en int; n numeric;
  nm text := btrim(regexp_replace(coalesce(p->>'name',''),'\s+',' ','g')); e text := lower(btrim(coalesce(p->>'email',''))); ph text := btrim(coalesce(p->>'phone','')); cv text := nullif(btrim(coalesce(p->>'cv','')),''); id uuid;
  one jsonb := '{"student":["yes","no"],"hours":["0","5","10","20","30"],"agency":["yes","no"],"legal":["yes","no","unsure"],"found":["instagram","youtube","tiktok","facebook","friend","university","partner","other"]}';
begin
  if coalesce(p->>'website','') <> '' then return jsonb_build_object('ok', true); end if;
  if length(p::text) > 40000 then return jsonb_build_object('ok', false, 'why', 'long'); end if;
  select * into r from public.job_roles where slug = p->>'slug'; if r.slug is null then return jsonb_build_object('ok', false, 'why', 'role'); end if;
  if r.status <> 'open' then return jsonb_build_object('ok', false, 'why', 'closed'); end if;
  if coalesce(a->>'adult','') <> 'yes' then return jsonb_build_object('ok', false, 'why', 'adult'); end if;
  if coalesce(p->>'consent','') <> 'yes' then return jsonb_build_object('ok', false, 'why', 'consent'); end if;
  if length(nm) not between 2 and 120 then return jsonb_build_object('ok', false, 'why', 'name'); end if;
  if length(e) > 160 or e !~ '^[^@\s<>"'']+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$' then return jsonb_build_object('ok', false, 'why', 'email'); end if;
  if length(ph) > 40 or length(regexp_replace(ph,'\D','','g')) not between 7 and 16 then return jsonb_build_object('ok', false, 'why', 'phone'); end if;
  for k in select jsonb_object_keys(one) loop v := a->>k; if v is null or not (one->k) ? v then return jsonb_build_object('ok', false, 'why', 'answers', 'q', k); end if; o := o || jsonb_build_object(k, v); end loop;
  h := (a->>'hours')::int;
  -- what the job cannot do without
  if h < r.min_hours then return jsonb_build_object('ok', false, 'why', 'hours'); end if;
  if r.need_student and o->>'student' <> 'yes' then return jsonb_build_object('ok', false, 'why', 'student'); end if;
  if r.place = 'istanbul' and coalesce(a->>'here','') <> 'yes' then return jsonb_build_object('ok', false, 'why', 'here'); end if;
  if r.place = 'turkiye' and coalesce(a->>'here','') <> 'yes' then return jsonb_build_object('ok', false, 'why', 'here'); end if;
  if coalesce(a->>'terms','') <> 'yes' then return jsonb_build_object('ok', false, 'why', 'terms'); end if;
  if coalesce(a->>'english','') !~ '^([1-9]|10)$' then return jsonb_build_object('ok', false, 'why', 'answers', 'q', 'english'); end if; en := (a->>'english')::int; o := o || jsonb_build_object('english', en, 'terms', 'yes');
  foreach k in array array['country','city','social','university','programme','year','agency_note','refer','why'] loop v := btrim(coalesce(a->>k,'')); if v <> '' then o := o || jsonb_build_object(k, left(v, case when k in ('why','agency_note') then 600 else 160 end)); end if; end loop;
  if length(coalesce(o->>'country','')) < 2 or length(coalesce(o->>'city','')) < 2 then return jsonb_build_object('ok', false, 'why', 'answers', 'q', 'country'); end if;
  if length(coalesce(o->>'why','')) < 20 then return jsonb_build_object('ok', false, 'why', 'answers', 'q', 'why'); end if;
  if coalesce(a->>'expect','') ~ '^\d{1,6}$' then o := o || jsonb_build_object('expect', (a->>'expect')::int); end if;
  o := o || jsonb_build_object('langs', coalesce((select jsonb_agg(left(btrim(t),40)) from (select t from jsonb_array_elements_text(case when jsonb_typeof(a->'langs')='array' then a->'langs' else '[]'::jsonb end) t limit 14) z where btrim(t) <> ''), '[]'::jsonb));
  if jsonb_typeof(q) <> 'array' or jsonb_array_length(q) not between 1 and 12 then return jsonb_build_object('ok', false, 'why', 'answers', 'q', 'role'); end if;
  for x in select * from jsonb_array_elements(q) loop v := btrim(coalesce(x->>'a','')); if length(btrim(coalesce(x->>'q',''))) < 3 then return jsonb_build_object('ok', false, 'why', 'answers', 'q', 'role'); end if;
    if v <> '' then ra := ra || jsonb_build_array(jsonb_build_object('q', left(btrim(x->>'q'),320), 'a', left(v,1000)) || case when x->>'k' = 'link' then '{"k":"link"}'::jsonb else '{}'::jsonb end); end if; end loop;
  if jsonb_array_length(ra) < 1 then return jsonb_build_object('ok', false, 'why', 'answers', 'q', 'role'); end if;
  if o->>'agency' = 'yes' then fl := fl || 'agency'::text; end if; if o->>'legal' <> 'yes' then fl := fl || 'legal'::text; end if; if en < 6 then fl := fl || 'english'::text; end if;
  if cv is not null and cv !~ '^applications/[A-Za-z0-9][A-Za-z0-9._-]{0,140}$' then cv := null; end if;
  if exists (select 1 from public.job_applications j where lower(j.email) = e and j.slug = r.slug and j.stage <> 'declined' and j.created_at > now() - interval '90 days') then return jsonb_build_object('ok', true, 'already', true); end if;
  insert into public.job_applications(name,email,phone,role_applied,cv_path,slug,answers,role_answers,flags,consent_at) values (nm,e,ph,r.title,cv,r.slug,o,ra,fl,now()) returning job_applications.id into id;
  insert into public.email_outbox(to_email, template, vars, dedupe_key) values (e, 'custom_notice', jsonb_build_object('first_name', initcap(split_part(nm,' ',1)), 'audience', 'partner', 'subject', 'We have your application: ' || r.title,
    'body', E'Thank you for applying to work with myORBUNI. A person reads every answer.\n\nYou hear from us within 7 days, also when the answer is no. If it is a match, we write to you on WhatsApp with a short task.', 'button', 'How hiring works', 'button_url', 'https://myorbuni.com/careers/', 'counsellor', ''), 'japply:' || id) on conflict do nothing;
  return jsonb_build_object('ok', true);
end $f$;
revoke all on function public.job_apply(jsonb) from public; grant execute on function public.job_apply(jsonb) to anon, authenticated;

create or replace function public.job_hiring() returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin if not public.is_staff() or public.is_limited_staff() then raise exception 'Only the people who hire can see this.' using errcode = '42501'; end if;
 return jsonb_build_object('can', public.can_manage_section('jobs'), 'roles', (select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'title',title,'status',status) order by title),'[]') from public.job_roles),
  'apps', (select coalesce(jsonb_agg(to_jsonb(j) || jsonb_build_object('reviewer_name',(select btrim(coalesce(first_name,'')||' '||coalesce(last_name,'')) from public.profiles where profiles.id = j.reviewer)) order by j.created_at desc),'[]') from (select * from public.job_applications order by created_at desc limit 500) j)); end $f$;
revoke all on function public.job_hiring() from public, anon; grant execute on function public.job_hiring() to authenticated;

create or replace function public.job_role_set(p_slug text, p_status text) returns void language plpgsql security definer set search_path to 'public' as $f$
begin if not public.can_manage_section('jobs') then raise exception 'Only the people who manage hiring can open or pause a job.' using errcode = '42501'; end if;
 if p_status not in ('open','paused') then raise exception 'Unknown status.'; end if; update public.job_roles set status = p_status, updated_at = now(), updated_by = auth.uid() where slug = p_slug; if not found then raise exception 'That job was not found.'; end if; end $f$;
revoke all on function public.job_role_set(text,text) from public, anon; grant execute on function public.job_role_set(text,text) to authenticated;

create or replace function public.job_review(p_id uuid, p_scores jsonb, p_notes text) returns void language plpgsql security definer set search_path to 'public' as $f$
declare s jsonb := '{}'; k text; begin if not public.can_manage_section('jobs') then raise exception 'Only the people who manage hiring can score.' using errcode = '42501'; end if;
 foreach k in array array['english','proof','answers'] loop if coalesce(p_scores->>k,'') ~ '^[1-5]$' then s := s || jsonb_build_object(k,(p_scores->>k)::int); end if; end loop;
 update public.job_applications set scores = s, notes = nullif(left(btrim(coalesce(p_notes,'')),4000),''), reviewer = auth.uid(), reviewed_at = now(), stage = case when stage = 'new' then 'reviewing' else stage end where id = p_id; if not found then raise exception 'That application was not found.'; end if; end $f$;
revoke all on function public.job_review(uuid,jsonb,text) from public, anon; grant execute on function public.job_review(uuid,jsonb,text) to authenticated;

create or replace function public.set_job_stage(p_id uuid, p_stage text) returns void language plpgsql security definer set search_path to 'public' as $f$
begin if not public.is_staff() or public.is_limited_staff() then raise exception 'Only the people who hire can move applicants.' using errcode = '42501'; end if;
 update job_applications set stage = p_stage, stage_at = now() where id = p_id; if not found then raise exception 'That application was not found.'; end if; end $f$;
-- 30 Dec 2026: the door for people who do not see their job in the list
insert into public.job_roles(slug,title,min_hours,need_student,place,status) values ('open-application','Open Application',0,false,'remote','open') on conflict (slug) do nothing;
