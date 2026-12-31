-- Owner, 31 Dec 2026: a meeting link must not stay open after the meeting. "End" kills it at once; this closes the ones nobody ended.
-- Used and empty for an hour: closed. Never used: closed after a day. A planned meeting: only after its planned end.
create or replace function private.meet_close_old() returns integer language sql security definer set search_path to 'public' as $$
  with old as (
    select r.id, r.meeting_id from meet_rooms r left join meetings m on m.id = r.meeting_id
    where r.ended_at is null
      and not exists (select 1 from meet_people p where p.room_id = r.id and p.last_seen_at > now() - interval '1 hour')
      and case when m.id is not null and m.status = 'scheduled' then coalesce(m.ends_at, m.starts_at + interval '1 day') < now() - interval '15 minutes'
               when m.id is not null then true
               when r.live_at is not null then r.last_seen_at < now() - interval '1 hour'
               else r.created_at < now() - interval '1 day' end),
  a as (update meet_rooms r set ended_at = now() from old where r.id = old.id returning r.id),
  b as (update meetings m set status = 'ended', ended_at = coalesce(m.ended_at, now()) from old where m.id = old.meeting_id and m.status = 'scheduled' returning m.id)
  select (select count(*) from a)::int + 0 * (select count(*) from b)::int $$;
revoke all on function private.meet_close_old() from public, anon, authenticated;
select cron.schedule('meet-close-old', '*/10 * * * *', 'select private.meet_close_old()');
