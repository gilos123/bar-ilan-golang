# Gopher Quest: Product Requirements

_Last updated: 2026-12-08 (Cloudflare leaderboard). Keep this file in sync with the code: when a screen, level, rule or API changes, update the matching section here in the same change._

## 1. Summary

Gopher Quest is a visual browser game that teaches the basics of Go to people who
have never programmed in Go, and possibly never programmed at all. The player
guides Gofi the gopher across a world map. Each stop is a level that teaches one
concept and is cleared by writing a real Go program whose output matches the goal.

## 2. Goals and non-goals

**Goals**
- A beginner can finish all 10 levels in about an hour and come away able to read and write small Go programs.
- Learning feels like a game: a map to travel, a character who reacts, stars and carrots to collect.
- Players write and run real Go, not multiple choice or drag and drop.
- Zero setup for players: open https://gilos123.github.io/bar-ilan-golang/ and play. Zero setup for hosts beyond `go run .`.

**Non-goals (for now)**
- User accounts and server-side progress. (An opt-in leaderboard exists, see 5.5.)
- Cheat-proof scores: the game runs in the browser, so leaderboard scores are on trust.
- Advanced Go (goroutines, channels, generics, packages, modules, testing).
- A full IDE: no autocomplete, no multi-file programs.
- Hardened public hosting. The runner is fit for local and classroom use (see section 8).

## 3. Audience

- Students in an intro course (for example at Bar-Ilan University) meeting Go for the first time.
- Self-learners who want a friendly first step before the official Go Tour.
- Teachers who want a classroom activity that runs on one laptop or a lab server.

## 4. Player journey

1. **Title screen:** Gofi bounces, a one-line pitch, a "Start the quest" button. Returning players see "Continue (n/10)" and a "Start over" link.
2. **World map:** the player sees the whole journey. The next open level pulses, finished levels show stars, later levels are locked. Gofi walks along the trail to the newest open level.
3. **Level:** read the story and lesson, write code, press Run, read Gofi's reaction and the output, fix, and win.
4. **Win:** confetti, 1 to 3 stars, carrots added, "Next level" or "Stay here".
5. **Finish:** after level 10, a "Quest complete" screen sends the player back to the map to replay for 3 stars.

## 5. Screens and components

### 5.1 Title screen (`App.jsx`)
- Animated happy Gofi, game title, short description.
- Primary button: start or continue. Secondary: start over (asks for confirmation, clears stars and saved code).

### 5.2 World map (`WorldMap.jsx`, `themes.js`)
- Illustrated SVG (1000 x 640 viewBox): sky, clouds, mountains, a river, forest, village, owl tower, castle.
- A smooth trail through the 10 level nodes. Finished stretches are painted gold.
- Node states: **locked** (grey with a padlock, not clickable), **open** (white with a pulsing ring), **done** (gold with 1 to 3 stars).
- Gofi stands on the newest open level and animates a walk there after the player clears a level.
- Side card for the hovered or current level: place name, title, concept, story, stars, Play button.
- Header: logo (back to title), progress bar, carrot count, and a 🏆 Leaderboard button when the build has a leaderboard API (text hidden under 640 px, still labelled).
- Keyboard: open nodes are focusable and start with Enter or Space.

### 5.3 Level screen (`LevelScreen.jsx`)
- **HUD:** back to map, place and level number, title, stars still available, carrots.
- **Scene:** themed backdrop per level (`Scenery.jsx`), Gofi, and a speech bubble that tells the story and then reacts to each run.
- **Learn card:** the concept chip and lesson text, with Go snippets in code font.
- **Quest card:** the task and a hint button. A hint costs one star.
- **Editor (`CodeEditor.jsx`):** syntax highlighting, line numbers, auto-indent after `{`, Tab inserts a tab, `}` outdents, Ctrl/Cmd+Enter runs, Reset restores the starter code. The line from a compile error is marked in the gutter.
- **Console:** "Your output" next to "Goal". Border colour shows pass, wrong output, or error.
- **Win modal:** happy Gofi, animated stars, confetti, next level or back to map.

### 5.4 Gofi (`Gopher.jsx`)
| Mood | When | Look |
| --- | --- | --- |
| idle | reading, after a hint | gentle bob, blinking |
| thinking | while code runs | eyes up, swaying, thinking dots |
| happy | level passed, walking on the map | closed happy eyes, open smile, arms up, hopping |
| sad | wrong output or error | brows, tear, slumped, screen shake |

### 5.5 Leaderboard (`Leaderboard.jsx`, `leaderboard.js`)
- A pop-up from the map header. Shows the top 20 players: rank, nickname, stars, levels cleared. The player's own row is outlined.
- Opt-in: the player types a nickname (1 to 20 letters, digits, spaces, `.`, `_`, `-`) and presses Join. The note says only the nickname, stars and levels are shared and asks for no real names.
- After joining, the score is sent whenever stars or levels change. The server keeps the best numbers seen.
- The player can rename (Save) or remove themselves (Leave the board). Escape or a click outside closes it.
- If the API can't be reached, Gofi says so kindly and the game carries on.
- Only in builds with `VITE_API_URL` (the GitHub Pages build when Cloudflare is set up). The local server build has no leaderboard.

## 6. Game rules

- Levels unlock strictly in order: level n opens once level n-1 has at least one star.
- Stars per clear: start at 3, minus 1 if the hint was shown, minus 1 after 3 or more failed runs, minimum 1. The best result per level is kept.
- Carrots = the sum of best stars across levels (max 30).
- Output check: exact match after trimming trailing spaces on each line and trailing blank lines, with `\r\n` treated as `\n`.
- Feedback on wrong output names the first differing line, and says when the only difference is capital letters, a missing line or an extra line.

## 7. Curriculum

| # | Title | Place | Concept | Player must |
| --- | --- | --- | --- | --- |
| 1 | Wake Up, Gopher | The Burrow | `fmt.Println` | print a fixed line |
| 2 | Pack Your Bag | Packing Hut | variables, `:=` | declare an int and print several values |
| 3 | The Carrot Market | Carrot Market | arithmetic, `/`, `%` | compute and print three results |
| 4 | The Bridge Guard | Troll Bridge | `if` / `else` | branch on a comparison |
| 5 | Counting Stones | Stepping Stones | `for` loop | print a counted sequence |
| 6 | The Spell Book | Owl Tower | functions | write a function with a parameter and return |
| 7 | The Berry Basket | Berry Forest | slices, `append`, `range` | grow a slice and sum it |
| 8 | The Map Maker | Map Maker's Hill | maps, comma-ok | add a key, read a key, test a missing key |
| 9 | Build a Friend | Gopherville | structs, methods, `Sprintf` | write a method on a struct |
| 10 | The Gate of Errors | Gate of Errors | `error`, `errors.New`, `nil` | return and check errors |

Every level has: story, lesson, task, starter code, hint, expected output, and a reference solution (server only). Rules for new levels:
- Teach exactly one new idea, and reuse earlier ones.
- The starter code must not already pass. The reference solution must pass. Both are checked by `go test`.
- Only use packages on the import allowlist.
- Add a map position and theme in `web/src/themes.js`.

## 8. System design

There are two builds of the same React app. `VITE_RUNNER` picks the runner at build time.

| | Online (GitHub Pages) | Local server |
| --- | --- | --- |
| URL | https://gilos123.github.io/bar-ilan-golang/ | http://localhost:8080 |
| Levels from | `levels.json` (from `cmd/genlevels`) | `GET /api/levels` |
| Code runs | yaegi interpreter in WebAssembly, in a Web Worker | `go build` + run on the server |
| Output check | in the browser | on the server |
| Time limit | worker terminated and restarted after 5 s | process killed after 5 s |
| Deploy | `.github/workflows/pages.yml` on push to `main` | `go run .` |

The interpreter differs slightly from the compiler, so the browser runner also
type-checks with `go/types` to report unused imports and variables like `go build`
does. Tests run every level's solution and starter through both runners.

Local server flow:

```
Browser (React app, static files)
   │  GET /api/levels          ← level list without solutions
   │  POST /api/run {level, code}
   ▼
Go server (main.go, net/http, embed)
   │  CheckSource: package main, import allowlist, size limit
   │  go build in a temp dir  (30 s limit, CGO off, GOTOOLCHAIN=local)
   │  run binary              (5 s limit, 64 KB output cap, empty env)
   ▼
RunResult {stage, output, error, timedOut} + passed + expected
```

- **Front end:** React 19, Vite 8, plain CSS, no UI library, no router (screens are state in `App.jsx`). Built into `static/` and embedded with `//go:embed` for the server, and into `dist-pages/` for GitHub Pages.
- **Browser runner:** `cmd/gqwasm`, yaegi v0.16 compiled with `GOOS=js GOARCH=wasm` (about 13 MB, about 3 MB compressed). It links only the allowed packages (`cmd/gqwasm/symbols`), and loads in the background when the game opens.
- **Back end:** Go standard library only. No database. (yaegi is used only by the browser runner.)
- **Persistence:** `localStorage` key `gopherquest.v2` with `{stars, code, lastSeen}`, and `gopherquest.player` with `{id, name}` once the player joins the leaderboard.
- **Leaderboard API:** a Cloudflare Worker (`cloudflare/src/index.js`, plain JavaScript, no runtime dependencies) with a D1 database `gopher-quest`, table `players(id, name, stars, levels, created_at, updated_at)`. Endpoints: `GET /leaderboard`, `POST /scores`, `DELETE /scores/:id`, `GET /health`. CORS allows `https://gilos123.github.io` and `localhost` only. Deployed by `.github/workflows/cloudflare.yml` (uses the `database_id` in `wrangler.jsonc`, or creates a database if it is all zeros; applies migrations; deploys) with the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets. The Pages build finds the Worker address with the same secrets, or uses the `GQ_API_URL` variable.
- **Concurrency:** at most 4 programs compile or run at once.
- **Errors for beginners:** compile output is rewritten to `Line N: message`, with extra tips for unused imports and variables. Panics are cut to the message and the line in `main.go`.

### Security limits
- Import allowlist: `fmt`, `strings`, `strconv`, `math`, `sort`, `errors`, `unicode`, `unicode/utf8`. `cgo` is blocked. (`slices` and `maps` were removed because the interpreter only supports part of them.)
- Online, code runs in the player's own browser, so it cannot reach the host.
- These limits are not a sandbox. Public hosting needs a container or VM with no network, a CPU and memory limit, and a read-only file system.

## 9. Quality bar

- `go test ./...` passes (structure of every level, every solution passes, starters do not, sandbox rejects unsafe imports, compile, panic and timeout handling, API, embedded assets).
- `npm run build` in `web/` succeeds and the result is committed to `static/`.
- `scripts/build-pages.sh` succeeds, and the GitHub Actions workflows are green.
- `npm test` in `cloudflare/` passes (API against a local D1).
- No console errors in a playthrough. Layout works at 390 px wide and up.
- Keyboard: all buttons and open map nodes reachable. Motion reduced with `prefers-reduced-motion`.

## 10. Roadmap ideas

- Sound effects with a mute toggle.
- More worlds: loops and strings practice, pointers, interfaces, goroutines.
- Hebrew interface and lessons (right-to-left layout).
- Teacher mode: export progress, class code.
- Hardened server runner: run player programs in a container.
- Show the Go runner's download progress on the first visit to the online version.
- Accessibility pass with a screen reader on the editor.
