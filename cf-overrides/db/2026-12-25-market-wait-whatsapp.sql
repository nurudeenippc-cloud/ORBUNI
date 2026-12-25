-- Owner, 25 Dec 2026: "it's not just only email, WhatsApp number also". The website asks for both; inside the portal the number comes from the profile.
alter table public.market_waitlist add column if not exists phone text;
drop function if exists public.market_wait(text,text,text[],text[]);
create or replace function public.market_wait(p_email text, p_who text, p_want text[] default '{}'::text[], p_can text[] default '{}'::text[], p_phone text default null)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare e text := lower(btrim(coalesce(p_email,''))); w text[]; c text[]; ph text := nullif(regexp_replace(coalesce(p_phone,''),'[^0-9+]','','g'),''); k text[] := array['bank','permit','housing','transport','food','documents','translation','lessons','insurance','phone','shopping','beauty','moving','creative'];
begin
 if length(e) > 160 or e !~ '^[^@\s<>"'']+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$' then return jsonb_build_object('ok',false,'why','email'); end if;
 if p_phone is null and auth.uid() is not null then select nullif(regexp_replace(coalesce(phone,''),'[^0-9+]','','g'),'') into ph from profiles where id = auth.uid(); if ph !~ '^\+?[0-9]{8,15}$' then ph := null; end if;
 elsif ph is null or ph !~ '^\+?[0-9]{8,15}$' then return jsonb_build_object('ok',false,'why','phone'); end if;
 if (select count(*) from market_waitlist where created_at > now() - interval '1 hour') >= 300 then return jsonb_build_object('ok',false,'why','busy'); end if;
 select coalesce(array_agg(distinct x),'{}') into w from unnest(coalesce(p_want,'{}')) x where x = any(k);
 select coalesce(array_agg(distinct x),'{}') into c from unnest(coalesce(p_can,'{}')) x where x = any(k);
 insert into market_waitlist(email,who,want,can,phone) values(e, case when p_who='seller' then 'seller' else 'student' end, w, c, ph) on conflict (email) do update set phone = coalesce(market_waitlist.phone, excluded.phone);
 return jsonb_build_object('ok',true);
end $function$;
revoke all on function public.market_wait(text,text,text[],text[],text) from public;
grant execute on function public.market_wait(text,text,text[],text[],text) to anon, authenticated, service_role;
create or replace function public.market_waiting() returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
 if not exists(select 1 from profiles where id=auth.uid() and role='admin') then return null; end if;
 return jsonb_build_object('students',(select count(*) from market_waitlist where who='student'),'sellers',(select count(*) from market_waitlist where who='seller'),
  'want',coalesce((select jsonb_agg(jsonb_build_object('k',k,'n',n) order by n desc) from (select x k,count(*) n from market_waitlist, unnest(want) x group by 1) z),'[]'::jsonb),
  'can',coalesce((select jsonb_agg(jsonb_build_object('k',k,'n',n) order by n desc) from (select x k,count(*) n from market_waitlist, unnest(can) x group by 1) z),'[]'::jsonb),
  'people',coalesce((select jsonb_agg(jsonb_build_object('email',email,'phone',phone,'who',who,'at',created_at) order by created_at desc) from (select * from market_waitlist order by created_at desc limit 200) y),'[]'::jsonb));
end $function$;
