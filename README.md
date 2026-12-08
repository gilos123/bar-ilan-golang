# Gopher Quest

A small browser game that teaches Go to complete beginners. Gofi the gopher
travels through 10 levels, and each one introduces a single idea: printing,
variables, arithmetic, `if`/`else`, `for` loops, functions, slices, maps,
structs with methods, and errors.

Players write real Go in the browser. The server compiles and runs the code
with your local Go toolchain and checks the output against the level's goal.

## Run it

You need Go 1.22 or newer.

```sh
go run .
```

Then open http://localhost:8080. Use `-addr :9000` (or the `PORT` environment
variable) to pick another port. Progress is saved in the browser.

## How it works

| File | What it does |
| --- | --- |
| `main.go` | HTTP server, `/api/levels` and `/api/run`, serves the embedded `static/` folder |
| `runner.go` | Checks imports, builds and runs a player's program with time and output limits |
| `levels.go`, `levels_data.go` | Level type and the 10 levels (story, lesson, task, starter code, hint, expected output) |
| `static/` | Front end: `index.html`, `style.css`, `app.js`, `gopher.svg` (no build step) |

## Safety

Player code runs as a normal process on the machine hosting the server. To keep
that reasonable, only a small set of standard packages may be imported (`fmt`,
`strings`, `strconv`, `math`, `sort`, `slices`, `maps`, `errors`, `unicode`,
`unicode/utf8`), each program gets 5 seconds and 64 KB of output, and at most 4
programs run at once. That is fine for a classroom or running it locally. Put it
in a container before exposing it on the public internet.

## Tests

```sh
go test ./...        # full suite, compiles every level's reference solution
go test -short ./... # skips the tests that compile Go programs
```
