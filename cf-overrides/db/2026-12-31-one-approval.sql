-- Owner, 31 Dec 2026: "It's only 1 person that has to approve it, please." One yes from finance pays. Nobody approves their own payment (unchanged).
-- The number lives only here: change it to 2 to go back.
create or replace function public.payout_approval_need() returns int language sql immutable set search_path to 'public' as $$ select 1 $$;
grant execute on function public.payout_approval_need() to authenticated, service_role;
do $m$
declare f text; r record; pairs text[];
begin
  for r in select * from (values
    ('payout_balance', array['''approvals_needed'', 2,', '''approvals_needed'', public.payout_approval_need(),']),
    ('payout_request_guard', array['if n < 2 then raise exception ''Two different people in finance must approve this withdrawal (% of 2 so far).'', n;', 'if n < public.payout_approval_need() then raise exception ''Somebody in finance must approve this withdrawal first.'';',
       'or n < 2)', 'or n < public.payout_approval_need())', 'or n < 2 or', 'or n < public.payout_approval_need() or', 'raise exception ''Two approvals are needed before paying (% of 2 so far).'', n;', 'raise exception ''Somebody in finance must approve this withdrawal first.'';']),
    ('decide_payout', array['so two other people in finance must approve it.', 'so somebody else in finance must approve it.', 'You already approved this. A different person in finance must give the second approval.', 'You already approved this.', 'if v_n >= 2 then', 'if v_n >= public.payout_approval_need() then']),
    ('mark_payout_paid', array['public.payout_approval_count(p_id) < 2 then raise exception ''Two different people in finance must approve this withdrawal first.''', 'public.payout_approval_count(p_id) < public.payout_approval_need() then raise exception ''Somebody in finance must approve this withdrawal first.''']),
    ('payout_whop_claim', array['or n<2 then raise exception ''Two different people in finance must approve this withdrawal first (% of 2 so far).'', n;', 'or n<public.payout_approval_need() then raise exception ''Somebody in finance must approve this withdrawal first.'';']),
    ('university_paid', array['Two people approve, then it goes', 'Approve it, then it goes']),
    ('payout_person', array[' select first_name into nm from profiles where id=p_person;', ' if payout_approval_count(v_req)>=payout_approval_need() then update payout_requests set status=''approved'',decided_by=u,decided_at=now() where id=v_req; return v_req; end if;' || chr(10) || ' select first_name into nm from profiles where id=p_person;'])
  ) v(n, p) loop
    select pg_get_functiondef(x.oid) into f from pg_proc x join pg_namespace s on s.oid = x.pronamespace where s.nspname = 'public' and x.proname = r.n;
    pairs := r.p;
    for i in 1..array_length(pairs, 1) / 2 loop
      if position(pairs[2*i-1] in f) = 0 then raise exception '% : text % not found', r.n, i; end if;
      f := replace(f, pairs[2*i-1], pairs[2*i]);
    end loop;
    execute f;
  end loop;
end $m$;
update public.payout_requests r set status = 'approved', decided_at = now(), decided_by = (select approver_id from public.payout_approvals a where a.request_id = r.id order by approved_at limit 1) where status = 'pending' and public.payout_approval_count(r.id) >= public.payout_approval_need();
