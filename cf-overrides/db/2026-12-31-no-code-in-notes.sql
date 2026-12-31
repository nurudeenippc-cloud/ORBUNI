-- 31 Dec 2026: a 520 error page (HTML) was saved as a note on a lead. An error page can never be stored in a note or an alert again.
create or replace function private.plain_note() returns trigger language plpgsql set search_path to '' as $f$
begin
  if new.body ~* '<!doctype|<html' then
    new.body := rtrim(regexp_replace(new.body, '<(!doctype|html).*$', '', 'is')) || ' did not go through, the connection dropped for a moment.';
  end if;
  return new;
end $f$;
create or replace trigger plain_note before insert or update of body on public.lead_events for each row execute function private.plain_note();
create or replace trigger plain_note before insert or update of body on public.notifications for each row execute function private.plain_note();
