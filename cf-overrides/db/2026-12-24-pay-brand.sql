-- Owner, 24 Dec 2026 (recording of the Branding page): the seller's own colours, button, font, corners and logo on myorbuni.com/pay/<code>.
-- Only names from our own list and a small picture made by our page; written by the server function account-settings only.
create table if not exists public.pay_brand (account_id text primary key, brand jsonb not null default '{}', logo text, at timestamptz not null default now(),
  constraint pay_brand_logo_ok check (logo is null or (length(logo) < 60000 and logo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$')));
alter table public.pay_brand enable row level security;
revoke all on public.pay_brand from anon, authenticated;
create or replace function public.pay_page(p_code text) returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select jsonb_build_object('code', l.code, 'kind', l.kind, 'no', l.bill_no, 'title', l.title, 'amount', l.amount, 'currency', l.currency, 'billing', l.billing,
    'agency', case when l.company then 'myORBUNI' when l.seller_id is not null then coalesce(public.market_seller_name(null, l.seller_id, (select s.company from public.market_services s where s.id = l.service_id)),'myORBUNI') else coalesce(nullif(trim(p.agency_name),''),'myORBUNI partner') end, 'to', l.to_name, 'due', l.due_on, 'note', l.note, 'fee', nullif(l.buyer_fee, 0),
    'checkout', case when l.checkout_id ~ '^ch_[A-Za-z0-9]+$' then l.checkout_id end, 'fast', true,
    'state', case when l.kind = 'bill' and l.paid_at is not null then 'paid' when l.disabled_at is not null then 'closed' else 'open' end, 'paid_at', l.paid_at,
    'brand', (select b.brand || jsonb_build_object('logo', b.logo) from public.pay_brand b where b.account_id = case when l.company then 'biz_340OHdZOPCa81N' when l.seller_id is not null then (select w.account_id from public.team_wallets w where w.profile_id = l.seller_id) else p.whop_account_id end))
  from public.pay_links l left join public.partners p on p.id = l.partner_id
  where l.code = p_code and l.target_url ~ '^https://(www\.)?whop\.com/' limit 1 $function$;
