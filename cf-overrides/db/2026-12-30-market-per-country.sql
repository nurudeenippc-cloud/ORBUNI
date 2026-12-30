-- One marketplace per country (owner, 30 Dec 2026). Live in the database already (migration market_per_country); kept here to read.
-- my_land(): the country of the person asking, from the header Cloudflare puts on every request to the database (a browser cannot change it); null when unknown.
create or replace function public.my_land() returns text language sql stable set search_path to 'public' as $$ select case when c ~ '^[A-Z]{2}$' and c not in ('XX','T1') then c end from (select upper(coalesce(nullif(current_setting('request.headers', true),'')::json->>'cf-ipcountry','')) c) x $$;
-- market_services.country: the country of the seller when the service is written; Nurudeen and Godfrey can choose another one.
-- Reading (policy and market_list('live')): only live services of my_land(); your own, the team's and what you already asked for always.
-- market_ask: refuses a service of another country. market_save: sets the country, refuses when it is unknown. market_waitlist.country: from the website (p_land) or my_land().
