# Gopher Quest

A visual browser game that teaches Go to complete beginners.

**▶ Play now: https://gilos123.github.io/bar-ilan-golang/** (no sign-up, nothing to install)

Gofi the gopher travels across a world map. Each of the 75 stops is a level that
teaches one Go idea. You clear it by writing a real Go program that prints the
right output, built up in 3 to 6 small numbered steps. Your code is compiled and
run, and Gofi cheers, sulks or points at the broken line.

The journey has seven regions:

- **The Green Valley** (levels 1-10): from the burrow to the castle. The basics.
- **The Autumn Lands** (levels 11-22): south to Gopher Peak. Everyday Go.
- **The Starlight Coast** (levels 23-33): along the beach and out to the islands. The fun extras.
- **The Signal Citadel** (levels 34-46): across the sea to a fortress of the Gopher Guard. Security tools in Go: port lists, lab scope, a port sweep, banners, SQL injection, XSS, hash cracking, file magic bytes, and detectors for each. Every target is sample data inside the level, so nothing touches a real network.
- **The Robot Workshop** (levels 47-55): below the Citadel, home of Bolt the helper bot. AI security in Go: prompt injection and a prompt guard, hidden characters, keeping API keys out of prompts, an agent tool gate, checking model files, a token budget, spotting a leaked secret in disguise, and keeping each customer's documents apart. Bolt is a toy inside each program; no real AI model is called.
- **The Tool Library** (levels 56-63): the Go packages real security tools are built from. URLs and open redirects (`net/url`), binary protocol headers (`encoding/hex`, `encoding/binary`), API answers and a BOLA check (`encoding/json`), a JWT inspector (`encoding/base64`), cookie flags, log hunting (`regexp`), a concurrent inventory (`sync`) and stopping work cleanly (`context`). Every target is still sample data inside the level.
- **The Web Works** (levels 64-75): one level for each of the twelve classic web and API security projects. CORS and CSP checks, cookie prefixes and session fixation, a crawler that stays in scope, an OpenAPI diff, strict JWT checks, an OIDC discovery and key set check, a BOLA and BFLA test matrix, a GraphQL query guard, a protobuf decoder, a WebSocket frame reader, a TLS grader and a business logic regression suite. The lab servers are sample data inside each level.

## Contents

- [What you will learn](#what-you-will-learn)
- [Features](#features)
- [What's next](#whats-next)
- [Two ways to run it](#two-ways-to-run-it)
- [Quick start (local server)](#quick-start-local-server)
- [Project layout](#project-layout)
- [Development](#development)
- [Leaderboard (Go server on Render, Supabase database)](#leaderboard-go-server-on-render-supabase-database)
- [Server API](#server-api)
- [Safety](#safety)
- [More documents](#more-documents)

## What you will learn

| # | Place | Concept | # | Place | Concept |
| --- | --- | --- | --- | --- | --- |
| 1 | The Burrow | `fmt.Println` | 18 | Critter Choir | Interfaces |
| 2 | Packing Hut | Variables | 19 | Lantern Shop | Closures |
| 3 | Carrot Market | Arithmetic | 20 | Echo Cave | Recursion |
| 4 | Troll Bridge | `if` / `else` | 21 | Race Track | `sort.Slice` |
| 5 | Stepping Stones | `for` loops | 22 | Gopher Peak | Variadic functions |
| 6 | Owl Tower | Functions | 23 | Harbor Gate | `defer` |
| 7 | Berry Forest | Slices | 24 | Fish Market | `fmt.Printf` |
| 8 | Map Maker's Hill | Maps | 25 | Shell Beach | Runes |
| 9 | Gopherville | Structs and methods | 26 | Tide Pools | 2D slices |
| 10 | Gate of Errors | Errors | 27 | Lighthouse | `const` and `iota` |
| 11 | Weather Hill | `switch` | 28 | Bottle Bay | Type switch |
| 12 | Carrot Mine | `for` as a while loop | 29 | Shipyard | Struct embedding |
| 13 | Sign Workshop | `strings` package | 30 | Coral Reef | Wrapping errors (`%w`, `errors.Is`) |
| 14 | Scroll Library | `strconv.Atoi` | 31 | Treasure Island | Generics |
| 15 | Harvest Barn | Sorting map keys | 32 | Fishing Fleet | Goroutines and channels |
| 16 | Pebble Pond | Pointers | 33 | Starlight Port | Ranging over a channel |
| 17 | Wagon Workshop | Pointer receivers | | | |

**The Signal Citadel** (security, levels 34-46)

| # | Place | Concept | # | Place | Concept |
| --- | --- | --- | --- | --- | --- |
| 34 | Gate Ledger | parsing a port list | 41 | Login Hall | SQL injection |
| 35 | Scope Gate | `net/netip` | 42 | Citadel Gate | detector: request filter |
| 36 | Practice Range | port scan with goroutines and a channel | 43 | Hash Vault | `crypto/sha256` |
| 37 | Bell Tower | banner matching | 44 | Key Forge | password policy |
| 38 | The Watchtower | detector: map of maps | 45 | Byte Archive | `bytes.HasPrefix` |
| 39 | Shield Hall | security headers | 46 | Night Watch Keep | detector: brute-force logins |
| 40 | Echo Square | XSS | | | |

**The Robot Workshop** (AI security, levels 47-55)

| # | Place | Concept | # | Place | Concept |
| --- | --- | --- | --- | --- | --- |
| 47 | Reading Room | prompt injection | 51 | Tool Shed | agent tool allowlist |
| 48 | Guard Desk | detector: prompt risk score | 52 | Model Vault | model file hash check |
| 49 | Ink Room | hidden `unicode.Cf` characters | 53 | Power Meter | detector: token budget |
| 50 | Key Locker | API key scrubber | 54 | Bell Loft | detector: canary in disguise |
| | | | 55 | Tenant Wall | fix: filter by tenant |

**The Tool Library** (Go libraries for security tools, levels 56-63)

| # | Place | Concept | # | Place | Concept |
| --- | --- | --- | --- | --- | --- |
| 56 | Link Desk | `net/url`, open redirects | 60 | Cookie Pantry | cookie flags, `strings.Cut` |
| 57 | Byte Shelf | `encoding/hex`, `encoding/binary` | 61 | Log Archive | `regexp` |
| 58 | API Counter | `encoding/json`, BOLA | 62 | Crew Hall | `sync.WaitGroup`, `sync.Mutex` |
| 59 | Token Room | `encoding/base64`, JWT | 63 | Stop Gate | `context` cancelling |

**The Web Works** (web and API security projects, levels 64-75)

| # | Place | Concept | # | Place | Concept |
| --- | --- | --- | --- | --- | --- |
| 64 | Mirror Hall | CORS and CSP headers | 70 | Role Board | BOLA and BFLA test matrix |
| 65 | Bakery Stall | cookie prefixes, session fixation | 71 | Query Well | GraphQL depth guard |
| 66 | Spider Bridge | scoped crawler, `ResolveReference` | 72 | Wire Loom | protobuf, `binary.Uvarint` |
| 67 | Blueprint Room | OpenAPI diff | 73 | Chat Tower | WebSocket frames, bit masks |
| 68 | Token Gate | strict JWT claims | 74 | Lock Smithy | TLS grade |
| 69 | Signpost Tower | OIDC discovery, JWKS | 75 | Test Track | regression suite |

The full curriculum, with what each level asks the player to do, is in
[PRD.md section 7](PRD.md#7-curriculum).

## Features

- **World map.** An illustrated SVG map with a winding trail. Every level is open from the start, so players can jump to any topic. Finished levels show their stars, and Gofi walks to the suggested next level (the first one without stars).
- **Level screen.** A themed scene for every level, an animated Gofi with a speech bubble, a short lesson, the task, and an optional hint.
- **Code editor.** Go syntax highlighting, line numbers, auto-indent, Tab support, Ctrl/⌘+Enter to run, and the broken line marked on compile errors.
- **Friendly feedback.** Your output next to the goal, a plain-English note on the first line that differs, and compiler and runtime errors reworded for beginners, with tips for common crashes.
- **Rewards.** Up to 3 stars per level, carrots for every star, confetti and a win screen.
- **Saved progress.** Stars and code are kept in the browser (`localStorage`). No account needed. A progress code moves them to another device.
- **Leaderboard.** An opt-in top 20 by stars, run by a Go server with a Supabase database. Only a nickname, stars and levels cleared are shared.
- **Sound effects** made in code (Web Audio, no audio files), with a mute button that is remembered.
- **Loading bar** for the first visit online, so the first Run never looks frozen.
- **Link preview.** Sharing the URL shows a title, description and picture.
- **For everyone.** Works on phones (390 px and up) and laptops, with keyboard and screen reader labels, and respects "reduce motion".

## What's next

Finished all 75 levels? [docs/SECURITY-ROADMAP.md](docs/SECURITY-ROADMAP.md) is a
roadmap of 187 Go exercises for security tools in nine areas (Go tooling, network
basics, DNS and HTTP recon, web testing, passwords and crypto, packets and
forensics, secure code review and detection, AI and LLM security, Go libraries), each with a defender exercise,
all practised in a legal home lab or CTF. Area 8 comes with Track B: a
deliberately weak demo AI and ten Go tools that test it (`cmd/ailab`), which
only ever talk to 127.0.0.1. Area 9 ([docs/GO-LIBRARIES.md](docs/GO-LIBRARIES.md))
has a longer, step-by-step exercise for every Go package and library a
penetration tester uses: 24 standard library packages, 9 network libraries
and 18 web and API libraries, each against lab targets only. Its part D goes
deeper on web and API: three more exercises for each of the twelve web and API
projects at rising difficulty, plus seven library drills (99 exercises in area
9 in all). Levels 64-75 practise one of them per project.

New to penetration testing? Start with the reading lesson
[docs/GO-PENTEST-LESSON.md](docs/GO-PENTEST-LESSON.md). Written from online
sources (OWASP, PTES, NIST SP 800-115, Go docs), it covers permission and
scope, the phases of a test, why security tools are written in Go, and a
worked mini test you run on your own machine with
`go run ./cmd/pentestlesson demo` (lab app, port check, header and TLS
checks, a honeyport detector and a report, all on 127.0.0.1).

## Two ways to run it

The same React front end and the same levels work in two setups:

| | Online (GitHub Pages) | Local server (`go run .`) |
| --- | --- | --- |
| Player code runs | in the browser: the [yaegi](https://github.com/traefik/yaegi) Go interpreter, compiled to WebAssembly | on the server, with the real Go compiler |
| Needs | only a browser (the first visit downloads about 3 MB) | Go 1.24+ on the host |
| Best for | sharing a link, playing anywhere | classrooms, exact compiler messages |

Both runners accept and reject the same programs and print the same output.
Every level is tested through both.

## Quick start (local server)

You need **Go 1.24 or newer**. Node is only needed if you change the front end.

```sh
git clone https://github.com/gilos123/bar-ilan-golang.git
cd bar-ilan-golang
go run .
```

Open http://localhost:8080. To use another port, run `go run . -addr :9000` or
set the `PORT` environment variable.

The built front end is committed in `static/` and embedded into the Go binary,
so `go run .` and `go build` work without Node.

## Project layout

| Path | What it holds |
| --- | --- |
| `main.go` | HTTP server: `GET /api/levels`, `POST /api/run`, and the embedded `static/` files. Hosting settings come from environment variables |
| `api.go` | Leaderboard API (`/api/leaderboard`, `/api/score`, `/api/leave`), CORS for the Pages site, and a per-address rate limit |
| `internal/leaderboard/` | Leaderboard rules (names, best scores, ranking) and the Supabase store, which talks to Supabase's REST API with plain `net/http` |
| `Dockerfile`, `render.yaml` | The hosted Go server on Render: a small image with no Go toolchain, and the Render Blueprint |
| `runner.go` | Checks a player's program, then builds and runs it with time and output limits |
| `internal/game/` | The `Level` type, the level loader (`load.go`), output comparison, and the public view without solutions |
| `internal/game/levels/` | All 75 levels, one Markdown file each (`07-the-berry-basket.md`): story, lesson, steps, hint, starter, solution, expected output |
| `internal/sandbox/` | Import allowlist, the `func main` check, and beginner tips for crashes. Shared by both runners |
| `cmd/gqwasm/` | Browser runner: yaegi compiled to WebAssembly. `symbols/` holds only the allowed packages |
| `cmd/genlevels/` | Writes `levels.json` (no solutions) for the static site |
| `cmd/pentestlesson/`, `internal/pentestlesson/` | Worked examples for the Go pentest lesson, lab only: scope guard, TCP port check, header and TLS checks, honeyport detector, report writer, and a weak and fixed lab app on 127.0.0.1. Not part of the game server |
| `cmd/ailab/`, `internal/ailab/` | Track B AI security lab, lab/CTF only: a deliberately weak demo AI on 127.0.0.1 (B0) and ten tools that test it (B1-B10). Not part of the game server. See the roadmap, area 8 |
| `scripts/build-pages.sh` | Builds the GitHub Pages site into `dist-pages/` |
| `.github/workflows/pages.yml` | CI: format, vet, tests and the database script on every push and pull request. Deploys to Pages from `main` |
| `supabase/` | Leaderboard database: `schema.sql` (the closed `players` table) and `test.sql` |
| `web/` | React 19 + Vite source for the front end |
| `web/src/App.jsx` | Screens (title, map, level) and saved progress |
| `web/src/components/` | `WorldMap`, `LevelScreen`, `CodeEditor`, `Gopher`, `Scenery`, `Confetti`, `Leaderboard`, `Modal` (pop-up with focus trap), `ProgressTransfer`, `HudExtras` (sound toggle, Go loading badge) |
| `web/src/themes.js` | Map position and scene look for each level |
| `web/src/api.js` | Loads levels and runs code, on the server or in the browser |
| `web/src/wasmRunner.js` | Starts the browser runner worker, restarts it after a timeout or crash, reports download progress |
| `web/pages/gq-worker.js` | Web Worker that loads the WebAssembly runner (static site only) |
| `web/pages/sw.js` | Service worker for the static site: caches the game, levels and Go runner so return visits start at once and work offline. `build-pages.sh` fills in the file list and version |
| `.github/workflows/keep-awake.yml` | Pings the Render server every 10 minutes so the free plan never sleeps |
| `web/src/leaderboard.js` | Talks to the Go server's leaderboard API |
| `web/src/progressCode.js` | Turns progress into a code to move it to another device, and back |
| `web/src/editHistory.js` | Undo and redo history for the code editor |
| `web/src/sound.js`, `hooks.js` | Sound effects, small shared React hooks (sound, Go loading state, code text size) |
| `web/src/markdown.jsx`, `highlight.jsx` | Shows lessons, steps and hints (short rows, lists, code blocks), and colours Go code |
| `web/.env` | `VITE_API_URL`: the public address of the hosted Go server |
| `web/src/test/` | Front-end tests: editor undo, editor height and text size, lesson Markdown, pop-up focus, progress codes, map themes, leaderboard, and a title → map → level → win run with a fake server |
| `static/` | Built front end. Generated by `npm run build` and committed |
| `*_test.go` | Go tests, including every level's solution and starter through both runners |
| `docs/SECURITY-ROADMAP.md` | What's next after the game: Go exercises for security tools, lab-only |
| `docs/GO-PENTEST-LESSON.md` | Reading lesson: penetration testing with Go, from online sources, with a worked example (`cmd/pentestlesson`) |
| `docs/GO-LIBRARIES.md` | Roadmap area 9: a step-by-step exercise for each Go package and library used in security tools, lab-only |

## Development

### Commands

```sh
go run .                          # start the game on :8080
go vet ./... && go test ./...     # all Go checks (about 10 s, compiles every level)
go test -short ./...              # fast checks, skips tests that compile Go programs
gofmt -l .                        # must print nothing
scripts/build-pages.sh            # build the GitHub Pages site into dist-pages/
go run ./cmd/ailab serve          # Track B AI lab on 127.0.0.1:8090 (lab only), then e.g. go run ./cmd/ailab fuzz
go run ./cmd/pentestlesson demo   # the pentest lesson's worked example, all on 127.0.0.1
```

### Front end

```sh
cd web
npm install
npm run dev      # Vite dev server on http://localhost:5173, sends /api to :8080
npm run build    # production build into ../static
npm test         # front-end tests (Vitest in a fake browser, jsdom)
```

Keep `go run .` running in another terminal while you use `npm run dev`.
After any change in `web/`, run `npm run build` and commit the new `static/`
folder, because the Go binary serves whatever is committed there.

### The static site

`scripts/build-pages.sh` builds the front end with `VITE_RUNNER=wasm`, writes
`levels.json`, compiles `cmd/gqwasm` to `gq.wasm`, and copies the worker into
`dist-pages/`. By default it builds for the `/bar-ilan-golang/` path. Pass `/`
to build for a domain root. To try it locally, serve `dist-pages/` under
`/bar-ilan-golang/`.

The live site redeploys from `.github/workflows/pages.yml` on every push to
`main`. One-time repository setting: **Settings → Pages → Build and deployment
→ Source: GitHub Actions**.

### Adding a level

1. Copy a file in `internal/game/levels/` to `NN-your-title.md` and fill in
   the header and every section: story, lesson (short rows and an example
   code block), task (numbered steps), hint, starter (a `// Step N` comment
   per step), solution and expected output.
2. Add its map position and scene in `web/src/themes.js` (and new props in
   `Scenery.jsx` if it needs them).
3. Follow the level rules in [PRD.md section 7](PRD.md#7-curriculum). The
   tests check that the starter fails and the solution passes in both runners.
4. Rebuild the front end, and update this README and `PRD.md`.

### Changing the import allowlist

Players may import only `fmt`, `strings`, `strconv`, `math`, `sort`, `errors`,
`unicode`, `unicode/utf8`, for the security levels `bytes`, `crypto/sha256`
and `net/netip`, and for the library levels `context`, `encoding/base64`,
`encoding/binary`, `encoding/hex`, `encoding/json`, `net/url`, `regexp` and
`sync`. All of them work on values in memory only: `net/url` parses link text
and cannot connect. To add a package, change `AllowedImports` in
`internal/sandbox/sandbox.go`, update the `go:generate` line in
`cmd/gqwasm/symbols/symbols.go`, and run:

```sh
go generate ./cmd/gqwasm/symbols
go test ./...
```

Never add a package that reaches the file system, network, other processes or
`unsafe`.

## Leaderboard (Go server on Render, Supabase database)

The game stays on GitHub Pages. The leaderboard has three parts:

```
Browser (github.io)  ──fetch──▶  Go server on Render  ──REST + secret key──▶  Supabase Postgres
                                  (main.go, api.go,                            (players table,
                                   internal/leaderboard)                        closed to the public)
```

- **The Go server** holds every rule: names of 1 to 20 letters, digits, spaces, `.`, `_` or `-`, at most 3 stars per level, the best numbers are kept, and the order is most stars, then most levels, then who got there first.
- **Supabase** only stores rows. `supabase/schema.sql` creates the `players` table with row level security on and no policies, and gives the public roles no rights at all. Only the Go server can reach it, with the project's secret key.
- **The browser** never talks to the database. `web/.env` holds only the server's public address.

`player` is a random id the browser makes once and stores in `localStorage`.
Scores are on trust, because the game runs in the browser.

The local server (`go run .`) has the same API. Without `SUPABASE_URL` and
`SUPABASE_SECRET_KEY` it keeps the board in memory, so it is empty after a restart.

**Server settings** (environment variables):

| Variable | Meaning |
| --- | --- |
| `SUPABASE_URL` | `https://<project>.supabase.co` |
| `SUPABASE_SECRET_KEY` | A Supabase secret key (`sb_secret_…`). Only ever in the host's settings, never in git or chat |
| `ALLOWED_ORIGINS` | Comma-separated sites that may call the API from a browser, e.g. `https://gilos123.github.io` |
| `GQ_RUN=off` | Switch off `POST /api/run`. The hosted server has no Go toolchain and never runs players' code |
| `PORT` | Port to listen on (Render sets it) |

**Host it on Render (free plan, one time)**

1. Sign in at [render.com](https://render.com) with GitHub and allow it to read this repository.
2. Choose **New → Blueprint**, pick this repository, and Render reads `render.yaml`.
3. When it asks for `SUPABASE_SECRET_KEY`, paste a secret key from Supabase:
   **Project Settings → API Keys → Secret keys** (create one named `render`).
4. Press **Apply**. When the service is live, open `https://<name>.onrender.com/api/health`;
   it answers `{"status":"ok"}`. If the name differs from `gopher-quest-api`, put the
   address in `web/.env` as `VITE_API_URL`, rebuild and commit.

Render redeploys on every push to `main` that changes Go code or `static/`. The
free plan sleeps after 15 minutes without visits and takes up to a minute to
wake. The game pings the server when it opens, and the leaderboard pop-up says
when it is waking up.

**Change the database.** Edit `supabase/schema.sql` so it stays safe to run
again on a live database (`if not exists`, `drop ... if exists`), then run it
in the Supabase SQL Editor. Test it on a local Postgres first (CI does the
same, and also runs the Go leaderboard against a real PostgREST):

```sh
psql -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;"
psql -v ON_ERROR_STOP=1 -f supabase/schema.sql
psql -f supabase/test.sql
```

## Server API

The static site reads `levels.json` instead of `/api/levels`, and runs code in
the browser instead of `/api/run`. It uses only the leaderboard routes, on the
hosted server.

| Route | What it does |
| --- | --- |
| `GET /api/health` | `{"status":"ok"}`: Render's health check, and the game's wake-up ping |
| `GET /api/leaderboard?player=<id>` | Top 20 `[{place, name, stars, levels, me}]`. `me` marks the asking player's row, which is added when they are below the top 20. Player ids are never sent |
| `POST /api/score` | `{player, name, stars, levels}`: join or update, answers `{"rank": 3}` |
| `POST /api/leave` | `{player}`: leave the board |

Score and leave requests are limited to 30 a minute per address.

`GET /api/levels` returns every level without its solution, each with an
`expectedOutput` field.

`POST /api/run` takes `{"level": 1, "code": "package main ..."}` and returns:

```jsonc
{
  "stage": "ok | check | compile | run",
  "output": "what the program printed",
  "error": "a beginner-friendly error (left out when empty)",
  "timedOut": true,          // only present when the program ran too long
  "passed": true,
  "expected": "the goal output"
}
```

## Safety

**Online,** player code runs in the player's own browser tab, inside a Web
Worker that is stopped after 5 seconds. It cannot touch any server. If a
program stops the Go runtime itself (a channel deadlock or endless recursion),
the worker is restarted and the player gets a friendly tip.

**The hosted Go server on Render** never runs players' code (`GQ_RUN=off`, and
its image has no Go toolchain). It only answers the leaderboard routes.

**On the local server,** player code runs as a normal process on the host.
To keep that reasonable:

- Only the allowlisted packages can be imported (in both setups), and `cgo` is blocked.
- Source code is limited to 64 KB.
- Each program gets 30 seconds to build, 5 seconds to run, and 64 KB of output.
- Programs run in a temporary folder with no environment variables except `HOME`, and at most 4 build or run at once.
- Each program may use 2 CPU cores, and on Linux and macOS at most 1 GB of memory and 10 seconds of CPU time.

That is fine for a classroom or your own laptop, but it is not a real sandbox.
Before putting the server on the public internet, run it in a container or VM
with no network, CPU and memory limits, and a read-only file system.

**The Track B AI lab** (`cmd/ailab`) is a separate program, never part of
the game server or the Render image. It is weak on purpose, so it refuses to
listen on anything but 127.0.0.1 or ::1, and every tool refuses any other
target. Its model is a toy or your own Ollama on 127.0.0.1, and all its
secrets are fake.

## More documents

- [PRD.md](PRD.md): the product plan. Goals, every screen, game rules, curriculum and system design.
- [docs/SECURITY-ROADMAP.md](docs/SECURITY-ROADMAP.md): what to learn after the game, Go exercises for security tools in a legal lab.
- [docs/GO-PENTEST-LESSON.md](docs/GO-PENTEST-LESSON.md): a reading lesson on penetration testing with Go, with sources and a worked example.
- [CLAUDE.md](CLAUDE.md): standing rules for AI coding agents working in this repository.
- [LICENSE](LICENSE): Apache License 2.0.
