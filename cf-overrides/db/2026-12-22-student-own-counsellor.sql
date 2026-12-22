-- 22 Dec 2026, owner: "I don't know why a student can contact me even if I'm not their counselor".
-- A student's chat holds the student and their own counsellor. Owners are only inside while nobody is assigned,
-- or when they open the chat themselves with "Message". Owners can still read every student chat (without being in it).

create or replace function public.owner_reads_student_chat(c uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_owner and p.role = 'admin' and p.archived_at is null)
     and exists (select 1 from public.channels ch where ch.id = c and ch.kind = 'enquiry')
$$;
revoke all on function public.owner_reads_student_chat(uuid) from public, anon;
grant execute on function public.owner_reads_student_chat(uuid) to authenticated;

drop policy if exists "owner reads student chats" on public.channels;
create policy "owner reads student chats" on public.channels for select to authenticated using (kind = 'enquiry' and public.owner_reads_student_chat(id));
drop policy if exists "owner reads student chat members" on public.channel_members;
create policy "owner reads student chat members" on public.channel_members for select to authenticated using (public.owner_reads_student_chat(channel_id));
drop policy if exists "owner reads student chat messages" on public.messages;
create policy "owner reads student chat messages" on public.messages for select to authenticated using (public.owner_reads_student_chat(channel_id));

create or replace function public.open_enquiry_channel(p_student uuid) returns uuid
language plpgsql security definer set search_path to 'public' as $function$
declare c uuid; nm text;
begin
  if auth.uid() is not null and auth.uid() <> p_student and not public.is_staff() then
    raise exception 'Not allowed.' using errcode = '42501';
  end if;
  select id into c from public.channels where kind = 'enquiry' and subject_id = p_student;
  if c is null then
    select coalesce(nullif(trim(coalesce(first_name,'') || ' ' || coalesce(last_name,'')),''), email)
      into nm from public.profiles where id = p_student;
    insert into public.channels (kind, name, subject_id, topic)
    values ('enquiry', coalesce(nm,'Student'), p_student, 'Direct line between this student and their counsellor')
    returning id into c;
    insert into public.channel_members (channel_id, profile_id, is_head)
    select c, p_student, false
    union all
    select c, pr.counsellor_id, true from public.profiles pr where pr.id = p_student and pr.counsellor_id is not null
    union all
    select c, o.id, true from public.profiles o where o.is_owner and o.role = 'admin' and o.archived_at is null
       and not exists (select 1 from public.profiles pr where pr.id = p_student and pr.counsellor_id is not null)
    on conflict do nothing;
  end if;
  -- an admin who presses "Message" on a student steps into that chat on purpose
  if auth.uid() is not null and auth.uid() <> p_student
     and exists (select 1 from public.profiles a where a.id = auth.uid() and a.role = 'admin' and a.archived_at is null) then
    insert into public.channel_members (channel_id, profile_id, is_head, last_read_at) values (c, auth.uid(), true, now()) on conflict do nothing;
  end if;
  return c;
end $function$;

create or replace function public.on_counsellor_changed() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
declare c uuid; nm text;
begin
  if new.role <> 'student' then return new; end if;
  select id into c from public.channels where kind='enquiry' and subject_id = new.id;
  if c is not null then
    if old.counsellor_id is not null and old.counsellor_id is distinct from new.counsellor_id then
      delete from public.channel_members where channel_id = c and profile_id = old.counsellor_id;
    end if;
    if new.counsellor_id is not null then
      insert into public.channel_members (channel_id, profile_id, is_head)
      values (c, new.counsellor_id, true) on conflict do nothing;
      -- the owner only looked after this chat until somebody was assigned
      delete from public.channel_members m using public.profiles o
       where m.channel_id = c and o.id = m.profile_id and o.is_owner and o.id <> new.counsellor_id;
    end if;
  end if;
  -- 18 Dec 2026: tell the new counsellor (portal, push, email and WhatsApp via send-alerts),
  -- unless they picked the student themselves or the student is archived
  if new.counsellor_id is not null and new.counsellor_id is distinct from old.counsellor_id
     and new.archived_at is null and new.counsellor_id is distinct from auth.uid() then
    nm := coalesce(nullif(trim(coalesce(new.first_name,'') || ' ' || coalesce(new.last_name,'')),''), new.email, 'A student');
    perform public.notify_one(new.counsellor_id, 'student_assigned', 'New student for you: ' || nm,
      concat_ws(' · ', nm, nullif(coalesce(new.whatsapp, new.phone),''), nullif(new.email,'')),
      'profile', new.id, jsonb_build_object('student_id', new.id));
  end if;
  return new;
end $function$;

-- a chat message only rings for people inside that chat
create or replace function public.raise_notification(p_kind notif_kind, p_title text, p_body text default null::text, p_subject_id uuid default null::uuid, p_entity_type text default null::text, p_entity_id uuid default null::uuid, p_payload jsonb default '{}'::jsonb)
returns uuid language plpgsql security definer set search_path to 'public' as $function$
declare v_id uuid; v_counsellor uuid; v_subject_email text;
begin
  -- Anything raised about a test account is dropped on the floor. It never becomes a
  -- notification, so it never becomes a push, an email or a badge on anyone's phone.
  if p_subject_id is not null then
    select email, counsellor_id into v_subject_email, v_counsellor from public.profiles where id = p_subject_id;
    if public.is_test_email(v_subject_email) then return null; end if;
  end if;
  insert into public.notifications (kind, title, body, subject_id, entity_type, entity_id, payload)
  values (p_kind, p_title, p_body, p_subject_id, p_entity_type, p_entity_id, coalesce(p_payload,'{}'::jsonb))
  returning id into v_id;
  insert into public.notification_recipients (notification_id, profile_id)
  select v_id, pr.id from public.profiles pr
  where pr.role in ('staff','admin')
    and not public.is_test_email(pr.email)
    and (pr.is_owner or pr.id = v_counsellor
      or coalesce((select ap.in_portal from public.alert_prefs ap where ap.profile_id = pr.id and ap.kind = p_kind), false))
    and (p_kind::text <> 'message_received' or p_subject_id is null or p_entity_type is distinct from 'channel'
      or exists (select 1 from public.channel_members m where m.channel_id = p_entity_id and m.profile_id = pr.id))
  on conflict do nothing;
  return v_id;
end $function$;

-- WhatsApp "needs a person": the student's own counsellor; admins only when nobody is assigned
create or replace function public.wa_notify_team(p_contact uuid, p_title text, p_body text) returns uuid
language plpgsql security definer set search_path to 'public' as $function$
declare v_id uuid; v_to uuid;
begin
  insert into notifications (kind, title, body, entity_type, entity_id, payload)
  values ('whatsapp_handoff', p_title, p_body, 'wa_chat', p_contact, jsonb_build_object('critical', true))
  returning id into v_id;
  select p.id into v_to from wa_contacts c join profiles p on p.id = c.assigned_to
   where c.id = p_contact and p.role in ('staff','admin') and p.archived_at is null and not public.is_test_email(p.email);
  insert into notification_recipients (notification_id, profile_id)
  select v_id, pr.id from profiles pr
   where pr.role in ('staff','admin') and pr.archived_at is null and not public.is_test_email(pr.email)
     and case when v_to is not null then pr.id = v_to else public.limited_tier(pr.id) is null end
  on conflict do nothing;
  return v_id;
end $function$;

-- step out of the chats that already belong to another counsellor (messages stay)
delete from public.channel_members m using public.channels c, public.profiles s, public.profiles o
 where c.id = m.channel_id and c.kind = 'enquiry' and s.id = c.subject_id and o.id = m.profile_id
   and o.is_owner and s.counsellor_id is not null and s.counsellor_id <> o.id and m.profile_id <> s.id;
