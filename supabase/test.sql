-- Checks supabase/schema.sql on a plain Postgres (CI runs it in .github/workflows/pages.yml).
-- Run after schema.sql, as a superuser. Any failed check raises an error.
\set ON_ERROR_STOP on
begin;
set local role anon;

do $$
declare r integer; n integer;
begin
  r := public.submit_score('aaaaaaaa-1', '  Dana  ', 6, 2);
  assert r = 1, 'Dana should be first';
  r := public.submit_score('bbbbbbbb-2', 'גיל', 9, 3);
  assert r = 1, 'Gil should be first';
  -- A lower score from an old tab keeps the best numbers but takes the new name.
  r := public.submit_score('bbbbbbbb-2', 'Gil', 3, 1);
  assert r = 1, 'Gil keeps first place';
  assert (select count(*) from public.get_leaderboard()) = 2, 'two players';
  assert (select string_agg(name || ':' || stars || ':' || levels, ',') from public.get_leaderboard())
         = 'Gil:9:3,Dana:6:2', 'leaderboard order and values';

  perform public.submit_score('cccccccc-3', 'Temp', 0, 0);
  perform public.leave_leaderboard('cccccccc-3');
  assert not exists (select 1 from public.get_leaderboard() where name = 'Temp'), 'Temp left';

  -- Bad input is refused.
  begin perform public.submit_score('x', 'A', 0, 0); raise exception 'short id accepted'; exception when invalid_parameter_value then null; end;
  begin perform public.submit_score('aaaaaaaa', '<script>', 0, 0); raise exception 'bad name accepted'; exception when invalid_parameter_value then null; end;
  begin perform public.submit_score('aaaaaaaa', repeat('A', 21), 0, 0); raise exception 'long name accepted'; exception when invalid_parameter_value then null; end;
  begin perform public.submit_score('aaaaaaaa', 'Ok', 7, 2); raise exception 'too many stars accepted'; exception when invalid_parameter_value then null; end;

  -- The table itself is closed to the public.
  begin select count(*) into n from public.players; raise exception 'anon can read players'; exception when insufficient_privilege then null; end;
  begin update public.players set stars = 300; raise exception 'anon can update players'; exception when insufficient_privilege then null; end;
end $$;

rollback;
\echo 'supabase tests passed'
