-- =============================================================================
-- Cabas — scheduled cleanups
-- Run in the SQL Editor, separately from schema.sql, after accounts.sql.
-- Safe to run again: cron.schedule replaces a job that has the same name.
--
-- If enabling pg_cron fails, turn the extension on from Database → Extensions
-- first, then replay this file. Keeping it separate stops a failure here from
-- rolling back the schema.
--
-- Worth knowing: `get_list` already hides expired lists, so the promise made
-- to the user holds even if the cleanup falls behind. This cron actually
-- removes the rows, which is the only way to keep that promise all the way.
-- =============================================================================

create extension if not exists pg_cron;

select cron.schedule(
  'purge-completed-lists',
  '0 3 * * *',
  $$
    delete from public.lists
    where (doc->>'purgeAt')::bigint < (extract(epoch from now()) * 1000)::bigint;
  $$
);

-- Lists nobody can find any more: not modified for 90 days and held by no
-- account. A guest's list index lives only on their device, so the database
-- cannot tell an abandoned guest list from a dormant one; inactivity is the
-- only signal. Lists held by an account are never removed this way.
select cron.schedule(
  'purge-inactive-guest-lists',
  '15 3 * * *',
  $$
    delete from public.lists l
    where l.updated_at < now() - interval '90 days'
      and not exists (select 1 from public.memberships m where m.slug = l.slug);
  $$
);

-- Sign-ups whose email was never confirmed within 24 hours. Until confirmed,
-- an account cannot sign in and holds no list.
select cron.schedule(
  'purge-unconfirmed-users',
  '30 3 * * *',
  $$
    delete from auth.users
    where email_confirmed_at is null
      and created_at < now() - interval '24 hours';
  $$
);
