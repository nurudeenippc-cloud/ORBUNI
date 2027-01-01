-- 1 Jan 2027: one sentence about every university for the portal, the same words as on the public pages (live already; kept here to read).
alter table public.universities add column if not exists about text, add column if not exists founded text;
