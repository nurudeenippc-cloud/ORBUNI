-- ASKUNI -> us (owner, 24 and 30 Dec 2026: "status, offers, missing documents and commissions come back and alert the right people").
-- askuni-robot reads; these rules decide what it means here. Changing applications.status already tells the student, the partner, the counsellor and the next colleague.
alter table public.askuni_applications add column if not exists note text, add column if not exists looked_at timestamptz, add column if not exists files_at text;
create table if not exists public.askuni_letters(
  file_id bigint primary key, askuni_app_id bigint not null, application_id uuid not null references public.applications(id) on delete cascade, student_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('offer_letter','acceptance_letter')), storage_path text not null unique, size_bytes int, state text not null default 'waiting' check (state in ('waiting','given','no')),
  found_at timestamptz not null default now(), done_by uuid, done_at timestamptz, document_id uuid);
create index if not exists askuni_letters_student on public.askuni_letters(student_id) where state='waiting';
create index if not exists askuni_letters_app on public.askuni_letters(application_id);
alter table public.askuni_letters enable row level security;
revoke all on public.askuni_letters from anon, authenticated;

-- the file waits in a folder no student or partner can read; whoever may act for the student can
create or replace function public.askuni_letter_readable(p_path text) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from askuni_letters l where l.storage_path = p_path and is_staff() and can_act_student(l.student_id)) $$;
revoke all on function public.askuni_letter_readable(text) from public, anon; grant execute on function public.askuni_letter_readable(text) to authenticated;
create policy "team reads letters waiting from askuni" on storage.objects for select to authenticated using (bucket_id = 'documents' and (storage.foldername(name))[1] = 'askuni' and public.askuni_letter_readable(name));

create or replace function private.askuni_status_in() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare a record; s text := lower(trim(coalesce(new.askuni_status,''))); moved boolean; v_name text; v_where text; o text;
begin
  if new.application_id is null then return new; end if;
  moved := tg_op = 'INSERT' or old.application_id is null or lower(trim(coalesce(old.askuni_status,''))) <> s;
  if not moved and not (coalesce(new.note,'') <> '' and old.note is not null and new.note is distinct from old.note and s = 'missing documents') then return new; end if;
  select ap.id, ap.status::text st, ap.profile_id, p.archived_at, nullif(trim(coalesce(p.first_name,'')||' '||coalesce(p.last_name,'')),'') nm, u.name uni, pg.course into a
    from applications ap join profiles p on p.id = ap.profile_id left join programmes pg on pg.id = ap.programme_id left join universities u on u.id = pg.university_id where ap.id = new.application_id;
  if a.id is null or a.archived_at is not null or a.st in ('withdrawn','enrolled') then return new; end if;
  v_name := coalesce(a.nm,'A student'); v_where := concat_ws(' · ', a.uni, a.course); o := a.st;
  if s = 'missing documents' then
    if moved and a.st in ('submitted','in_review','sent_to_university') then update applications set status = 'docs_needed' where id = a.id; end if;
    if coalesce(new.note,'') <> '' then
      perform raise_notification('documents_missing', v_name || ': ASKUNI needs something', left(new.note, 300) || ' · ' || v_where, a.profile_id, 'application', a.id, jsonb_build_object('askuni', true, 'to', 'docs_needed'));
    end if;
  elsif s ~ '^(on process|in process|processing|in progress|sent to|under review|waiting|pending|applied|submitted)' then
    if a.st in ('submitted','in_review','docs_needed') then update applications set status = 'sent_to_university' where id = a.id; end if;
  elsif s in ('offer sent','acceptance letter sent') then null; -- the letter itself brings the alert (askuni_letters)
  elsif s ~ '(declin|reject|refus)' and a.st <> 'rejected' then
    perform raise_notification('team_alert', v_name || ': the university said no', v_where || '. The student has not been told. Look at it, then change the status yourself.', a.profile_id, 'application', a.id, jsonb_build_object('askuni', true));
  elsif s ~ 'drop' and a.st <> 'rejected' then
    perform raise_notification('team_alert', v_name || ': dropped at ASKUNI', v_where || '. The student has not been told. Please check why.', a.profile_id, 'application', a.id, jsonb_build_object('askuni', true));
  elsif s !~ '(declin|reject|refus|drop)' and s <> '' then
    perform raise_notification('team_alert', v_name || ': new status at ASKUNI', new.askuni_status || ' · ' || v_where, a.profile_id, 'application', a.id, jsonb_build_object('askuni', true));
  end if;
  insert into askuni_events(kind, detail) values ('back', jsonb_build_object('app', new.askuni_app_id, 'application', a.id, 'askuni', new.askuni_status, 'was', o, 'now', (select status from applications where id = a.id)));
  return new;
exception when others then
  insert into askuni_events(kind, detail) values ('back_error', jsonb_build_object('app', new.askuni_app_id, 'error', left(sqlerrm, 300)));
  return new;
end $$;
create trigger askuni_status_in after insert or update on public.askuni_applications for each row execute function private.askuni_status_in();

create or replace function private.askuni_letter_in() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare a record; v_have boolean;
begin
  select ap.status::text st, ap.offer_doc, nullif(trim(coalesce(p.first_name,'')||' '||coalesce(p.last_name,'')),'') nm, u.name uni, pg.course into a
    from applications ap join profiles p on p.id = ap.profile_id left join programmes pg on pg.id = ap.programme_id left join universities u on u.id = pg.university_id where ap.id = new.application_id;
  v_have := case new.kind when 'offer_letter' then a.offer_doc is not null or a.st in ('offer_accepted','deposit_paid','visa_stage','enrolled') else a.st in ('visa_stage','enrolled') or exists (select 1 from documents d where d.profile_id = new.student_id and d.kind = 'acceptance_letter' and d.status <> 'rejected') end;
  if (v_have and not exists (select 1 from askuni_letters o where o.application_id = new.application_id and o.kind = new.kind)) or a.st = 'withdrawn' then new.state := 'given'; new.done_at := now(); return new; end if;
  perform raise_notification('team_alert', case new.kind when 'offer_letter' then 'Offer letter for ' else 'Acceptance letter for ' end || coalesce(a.nm,'a student') || case when v_have then ': a new version' else '' end,
    concat_ws(' · ', a.uni, a.course) || '. It is here from ASKUNI. Look at it, then give it to the student with one tap.', new.student_id, 'application', new.application_id, jsonb_build_object('askuni', true, 'letter', new.file_id));
  return new;
end $$;
create trigger askuni_letter_in before insert on public.askuni_letters for each row execute function private.askuni_letter_in();

create or replace function private.askuni_paid_in() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if lower(coalesce(old.status,'')) is distinct from lower(coalesce(new.status,'')) and new.status is not null and lower(new.status) not in ('zero paid','unpaid') then
    perform notify_people(array(select id from profiles where role in ('staff','admin') and payout_is_finance(id)), 'commission_payout', 'ASKUNI: commission ' || lower(new.status),
      concat_ws(' · ', new.student_name, '$' || trim(to_char(new.amount,'FM999G990D00')), case when new.remaining > 0 then 'still open $' || trim(to_char(new.remaining,'FM999G990D00')) end), (select profile_id from applications where id = new.application_id), case when new.application_id is null then null else 'application' end, new.application_id, jsonb_build_object('askuni', true, 'commission', true));
  end if;
  return new;
exception when others then insert into askuni_events(kind, detail) values ('back_error', jsonb_build_object('commission', new.askuni_app_id, 'error', left(sqlerrm, 300))); return new;
end $$;
create trigger askuni_paid_in after update of status on public.askuni_commissions for each row execute function private.askuni_paid_in();

-- what ASKUNI says about one student, for whoever may act for them
create or replace function public.askuni_of(p_student uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not is_staff() or not can_act_student(p_student) then raise exception 'You can only see your own students.' using errcode='42501'; end if;
  return jsonb_build_object('apps', coalesce((select jsonb_agg(jsonb_build_object('app', x.application_id, 'status', x.askuni_status, 'note', nullif(x.note,''), 'seen', x.last_seen, 'since', x.last_changed)) from askuni_applications x join applications ap on ap.id = x.application_id where ap.profile_id = p_student), '[]'::jsonb),
    'letters', coalesce((select jsonb_agg(jsonb_build_object('id', l.file_id, 'app', l.application_id, 'kind', l.kind, 'path', l.storage_path, 'size', l.size_bytes, 'at', l.found_at, 'uni', u.name, 'course', pg.course) order by l.found_at desc) from askuni_letters l join applications ap on ap.id = l.application_id left join programmes pg on pg.id = ap.programme_id left join universities u on u.id = pg.university_id where l.student_id = p_student and l.state = 'waiting'), '[]'::jsonb));
end $$;
create or replace function public.askuni_letter_done(p_file bigint, p_doc uuid default null) returns void language plpgsql security definer set search_path to 'public' as $$
declare l askuni_letters;
begin
  select * into l from askuni_letters where file_id = p_file for update;
  if l.file_id is null or not is_staff() or not can_act_student(l.student_id) then raise exception 'This letter is not for one of your students.' using errcode='42501'; end if;
  if l.state <> 'waiting' then return; end if;
  if p_doc is not null and not exists (select 1 from documents d where d.id = p_doc and d.profile_id = l.student_id) then raise exception 'That document belongs to somebody else.'; end if;
  update askuni_letters set state = case when p_doc is null then 'no' else 'given' end, document_id = p_doc, done_by = auth.uid(), done_at = now() where file_id = p_file;
end $$;
revoke all on function public.askuni_of(uuid), public.askuni_letter_done(bigint, uuid) from public, anon;
grant execute on function public.askuni_of(uuid), public.askuni_letter_done(bigint, uuid) to authenticated;
revoke all on function private.askuni_status_in(), private.askuni_letter_in(), private.askuni_paid_in() from public, anon, authenticated;
