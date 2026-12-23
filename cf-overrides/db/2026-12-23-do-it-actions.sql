-- Owner, 23 Dec 2026: "AI is just there, useless ... my team should be able to also do manually, or through the AI".
-- One server action behind the button AND the AI. Live in the database already; kept here to read.
--   ask_new_document : ask a student for a file again, put the chosen applications on hold, tell the student, the counsellor and the partner
--   tell_people      : one message to a few people (portal, email, WhatsApp)
--   ai_do            : runs a draft of the AI after a person pressed Approve, always with THAT person's own rights
-- Every one answers what really went out, per person and channel.

-- inner: one person, never callable from outside
create or replace function public._tell(p_to uuid, p_title text, p_body text, p_channels text[], p_about uuid default null, p_button text default null, p_url text default null)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions', 'vault' as $$
declare p record; n uuid; c record; k notif_kind; staff boolean; mail boolean := 'email' = any(p_channels); wa boolean := 'whatsapp' = any(p_channels); h int := extract(hour from now() at time zone 'UTC');
  r_mail text := 'no'; r_wa text := 'no'; num text; s text; txt text; pn text;
begin
  select id, role::text role, first_name, last_name, email, whatsapp, phone, partner_id, archived_at into p from profiles where id = p_to;
  if p.id is null then return jsonb_build_object('ok', false, 'why', 'not found'); end if;
  if public.is_test_email(p.email) then return jsonb_build_object('id', p.id, 'name', trim(coalesce(p.first_name,'')||' '||coalesce(p.last_name,'')), 'ok', false, 'why', 'test account'); end if;
  staff := p.role in ('staff','admin');
  -- a partner's profile often has no number: the one from their own application is used
  if p.role = 'partner' and coalesce(p.whatsapp, p.phone) is null then
    select phone into pn from partners where id = p.partner_id;
    if pn is not null then update profiles set whatsapp = pn where id = p.id; p.whatsapp := pn; end if;
  end if;
  num := coalesce(nullif(p.whatsapp,''), nullif(p.phone,''));
  k := case when staff then 'team_alert' when p_about is not null then 'status_change' else 'system_alert' end;
  n := public.notify_people(array[p.id], k, left(p_title, 140), left(p_body, 2000), coalesce(p_about, p.id), 'profile', coalesce(p_about, p.id), jsonb_build_object('told_by', auth.uid()));

  if mail then
    if p.email is null then r_mail := 'no address'; mail := false;
    elsif staff or (p.role = 'partner' and p_about is not null) then r_mail := 'sent';           -- send-alerts mails it
    else
      perform public.queue_email(p.id, 'custom_notice', jsonb_build_object('subject', left(p_title,140), 'body', p_body, 'audience', case when p.role='partner' then 'partner' else 'student' end, 'button', p_button, 'button_url', p_url), 'tell:' || n::text);
      r_mail := 'sent'; mail := false;
    end if;
  end if;

  if wa then
    select id, opted_out, last_inbound_at into c from wa_contacts where profile_id = p.id or (num is not null and phone_key(phone) = phone_key(num)) order by last_inbound_at desc nulls last limit 1;
    if num is null and c.id is null then r_wa := 'no number'; wa := false;
    elsif coalesce(c.opted_out, false) then r_wa := 'they asked us to stop'; wa := false;
    elsif not staff and (h < 7 or h >= 19) then r_wa := 'quiet hours'; wa := false;
    elsif not staff and c.last_inbound_at > now() - interval '23 hours' then
      select decrypted_secret into s from vault.decrypted_secrets where name = 'orb_cron_secret';
      txt := left('*' || p_title || '*' || E'\n\n' || p_body, 1500);
      perform net.http_post(url := 'https://ytsebzdykfeiiuxbdtvr.supabase.co/functions/v1/wa-webhook', headers := jsonb_build_object('Content-Type','application/json','x-orb-secret', s),
        body := jsonb_build_object('send', jsonb_build_object('contact_id', c.id, 'body', txt)), timeout_milliseconds := 20000);
      r_wa := 'sent'; wa := false;
    elsif staff or p_about is not null then r_wa := 'sent';                                       -- send-alerts uses the approved template
    else r_wa := 'they have not written to us in the last 24 hours'; wa := false;
    end if;
  end if;
  update notification_recipients set email_sent_at = case when mail then null else now() end, whatsapp_sent_at = case when wa then null else now() end where notification_id = n and profile_id = p.id;
  return jsonb_build_object('id', p.id, 'name', trim(coalesce(p.first_name,'')||' '||coalesce(p.last_name,'')), 'role', p.role, 'ok', true, 'portal', 'sent', 'email', r_mail, 'whatsapp', r_wa);
end $$;
revoke all on function public._tell(uuid,text,text,text[],uuid,text,text) from public, anon, authenticated;

-- may this person act for this student?
create or replace function public.can_act_student(p_student uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from profiles s where s.id = p_student and s.role = 'student') and (public.staff_can('docs') or public.my_student(p_student)) and (not public.is_limited_staff() or public.ops_own_student(p_student)) $$;
revoke all on function public.can_act_student(uuid) from public, anon; grant execute on function public.can_act_student(uuid) to authenticated, service_role;

create or replace function public.ask_new_document(p_student uuid, p_kind text, p_reason text, p_apps uuid[] default null, p_tell text[] default array['student','counsellor','partner'], p_channels text[] default array['email','whatsapp'], p_doc uuid default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s record; d record; t0 timestamptz := now(); nice text; unis text; cnt int := 0; out jsonb := '[]'::jsonb; who text; b text; steps text; x uuid; had boolean; cn text; one boolean;
begin
  if not public.can_act_student(p_student) then raise exception 'You can only do this for your own students.' using errcode = '42501'; end if;
  p_reason := trim(coalesce(p_reason, '')); if length(p_reason) < 5 then raise exception 'Write why a new file is needed. The student reads this sentence.' using errcode = '22023'; end if; p_reason := left(p_reason, 600);
  if p_kind not in ('passport','passport_photo','profile_photo','certificate','transcript','english_test','birth_certificate','other') then raise exception 'Which document?' using errcode = '22023'; end if;
  select p.id, p.first_name, trim(coalesce(p.first_name,'')||' '||coalesce(p.last_name,'')) full_name, p.counsellor_id, p.partner_id into s from profiles p where p.id = p_student;
  if s.full_name = '' then s.full_name := 'Your student'; end if;
  select first_name into cn from profiles where id = s.counsellor_id;
  nice := case p_kind when 'english_test' then 'English test' when 'other' then 'document' else replace(p_kind, '_', ' ') end;
  -- not twice in ten minutes for the same file
  if exists (select 1 from documents where profile_id = p_student and kind::text = p_kind and status = 'rejected' and reject_reason = p_reason and verified_at > now() - interval '10 minutes') then raise exception 'This was already asked a moment ago.' using errcode = '22023'; end if;

  select * into d from documents where profile_id = p_student and kind::text = p_kind and (p_doc is null or id = p_doc) and storage_path is not null order by uploaded_at desc limit 1;
  had := d.id is not null;
  if had then update documents set status = 'rejected', reject_reason = p_reason, verified_by = auth.uid(), verified_at = now() where id = d.id; end if;

  -- only the chosen applications wait; the others keep their place (the document rule would move all of them)
  if p_apps is not null then
    update applications set status = 'docs_needed' where profile_id = p_student and id = any(p_apps) and status in ('submitted','in_review','sent_to_university');
    update applications set status = 'in_review' where profile_id = p_student and not (id = any(p_apps)) and status = 'docs_needed'
      and exists (select 1 from application_events e where e.application_id = applications.id and e.at >= t0 and e.to_status = 'docs_needed' and e.from_status = 'in_review');
  end if;
  select string_agg(u.name || ' (' || g.course || ')', ', ' order by a.choice_rank), count(*) into unis, cnt from applications a join programmes g on g.id = a.programme_id join universities u on u.id = g.university_id where a.profile_id = p_student and a.id = any(coalesce(p_apps, '{}'));

  -- the automatic notices of each single change stay readable in the portal, but one clear message goes out instead of many
  update notification_recipients r set push_sent_at = coalesce(push_sent_at, now()), email_sent_at = coalesce(email_sent_at, now()), whatsapp_sent_at = coalesce(whatsapp_sent_at, now()) from notifications n where n.id = r.notification_id and n.created_at >= t0 and n.subject_id = p_student;
  delete from notification_recipients r using notifications n, profiles q where n.id = r.notification_id and n.created_at >= t0 and n.subject_id = p_student and q.id = r.profile_id and (q.role in ('student','partner') or q.id = s.counsellor_id);

  one := cnt = 1;
  steps := E'How to send it:\n1. Open myorbuni.com/app and sign in as a student\n2. Tap Library at the bottom\n3. Under Documents tap ' || case when had then '"Upload again"' else '"Upload a document"' end || E'\n4. Choose the photo or PDF';
  if 'student' = any(p_tell) then
    b := 'Hello ' || coalesce(s.first_name, 'there') || E',\n\n' || case when cnt > 0 then case when one then 'This application is' else 'These applications are' end || ' on hold because of one document, your ' || nice || ': ' || unis || E'.\n\n' else 'We need a new file from you: your ' || nice || E'.\n\n' end
      || 'Why: ' || p_reason || E'\n\n' || steps || E'\n\n' || case when cnt > 0 then 'As soon as we have it, we send it on so ' || case when one then 'it' else 'they' end || ' can continue. ' else '' end || 'Questions? Message ' || coalesce(cn, 'us') || ' in Space, or reply here.';
    out := out || public._tell(p_student, 'We need a new file: ' || nice, b, p_channels, p_student, 'Upload it now', 'https://myorbuni.com/app/#x/library');
  end if;
  b := case when cnt > 0 then 'On hold: ' || unis || '. ' else '' end || 'Needed: ' || nice || '. Reason: ' || p_reason;
  if 'counsellor' = any(p_tell) and s.counsellor_id is not null and s.counsellor_id is distinct from auth.uid() then
    out := out || public._tell(s.counsellor_id, s.full_name || ': new ' || nice || ' needed', b || case when 'student' = any(p_tell) then ' The student was told.' else '' end || E' Please follow up.\n\nThe student uploads it in the portal: Library, Documents. When it is in, check that it is clear and complete.', p_channels, p_student);
  end if;
  if 'partner' = any(p_tell) then
    foreach x in array public.partner_people_of(p_student) loop
      out := out || public._tell(x, s.full_name || ': new ' || nice || ' needed', b || E' Please help your student send it: student portal, Library, Documents.\n\n' || case when 'student' = any(p_tell) then 'We told your student too. ' else '' end || 'Questions? Write to the myORBUNI team in Space.', p_channels, p_student);
    end loop;
  end if;
  return jsonb_build_object('ok', true, 'student', s.full_name, 'kind', nice, 'on_hold', cnt, 'reopened', had, 'told', out);
end $$;
revoke all on function public.ask_new_document(uuid,text,text,uuid[],text[],text[],uuid) from public, anon; grant execute on function public.ask_new_document(uuid,text,text,uuid[],text[],text[],uuid) to authenticated, service_role;

create or replace function public.tell_people(p_people uuid[], p_title text, p_body text, p_channels text[] default array['email','whatsapp'], p_about uuid default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare x uuid; r text; pt uuid; out jsonb := '[]'::jsonb; okay boolean;
begin
  if not public.is_staff() then raise exception 'Only the myORBUNI team can do this.' using errcode = '42501'; end if;
  p_title := trim(coalesce(p_title,'')); p_body := trim(coalesce(p_body,'')); if p_title = '' or length(p_body) < 3 then raise exception 'Write a title and a message.' using errcode = '22023'; end if;
  select array_agg(distinct y) into p_people from unnest(p_people) y where y is not null;
  if coalesce(cardinality(p_people), 0) = 0 then raise exception 'Choose who to tell.' using errcode = '22023'; end if;
  if cardinality(p_people) > 20 then raise exception 'Twenty people at most. For more, use Reach.' using errcode = '22023'; end if;
  if p_about is not null and not public.can_act_student(p_about) then raise exception 'You can only do this for your own students.' using errcode = '42501'; end if;
  foreach x in array p_people loop   -- everyone is checked before anything goes out
    select role::text, partner_id into r, pt from profiles where id = x and archived_at is null;
    okay := case when r in ('staff','admin') then true when r = 'student' then public.can_act_student(x)
      when r = 'partner' then (public.staff_can('partners') and not public.is_limited_staff()) or exists (select 1 from partners q where q.id = pt and q.counsellor_id = auth.uid()) or (p_about is not null and x = any(public.partner_people_of(p_about))) else false end;
    if not coalesce(okay, false) then raise exception 'One of these people is not yours to write to.' using errcode = '42501'; end if;
  end loop;
  foreach x in array p_people loop out := out || public._tell(x, p_title, left(p_body, 4000), p_channels, p_about, 'Open my portal', 'https://myorbuni.com/app/'); end loop;
  return jsonb_build_object('ok', true, 'told', out);
end $$;
revoke all on function public.tell_people(uuid[],text,text,text[],uuid) from public, anon; grant execute on function public.tell_people(uuid[],text,text,text[],uuid) to authenticated, service_role;

create or replace function public.ai_do(p_action uuid, p_actor uuid default null, p_images jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare a record; p jsonb; r jsonb; me record; rid uuid; tb text; st text; im jsonb := '[]'::jsonb;
begin
  if p_actor is not null then
    if coalesce(auth.role(), '') <> 'service_role' then raise exception 'Not allowed.' using errcode = '42501'; end if;
    perform public.staff_identity(p_actor);   -- from WhatsApp: runs with that person's own rights, never more
  end if;
  if not public.is_staff() then raise exception 'Only the myORBUNI team can do this.' using errcode = '42501'; end if;
  select * into a from ai_actions where id = p_action for update;
  if a.id is null then raise exception 'That draft is gone.' using errcode = '22023'; end if;
  if a.created_by is distinct from auth.uid() and not exists (select 1 from profiles where id = auth.uid() and (is_owner or role = 'admin')) then raise exception 'This draft belongs to someone else.' using errcode = '42501'; end if;
  if a.status <> 'proposed' then raise exception 'This one was already %.', a.status using errcode = '22023'; end if;
  p := a.proposal;
  if p->>'action' = 'ask_document' then
    r := public.ask_new_document((p->>'student_id')::uuid, p->>'kind', p->>'reason', case when jsonb_typeof(p->'app_ids') = 'array' and jsonb_array_length(p->'app_ids') > 0 then array(select jsonb_array_elements_text(p->'app_ids')::uuid) end, array(select jsonb_array_elements_text(p->'tell')), array(select jsonb_array_elements_text(p->'channels')));
    tb := 'documents'; rid := (p->>'student_id')::uuid;
  elsif p->>'action' = 'tell' then
    r := public.tell_people(array(select (e->>'id')::uuid from jsonb_array_elements(p->'people') e), p->>'title', p->>'body', array(select jsonb_array_elements_text(p->'channels')), nullif(p->>'about_id','')::uuid); tb := 'notifications';
  elsif p->>'action' = 'feed_post' then
    if not (public.can_post_feed() or not public.is_limited_staff()) then raise exception 'You can''t post to the feed for everyone.' using errcode = '42501'; end if;
    if p->>'audience' not in ('everyone','students','partners') then raise exception 'Who should see it?' using errcode = '22023'; end if;
    select first_name, last_name, job_title, is_owner into me from profiles where id = auth.uid();
    if jsonb_typeof(p_images) = 'array' then select coalesce(jsonb_agg(jsonb_build_object('src', e->>'src', 'alt', left(coalesce(e->>'alt',''),200)) || case when e->>'type' = 'video' then '{"type":"video"}'::jsonb else '{}'::jsonb end), '[]') into im from jsonb_array_elements(p_images) e where e->>'src' ~ '^feed/[A-Za-z0-9/_.-]+$'; end if;
    insert into feed_posts (title, body, images, audience, pinned, author_id, author_name, author_title, author_photo) values (nullif(left(trim(p->>'title'),140),''), left(trim(p->>'body'),4000), im, p->>'audience', false, auth.uid(), trim(coalesce(me.first_name,'')||' '||coalesce(me.last_name,'')), coalesce(nullif(me.job_title,''),'myORBUNI team'), case when me.is_owner then 'photos/feed/av-nurudeen.jpg' end) returning id into rid;
    r := jsonb_build_object('ok', true, 'post', rid); tb := 'feed_posts';
  elsif p->>'action' = 'app_status' then
    select status::text into st from applications where id = (p->>'application_id')::uuid and profile_id = (p->>'student_id')::uuid;
    if st is null then raise exception 'That application is gone.' using errcode = '22023'; end if;
    if not public.can_act_student((p->>'student_id')::uuid) then raise exception 'You can only do this for your own students.' using errcode = '42501'; end if;
    update applications set status = (p->>'status')::app_status where id = (p->>'application_id')::uuid; r := jsonb_build_object('ok', true, 'from', st); tb := 'applications'; rid := (p->>'application_id')::uuid;
  elsif p->>'action' = 'set_counsellor' then
    if not public.staff_can('allstudents') or public.is_limited_staff() then raise exception 'Only the owner and admins can change the counsellor.' using errcode = '42501'; end if;
    if not exists (select 1 from profiles where id = (p->>'counsellor_id')::uuid and role in ('staff','admin') and archived_at is null) then raise exception 'That teammate was not found.' using errcode = '22023'; end if;
    update profiles set counsellor_id = (p->>'counsellor_id')::uuid where id = (p->>'student_id')::uuid and role = 'student'; r := jsonb_build_object('ok', true); tb := 'profiles'; rid := (p->>'student_id')::uuid;
  else raise exception 'The portal does this one itself.' using errcode = '22023'; end if;
  update ai_actions set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now(), result_table = tb, result_id = rid where id = a.id;
  return r;
end $$;
revoke all on function public.ai_do(uuid,uuid,jsonb) from public, anon; grant execute on function public.ai_do(uuid,uuid,jsonb) to authenticated, service_role;

-- Later the same day (live): ai_do got p_edit jsonb (title, body, reason changed on the card); partner_tell_student(p_student, p_title, p_body): an agency writes to its own student
-- (portal + email, no web addresses, 3 a day); company_bills: pay_links.company, next_bill_no(null), pay_record and pay_page know the company; staff with a limited portal no longer read all bills.
