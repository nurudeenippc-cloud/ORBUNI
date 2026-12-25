-- Owner, 25 Dec 2026: "instead of our partner request, we can also see a live dashboard of what our partners are doing, how many students they have".
-- Only the page a partner has open and the time are kept, one row per person, overwritten every time.
create table if not exists public.partner_seen(profile_id uuid primary key references public.profiles(id) on delete cascade, partner_id uuid not null references public.partners(id) on delete cascade, place text not null default 'home', at timestamptz not null default now());
alter table public.partner_seen enable row level security;
revoke all on public.partner_seen from anon, authenticated;

create or replace function public.partner_here(p_place text) returns void language plpgsql security definer set search_path to 'public' as $$
declare v_p uuid;
begin
  select partner_id into v_p from profiles where id = auth.uid() and role = 'partner' and archived_at is null;
  if v_p is null then return; end if;
  insert into partner_seen(profile_id, partner_id, place, at) values (auth.uid(), v_p, case when p_place ~ '^[a-z][a-z-]{0,19}$' then p_place else 'home' end, now())
  on conflict (profile_id) do update set partner_id = excluded.partner_id, place = excluded.place, at = now();
end $$;
revoke execute on function public.partner_here(text) from public, anon;
grant execute on function public.partner_here(text) to authenticated;

create or replace function public.partners_live() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare r jsonb;
begin
  if not is_staff() or is_limited_staff() then raise exception 'Not for this account.'; end if;
  with pa as (select id, agency_name, country, created_at, login_invited_at, agency_name ~* '\mdemo\M' as demo from partners where status = 'approved'),
  ppl as (select p.id, p.partner_id, p.photo_path, p.created_at from profiles p join pa on pa.id = p.partner_id where p.role = 'partner' and p.archived_at is null),
  st as (select p.id, p.partner_id, p.first_name, p.last_name, p.created_at from profiles p join pa on pa.id = p.partner_id where p.role = 'student' and p.archived_at is null),
  ap as (select a.id, a.status::text s, a.created_at, st.partner_id, st.id sid, st.first_name from applications a join st on st.id = a.profile_id where a.status::text not in ('draft','withdrawn')),
  acts as (
    select partner_id, 'student' k, id sid, trim(coalesce(first_name,'')||' '||coalesce(last_name,'')) t, created_at at from st
    union all select ap.partner_id, 'apply', ap.sid, ap.first_name, ap.created_at from ap
    union all select ap.partner_id, 'offer', ap.sid, ap.first_name, e.at from application_events e join ap on ap.id = e.application_id where e.to_status::text = 'offer_received'
    union all select partner_id, 'service', null, title, created_at from market_services where partner_id in (select id from pa)
    union all select l.partner_id, 'link', null, null, max(l.created_at) from partner_link_sends l join pa on pa.id = l.partner_id group by 1, l.created_at::date
    union all select ppl.partner_id, 'post', null, left(coalesce(nullif(f.title,''), f.body), 60), f.created_at from feed_posts f join ppl on ppl.id = f.author_id where f.deleted_at is null and f.group_id is null
  ),
  ses as (select ppl.partner_id, max(greatest(s.created_at, s.refreshed_at at time zone 'utc')) at from auth.sessions s join ppl on ppl.id = s.user_id group by 1),
  lsi as (select ppl.partner_id, max(u.last_sign_in_at) at from auth.users u join ppl on ppl.id = u.id group by 1),
  sn as (select distinct on (partner_id) partner_id, place, at from partner_seen order by partner_id, at desc)
  select jsonb_build_object('now', now(), 'partners', coalesce(jsonb_agg(jsonb_build_object(
    'id', pa.id, 'name', pa.agency_name, 'country', pa.country, 'demo', pa.demo, 'since', pa.created_at, 'invited', pa.login_invited_at,
    'photo', (select photo_path from ppl where ppl.partner_id = pa.id and photo_path is not null order by created_at limit 1),
    'people', (select count(*) from ppl where ppl.partner_id = pa.id),
    'on', coalesce(sn.at > now() - interval '100 seconds', false), 'place', sn.place,
    'last', greatest(sn.at, ses.at, lsi.at),
    'students', (select count(*) from st where st.partner_id = pa.id), 'new30', (select count(*) from st where st.partner_id = pa.id and st.created_at > now() - interval '30 days'),
    'apps', (select count(*) from ap where ap.partner_id = pa.id), 'docs', (select count(*) from ap where ap.partner_id = pa.id and s = 'docs_needed'),
    'offers', (select count(*) from ap where ap.partner_id = pa.id and s ~ 'offer|deposit|visa|enrol'),
    'acts', (select coalesce(jsonb_agg(jsonb_build_object('k', x.k, 't', x.t, 'sid', x.sid, 'at', x.at) order by x.at desc), '[]') from (select * from acts where acts.partner_id = pa.id order by at desc limit 12) x)
  )), '[]')) into r from pa left join sn on sn.partner_id = pa.id left join ses on ses.partner_id = pa.id left join lsi on lsi.partner_id = pa.id;
  return r;
end $$;
revoke execute on function public.partners_live() from public, anon;
grant execute on function public.partners_live() to authenticated;
