-- Marketplace rules (owner, 30 Dec 2026). Live in the database already; kept here to read. The page is /marketplace/terms/ (market-terms.html).
-- A new version of the rules: change market_rules_version(); everybody is asked again at the next buy or sale.
create or replace function public.market_rules_version() returns text language sql immutable set search_path to 'public' as $$ select '2026-12-30'::text $$;
create table if not exists public.market_rules(profile_id uuid not null references public.profiles(id) on delete cascade, side text not null check (side in ('buy','sell')), version text not null, accepted_at timestamptz not null default now(), primary key(profile_id, side, version));
create table if not exists public.market_reports(id uuid primary key default gen_random_uuid(), service_id uuid not null references public.market_services(id) on delete cascade, profile_id uuid not null references public.profiles(id) on delete cascade, why text not null, created_at timestamptz not null default now());
alter table public.market_rules enable row level security; alter table public.market_reports enable row level security;
revoke all on public.market_rules, public.market_reports from anon, authenticated; grant select on public.market_rules, public.market_reports to authenticated;
create policy "own acceptance" on public.market_rules for select to authenticated using (profile_id = (select auth.uid()) or (select is_space_admin()));
create policy "the people who check read reports" on public.market_reports for select to authenticated using ((select is_space_admin()));
-- market_accept(p_side 'buy'|'sell'): writes the acceptance of the version of today for the person who is signed in.
-- market_report(p_service, p_why): one report per person, service and week, at most 5 a day; tells market_admins().
-- market_service_rules(): trigger before insert or update on market_services. When a service goes to review or live it refuses words for things the rules forbid
--   (school work done for others, fakes, documents or addresses for sale, alcohol, tobacco, drugs, medicines, adult, betting, crypto, bought followers, weapons, lifetime offers)
--   and a seller who has not accepted the seller rules of today's version.
