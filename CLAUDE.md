# CLAUDE.md

Standing instructions for AI coding agents (Claude and others) working in this repository.

## What this is

Gopher Quest: a visual browser game that teaches Go to beginners. A Go server
(standard library only) serves an embedded React front end and compiles and runs
player code. Read `README.md` for the layout and `PRD.md` for the product rules.

## Commands

```sh
go run .                 # start the game on :8080
go vet ./... && go test ./...   # all Go checks (about 10 s, compiles every level)
go test -short ./...     # fast checks, skips tests that compile Go programs
gofmt -l .               # must print nothing
cd web && npm install && npm run build   # rebuild the front end into ../static
cd web && npm run dev    # front-end dev server on :5173 (needs `go run .` on :8080)
scripts/build-pages.sh   # build the GitHub Pages site into dist-pages/ (browser runner)
psql -f supabase/schema.sql && psql -f supabase/test.sql   # leaderboard database checks (needs anon/authenticated roles, see README)
go generate ./cmd/gqwasm/symbols   # regenerate interpreter symbols after changing the allowlist
```

## Rules

1. **Rebuild and commit `static/` after every change in `web/`.** The Go binary embeds `static/`, so the game only changes when the build output is committed. Never edit files in `static/` by hand.
2. **Keep the docs current.** Update `README.md` and `PRD.md` in the same change whenever you add or change a level, screen, game rule, API field, command or limit. `PRD.md` has a "Last updated" date: bump it.
3. **Levels** live in `internal/game/levels_data.go`. Every level needs story, lesson, task, starter, hint, expected output and a reference solution. Starter code must not pass and the solution must pass (`go test` checks both). Add the level's map position and scene in `web/src/themes.js`. Follow the rules in PRD section 7.
4. **Never send solutions to the browser.** `Solution` and `Expected` have `json:"-"`; the client only gets `expectedOutput` through `PublicLevel`.
5. **Do not widen the sandbox casually.** Adding a package to `AllowedImports` in `internal/sandbox` needs a reason in the PR and must not allow file system, network, process or `unsafe` access. It must also work in the yaegi interpreter: update the `go:generate` line in `cmd/gqwasm/symbols/symbols.go`, regenerate, and keep `go test ./...` green.
6. **Two runners, one behaviour.** The server (`runner.go`, real compiler) and the browser (`cmd/gqwasm`, yaegi) must accept and reject the same programs and print the same output. Every level is tested through both.
7. **Go back end uses the standard library only** (yaegi is allowed only in `cmd/gqwasm`). The leaderboard uses Supabase through plain `fetch`, no Supabase client library. Front end uses React and plain CSS, no UI or CSS framework, no router, no state library, unless the person asks for one.
8. **Beginner-friendly text.** Lessons, hints, errors and Gofi's lines are short, kind and plain English. No jargon without a one-line explanation.
9. **Accessibility and mobile:** keep keyboard access, `aria-*` labels, `prefers-reduced-motion`, and a working layout at 390 px wide.
10. **Original art only.** Gofi and all scenery are drawn in SVG in this repo. Do not copy the official Go gopher artwork or other game assets.
11. **Leaderboard database:** `supabase/schema.sql` must stay safe to run again on a live database (`create or replace`, `if not exists`). Keep the `players` table closed (RLS on, no policies) and expose only the functions. Keep joining opt-in and send only nickname, stars and levels. `web/.env` holds only the public URL and publishable key, never a secret or `service_role` key.

## Before you finish

- `gofmt -l .` prints nothing, `go vet ./...` and `go test ./...` pass.
- If `web/` changed: `npm run build` succeeded and `static/` is committed.
- If `supabase/` changed: `supabase/test.sql` passes, and tell the person to run the new `schema.sql` in the Supabase SQL Editor.
- If `web/`, `cmd/` or levels changed: `scripts/build-pages.sh` succeeds. The live site at https://gilos123.github.io/bar-ilan-golang/ redeploys when the PR merges into `main`.
- Play through at least one level in a browser (or headless) with no console errors.
- README.md, PRD.md and this file still describe the code.

## Git

- Work on a feature branch and open a pull request into `main`. Do not push to `main` directly.
- Commit messages: imperative summary line, short body explaining why.
