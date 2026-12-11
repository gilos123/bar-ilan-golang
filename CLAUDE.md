# CLAUDE.md

Standing instructions for AI coding agents (Claude and others) working in this
repository. Read this first, then `README.md` for the layout and `PRD.md` for
the product rules.

## What this is

Gopher Quest: a visual browser game that teaches Go to beginners, live at
https://gilos123.github.io/bar-ilan-golang/.

- A Go server (standard library only) serves an embedded React front end and compiles and runs player code with the real Go compiler.
- The GitHub Pages build runs player code in the browser instead, with the yaegi interpreter compiled to WebAssembly (`cmd/gqwasm`).
- An opt-in leaderboard is served by the same Go server, hosted on Render (`render.yaml`), which stores players in Supabase Postgres. The browser never talks to the database.
- Levels 34-46 (the Signal Citadel) teach security tools from `docs/SECURITY-ROADMAP.md`. Their targets (lab server, database table, logs, files) are sample data inside each program, because neither runner allows network or file access. Keep it that way, and pair each attack level with a detector or a fix.
- Levels 47-55 (the Robot Workshop) teach AI security from area 8 of the roadmap. Bolt, the AI helper, is a toy function in each program; never call a real model from a level.
- Levels 56-63 (the Tool Library) teach one Go package each from area 9 (`docs/GO-LIBRARIES.md`), with sample data only. Every network or web exercise in area 9 must call the scope guard and fail closed outside 127.0.0.1, ::1 and the lab ranges; no credential lists or uncapped request loops.
- Levels 64-75 (the Web Works) give each web and API project of area 9 (part D, 9.57-9.99) one level. Same rules: sample data only, each level a checker, guard or fix.
- `docs/GO-PENTEST-LESSON.md` is a reading lesson on penetration testing with Go, with sources and a "what was checked" list; its code is `cmd/pentestlesson` and `internal/pentestlesson`. Keep the scope guard (127.0.0.0/8, ::1 and private `-lab` ranges only, no host names) before every connection, the 100-port cap and the weak vs fixed lab app, and keep the code excerpts in the lesson in step with the code. Never wire it into the game server.
- `cmd/ailab` and `internal/ailab` are the Track B AI lab (roadmap area 8): a deliberately weak demo AI and ten tools. Lab/CTF only: keep the 127.0.0.1/::1 scope guard (`CheckTarget`, `CheckListenAddr`) in every tool, no third-party model or service (toy model or the user's own Ollama on 127.0.0.1), fake secrets only, and an open vs guarded result for every tool. Never wire it into the game server.

## Commands

```sh
go run .                               # start the game on :8080 (leaderboard in memory unless SUPABASE_URL and SUPABASE_SECRET_KEY are set)
go vet ./... && go test ./...          # all Go checks (about 10 s, compiles every level)
go test -short ./...                   # fast checks, skips tests that compile Go programs
gofmt -l .                             # must print nothing
cd web && npm install && npm run build # rebuild the front end into ../static
cd web && npm run dev                  # front-end dev server on :5173 (needs `go run .` on :8080)
cd web && npm test                     # front-end tests (Vitest + jsdom, in web/src/test/)
scripts/build-pages.sh                 # build the GitHub Pages site into dist-pages/
go run ./cmd/ailab serve               # Track B AI lab on 127.0.0.1:8090; tools: go run ./cmd/ailab <tool>
go run ./cmd/pentestlesson demo        # pentest lesson worked example, all on 127.0.0.1
go generate ./cmd/gqwasm/symbols       # regenerate interpreter symbols after changing the allowlist
psql -f supabase/schema.sql && psql -f supabase/test.sql   # database checks (needs anon/authenticated/service_role roles, see README)
```

## Rules

### Build and docs

1. **Rebuild and commit `static/` after every change in `web/`.** The Go binary embeds `static/`, so the game only changes when the build output is committed. Never edit files in `static/` by hand.
2. **Keep the docs current.** When you add or change a level, screen, game rule, API field, command or limit, update `README.md` and `PRD.md` in the same change, and bump the "Last updated" line at the top of `PRD.md`.

### Levels and runners

3. **Levels** live in `internal/game/levels/`, one Markdown file per level (`NN-title.md`). Every level needs a story, lesson, task, starter, hint, expected output and reference solution. Keep them readable: lessons in short rows with a code example, tasks as numbered steps with matching `// Step N` comments in the starter (`go test` checks this). The starter must not pass and the solution must pass (`go test` checks both). Add the map position and scene in `web/src/themes.js`. Follow the level rules in PRD section 7.
4. **Never send solutions to the browser.** `Solution` and `Expected` have `json:"-"`. The client only gets `expectedOutput` through `PublicLevel`.
5. **Two runners, one behaviour.** The server (`runner.go`, real compiler) and the browser (`cmd/gqwasm`, yaegi) must accept and reject the same programs and print the same output. Every level is tested through both. See PRD section 8.2 for the known differences and how they are smoothed over.
6. **Do not widen the sandbox casually.** Adding a package to `AllowedImports` in `internal/sandbox` needs a reason in the PR and must not allow file system, network, process or `unsafe` access. It must also work in yaegi: update the `go:generate` line in `cmd/gqwasm/symbols/symbols.go`, regenerate, and keep `go test ./...` green.

### Stack

7. **Go back end: standard library only.** yaegi is allowed only in `cmd/gqwasm`.
8. **Front end: React and plain CSS.** No UI or CSS framework, no router, no state library, unless the person asks for one.
9. **Leaderboard: Go only.** The rules live in `internal/leaderboard`; the browser calls the Go server with plain `fetch`, and the server calls Supabase's REST API with `net/http`. No Supabase client library, and no logic in SQL functions.

### Players

10. **Beginner-friendly text.** Lessons, hints, errors and Gofi's lines are short, kind and plain English. No jargon without a one-line explanation.
11. **Accessibility and mobile.** Keep keyboard access, `aria-*` labels, `prefers-reduced-motion`, and a working layout at 390 px wide.
12. **Original art only.** Gofi and all scenery are drawn in SVG in this repo. Do not copy the official Go gopher artwork or other game assets.

### Leaderboard database

13. `supabase/schema.sql` must stay safe to run again on a live database (`create or replace`, `if not exists`).
14. Keep the `players` table closed: row level security on, no policies, no rights for `anon` or `authenticated`. Only the Go server reaches it, with the secret key.
15. Joining stays opt-in, and the game sends only nickname, stars and levels.
16. `web/.env` holds only the Go server's public address (`VITE_API_URL`). The Supabase secret key lives only in Render's environment (`SUPABASE_SECRET_KEY`), never in git or chat.

## Before you finish

- [ ] `gofmt -l .` prints nothing, and `go vet ./...` and `go test ./...` pass.
- [ ] If `web/` changed: `npm test` passes, `npm run build` succeeded and `static/` is committed. New front-end behaviour gets a test in `web/src/test/`.
- [ ] If `web/`, `cmd/` or levels changed: `scripts/build-pages.sh` succeeds.
- [ ] If `supabase/` changed: `supabase/test.sql` passes, and tell the person to run the new `schema.sql` in the Supabase SQL Editor.
- [ ] Play through at least one level in a browser (or headless) with no console errors.
- [ ] `README.md`, `PRD.md` and this file still describe the code.

## Git

- Work on a feature branch and open a pull request into `main`. Never push to `main` directly.
- Commit messages: an imperative summary line, then a short body explaining why.
- The live site redeploys when a pull request is merged into `main`.
