-- 30 Dec 2026, owner: a partner has two accounts like the team: the agency's wallet and a personal one (opened only by our owner's own double tap), and Transfer between the two.
-- Only the server reads and writes these tables; the portal asks the partner-setup function.
create table if not exists public.partner_personal (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  partner_id uuid not null references public.partners(id) on delete cascade,
  account_id text unique, asked_at timestamptz, opened_at timestamptz, opened_by uuid references public.profiles(id), created_at timestamptz not null default now());
create index if not exists partner_personal_partner_idx on public.partner_personal(partner_id);
create table if not exists public.own_moves (
  key uuid primary key, profile_id uuid not null references public.profiles(id) on delete cascade,
  direction text not null check (direction in ('to_personal','to_business')), from_account text not null, to_account text not null check (to_account <> from_account),
  amount numeric not null check (amount > 0), fee numeric, status text not null default 'started' check (status in ('started','processing','succeeded','failed')),
  transfer_id text unique, note text, created_at timestamptz not null default now(), done_at timestamptz);
create index if not exists own_moves_profile_idx on public.own_moves(profile_id, created_at desc);
alter table public.partner_personal enable row level security; alter table public.own_moves enable row level security;
revoke all on public.partner_personal, public.own_moves from anon, authenticated;
