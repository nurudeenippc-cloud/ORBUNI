-- 30 Dec 2026, owner (24 Dec): Finance shows what myORBUNI itself earned: its own service fees, 20% of the marketplace, 2% processing, its part of commissions, each its own line.
-- Only for the owner and whoever has Finance. Reads what the payment records say; money that only passes through (a partner's commission, a seller's sale, a housing deposit) is never counted as earned.
create or replace function public.orb_earned(p_from date default null, p_to date default null) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare f date := coalesce(p_from, date '2020-01-01'); t date := coalesce(p_to, current_date); out jsonb;
begin
  if not public.payout_is_finance(auth.uid()) then raise exception 'Only finance can see this.' using errcode = '42501'; end if;
  if t < f then raise exception 'The dates are the wrong way round.' using errcode = '22023'; end if;
  with own as ( -- paid into the company's own account
    select w.id::text ref, coalesce(w.paid_at, w.created_at) at, greatest(coalesce(w.amount,0) - coalesce(w.refunded_amount,0), 0) amt,
      case when w.tier = 'market_service' then 'ownmarket' when w.raw->'metadata'->>'orbuni_kind' = 'partner_subscription' or w.tier = 'partner_program' then 'plans'
           when w.tier in ('standard','plus','premier','extra') then 'service' when w.tier = 'housing' then 'deposit' else 'community' end k,
      coalesce(nullif(w.user_name,''), 'A customer') who, coalesce(w.product_title, 'Payment') what,
      case when coalesce(w.refunded_amount,0) = 0 and (w.raw->'amount_after_fees'->>'amount') ~ '^[0-9.]+$' then greatest(coalesce(w.amount,0) - (w.raw->'amount_after_fees'->>'amount')::numeric, 0) else 0 end cost
    from public.whop_payments w where w.status = 'paid' and w.partner_id is null and upper(coalesce(w.currency,'USD')) = 'USD'
    union all -- paid in naira; one that is already in the list above (same line in the books) is not counted twice
    select p.reference, coalesce(p.paid_at, p.created_at), coalesce(p.amount_usd,0),
      case when p.product ilike '%housing%' then 'deposit' when p.product = 'partner_program' then 'plans' when p.product ilike '%masterclass%' or p.product ilike '%community%' then 'community' else 'service' end, coalesce(split_part(p.email,'@',1),'A customer'), coalesce(p.product,'Payment in naira'), 0
    from public.paystack_payments p where p.status = 'paid' and p.whop_recorded_at is null and not exists (select 1 from public.whop_payments w where w.finance_tx_id is not null and w.finance_tx_id = p.finance_tx_id)
  ), sale as ( -- a partner's or a teammate's customer paid; our fee stands on the payment link
    select s.payment_id ref, s.paid_at at, greatest(s.amount - coalesce(s.refunded,0), 0) net, round(l.fee * greatest(s.amount - coalesce(s.refunded,0), 0) / nullif(s.amount,0), 2) fee, coalesce(pa.agency_name, 'A teammate') who, l.title what
      from public.pay_sales s join public.pay_links l on l.code = s.code left join public.partners pa on pa.id = l.partner_id where l.fee > 0 and not coalesce(l.company, false) and s.amount > 0
    union all
    select m.payment_id, m.paid_at, greatest(m.amount - coalesce(m.refunded,0), 0), m.fee, coalesce(pa.agency_name, 'A teammate'), coalesce(sv.title, 'Marketplace') from public.market_sales m left join public.partners pa on pa.id = m.partner_id left join public.market_services sv on sv.id = m.service_id where m.fee > 0
  ), lines as (
    select ref, at, amt, k, who, what from own
    union all select ref, at, least(fee, round(net * 0.02, 2)), 'processing', who, what from sale
    union all select ref, at, fee - least(fee, round(net * 0.02, 2)), 'market', who, what from sale where fee > round(net * 0.02, 2)
    union all select r.id::text, r.paid_at, r.fee, 'commission', coalesce(pa.agency_name,'A partner'), coalesce(r.note,'Commission') from public.payout_requests r left join public.partners pa on pa.id = r.partner_id where r.status = 'paid' and r.partner_id is not null and r.fee > 0
    union all select x.id::text, x.occurred_on::timestamptz, x.amount, 'uni', 'ASKUNI', regexp_replace(x.description, '^AskUni\s*\S\s*', '') from public.finance_transactions x where x.kind = 'income' and x.status = 'paid' and x.description ilike 'AskUni%'
  ), z as (select * from lines where amt > 0 and at::date between f and t),
  prev as (select coalesce(sum(amt),0) v from lines where k <> 'deposit' and p_from is not null and at::date between f - (t - f + 1) and f - 1)
  select jsonb_build_object('from', f, 'to', t,
    'lines', (select coalesce(jsonb_object_agg(k, jsonb_build_object('sum', s, 'n', n, 'items', it)), '{}'::jsonb) from (
        select k, round(sum(amt),2) s, count(*) n, (select jsonb_agg(jsonb_build_object('at', y.at, 'amt', y.amt, 'who', y.who, 'what', left(y.what,120)) order by y.at desc) from (select * from z z2 where z2.k = z.k order by z2.at desc limit 40) y) it from z group by k) g),
    'total', (select round(coalesce(sum(amt),0),2) from z where k <> 'deposit'), 'before', case when p_from is null then null else (select round(v,2) from prev) end,
    'cost', (select round(coalesce(sum(cost),0),2) from own where amt > 0 and k <> 'deposit' and at::date between f and t),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'v', v) order by d), '[]'::jsonb) from (select at::date d, round(sum(amt),2) v from z where k <> 'deposit' group by 1) q),
    'passed', (select round(coalesce(sum(r.amount - coalesce(r.fee,0)),0),2) from public.payout_requests r where r.status = 'paid' and r.partner_id is not null and r.paid_at::date between f and t),
    'uni_wait', (select jsonb_build_object('n', count(*), 'sum', round(coalesce(sum(c.amount),0),2)) from public.askuni_commissions c where lower(coalesce(c.status,'')) like 'zero%' and c.last_seen > now() - interval '3 days')) into out;
  return out;
end $$;
revoke all on function public.orb_earned(date, date) from public, anon; grant execute on function public.orb_earned(date, date) to authenticated;
