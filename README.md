# Gopher Quest

A visual browser game that teaches Go to complete beginners.

**Play online: https://gilos123.github.io/bar-ilan-golang/**

Gofi the gopher travels across a world map, from a burrow through the green
valley to the castle, south through the Autumn Lands up to Gopher Peak, and on
along the Starlight Coast and its islands. Each of the 33 stops is a level that teaches one idea, and the player clears it by
writing real Go code that prints the right output. The server compiles and runs
that code, then Gofi cheers, sulks or points at the broken line.

| # | Place | Concept |
| --- | --- | --- |
| 1 | The Burrow | `fmt.Println` |
| 2 | Packing Hut | Variables |
| 3 | Carrot Market | Arithmetic |
| 4 | Troll Bridge | `if` / `else` |
| 5 | Stepping Stones | `for` loops |
| 6 | Owl Tower | Functions |
| 7 | Berry Forest | Slices |
| 8 | Map Maker's Hill | Maps |
| 9 | Gopherville | Structs and methods |
| 10 | Gate of Errors | Errors |
| 11 | Weather Hill | `switch` |
| 12 | Carrot Mine | `for` as a while loop |
| 13 | Sign Workshop | `strings` package |
| 14 | Scroll Library | `strconv.Atoi` |
| 15 | Harvest Barn | Sorting map keys |
| 16 | Pebble Pond | Pointers |
| 17 | Wagon Workshop | Pointer receivers |
| 18 | Critter Choir | Interfaces |
| 19 | Lantern Shop | Closures |
| 20 | Echo Cave | Recursion |
| 21 | Race Track | `sort.Slice` |
| 22 | Gopher Peak | Variadic functions |
| 23 | Harbor Gate | `defer` |
| 24 | Fish Market | `fmt.Printf` |
| 25 | Shell Beach | Runes |
| 26 | Tide Pools | 2D slices |
| 27 | Lighthouse | `const` and `iota` |
| 28 | Bottle Bay | Type switch |
| 29 | Shipyard | Struct embedding |
| 30 | Coral Reef | Wrapping errors (`%w`, `errors.Is`) |
| 31 | Treasure Island | Generics |
| 32 | Fishing Fleet | Goroutines and channels |
| 33 | Starlight Port | Ranging over a channel |

## Features

- **World map:** an illustrated SVG map with a winding trail. Levels unlock in order, finished levels show their stars, and Gofi walks to the next open level.
- **Level screen:** a themed scene for every level, an animated Gofi with a speech bubble (idle, thinking, happy, sad), a lesson card, the quest, and an optional hint.
- **Code editor:** Go syntax highlighting, line numbers, auto-indent, Tab support, Ctrl/Cmd+Enter to run, and the failing line highlighted on compile errors.
- **Feedback:** the player's output next to the goal, a plain-English note on the first line that differs, and compile and runtime errors reworded for beginners.
- **Rewards:** up to 3 stars per level (a hint costs one, three or more failed runs cost one), carrots as the running total, confetti and a win screen.
- **Progress** is saved in the browser (`localStorage`). No account needed.
- **Leaderboard (online version):** an opt-in top 20 by stars, stored in a Supabase (Postgres) database. Players pick a nickname to join and can leave at any time; only the nickname, stars and levels cleared are sent.
- **Sound effects** made in code (Web Audio, no audio files) with a 🔊/🔇 toggle that is remembered.
- **First-visit loading bar:** the online version shows how far the Go runner download has got, so the first Run never looks frozen.
- **Link preview:** sharing the URL shows a title, description and picture (`web/public/og-image.png`).
- Works on phones and laptops, and respects "reduce motion".

## What's next

Finished all 33 levels? [docs/SECURITY-ROADMAP.md](docs/SECURITY-ROADMAP.md) is a
five-stage roadmap of Go exercises for security tools (port scanner, DNS and HTTP
recon, hash cracking, packet reading), all practised in a legal home lab or CTF.

## Two ways to run it

| | Online (GitHub Pages) | Local server (`go run .`) |
| --- | --- | --- |
| Player code runs | in the browser, with the [yaegi](https://github.com/traefik/yaegi) Go interpreter compiled to WebAssembly | on the server, with the real Go compiler |
| Needs | a browser (first visit downloads about 3 MB) | Go installed on the host |
| Good for | sharing a link, playing anywhere | classrooms, exact compiler messages |

Both use the same levels, the same import allowlist and the same React front end.

## Play online

The site is built and deployed by `.github/workflows/pages.yml` on every push
to `main`. Pull requests run the tests and build, without deploying.

One-time setup in the repository: **Settings → Pages → Build and deployment →
Source: GitHub Actions**.

To build the static site yourself:

```sh
scripts/build-pages.sh            # writes dist-pages/ for the /bar-ilan-golang/ path
scripts/build-pages.sh /          # for a site served at the domain root
```

## Leaderboard on Supabase

The leaderboard is stored in a [Supabase](https://supabase.com) Postgres
database. The game talks to it straight from the browser through Supabase's
REST API, so there is no server and nothing to deploy.

`supabase/schema.sql` creates a `players` table that the public cannot read or
change directly, and three functions the game may call:

| Function | Does |
| --- | --- |
| `get_leaderboard()` | Top 20 `{name, stars, levels}`, most stars first |
| `submit_score(player, player_name, stars, levels)` | Adds or updates a player, keeps their best numbers, returns their rank |
| `leave_leaderboard(player)` | Removes a player from the board |

`player` is a random id the browser makes once (`localStorage` key
`gopherquest.player`). Scores are on trust, since the game runs in the browser:
the functions only check that they are in range (at most 3 stars per level,
names of 1 to 20 letters, digits, spaces, `.`, `_` or `-`).

One-time setup:

1. Sign up at [supabase.com](https://supabase.com) (GitHub login works) and create a project.
2. Open **SQL Editor → New query**, paste all of `supabase/schema.sql`, and press **Run**.
3. Open **Connect** (top of the project page) and copy the **Project URL** and the
   **publishable key** (`sb_publishable_…`, or the legacy `anon` key) into `web/.env`.
   Both are public by design. Never use a secret or `service_role` key here.
4. Rebuild: `cd web && npm run build`, commit, and merge. The Pages build reads `web/.env` too.

With `web/.env` empty, the game builds without a leaderboard. To change the
database, edit `supabase/schema.sql` so it can be run again on an existing
database (`create or replace`, `if not exists`), and run it in the SQL Editor.

Test the script on a local Postgres (CI does this on every push):

```sh
psql -c "create role anon nologin; create role authenticated nologin;"
psql -v ON_ERROR_STOP=1 -f supabase/schema.sql
psql -f supabase/test.sql
```

## Run it locally

You need **Go 1.24+**. Node is only needed if you change the front end.

```sh
go run .
```

Open http://localhost:8080. Use `-addr :9000` or the `PORT` environment variable for another port.

The built front end is committed in `static/` and embedded into the Go binary,
so `go run .` and `go build` work without Node.

## Develop the front end

```sh
cd web
npm install
npm run dev      # Vite dev server on http://localhost:5173, proxies /api to :8080
npm run build    # writes the production build into ../static
```

Run `go run .` in another terminal while using `npm run dev`. After any change
in `web/`, run `npm run build` and commit the updated `static/` folder.

## Project layout

| Path | What it does |
| --- | --- |
| `main.go` | HTTP server: `GET /api/levels`, `POST /api/run`, and the embedded `static/` files |
| `runner.go` | Checks imports, then builds and runs a player's program with time and output limits |
| `internal/game/` | `Level` type, the 33 levels (`levels_data.go`), output comparison, public view without solutions |
| `internal/sandbox/` | Import allowlist, the `func main` check and beginner tips for crashes, shared by the server and the browser runner |
| `cmd/gqwasm/` | Browser runner: yaegi interpreter compiled to WebAssembly (`symbols/` holds only the allowed packages) |
| `cmd/genlevels/` | Writes `levels.json` (no solutions) for the static site |
| `scripts/build-pages.sh` | Builds the GitHub Pages site into `dist-pages/` |
| `.github/workflows/pages.yml` | Tests (including the database script) on pull requests, deploys to GitHub Pages from `main` |
| `supabase/` | Leaderboard database: `schema.sql` (run once in Supabase) and `test.sql` |
| `web/pages/gq-worker.js` | Web Worker that loads the WebAssembly runner (static site only) |
| `*_test.go` | Go tests, including compiling every reference solution |
| `web/` | React 19 + Vite source for the front end |
| `web/src/components/` | `WorldMap`, `LevelScreen`, `CodeEditor`, `Gopher`, `Scenery`, `Confetti`, `Leaderboard`, `HudExtras` (sound toggle, Go loading badge) |
| `web/src/sound.js` | Sound effects (Web Audio) and the saved mute setting |
| `web/src/wasmRunner.js` | Starts the browser runner worker and reports its download progress |
| `web/src/leaderboard.js` | Calls the leaderboard database (only when `web/.env` has the Supabase URL and key) |
| `web/.env` | Public Supabase URL and publishable key for the leaderboard |
| `web/src/themes.js` | Map position and scene look for each level |
| `static/` | Built front end (generated, committed, embedded) |
| `PRD.md` | Product plan: goals, scope, every screen and part of the system |
| `CLAUDE.md` | Standing instructions for AI coding agents working in this repo |
| `docs/SECURITY-ROADMAP.md` | What's next after the game: Go exercises for security tools, lab-only |

## API

`GET /api/levels` returns the levels without solutions, each with `expectedOutput`.

`POST /api/run` with `{"level": 1, "code": "package main ..."}` returns
`{"stage": "ok|check|compile|run", "output": "...", "error": "...", "passed": true, "expected": "..."}`.

## Safety

Online, player code runs inside the player's own browser tab, in a Web Worker
that is stopped after 5 seconds, so it cannot touch the host at all. If a program
stops the Go runtime itself (a channel deadlock or endless recursion), the worker
is restarted and the player gets the same message and tip as on the server.

On the local server, player code runs as a normal process on the host. To
keep that reasonable, only `fmt`, `strings`, `strconv`, `math`, `sort`,
`errors`, `unicode` and `unicode/utf8` can be imported (in both versions), each
program gets 5 seconds and 64 KB of output, and at most 4 run at once. That is
fine for a classroom or local use. Put it in a container before exposing it on
the public internet.

## Tests

```sh
go test ./...          # full suite: every solution through the compiler and the interpreter
go test -short ./...   # skips tests that compile Go programs
cd web && npm run build  # checks the front end compiles
scripts/build-pages.sh   # checks the static site builds
psql -f supabase/test.sql  # leaderboard database, after loading schema.sql (see above)
```
