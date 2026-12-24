-- Owner, 25 Dec 2026: partners go through a quiz before they apply; it puts them in one of three groups so half of the vetting is done before the meeting.
create table if not exists public.partner_quiz (
  partner_id uuid primary key references public.partners(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb, score int not null default 0,
  grp text not null check (grp in ('ready','talk','later')), flagged boolean not null default false,
  token uuid not null default gen_random_uuid() unique, meet_at timestamptz, created_at timestamptz not null default now());
alter table public.partner_quiz enable row level security;
revoke all on public.partner_quiz from anon, authenticated;
grant select (partner_id, answers, score, grp, flagged, meet_at, created_at) on public.partner_quiz to authenticated;
drop policy if exists "team reads partner quiz" on public.partner_quiz;
create policy "team reads partner quiz" on public.partner_quiz for select to authenticated using (public.is_staff() and not (select public.is_limited_staff()));

-- answers -> score (0-100) and group. The same answers always give the same group.
create or replace function public.partner_quiz_score(a jsonb) returns jsonb language plpgsql immutable set search_path to 'public' as $$
declare n int; p int; bad boolean := coalesce(a->>'fake','') = 'send'; g text;
  sent int := least(3,greatest(0,coalesce((a->>'sent')::int,0))); nxt int := least(3,greatest(0,coalesce((a->>'next')::int,0)));
  ex int := least(3,greatest(0,coalesce((a->>'exp')::int,0))); st int := least(3,greatest(0,coalesce((a->>'start')::int,0)));
  tr int := case a->>'turkey' when 'direct' then 3 when 'company' then 2 when 'other' then 1 else 0 end;
  rg int := case a->>'reg' when 'yes' then 3 when 'soon' then 1 else 0 end;
begin
  n := least(3, (select count(*) from jsonb_array_elements_text(case when jsonb_typeof(a->'reach')='array' then a->'reach' else '[]'::jsonb end) x where x <> 'none'))::int;
  p := round((sent*4 + nxt*4 + ex*2 + tr*2 + rg*2 + st*3 + n) * 100.0 / 54);
  g := case when bad then 'later' when p >= 55 and nxt >= 2 and st >= 2 then 'ready' when p >= 25 and st >= 1 and (nxt >= 1 or sent >= 1) then 'talk' else 'later' end;
  return jsonb_build_object('score', p, 'grp', g, 'flagged', bad);
end $$;

create or replace function public.partner_quiz_apply(p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare a jsonb := '{}'; q jsonb := coalesce(p->'answers','{}'::jsonb); e text := lower(btrim(coalesce(p->>'email',''))); ag text := btrim(coalesce(p->>'agency','')); nm text := btrim(coalesce(p->>'name',''));
  ph text := btrim(coalesce(p->>'phone','')); co text := left(btrim(coalesce(p->>'country','')),80); r jsonb; id uuid; tok uuid; k text; v text; opt jsonb := '{"kind":["agency","school","solo","travel","creator","other"],"want":["commission","places","tools","services","brand"],"exp":["0","1","2","3"],"sent":["0","1","2","3"],"next":["0","1","2","3"],"turkey":["no","other","company","direct"],"reg":["no","soon","yes"],"fake":["stop","ask","send","unsure"],"start":["0","1","2","3"]}';
begin
  if coalesce(p->>'website','') <> '' then return jsonb_build_object('ok', true, 'grp', 'talk'); end if;
  if length(p::text) > 6000 then return jsonb_build_object('ok', false, 'why', 'long'); end if;
  if length(nm) not between 2 and 120 then return jsonb_build_object('ok', false, 'why', 'name'); end if;
  if ag = '' then ag := nm; end if; if length(ag) not between 2 and 160 then return jsonb_build_object('ok', false, 'why', 'agency'); end if;
  if length(e) > 160 or e !~ '^[^@\s<>"'']+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$' then return jsonb_build_object('ok', false, 'why', 'email'); end if;
  if length(ph) > 40 or length(regexp_replace(ph,'\D','','g')) not between 7 and 16 then return jsonb_build_object('ok', false, 'why', 'phone'); end if;
  for k in select jsonb_object_keys(opt) loop
    v := q->>k; if v is null or not (opt->k) ? v then return jsonb_build_object('ok', false, 'why', 'answers', 'q', k); end if; a := a || jsonb_build_object(k, v);
  end loop;
  a := a || jsonb_build_object('reach', coalesce((select jsonb_agg(distinct x) from jsonb_array_elements_text(case when jsonb_typeof(q->'reach')='array' then q->'reach' else '[]'::jsonb end) x where x in ('office','schools','social','whatsapp','friends','ads','none')), '[]'::jsonb));
  if btrim(coalesce(p->>'link','')) <> '' then a := a || jsonb_build_object('link', left(btrim(p->>'link'),200)); end if;
  r := public.partner_quiz_score(a);
  if exists (select 1 from public.partners where lower(email) = e and status in ('pending','approved')) then return jsonb_build_object('ok', true, 'already', true); end if;
  perform set_config('orb.partner_grp', r->>'grp', true);
  insert into public.partners(agency_name, contact_name, email, phone, country, status) values (ag, nm, e, ph, nullif(co,''), 'pending') returning partners.id into id;
  insert into public.partner_quiz(partner_id, answers, score, grp, flagged) values (id, a, (r->>'score')::int, r->>'grp', (r->>'flagged')::boolean) returning token into tok;
  insert into public.email_outbox(to_email, template, vars, dedupe_key) values (e, 'custom_notice', jsonb_build_object('first_name', initcap(split_part(nm,' ',1)), 'audience', 'partner', 'subject', 'We have your partner application',
    'body', 'Thank you for applying to become a myORBUNI partner. We have read your answers and someone from our team will write to you on WhatsApp or by email.' || case when r->>'grp' = 'later' then '' else E'\n\nIf you picked a time for a meeting, we will confirm it with you first.' end, 'button', 'How partners work with us', 'button_url', 'https://myorbuni.com/partners/', 'counsellor', ''), 'papply:' || id) on conflict do nothing;
  return jsonb_build_object('ok', true, 'grp', r->>'grp', 'token', tok);
end $$;
revoke all on function public.partner_quiz_apply(jsonb) from public; grant execute on function public.partner_quiz_apply(jsonb) to anon, authenticated;

create or replace function public.partner_quiz_meet(p_token uuid, p_slot timestamptz) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare z public.partner_quiz; pr public.partners; l timestamp := p_slot at time zone 'Europe/Istanbul'; w text;
begin
  select * into z from public.partner_quiz where token = p_token for update; if z.partner_id is null or z.grp = 'later' or z.created_at < now() - interval '14 days' then return jsonb_build_object('ok', false, 'why', 'gone'); end if;
  if p_slot is null or p_slot < now() + interval '2 hours' or p_slot > now() + interval '8 days' or extract(isodow from l) = 7 or l::time < '10:00' or l::time > '17:30' or extract(minute from l) not in (0,30) or extract(second from l) <> 0 then return jsonb_build_object('ok', false, 'why', 'time'); end if;
  if z.meet_at is not null then return jsonb_build_object('ok', true, 'at', z.meet_at, 'already', true); end if;
  perform pg_advisory_xact_lock(hashtext('orb_meet' || p_slot::text));
  if exists (select 1 from public.call_bookings where starts_at = p_slot and status in ('booked','requested')) then return jsonb_build_object('ok', false, 'why', 'taken'); end if;
  select * into pr from public.partners where id = z.partner_id;
  update public.partner_quiz set meet_at = p_slot where partner_id = z.partner_id;
  insert into public.call_bookings(name, email, phone, note, source, starts_at, ends_at, status) values (pr.contact_name, pr.email, pr.phone, 'Partner meeting: ' || pr.agency_name, 'partner', p_slot, p_slot + interval '30 minutes', 'requested');
  w := to_char(l, 'Dy DD Mon, HH24:MI') || ' (Türkiye)';
  perform public.raise_notification('partner_application', pr.agency_name || ' wants to meet ' || w, coalesce(pr.contact_name,'') || ' · ' || coalesce(pr.phone,'') || '. Confirm the time and send the video link.', null, 'partner', pr.id, jsonb_build_object('meet_at', p_slot));
  return jsonb_build_object('ok', true, 'at', p_slot);
end $$;
revoke all on function public.partner_quiz_meet(uuid, timestamptz) from public; grant execute on function public.partner_quiz_meet(uuid, timestamptz) to anon, authenticated;

-- a partner meeting never gets the student's automatic WhatsApp reply
create or replace function public.call_instant_on_insert() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.source = 'partner' then return null; end if;
  perform public.push_lead_instant('call', new.id);
  return null;
exception when others then return null;
end $$;

create or replace function public.on_partner_applied() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare g text := nullif(current_setting('orb.partner_grp', true), '');
begin
  perform public.raise_notification('partner_application', new.agency_name || ' applied to become a partner',
    concat_ws(' · ', nullif(new.contact_name,''), nullif(new.country,''), case g when 'ready' then 'Ready' when 'talk' then 'Talk first' when 'later' then 'Not yet' end),
    null, 'partner', new.id, jsonb_build_object('email', new.email, 'phone', new.phone, 'country', new.country, 'group', g));
  return new;
end $$;

insert into public.whop_config(key, value, is_public, note) values ('partner_video', '', true, 'YouTube link shown at the end of the partner quiz') on conflict (key) do nothing;

-- Owner, 25 Dec 2026: the marketplace is "coming soon" for partners, team and students. The owner and the demo agency can still try it.
insert into public.app_flags(key, on_off, note) values ('market_open', false, 'Marketplace open for everyone (false: coming soon)') on conflict (key) do nothing;
create or replace function public.market_open() returns boolean language sql stable security definer set search_path to 'public' as $$
  select coalesce((select on_off from public.app_flags where key = 'market_open'), false)
      or exists (select 1 from public.profiles where id = auth.uid() and is_owner)
      or coalesce(public.my_partner_id() = '10784d62-e176-463f-8841-14361c358028'::uuid, false) $$;
revoke all on function public.market_open() from public, anon; grant execute on function public.market_open() to authenticated;
create or replace function public.market_lock() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if coalesce(auth.role(),'') = 'service_role' or auth.uid() is null or public.market_open() then return new; end if;
  raise exception 'The marketplace opens soon. We will tell you first.' using errcode = 'P0001';
end $$;
drop trigger if exists aa_market_lock on public.market_services; create trigger aa_market_lock before insert on public.market_services for each row execute function public.market_lock();
drop trigger if exists aa_market_lock on public.market_orders; create trigger aa_market_lock before insert on public.market_orders for each row execute function public.market_lock();
