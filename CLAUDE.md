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
```

## Rules

1. **Rebuild and commit `static/` after every change in `web/`.** The Go binary embeds `static/`, so the game only changes when the build output is committed. Never edit files in `static/` by hand.
2. **Keep the docs current.** Update `README.md` and `PRD.md` in the same change whenever you add or change a level, screen, game rule, API field, command or limit. `PRD.md` has a "Last updated" date: bump it.
3. **Levels** live in `levels_data.go`. Every level needs story, lesson, task, starter, hint, expected output and a reference solution. Starter code must not pass and the solution must pass (`go test` checks both). Add the level's map position and scene in `web/src/themes.js`. Follow the rules in PRD section 7.
4. **Never send solutions to the browser.** `Solution` and `Expected` have `json:"-"`; the client only gets `expectedOutput` through `PublicLevel`.
5. **Do not widen the sandbox casually.** Adding a package to `allowedImports` in `runner.go` needs a reason in the PR and must not allow file system, network, process or `unsafe` access.
6. **Go back end uses the standard library only.** Front end uses React and plain CSS, no UI or CSS framework, no router, no state library, unless the person asks for one.
7. **Beginner-friendly text.** Lessons, hints, errors and Gofi's lines are short, kind and plain English. No jargon without a one-line explanation.
8. **Accessibility and mobile:** keep keyboard access, `aria-*` labels, `prefers-reduced-motion`, and a working layout at 390 px wide.
9. **Original art only.** Gofi and all scenery are drawn in SVG in this repo. Do not copy the official Go gopher artwork or other game assets.

## Before you finish

- `gofmt -l .` prints nothing, `go vet ./...` and `go test ./...` pass.
- If `web/` changed: `npm run build` succeeded and `static/` is committed.
- Play through at least one level in a browser (or headless) with no console errors.
- README.md, PRD.md and this file still describe the code.

## Git

- Work on a feature branch and open a pull request into `main`. Do not push to `main` directly.
- Commit messages: imperative summary line, short body explaining why.
