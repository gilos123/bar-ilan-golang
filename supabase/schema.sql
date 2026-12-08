-- Gopher Quest leaderboard for Supabase.
-- Paste this whole file into Supabase: SQL Editor -> New query -> Run.
-- Safe to run again: it replaces the functions and keeps existing players.
--
-- The game calls these functions with the public (publishable) key:
--   get_board(player)                               top 20 {place, name, stars, levels, me},
--                                                   plus the player's own row if lower down
--   get_leaderboard()                               top 20 {name, stars, levels} (older game versions)
--   submit_score(player, player_name, stars, levels) add or update, returns rank
--   leave_leaderboard(player)                       remove a player
-- The players table itself is closed to the public (row level security on,
-- no policies), so nobody can read player ids or edit other rows directly.

create table if not exists public.players (
  id         text primary key,
  name       text not null,
  stars      integer not null default 0,
  levels     integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists players_rank on public.players (stars desc, levels desc, updated_at asc);

alter table public.players enable row level security;
revoke all on table public.players from anon, authenticated;

create or replace function public.get_leaderboard()
returns table (name text, stars integer, levels integer)
language sql
stable
security definer
set search_path = ''
as $$
  select p.name, p.stars, p.levels
  from public.players p
  order by p.stars desc, p.levels desc, p.updated_at asc
  limit 20;
$$;

-- The top 20, plus the asking player's own row when they are lower down.
-- `me` marks the player's own row, so two players with the same nickname
-- can't be mixed up. Player ids are never returned.
create or replace function public.get_board(player text default null)
returns table (place integer, name text, stars integer, levels integer, me boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with ranked as (
    select (row_number() over (order by p.stars desc, p.levels desc, p.updated_at asc))::integer as place,
           p.name, p.stars, p.levels, coalesce(p.id = player, false) as me
    from public.players p
  )
  select r.place, r.name, r.stars, r.levels, r.me
  from ranked r
  where r.place <= 20 or r.me
  order by r.place;
$$;

create or replace function public.submit_score(player text, player_name text, stars integer, levels integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  clean text := regexp_replace(btrim(coalesce(player_name, '')), '\s+', ' ', 'g');
  my_rank integer;
begin
  if player is null or player !~ '^[A-Za-z0-9-]{8,64}$' then
    raise exception 'player id is missing or invalid' using errcode = '22023';
  end if;
  if char_length(clean) < 1 or char_length(clean) > 20 or clean !~ '^[[:alnum:] ._-]+$' then
    raise exception 'name must be 1 to 20 letters, digits, spaces, dots, dashes or underscores' using errcode = '22023';
  end if;
  if levels is null or levels < 0 or levels > 100 then
    raise exception 'levels is out of range' using errcode = '22023';
  end if;
  if stars is null or stars < 0 or stars > levels * 3 then
    raise exception 'stars is out of range' using errcode = '22023';
  end if;

  -- Keep the best numbers seen, so an old browser tab can't lower a score.
  -- updated_at breaks ties (whoever got there first ranks higher), so it only
  -- moves when the score really goes up. The game sends the score every time
  -- it opens, and that alone must not push a player down the list.
  insert into public.players as p (id, name, stars, levels, updated_at)
  values (player, clean, stars, levels, clock_timestamp())
  on conflict (id) do update set
    name = excluded.name,
    stars = greatest(p.stars, excluded.stars),
    levels = greatest(p.levels, excluded.levels),
    updated_at = case
      when excluded.stars > p.stars or excluded.levels > p.levels then excluded.updated_at
      else p.updated_at
    end;

  select 1 + count(*) into my_rank
  from public.players o, public.players me
  where me.id = player
    and (o.stars > me.stars or (o.stars = me.stars and o.levels > me.levels));
  return my_rank;
end;
$$;

create or replace function public.leave_leaderboard(player text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  delete from public.players where id = player;
  select true;
$$;

revoke all on function public.get_leaderboard() from public;
revoke all on function public.get_board(text) from public;
revoke all on function public.submit_score(text, text, integer, integer) from public;
revoke all on function public.leave_leaderboard(text) from public;
grant execute on function public.get_leaderboard() to anon, authenticated;
grant execute on function public.get_board(text) to anon, authenticated;
grant execute on function public.submit_score(text, text, integer, integer) to anon, authenticated;
grant execute on function public.leave_leaderboard(text) to anon, authenticated;
