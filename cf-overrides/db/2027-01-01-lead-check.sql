-- Owner, 31 Dec 2026: "Make sure this mistake never happens again" (junk leads such as Kdksfjeii). The free assessment checks this on the phone; the database checks it again.
-- Impossible numbers and mistyped emails are turned back (assessment only). A name that looks made up is never turned back, because real names can look like that: the lead gets a note for the team and no automatic account.
create or replace function private.lead_mash(p text) returns boolean language sql immutable set search_path to '' as $$
  select exists (select 1 from regexp_split_to_table(lower(coalesce(p,'')), '[\s''-]+') w where w ~ '[bcdfghjklmnpqrstvwxz]{5}' or w ~ '^[bcdfghjklmnpqrstvwxz]{4,}$' or w ~ '(.)\1{3}') $$;
create or replace function private.lead_no_number(p text) returns boolean language sql immutable set search_path to '' as $$
  select length(d) not between 9 and 15 or d ~ '(\d)\1{6}' or d ~ '12345678|87654321' or (d like '234%' and d !~ '^234[789]\d{9}$') from (select regexp_replace(coalesce(p,''),'\D','','g') d) x $$;
create or replace function public.lead_check() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.source is distinct from 'quiz' or auth.uid() is not null or coalesce(new.quiz->>'v','') <> '2' then return new; end if;
  if private.lead_no_number(new.phone) then raise exception 'Check the number.' using errcode = '22023'; end if;
  if coalesce(new.email,'') !~* '^[^@\s<>]+@[a-z0-9.-]+\.[a-z]{2,24}$' or new.email ~* '\.(con|cmo|vom|xom)$' then raise exception 'Write your full email address.' using errcode = '22023'; end if;
  if private.lead_mash(new.name) then new.quiz := new.quiz || '{"check":"name"}'::jsonb; else new.quiz := new.quiz - 'check'; end if;
  return new;
end $$;
create or replace function public.lead_check_note() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  insert into public.lead_events (lead_id, kind, body) values (coalesce(new.duplicate_of, new.id), 'note', 'Check this person first: the name looks made up. No account was made until the email is confirmed.');
  return null;
end $$;
revoke all on function public.lead_check(), public.lead_check_note() from public, anon, authenticated;
create or replace trigger aa_lead_check before insert on public.leads for each row execute function public.lead_check();
create or replace trigger zz_lead_check_note after insert on public.leads for each row when (new.quiz->>'check' = 'name') execute function public.lead_check_note();
