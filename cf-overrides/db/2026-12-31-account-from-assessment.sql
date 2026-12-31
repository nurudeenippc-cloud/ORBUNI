-- 31 Dec 2026 (owner): the assessment makes the account (lead-instant, makeAccount). Three things in the database go with it.
-- 1. their first email already says that the account is ready, so no second welcome email in the same minute
create or replace function public.on_student_welcome() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  if new.role <> 'student' then return new; end if;
  if exists (select 1 from auth.users u where u.id = new.id and u.raw_user_meta_data->>'from' = 'assessment') then return new; end if;
  perform public.queue_email(new.id, 'welcome', '{}'::jsonb, 'welcome:' || new.id::text);
  return new;
end $f$;
-- 2. an account that was never opened does not stop the follow-up emails and WhatsApp
create or replace function private.never_opened(p uuid) returns boolean language sql stable security definer set search_path to '' as $f$
  select p is null or not exists (select 1 from auth.users u where u.id = p and u.last_sign_in_at is not null) $f$;
do $d$ declare f text; d text; begin
  foreach f in array array['queue_followups','wa_followup_failed'] loop
    select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = f;
    if d like '%l.student_id is null%' then execute replace(d, 'l.student_id is null', 'private.never_opened(l.student_id)'); end if;
  end loop; end $d$;
-- 3. the steps after the assessment can be counted
alter table public.funnel_events drop constraint if exists funnel_events_event_check;
alter table public.funnel_events add constraint funnel_events_event_check check (event = any (array['landing_view','vsl_started','vsl_half','vsl_completed','quiz_started','quiz_role','quiz_step','quiz_completed','cta_click','checkout_open','checkout_state','purchase','result_vsl_started','video_half','video_completed','call_booked','community_join','signup_confirmed'])) not valid;
