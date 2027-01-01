-- Live in the database already; kept here to read. Who records a meeting, since when, and whether it starts by itself when the host comes in.
alter table public.meet_rooms add column if not exists rec_by uuid, add column if not exists rec_at timestamptz, add column if not exists rec_auto boolean not null default false;
