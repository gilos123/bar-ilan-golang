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

  -- get_board marks only the asking player's row, even when names repeat.
  perform public.submit_score('gggggggg-7', 'Dana', 1, 1);
  assert (select string_agg(place || ':' || name || ':' || me, ',') from public.get_board('aaaaaaaa-1'))
         = '1:Gil:false,2:Dana:true,3:Dana:false', 'get_board places and me flag';
  assert (select count(*) from public.get_board(null) where me) = 0, 'no me row without a player';
  -- A player below the top 20 still sees their own row and place.
  for i in 1..20 loop
    perform public.submit_score('hhhhhhhh-' || i, 'Pro' || i, 60, 20);
  end loop;
  assert (select count(*) from public.get_board('gggggggg-7')) = 21, 'top 20 plus my row';
  assert (select place from public.get_board('gggggggg-7') where me) = 23, 'my place below the top 20';
  assert (select count(*) from public.get_board(null)) = 20, 'top 20 only';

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

-- On a tie, whoever reached the score first ranks higher (updated_at). The game
-- sends the same score every time it opens, and that must not move updated_at.
-- Checked as the superuser, because anon can't read the table.
reset role;
do $$
begin
  insert into public.players (id, name, stars, levels, updated_at)
  values ('ffffffff-6', 'Early', 2, 1, now() - interval '1 day');
  perform public.submit_score('ffffffff-6', 'Early', 2, 1);
  assert (select updated_at from public.players where id = 'ffffffff-6') < now() - interval '1 hour',
         'sending the same score again must not move updated_at';
  perform public.submit_score('ffffffff-6', 'Early', 3, 1);
  assert (select updated_at from public.players where id = 'ffffffff-6') > now() - interval '1 hour',
         'a better score moves updated_at';
end $$;

rollback;
\echo 'supabase tests passed'
