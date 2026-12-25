-- Marketplace: contact details stay hidden until the order is paid in myORBUNI, and work starts after the payment (owner, 25 Dec 2026). Live in the database already.
-- market_stay_inside
create table if not exists public.market_contact_tries(id bigint generated always as identity primary key, order_id uuid not null references public.market_orders(id) on delete cascade, profile_id uuid not null, kind text not null, at timestamptz not null default now());
alter table public.market_contact_tries enable row level security;
revoke all on public.market_contact_tries from anon, authenticated;

create or replace function public.market_hide_contact(p text) returns text language plpgsql immutable set search_path to 'public' as $$
declare r text := p; m text; hid constant text := '[hidden until the order is paid]';
begin
  if r is null then return r; end if;
  r := regexp_replace(r, '[A-Za-z0-9._%+\-]+\s*(@|\(at\)|\[at\])\s*[A-Za-z0-9\-]+(\s*(\.|\(dot\)|\[dot\])\s*[A-Za-z]{2,})+', hid, 'gi');
  for m in select x[1] from regexp_matches(r, '((?:https?://|www\.)[^\s]+|(?:wa\.me|t\.me|instagram\.com|facebook\.com|fb\.com|m\.me|snapchat\.com|paypal\.me|cash\.app)/[^\s]+)', 'gi') x loop
    if m !~* '^(https?://)?(www\.)?myorbuni\.com(/|$)' then r := replace(r, m, hid); end if;
  end loop;
  for m in select x[1] from regexp_matches(r, '(\+?\(?\d[\d\s().\-]{7,}\d)', 'g') x loop
    if length(regexp_replace(m, '\D', '', 'g')) between 9 and 15 and m !~ '\m(19|20)\d\d[-./]\d\d?[-./]\d\d?' and m !~ '\d\d?[-./]\d\d?[-./](19|20)\d\d' then r := replace(r, m, hid); end if;
  end loop;
  return r;
end $$;

create or replace function public.market_chat_guard() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare o public.market_orders; b text; n int;
begin
  if new.body is null or new.deleted_at is not null then return new; end if;
  select * into o from market_orders where channel_id = new.channel_id and paid_at is null and status not in ('declined','cancelled','done') order by created_at desc limit 1;
  if o.id is null or new.author_id = any(market_admins()) then return new; end if;
  b := market_hide_contact(new.body); if b = new.body then return new; end if;
  new.body := b;
  insert into market_contact_tries(order_id, profile_id, kind) values (o.id, new.author_id, case when new.author_id = o.buyer_id then 'buyer' else 'seller' end);
  select count(*) into n from market_contact_tries where order_id = o.id;
  if n = 2 then perform notify_people(market_admins(), 'team_alert', 'Marketplace: contact details in a chat', o.title || '. Somebody tried to share a number, email or link before the order was paid.', null, 'market', o.id, jsonb_build_object('go','market','order',o.id,'channel_id',o.channel_id)); end if;
  return new;
end $$;
revoke execute on function public.market_chat_guard() from public, anon, authenticated;
drop trigger if exists market_chat_guard on public.messages;
create trigger market_chat_guard before insert or update of body on public.messages for each row execute function public.market_chat_guard();

-- a paid order only: work cannot start or be delivered before the money came in through myORBUNI (free services excepted)
create or replace function public.market_paid_first() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.status in ('working','delivered') and new.status is distinct from old.status and new.paid_at is null and coalesce(new.price,0) > 0 and not public.is_space_admin() and auth.uid() is not null then
    raise exception 'Please wait for the payment. The work starts when the buyer has paid with the link in myORBUNI.';
  end if;
  return new;
end $$;
revoke execute on function public.market_paid_first() from public, anon, authenticated;
drop trigger if exists market_paid_first on public.market_orders;
create trigger market_paid_first before update of status on public.market_orders for each row execute function public.market_paid_first();

-- market_stay_inside_notes
create or replace function public.market_order_words() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.paid_at is null then new.message := public.market_hide_contact(new.message); new.note := public.market_hide_contact(new.note); end if;
  return new;
end $$;
revoke execute on function public.market_order_words() from public, anon, authenticated;
drop trigger if exists market_order_words on public.market_orders;
create trigger market_order_words before insert or update of message, note on public.market_orders for each row execute function public.market_order_words();
do $do$ declare d text; a text := 'then raise exception ''That request was not found.'' using errcode = ''42501''; end if;'; begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'market_step';
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'market_step changed'; end if;
  execute replace(d, a, a || E'\n  if o.paid_at is null then p_note := public.market_hide_contact(p_note); end if;');
end $do$;
