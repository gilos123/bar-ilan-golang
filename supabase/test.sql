-- Checks supabase/schema.sql on a plain Postgres (CI runs it in .github/workflows/pages.yml).
-- Run after schema.sql, as a superuser. Any failed check raises an error.
-- The leaderboard rules themselves are tested in Go (internal/leaderboard).
\set ON_ERROR_STOP on
begin;

-- The public roles can't touch the table.
set local role anon;
do $$
declare n integer;
begin
  begin select count(*) into n from public.players; raise exception 'anon can read players'; exception when insufficient_privilege then null; end;
  begin insert into public.players (id, name) values ('aaaaaaaa-1', 'X'); raise exception 'anon can add players'; exception when insufficient_privilege then null; end;
  begin update public.players set stars = 300; raise exception 'anon can update players'; exception when insufficient_privilege then null; end;
end $$;
reset role;

-- The old browser functions are gone.
do $$
begin
  assert not exists (select 1 from pg_proc p join pg_namespace s on s.oid = p.pronamespace
                     where s.nspname = 'public'
                       and p.proname in ('get_leaderboard', 'get_board', 'submit_score', 'leave_leaderboard')),
         'old leaderboard functions still exist';
  assert (select relrowsecurity from pg_class where oid = 'public.players'::regclass), 'row level security is off';
  assert not exists (select 1 from pg_policies where tablename = 'players'), 'players has policies';
end $$;

-- The Go server's role (service_role) can do its work.
set local role service_role;
do $$
begin
  insert into public.players (id, name, stars, levels) values ('aaaaaaaa-1', 'Dana', 6, 2);
  update public.players set stars = 9, levels = 3 where id = 'aaaaaaaa-1';
  assert (select stars from public.players where id = 'aaaaaaaa-1') = 9, 'service_role can update';
  begin
    insert into public.players (id, name, stars, levels) values ('bbbbbbbb-2', 'Cheat', 300, 1);
    raise exception 'impossible stars accepted';
  exception when check_violation then null;
  end;
  delete from public.players where id = 'aaaaaaaa-1';
end $$;

rollback;
\echo 'supabase tests passed'
