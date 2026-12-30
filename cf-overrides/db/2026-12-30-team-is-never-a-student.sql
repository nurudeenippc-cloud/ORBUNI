-- Owner, 30 Dec 2026: "it is showing me a notification that Hafsat is a student while she is part of the team".
-- A team account that began as a test student still had an application. A new profile photo then moved that application and told everybody. A person on the team is never treated as a student again.
create or replace function public.is_team_person(p uuid) returns boolean language sql stable security definer set search_path to 'public' as $$ select exists (select 1 from profiles where id = p and role::text in ('staff','admin')) $$;
revoke all on function public.is_team_person(uuid) from public, anon;
grant execute on function public.is_team_person(uuid) to authenticated, service_role;
create or replace trigger documents_notify_milestone after insert or update of kind on public.documents for each row when (not public.is_team_person(new.profile_id)) execute function notify_doc_milestone();
create or replace trigger documents_notify_student after update of status on public.documents for each row when (not public.is_team_person(new.profile_id)) execute function notify_doc_to_student();
create or replace trigger trg_document_uploaded after insert on public.documents for each row when (not public.is_team_person(new.profile_id)) execute function on_document_uploaded();
create or replace trigger applications_notify_student after update of status on public.applications for each row when (not public.is_team_person(new.profile_id)) execute function notify_app_to_student();
create or replace trigger trg_application_change after insert or update on public.applications for each row when (not public.is_team_person(new.profile_id)) execute function on_application_change();
create or replace trigger trg_application_email after insert or update on public.applications for each row when (not public.is_team_person(new.profile_id)) execute function on_application_email();
create or replace trigger zz_stage_handoff after update of status on public.applications for each row when (not public.is_team_person(new.profile_id)) execute function on_stage_handoff();
create or replace function public.sync_applications_to_docs() returns trigger language plpgsql security definer set search_path to 'public' as $function$
declare v_student uuid; v_ready boolean; r record;
begin
  v_student := coalesce(new.profile_id, old.profile_id);
  if v_student is null or public.is_team_person(v_student) then return coalesce(new, old); end if;
  v_ready := student_docs_ready(v_student);
  for r in select id, status from applications where profile_id = v_student and status in ('submitted','in_review','docs_needed') loop
    if v_ready and r.status <> 'in_review' then
      update applications set status = 'in_review', updated_at = now() where id = r.id;
    elsif not v_ready and r.status = 'in_review' then
      update applications set status = 'docs_needed', updated_at = now() where id = r.id;
    end if;
  end loop;
  return coalesce(new, old);
end $function$;
