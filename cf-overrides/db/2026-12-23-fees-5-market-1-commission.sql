-- Owner, 23 Dec 2026: "own commission fee is 5% for marketplace ... for processing of commission it's just 1%". Live in the database already; kept here to read.
-- The two numbers live only in orb_fee_pct. Partners: withdrawal pays amount - fee. Marketplace: the 5% is the application fee of the checkout.
create or replace function public.orb_fee_pct(p_what text) returns numeric language sql immutable set search_path to 'public' as $$ select case p_what when 'market' then 5 when 'commission' then 1 else 0 end::numeric $$;
create or replace function public.orb_fee(p_what text, p_amount numeric) returns numeric language sql immutable set search_path to 'public' as $$ select round(greatest(coalesce(p_amount,0),0) * public.orb_fee_pct(p_what) / 100, 2) $$;
alter table public.payout_requests add column if not exists fee numeric not null default 0;
alter table public.pay_links add column if not exists fee numeric;
alter table public.market_sales add column if not exists fee numeric;
-- payout_request_guard: on insert, fee = orb_fee('commission', amount) for a partner, 0 for the team; it can never change after.
-- payout_balance: also returns fee, net and fee_pct. mark_payout_paid: tells the net amount and books the 1% as income.
-- market_sale_fee (trigger on market_sales): copies the 5% of the paid link, counted down when money goes back to the buyer.
-- market_step: a request can only be paid with a link made for that same request (so never with a link without the 5%).
revoke insert, update, delete, truncate, references, trigger on public.pay_links from authenticated, anon;
