# Gopher Quest

A visual browser game that teaches Go to complete beginners.

**Play online: https://gilos123.github.io/bar-ilan-golang/**

Gofi the gopher travels across a world map, from a burrow to a castle. Each of
the 10 stops is a level that teaches one idea, and the player clears it by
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

## Features

- **World map:** an illustrated SVG map with a winding trail. Levels unlock in order, finished levels show their stars, and Gofi walks to the next open level.
- **Level screen:** a themed scene for every level, an animated Gofi with a speech bubble (idle, thinking, happy, sad), a lesson card, the quest, and an optional hint.
- **Code editor:** Go syntax highlighting, line numbers, auto-indent, Tab support, Ctrl/Cmd+Enter to run, and the failing line highlighted on compile errors.
- **Feedback:** the player's output next to the goal, a plain-English note on the first line that differs, and compile and runtime errors reworded for beginners.
- **Rewards:** up to 3 stars per level (a hint costs one, three or more failed runs cost one), carrots as the running total, confetti and a win screen.
- **Progress** is saved in the browser (`localStorage`). No account needed.
- **Leaderboard (online version):** an opt-in top 20 by stars, stored in a Cloudflare D1 database. Players pick a nickname to join and can leave at any time; only the nickname, stars and levels cleared are sent.
- Works on phones and laptops, and respects "reduce motion".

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

## Leaderboard on Cloudflare

The leaderboard API is a [Cloudflare Worker](https://developers.cloudflare.com/workers/)
in `cloudflare/` with a [D1](https://developers.cloudflare.com/d1/) (SQLite)
database named `gopher-quest`. `.github/workflows/cloudflare.yml` tests it on
pull requests and, on every push to `main` that touches `cloudflare/`, uses the
database whose `database_id` is in `cloudflare/wrangler.jsonc` (made in the
Cloudflare dashboard; if the id is all zeros it finds or creates one named
`gopher-quest`), applies the migrations in
`cloudflare/migrations/` and deploys the Worker to
`https://gopher-quest-api.<your-subdomain>.workers.dev`. You can also run it by
hand from **Actions → Cloudflare API and database → Run workflow**.

One-time setup:

1. In Cloudflare, open **My Profile → API Tokens → Create Token**, use the
   **Edit Cloudflare Workers** template and add **Account → D1 → Edit**.
2. Copy your **Account ID** from the Workers & Pages page (opening that page
   once also creates your free `workers.dev` subdomain).
3. In GitHub, **Settings → Secrets and variables → Actions**, add the secrets
   `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

The Pages workflow uses the same secrets to look up the API address and builds
it into the game as `VITE_API_URL`. To use another address, set the repository
variable `GQ_API_URL`. Without either, the game builds without a leaderboard.
Only `https://gilos123.github.io` and `localhost` may call the API (change
`ALLOWED_ORIGINS` in `cloudflare/wrangler.jsonc`).

| Request | Does |
| --- | --- |
| `GET /leaderboard` | Top 20 `{name, stars, levels}`, most stars first |
| `POST /scores` `{player, name, stars, levels}` | Adds or updates a player, keeps their best numbers, returns `{ok, rank}` |
| `DELETE /scores/<player>` | Removes a player from the board |
| `GET /health` | `{ok: true}` |

`player` is a random id the browser makes once (`localStorage` key
`gopherquest.player`). Scores are on trust, since the game runs in the browser:
the API only checks that they are in range (at most 3 stars per level, names of
1 to 20 letters, digits, spaces, `.`, `_` or `-`).

Run it locally (Node 22+), with a local database:

```sh
cd cloudflare
npm install
npm test         # API tests against a throwaway local D1
npm run dev      # applies migrations locally, serves on http://localhost:8787
```

To try the leaderboard in the game, build the static site against it:
`VITE_API_URL=http://localhost:8787 scripts/build-pages.sh /`, then serve
`dist-pages/` on `localhost`.

To change the schema, add a new numbered file in `cloudflare/migrations/`.
Never edit a migration that has already been deployed.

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
| `internal/game/` | `Level` type, the 10 levels (`levels_data.go`), output comparison, public view without solutions |
| `internal/sandbox/` | Import allowlist and source checks, shared by the server and the browser runner |
| `cmd/gqwasm/` | Browser runner: yaegi interpreter compiled to WebAssembly (`symbols/` holds only the allowed packages) |
| `cmd/genlevels/` | Writes `levels.json` (no solutions) for the static site |
| `scripts/build-pages.sh` | Builds the GitHub Pages site into `dist-pages/` |
| `.github/workflows/pages.yml` | Tests on pull requests, deploys to GitHub Pages from `main` |
| `cloudflare/` | Leaderboard API: Worker (`src/index.js`), D1 migrations, tests, `wrangler.jsonc` |
| `.github/workflows/cloudflare.yml` | Tests the API on pull requests; creates the D1 database and deploys the Worker from `main` |
| `web/pages/gq-worker.js` | Web Worker that loads the WebAssembly runner (static site only) |
| `*_test.go` | Go tests, including compiling every reference solution |
| `web/` | React 19 + Vite source for the front end |
| `web/src/components/` | `WorldMap`, `LevelScreen`, `CodeEditor`, `Gopher`, `Scenery`, `Confetti`, `Leaderboard` |
| `web/src/leaderboard.js` | Calls the leaderboard API (only when built with `VITE_API_URL`) |
| `web/src/themes.js` | Map position and scene look for each level |
| `static/` | Built front end (generated, committed, embedded) |
| `PRD.md` | Product plan: goals, scope, every screen and part of the system |
| `CLAUDE.md` | Standing instructions for AI coding agents working in this repo |

## API

`GET /api/levels` returns the levels without solutions, each with `expectedOutput`.

`POST /api/run` with `{"level": 1, "code": "package main ..."}` returns
`{"stage": "ok|check|compile|run", "output": "...", "error": "...", "passed": true, "expected": "..."}`.

## Safety

Online, player code runs inside the player's own browser tab, in a Web Worker
that is stopped after 5 seconds, so it cannot touch the host at all.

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
cd cloudflare && npm test  # leaderboard API against a local D1 database
```
