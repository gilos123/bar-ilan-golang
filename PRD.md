# Gopher Quest: Product Requirements

_Last updated: 2026-12-08 (security roadmap doc for after the game; code review: both runners agree on a missing main, println and panics; leaderboard ties; levels 23-33, the Starlight Coast, runtime tips; website polish: loading progress, sound, title screen, link preview). Keep this file in sync with the code: when a screen, level, rule or API changes, update the matching section here in the same change._

## 1. Summary

Gopher Quest is a visual browser game that teaches the basics of Go to people who
have never programmed in Go, and possibly never programmed at all. The player
guides Gofi the gopher across a world map. Each stop is a level that teaches one
concept and is cleared by writing a real Go program whose output matches the goal.

## 2. Goals and non-goals

**Goals**
- A beginner can finish all 33 levels in about three hours and come away able to read and write small Go programs.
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

1. **Title screen:** Gofi bounces, a one-line pitch, a "Start the quest" button. Returning players see "Continue (n/33)" and a "Start over" link.
2. **World map:** the player sees the whole journey. The next open level pulses, finished levels show stars, later levels are locked. Gofi walks along the trail to the newest open level.
3. **Level:** read the story and lesson, write code, press Run, read Gofi's reaction and the output, fix, and win.
4. **Win:** confetti, 1 to 3 stars, carrots added, "Next level" or "Stay here".
5. **Finish:** after the last level (33), a "Quest complete" screen congratulates the player for reaching Starlight Port and sends them back to the map to replay for 3 stars.

## 5. Screens and components

### 5.1 Title screen (`App.jsx`)
- Animated happy Gofi (centred), game title, short description.
- "How it works" in three steps: read a tiny lesson, write a few lines of Go, press Run and earn stars.
- Primary button: start or continue. Returning players also see their carrots and levels done. Secondary: start over (asks for confirmation, clears stars and saved code).
- "What will I learn?" opens the list of all levels with their concept.
- A note that it is free, needs no sign-up, and (online) runs in the browser.
- Sound toggle in the top corner.
- `index.html` has a description and Open Graph / Twitter tags with `og-image.png` (1200 x 630, `web/public/`), so a shared link shows a preview card.

### 5.2 World map (`WorldMap.jsx`, `themes.js`)
- Illustrated SVG (1000 x 1720 viewBox), three regions from top to bottom. The green valley (levels 1-10): sky, clouds, mountains, a river, forest, village, owl tower, castle. The Autumn Lands (levels 11-22): weather vane, mine, signpost, lake, barn, pebble pond, wagon, lanterns, echo cave, podium and Gopher Peak. The Starlight Coast (levels 23-33): a beach with a lighthouse, pier, stalls and shells, then the sea with boats and sand islands under the sea levels.
- The map is taller than most screens, so it scrolls Gofi's spot into view when it is off screen (instantly with reduced motion).
- A smooth trail through the 33 level nodes. Finished stretches are painted gold.
- Node states: **locked** (grey with a padlock, not clickable), **open** (white with a pulsing ring), **done** (gold with 1 to 3 stars).
- Gofi stands on the newest open level and animates a walk there after the player clears a level.
- Side card for the hovered or current level: place name, title, concept, story, stars, Play button.
- Header: logo (back to title), progress bar, Go loading badge (online, first visit only), carrot count, a 🏆 Leaderboard button when the build has a leaderboard API (text hidden under 640 px, still labelled), and the sound toggle.
- Keyboard: open nodes are focusable and start with Enter or Space.

### 5.3 Level screen (`LevelScreen.jsx`)
- **HUD:** back to map, place and level number, title, stars still available, Go loading badge (online, first visit only), carrots, sound toggle.
- **Scene:** themed backdrop per level (`Scenery.jsx`), Gofi, and a speech bubble that tells the story and then reacts to each run.
- **Learn card:** the concept chip and lesson text, with Go snippets in code font.
- **Quest card:** the task and a hint button. A hint costs one star.
- **Editor (`CodeEditor.jsx`):** syntax highlighting, line numbers, auto-indent after `{`, Tab inserts a tab, `}` outdents, Ctrl/Cmd+Enter runs, Reset restores the starter code. The line from a compile error is marked in the gutter.
- **Console:** "Your output" next to "Goal". Border colour shows pass, wrong output, or error. If the player presses Run before the Go runner has downloaded, it shows the download percentage.
- **Win modal:** happy Gofi, animated stars, confetti, next level or back to map. Escape or a click outside closes it.
- The editor hint shows ⌘+Enter on Mac and Ctrl+Enter elsewhere.

### 5.6 Sound and loading (`sound.js`, `HudExtras.jsx`, `wasmRunner.js`)
- **Sound effects** are made with the Web Audio API (no audio files): a blip on Run, a low two-note sound on a wrong answer or error, a rising jingle on a win, a click when sound is turned on. The 🔊/🔇 toggle is on every screen and the choice is saved in `localStorage` key `gopherquest.muted`. Sound is on by default.
- **Go loading badge:** on the online version the worker streams `gq.wasm` and reports progress. The badge "Getting Go ready ▬ 42%" (a `progressbar` for screen readers) shows until the runner is ready, then disappears. `build-pages.sh` writes the uncompressed size into the worker, because GitHub Pages sends a gzipped `Content-Length`. If the download fails, the badge says so and the next Run tries again.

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
- After joining, the score is sent when the game opens and whenever stars or levels change. The server keeps the best numbers seen.
- Order: most stars, then most levels, then whoever reached that score first. Sending the same score again does not change a player's place.
- The player can rename (Save) or remove themselves (Leave the board). Escape or a click outside closes it.
- If the API can't be reached, Gofi says so kindly and the game carries on.
- Shown only when `web/.env` has the Supabase URL and publishable key. Then both the GitHub Pages build and the local server build have it.

## 6. Game rules

- Levels unlock strictly in order: level n opens once level n-1 has at least one star.
- Stars per clear: start at 3, minus 1 if the hint was shown, minus 1 after 3 or more failed runs, minimum 1. The best result per level is kept.
- Carrots = the sum of best stars across levels (max 99).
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
| 11 | The Weather Vane | Weather Hill | `switch`, `case a, b`, `default` | map a word to advice with a switch |
| 12 | The Magic Carrot Patch | Carrot Mine | `for cond { }` (while loop) | double a number until it reaches 100 |
| 13 | The Sign Workshop | Sign Workshop | `strings.ToUpper`, `Contains`, `Repeat` | shout a sign and draw a border |
| 14 | The Number Scroll | Scroll Library | `strconv.Atoi` and its error | add up numbers written as text, skip bad ones |
| 15 | The Harvest Barn | Harvest Barn | range over a map, `sort.Strings` | print map entries in A to Z order |
| 16 | The Magic Pebble | Pebble Pond | pointers, `&x`, `*p` | change a caller's variable through a pointer |
| 17 | The Wagon Workshop | Wagon Workshop | pointer receivers | fix a method that changed a copy |
| 18 | The Critter Choir | Critter Choir | interfaces | give two types the method an interface needs |
| 19 | The Counter Charm | Lantern Shop | closures | return a function that remembers a count |
| 20 | The Echo Cave | Echo Cave | recursion, base case | write factorial |
| 21 | The Great Race | Race Track | `sort.Slice` | sort structs by a field |
| 22 | The Summit Feast | Gopher Peak | variadic `...int` | sum any number of values, pass a slice with `s...` |
| 23 | Closing Time | Harbor Gate | `defer`, reverse order | defer two clean-up lines |
| 24 | The Price Board | Fish Market | `fmt.Printf`, `%-8s`, `%6.2f` | line up a price table |
| 25 | Backwards Shells | Shell Beach | runes, `[]rune`, `len` in bytes | reverse a word with an accent |
| 26 | The Tide Pools | Tide Pools | 2D slices, nested loops | count squares and change the middle one |
| 27 | The Lighthouse Modes | Lighthouse | `const`, `iota`, named int type | add a constant and its name |
| 28 | Messages in Bottles | Bottle Bay | `any`, type switch | describe values of different types |
| 29 | The Shipyard | Shipyard | struct embedding, promoted fields and methods | embed one struct in another |
| 30 | The Coral Dive | Coral Reef | `fmt.Errorf` with `%w`, `errors.Is` | wrap a sentinel error |
| 31 | Treasure Island | Treasure Island | generics, type parameter with a union constraint | find the biggest item of any listed type |
| 32 | The Fishing Fleet | Fishing Fleet | `go`, `make(chan int)`, send and receive | add up values sent by three goroutines |
| 33 | The Starlight Port | Starlight Port | `close`, `range` over a channel | send 1 to n, then the receiver ranges |

Every level has: story, lesson, task, starter code, hint, expected output, and a reference solution (server only). Rules for new levels:
- Teach exactly one new idea, and reuse earlier ones.
- The starter code must not already pass. The reference solution must pass. Both are checked by `go test`.
- Only use packages on the import allowlist.
- Add a map position and theme in `web/src/themes.js` (`dark: true` gives the scene a night sky), and a scene in `Scenery.jsx` if it needs new props.
- Starter code must compile-check against the allowlist. If a starter imports a package the player has not used yet, keep the import alive with `_ = pkg.Func` and a comment saying it can be deleted.
- Map iteration order is random: a level that prints a map must sort first, and a starter must never pass by luck.
- Output must not depend on goroutine timing: add results up, or use one sender, so the expected output is always the same.
- Starters must not deadlock or recurse forever on purpose; both runners cope (see section 8) but the player should start from a program that finishes.

## 8. System design

There are two builds of the same React app. `VITE_RUNNER` picks the runner at build time.

| | Online (GitHub Pages) | Local server |
| --- | --- | --- |
| URL | https://gilos123.github.io/bar-ilan-golang/ | http://localhost:8080 |
| Levels from | `levels.json` (from `cmd/genlevels`) | `GET /api/levels` |
| Code runs | yaegi interpreter in WebAssembly, in a Web Worker | `go build` + run on the server |
| Output check | in the browser | on the server |
| Time limit | worker terminated and restarted after 5 s | process killed after 5 s |
| Runtime crash (deadlock, stack overflow) | the Go runtime exits; the worker reports its last stderr line and is restarted | reported as a runtime error |
| Beginner tips | `sandbox.RuntimeTip` adds a tip for deadlocks, stack overflow, index out of range, nil maps, nil pointers (the worker mirrors the first two) | same |
| Deploy | `.github/workflows/pages.yml` on push to `main` | `go run .` |

The interpreter differs slightly from the compiler, so the browser runner also
type-checks with `go/types` to report unused imports and variables like `go build`
does. Tests run every level's solution and starter through both runners.

Both runners also agree on these, and tests check each one in both:
- A program with no `func main()` gets the same friendly compile error (`sandbox.MissingMain`).
- The built-in `print` and `println` write to stderr, shown as a note under the output, so they never spoil the output check. (yaegi would print them to stdout, so the browser runner rewrites those calls to a small `gqdebug` package.)
- Panics start with `panic: `, and a nil pointer reads `invalid memory address or nil pointer dereference`. Only the server can name the line, because yaegi reports panic positions unreliably.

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
- **Persistence:** `localStorage` key `gopherquest.v2` with `{stars, code, lastSeen}`, `gopherquest.muted` (`"1"` when sound is off), and `gopherquest.player` with `{id, name}` once the player joins the leaderboard.
- **Leaderboard database:** Supabase Postgres, called from the browser over its REST API with the public publishable key (no server, no deploy). `supabase/schema.sql` makes table `players(id, name, stars, levels, created_at, updated_at)` with row level security on and no policies, so the public can only call `get_leaderboard()`, `submit_score(...)` and `leave_leaderboard(player)` (security definer functions that validate input). The URL and key live in `web/.env`.
- **Concurrency:** at most 4 programs compile or run at once.
- **Errors for beginners:** compile output is rewritten to `Line N: message`, with extra tips for unused imports and variables. A missing `func main()` gets its own message. Panics are cut to the message and the line in `main.go`.

### Security limits
- Import allowlist: `fmt`, `strings`, `strconv`, `math`, `sort`, `errors`, `unicode`, `unicode/utf8`. `cgo` is blocked. (`slices` and `maps` were removed because the interpreter only supports part of them.)
- Online, code runs in the player's own browser, so it cannot reach the host.
- These limits are not a sandbox. Public hosting needs a container or VM with no network, a CPU and memory limit, and a read-only file system.

## 9. Quality bar

- `go test ./...` passes (structure of every level, every solution passes, starters do not, sandbox rejects unsafe imports, compile, panic and timeout handling, API, embedded assets).
- `npm run build` in `web/` succeeds and the result is committed to `static/`.
- `scripts/build-pages.sh` succeeds, and the GitHub Actions workflows are green.
- `supabase/test.sql` passes on Postgres 16 (CI job `database`).
- No console errors in a playthrough. Layout works at 390 px wide and up.
- Keyboard: all buttons and open map nodes reachable. Motion reduced with `prefers-reduced-motion`.

## 10. Roadmap ideas

- More worlds: `select`, `sync.WaitGroup` (needs `sync` on the allowlist), `strings.Builder`, methods on generic types, testing.
- Hebrew interface and lessons (right-to-left layout).
- Teacher mode: export progress, class code.
- Hardened server runner: run player programs in a container.
- Accessibility pass with a screen reader on the editor.
- After the game: `docs/SECURITY-ROADMAP.md` lists five stages of Go exercises for security tools, practised only in a legal lab or CTF. It is a reading list, not levels: network code cannot run in the browser sandbox.
