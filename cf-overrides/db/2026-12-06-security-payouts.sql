-- Applied to Supabase project ytsebzdykfeiiuxbdtvr on 2026-12-06 (supabase_migrations versions 20261206180709,
-- 20261206180731, 20261206182642). Kept here so every database change is in version control.
-- Full SQL of each migration: supabase_migrations.schema_migrations (name = the headings below).

-- revoke_internal_helpers_from_clients ---------------------------------------------------------------------
-- is_test_email answers "is this address archived/test?" and is only used inside other definer functions and
-- triggers; callable over the API it let anyone probe which emails belong to archived accounts.
revoke execute on function public.is_test_email(text) from public, anon, authenticated;
revoke execute on function public.wa_followup_failed() from public, anon, authenticated;

-- outbox_test_guard_definer --------------------------------------------------------------------------------
-- the email_outbox guard calls is_test_email, so it now runs with owner rights (works for any inserter).
create or replace function public.block_test_outbox() returns trigger language plpgsql security definer set search_path to 'public' as $function$
begin
  if public.is_test_email(new.to_email) then return null; end if;
  return new;
end $function$;
revoke execute on function public.block_test_outbox() from public, anon, authenticated;

-- payout_requests ------------------------------------------------------------------------------------------
-- Withdrawals: table public.payout_requests (select: own or finance; no client writes) and functions
--   payout_owed_rows(uuid)  internal: finance_transactions direction 'out', not paid/void, mine or my partner's,
--                           not already in an open request
--   payout_balance()        available, currency, items, finance flag, open request
--   request_payout(method, destination, note)   whole balance, one open request per person, notifies the owner
--   cancel_payout(id)       own pending only
--   decide_payout(id, approve, note)            finance only; nobody but the owner approves their own request
--   mark_payout_paid(id, ref)                   finance only; marks exactly the covered rows paid; notifies
--   payout_tell(...)        internal notification to the requester
-- Also: partner_payout_details (bank details) readable only by the partner and finance (was: any team member).
-- Paying with Whop: edge function payout-whop (cf-overrides/edge/payout-whop/index.ts, verify_jwt on, finance only,
-- request id as the Whop idempotence key).

-- payout_requests_no_whop_for_requesters (later the same day) ------------------------------------------------
-- Partners and the team never need a Whop account: request_payout now accepts only 'bank' or 'mobile';
-- team members must say where to send it (partners' saved payout details are used). ORBUNI pays them.

-- WhatsApp moved to a new number (evening of 2026-12-06) ----------------------------------------------------------
-- Meta disabled the old WhatsApp Business account behind +1 443 448 1577 (after rejecting image "poster" templates as
-- SCAM). New number +1 443 702 5942 in Twilio subaccount "ORBUNI WhatsApp 2" (one WhatsApp account per Twilio
-- account), new Meta business "My Orbuni Education". Edge-function secrets TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN /
-- TWILIO_WHATSAPP_FROM now point at the subaccount (set by the owner in the dashboard). The main account's settings
-- are backed up in Vault (twilio_main_sid, twilio_main_token) via public._vault_put (service_role only).
-- vault_put_service_only: public._vault_put(name, secret)
-- wa_templates_new_number_reset: copy in public.wa_templates_main_backup; all old templates 'retired'; 13 plain ones
--   rebuilt by wa-templates (cf-overrides/edge/wa-templates/index.ts) and submitted to Meta; cron job 9 re-enabled.
-- Website: the edge worker swaps the old number for the new one everywhere (cf-overrides/worker-wa-switch.js).
-- followup_blocked_ids: public.followup_blocked(profile ids, lead ids) -> archived / test ids (service_role only);
--   wa-followups skips them (it runs with the service role, which bypasses the "archived hidden" policies).
-- wa-followups (cf-overrides/edge/wa-followups): + one-time "newnumber" message (orbuni_new_number) to registered
--   students and WhatsApp contacts of the last 90 days; poster / payment-chasing paths removed; cron job 10 re-enabled
--   (it sends only Meta-approved templates, 07:00-19:00 UTC, max 40 per hourly run).
