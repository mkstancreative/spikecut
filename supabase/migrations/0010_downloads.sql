-- SpikeCut · HD downloads: the worker fetches a creator's video in 1080p and keeps it in storage for 24 hours.
-- Apply in Supabase → SQL Editor, after 0009.

alter table public.jobs drop constraint if exists jobs_type_check;
alter table public.jobs add constraint jobs_type_check check (type in ('analyze', 'render', 'cartoonify', 'download'));

notify pgrst, 'reload schema';

-- Self-check: expect the constraint to mention 'download'.
select conname::text as name, pg_get_constraintdef(oid) as definition
from pg_constraint
where conname = 'jobs_type_check';
