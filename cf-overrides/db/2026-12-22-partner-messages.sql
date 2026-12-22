-- Partner money and ID messages (22 Dec 2026): what was last seen (partner_watch) and what was said (partner_notes).
-- Server side only: no policies, so nobody can read or write them from the app.
create table if not exists public.partner_watch(partner_id uuid not null references public.partners(id) on delete cascade, key text not null, state text not null, updated_at timestamptz not null default now(), primary key(partner_id,key));
create table if not exists public.partner_notes(id uuid primary key default gen_random_uuid(), partner_id uuid not null references public.partners(id) on delete cascade, profile_id uuid not null references public.profiles(id) on delete cascade, grp text not null, key text not null unique, title text not null, body text, void boolean not null default false, created_at timestamptz not null default now());
create index if not exists partner_notes_partner on public.partner_notes(partner_id, grp);
create index if not exists partner_notes_profile on public.partner_notes(profile_id);
alter table public.partner_watch enable row level security;
alter table public.partner_notes enable row level security;
revoke all on public.partner_watch, public.partner_notes from anon, authenticated;
-- every 15 minutes: public.partner_alerts_tick() calls partner-setup { action: "partner_alerts" } (cron job "orb-partner-alerts")
