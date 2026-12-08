-- Gopher Quest leaderboard storage for Supabase.
-- Safe to run again on the live database: it keeps existing players.
--
-- All leaderboard rules (names, best scores, ranking) live in the Go server
-- (internal/leaderboard), hosted on Render. The database only stores rows.
-- The Go server reaches this table through Supabase's REST API with the
-- project's secret key, which acts as the service_role.
--
-- The table is closed to everyone else: row level security is on with no
-- policies, and the public roles (anon, authenticated) have no rights on it.
-- The browser never talks to the database directly.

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
grant select, insert, update, delete on table public.players to service_role;

-- Last line of defence if a bug in the server lets bad numbers through.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'players_sane') then
    alter table public.players add constraint players_sane check (
      char_length(name) between 1 and 20
      and levels between 0 and 100
      and stars between 0 and levels * 3
    ) not valid;
  end if;
end $$;

-- The older game called these functions straight from the browser. The Go
-- server replaced them, so they are removed.
drop function if exists public.get_leaderboard();
drop function if exists public.get_board(text);
drop function if exists public.submit_score(text, text, integer, integer);
drop function if exists public.leave_leaderboard(text);
