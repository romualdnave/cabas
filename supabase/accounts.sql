-- =============================================================================
-- Cabas — user accounts
-- Run after schema.sql. Safe to run again.
--
-- Accounts are optional. A guest keeps working exactly as before, through
-- get_list / save_list / delete_list and the slug. A signed-in user also gets
-- a server-side index of their lists (`memberships`), so the lists follow them
-- from one device to another. Access to a list itself is unchanged: the slug
-- is still the only credential.
-- =============================================================================

-- Which account holds which list. Deleting the list or the account removes the
-- row, so the index never points at nothing.
create table if not exists public.memberships (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  slug       text        not null references public.lists (slug) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (user_id, slug)
);

create index if not exists memberships_slug_idx on public.memberships (slug);

-- Same rule as `lists`: RLS on and no policy, only the functions below get in.
alter table public.memberships enable row level security;

-- -----------------------------------------------------------------------------
-- The caller's lists, most recently modified first. Expired lists are hidden,
-- as in get_list.
-- -----------------------------------------------------------------------------
create or replace function public.my_lists()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(l.doc order by l.updated_at desc), '[]'::jsonb)
  from public.memberships m
  join public.lists l on l.slug = m.slug
  where m.user_id = auth.uid()
    and coalesce((l.doc->>'purgeAt')::bigint, 9223372036854775807)
        > (extract(epoch from now()) * 1000)::bigint;
$$;

-- -----------------------------------------------------------------------------
-- Opening a list while signed in adds it to the account. Idempotent.
-- -----------------------------------------------------------------------------
create or replace function public.join_list(p_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;

  insert into public.memberships (user_id, slug)
  select auth.uid(), slug from public.lists where slug = p_slug
  on conflict do nothing;
end;
$$;

-- -----------------------------------------------------------------------------
-- Leaving a list removes it from the account (the member entry in the
-- document is removed by the client, as for guests).
-- -----------------------------------------------------------------------------
create or replace function public.leave_list(p_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;

  delete from public.memberships where user_id = auth.uid() and slug = p_slug;
end;
$$;

-- -----------------------------------------------------------------------------
-- Attach a device's guest lists to the account. In each list, the guest's
-- member entry becomes the account's; if the account was already a member
-- (the same person joined both ways), the two entries are merged. Returns the
-- number of lists attached.
-- -----------------------------------------------------------------------------
create or replace function public.claim_lists(p_slugs text[], p_guest_id text, p_name text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid     text   := auth.uid()::text;
  v_now     bigint := (extract(epoch from now()) * 1000)::bigint;
  v_name    text   := left(btrim(coalesce(p_name, '')), 24);
  v_count   integer := 0;
  v_members jsonb;
  v_found   boolean;
  v_member  jsonb;
  r         record;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if v_name = '' then
    raise exception 'invalid name';
  end if;

  for r in
    select slug, doc from public.lists
    where slug = any (coalesce(p_slugs, '{}'))
      and coalesce((doc->>'purgeAt')::bigint, 9223372036854775807) > v_now
    for update
  loop
    v_members := '[]'::jsonb;
    v_found := false;

    for v_member in select value from jsonb_array_elements(coalesce(r.doc->'members', '[]'::jsonb)) loop
      if v_member->>'id' in (p_guest_id, v_uid) then
        if not v_found then
          v_members := v_members || jsonb_build_array(jsonb_build_object(
            'id', v_uid,
            'name', v_name,
            'joinedAt', coalesce(v_member->'joinedAt', to_jsonb(v_now))
          ));
          v_found := true;
        end if;
      else
        v_members := v_members || jsonb_build_array(v_member);
      end if;
    end loop;

    if not v_found then
      v_members := v_members || jsonb_build_array(jsonb_build_object(
        'id', v_uid, 'name', v_name, 'joinedAt', v_now));
    end if;

    update public.lists
    set doc = r.doc || jsonb_build_object(
          'members', v_members,
          'rev', coalesce((r.doc->>'rev')::bigint, 0) + 1,
          'updatedAt', v_now),
        updated_at = now()
    where slug = r.slug;

    insert into public.memberships (user_id, slug)
    values (auth.uid(), r.slug)
    on conflict do nothing;

    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

-- -----------------------------------------------------------------------------
-- Renaming oneself updates one's member entry in every list of the account.
-- -----------------------------------------------------------------------------
create or replace function public.rename_me(p_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid  text   := auth.uid()::text;
  v_now  bigint := (extract(epoch from now()) * 1000)::bigint;
  v_name text   := left(btrim(coalesce(p_name, '')), 24);
  r      record;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if v_name = '' then
    raise exception 'invalid name';
  end if;

  for r in
    select l.slug, l.doc
    from public.lists l
    join public.memberships m on m.slug = l.slug and m.user_id = auth.uid()
    for update of l
  loop
    update public.lists
    set doc = r.doc || jsonb_build_object(
          'members', (
            select coalesce(jsonb_agg(
              case when e->>'id' = v_uid then e || jsonb_build_object('name', v_name) else e end
              order by i), '[]'::jsonb)
            from jsonb_array_elements(coalesce(r.doc->'members', '[]'::jsonb)) with ordinality as t(e, i)
          ),
          'rev', coalesce((r.doc->>'rev')::bigint, 0) + 1,
          'updatedAt', v_now),
        updated_at = now()
    where slug = r.slug;
  end loop;
end;
$$;

-- Supabase grants execute on new functions to anon by default: these are for
-- signed-in users only.
revoke all on function public.my_lists()                         from public, anon;
revoke all on function public.join_list(text)                    from public, anon;
revoke all on function public.leave_list(text)                   from public, anon;
revoke all on function public.claim_lists(text[], text, text)    from public, anon;
revoke all on function public.rename_me(text)                    from public, anon;

grant execute on function public.my_lists()                      to authenticated;
grant execute on function public.join_list(text)                 to authenticated;
grant execute on function public.leave_list(text)                to authenticated;
grant execute on function public.claim_lists(text[], text, text) to authenticated;
grant execute on function public.rename_me(text)                 to authenticated;
