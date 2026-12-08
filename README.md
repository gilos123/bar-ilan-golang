# Gopher Quest

A visual browser game that teaches Go to complete beginners.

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
- Works on phones and laptops, and respects "reduce motion".

## Run it

You need **Go 1.22+**. Node is only needed if you change the front end.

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
| `levels.go` | `Level` type, output comparison, and the public level view (no solutions) |
| `levels_data.go` | The 10 levels: story, lesson, task, starter code, hint, expected output, solution |
| `*_test.go` | Go tests, including compiling every reference solution |
| `web/` | React 19 + Vite source for the front end |
| `web/src/components/` | `WorldMap`, `LevelScreen`, `CodeEditor`, `Gopher`, `Scenery`, `Confetti` |
| `web/src/themes.js` | Map position and scene look for each level |
| `static/` | Built front end (generated, committed, embedded) |
| `PRD.md` | Product plan: goals, scope, every screen and part of the system |
| `CLAUDE.md` | Standing instructions for AI coding agents working in this repo |

## API

`GET /api/levels` returns the levels without solutions, each with `expectedOutput`.

`POST /api/run` with `{"level": 1, "code": "package main ..."}` returns
`{"stage": "ok|check|compile|run", "output": "...", "error": "...", "passed": true, "expected": "..."}`.

## Safety

Player code runs as a normal process on the machine that hosts the server. To
keep that reasonable, only `fmt`, `strings`, `strconv`, `math`, `sort`,
`slices`, `maps`, `errors`, `unicode` and `unicode/utf8` can be imported, each
program gets 5 seconds and 64 KB of output, and at most 4 run at once. That is
fine for a classroom or local use. Put it in a container before exposing it on
the public internet.

## Tests

```sh
go test ./...          # full suite, compiles every level's solution (about 10 s)
go test -short ./...   # skips tests that compile Go programs
cd web && npm run build  # checks the front end compiles
```
