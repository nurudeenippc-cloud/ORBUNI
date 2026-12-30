-- 30 Dec 2026, owner: "for the team they should have 2 accounts". Personal = the wallet they have; Business = a second one (opened only by the owner's double tap).
alter table public.team_wallets add column if not exists biz_account_id text unique, add column if not exists biz_asked_at timestamptz, add column if not exists biz_opened_at timestamptz, add column if not exists biz_opened_by uuid references public.profiles(id);
alter table public.market_services add column if not exists product_account text; -- the wallet the service was made in; its money keeps landing there
