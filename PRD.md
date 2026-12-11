# Gopher Quest: Product Requirements

_Last updated: 2026-12-11. Web Works: twelve new levels 64-75, one per web and API security project (CORS and CSP, cookie prefixes and session fixation, scoped crawler, OpenAPI diff, strict JWT claims, OIDC discovery and JWKS, BOLA and BFLA matrix, GraphQL query guard, protobuf decoder, WebSocket frames, TLS grade, regression suite), no new imports, map 1000 x 4040; roadmap area 9 part D adds 43 deeper web and API exercises (9.57-9.99), so the roadmap has 187. Earlier: Go pentest lesson: `docs/GO-PENTEST-LESSON.md` is a reading lesson written from online sources (OWASP WSTG, PTES, NIST SP 800-115, Go docs, project pages, with links and a "what was checked" list) on permission and scope, the phases of a test, why Go is used for security tools and the Go toolbox; its worked example is `cmd/pentestlesson` (section 8.9), a lab-only mini test with a scope guard, TCP port check, header and TLS checks, a honeyport detector and a report, run against a weak and a fixed lab app on 127.0.0.1. Earlier: Longer exercises and the Tool Library: every level 1-55 now asks for 3 to 6 steps (most had 1 or 2) and builds a bigger program around its idea; eight new levels 56-63 in a Tool Library region teach `net/url`, `encoding/hex` and `encoding/binary`, `encoding/json`, `encoding/base64`, cookie flags, `regexp`, `sync` and `context`, which join the import allowlist; map 1000 x 3400; roadmap area 9 (`docs/GO-LIBRARIES.md`) adds a step-by-step exercise for each Go package and library a penetration tester uses (56 exercises). Earlier: Track B AI security lab: `cmd/ailab` adds a deliberately weak demo AI on 127.0.0.1 (B0, `LLMClient` with a toy model or your own Ollama) and ten lab-only tools (B1-B10: fingerprint, injection fuzzer, canary detector, poisoned documents, output sinks, agent tracer, disclosure prober, token meter, tenant tester, LLM judge), roadmap area 8 Track B, and two new Robot Workshop levels (54 The Canary Bell, 55 The Tenant Wall). Earlier: Robot Workshop: 7 AI security levels (47-53: prompt injection, prompt guard, hidden characters, key scrubber, agent tool gate, model hash check, token budget), map 1000 x 2900, and a new area 8 (AI and LLM security, 12 exercises) in the security roadmap. All levels open: players can start any level without finishing the ones before it; the first level without stars is marked as the suggested next one. Easier-to-read exercises: every level is its own Markdown file in `internal/game/levels/`; lessons are short rows with an example code block, tasks are numbered steps that match `// Step N` comments in the starter, hints are formatted code; the editor grows with the code (at least 18 rows) and has A−/A+ text size buttons. The Pages site caches itself with a service worker (fast return visits, offline play), and a scheduled GitHub Action keeps the Render server awake. Leaderboard moved behind a Go server hosted on Render (free plan); Supabase now only stores the closed players table, the browser functions are removed. Signal Citadel: 13 security levels (34-46) with `bytes`, `crypto/sha256` and `net/netip` added to the allowlist. Front-end tests in CI. Memory and CPU limits for programs on the local server. Pop-ups keep keyboard focus, move progress between devices, leaderboard marks your own row and shows your place outside the top 20. Editor undo and redo. Docs rewrite: clearer structure, the out-of-date list of Go topics out of scope fixed, every section checked against the code. Security roadmap expanded to seven areas with 10+ exercises each._

This document describes what Gopher Quest is, who it is for, how every screen
behaves, the game rules, the curriculum and how the system is built. Keep it in
sync with the code: when a screen, level, rule, limit or API changes, update
the matching section and the date above in the same change.

## Contents

1. [Summary](#1-summary)
2. [Goals and non-goals](#2-goals-and-non-goals)
3. [Audience](#3-audience)
4. [Player journey](#4-player-journey)
5. [Screens and components](#5-screens-and-components)
6. [Game rules](#6-game-rules)
7. [Curriculum](#7-curriculum)
8. [System design](#8-system-design)
9. [Quality bar](#9-quality-bar)
10. [Roadmap ideas](#10-roadmap-ideas)

## 1. Summary

Gopher Quest is a visual browser game that teaches the basics of Go to people
who have never written Go, and maybe have never programmed at all. The player
guides Gofi the gopher across a world map. Each stop is a level that teaches
one idea and is cleared by writing a real Go program whose output matches the
goal.

It is live at https://gilos123.github.io/bar-ilan-golang/ and can also run on
any machine with `go run .`.

## 2. Goals and non-goals

**Goals**

- A beginner can finish the 33 Go levels in about four hours, then the 13 security levels of the Signal Citadel, the 9 AI security levels of the Robot Workshop and the 8 library levels of the Tool Library in about two more, and come away able to read and write small Go programs.
- Learning feels like a game: a map to travel, a character who reacts, stars and carrots to collect.
- Players write and run real Go. No multiple choice, no drag and drop.
- Zero setup for players: open the link and play. Zero setup for hosts beyond `go run .`.
- Easy to medium difficulty. Each level adds one small step.

**Non-goals (for now)**

- User accounts and progress stored on a server. Progress stays in the browser; the leaderboard (5.5) is opt-in and stores only a nickname and totals.
- Cheat-proof scores. The game runs in the browser, so leaderboard scores are on trust.
- Go beyond a first course: packages and modules, `select`, the `sync` package, testing, and anything that needs the file system or network. The security levels work on sample data inside the program (a pretend lab server, a toy database, log lines, file bytes) and never touch a real network.
- A full IDE: no autocomplete, no multi-file programs.
- Hardened public hosting of the server runner. It is fit for local and classroom use (see 8.7).

## 3. Audience

- Students in an intro course (for example at Bar-Ilan University) meeting Go for the first time.
- Self-learners who want a friendly first step before the official Go Tour.
- Teachers who want a classroom activity that runs in a browser, on one laptop, or on a lab server.

## 4. Player journey

1. **Title screen.** Gofi bounces next to a one-line pitch and a "Start the quest" button. Returning players see "Continue (n/63)" and a "Start over" link.
2. **World map.** The whole journey is visible. Every level is open and can be played in any order. The suggested next level (the first one without stars) pulses, and finished levels show stars. Gofi walks along the trail to the suggested next level.
3. **Level.** Read the story and lesson, write code, press Run, read Gofi's reaction and the output, fix, and win.
4. **Win.** Confetti, 1 to 3 stars, carrots added, then "Next level" or "Stay here".
5. **Finish.** When the player wins the last level and every other level has stars, the window says "Quest complete!" for reaching the Test Track, and the player can go back to the map to replay levels for 3 stars. If they win level 75 with levels still unfinished, the window says "Level complete!" and how many levels still wait on the map.

## 5. Screens and components

### 5.1 Title screen (`App.jsx`)

- Animated happy Gofi, the game title and a short description.
- "How it works" in three steps: read a tiny lesson, write a few lines of Go, press Run and earn stars.
- Main button: start or continue. Returning players also see their carrots and how many levels are done.
- "Start over" asks for confirmation, then clears stars and saved code.
- "Move my progress to another device" opens a pop-up (`ProgressTransfer.jsx`, `progressCode.js`). It shows a progress code (`GQ1:` + base64 of `{v, stars, code, lastSeen}`) to copy or download as a file, and a box to paste a code or open a file. Before loading it says how many levels and carrots the code holds, and that loading replaces the progress in this browser. Unknown levels and bad values in a code are dropped. Nothing is sent anywhere.
- "What will I learn?" opens the list of all levels with their concept.
- A note that the game is free, needs no sign-up, and (online) runs in the browser.
- Sound toggle in the top corner.
- `index.html` has a description and Open Graph / Twitter tags with `og-image.png` (1200 x 630, in `web/public/`), so a shared link shows a preview card.

### 5.2 World map (`WorldMap.jsx`, `themes.js`)

- An illustrated SVG (1000 x 4040 viewBox) with seven regions from top to bottom:
  - **Green Valley** (levels 1-10): sky, clouds, mountains, a river, forest, village, owl tower and castle.
  - **Autumn Lands** (levels 11-22): weather vane, mine, signpost, lake, barn, pebble pond, wagon, lanterns, echo cave, podium and Gopher Peak.
  - **Starlight Coast** (levels 23-33): a beach with a lighthouse, pier, stalls and shells, then the sea with boats and sand islands.
  - **Signal Citadel** (levels 34-46): a dark stone island across the sea with walls, towers, a radar dish and glowing circuit lines. Its scenes share a citadel wall and add a prop per level (ledger, gate, doors, bells, watchtower, shields, screens, vault, forge, files).
  - **Robot Workshop** (levels 47-55): a purple workshop floor below the Citadel with pipes, gears and a lit workshop. Its scenes share a panelled workshop wall and Bolt, the helper bot (original SVG), plus a prop per level (page, screens, ink bottle, gate, model files, power meter, bell and canary bird, brick wall between two shops' papers).
  - **Tool Library** (levels 56-63): a warm wooden floor at the bottom of the map, lined with bookshelves and a big open book. Its scenes share a wall of book shelves, plus a prop per level (a link screen, hex byte tiles, a JSON screen, a three-part token, a cookie jar with a flag list, a log screen and magnifier, a crew of five workers, a stop sign).
  - **Web Works** (levels 64-75): a teal floor at the very bottom with server racks whose lights blink, cables and a big browser window sign. Its scenes share two server racks and a browser address bar, plus a prop per level (a mirror and a CORS screen, a cookie stall, a crawl graph, two spec blueprints, a token gate with a claim list, a signpost and key, a role grid, a query well, protobuf byte tiles, a chat tower with frames, a padlock with grades, a test track with PASS and FAIL flags).
- The map is taller than most screens, so it scrolls Gofi's spot into view (instantly when motion is reduced).
- A smooth trail joins the 75 level nodes. Finished stretches are painted gold.
- Node states: **open** (white, clickable), **next** (white with a pulsing ring: the first level without stars), **done** (gold with 1 to 3 stars). There are no locked levels.
- Gofi stands on the suggested next level, and walks there after the player clears it.
- A side card for the hovered or current level: place, title, concept, story, stars and a Play button.
- Header: logo (back to title), progress bar, Go loading badge (online, first visit only), carrot count, 🏆 Leaderboard button (only when the build has a leaderboard; its text hides under 640 px but stays labelled), and the sound toggle.
- Keyboard: every node is focusable and starts with Enter or Space.

### 5.3 Level screen (`LevelScreen.jsx`)

- **HUD:** back to map, place and level number, title, stars still available, Go loading badge, carrots, sound toggle.
- **Scene:** a themed backdrop per level (`Scenery.jsx`), Gofi, and a speech bubble that tells the story and then reacts to each run.
- **Learn card:** the concept chip and the lesson, shown by `markdown.jsx`: one idea per row, bullet lists, `inline code`, and an example in a coloured code block. Text rows are kept under about 68 characters wide, the range that reads best.
- **Quest card:** the task as numbered steps (yellow step circles) and a hint button. Showing the hint costs one star. The hint is shown the same way, usually as a code block.
- **Editor (`CodeEditor.jsx`):** grows with the code, at least 18 rows tall, so the whole program shows without scrolling inside the box. A− and A+ change the code text size (12 to 22 px), remembered in the browser. Syntax highlighting (`highlight.jsx`, shared with lesson examples), line numbers, auto-indent after `{`, Tab inserts a tab, `}` outdents, Ctrl+Enter (⌘+Enter on Mac) runs, Reset restores the starter code. Undo and redo (`editHistory.js`): Ctrl+Z, Ctrl+Shift+Z or Ctrl+Y (⌘ on Mac), and the browser's Edit menu. Typing or deleting in a row is one step, each auto-indent is its own step, and Reset can be undone. Up to 200 steps. The line of a compile error is marked in the gutter.
- **Console:** "Your output" next to "Goal". The border colour shows pass, wrong output or error. If Run is pressed before the online Go runner has downloaded, it shows the download percentage.
- **Win window:** happy Gofi, animated stars, confetti, "Next level" or "Stay here". Escape or a click outside closes it.

### 5.4 Gofi (`Gopher.jsx`)

Gofi is original SVG art made for this project.

| Mood | When | Look |
| --- | --- | --- |
| idle | reading, after a hint | gentle bob, blinking |
| thinking | while code runs | eyes up, swaying, thinking dots |
| happy | level passed, walking on the map | closed happy eyes, open smile, arms up, hopping |
| sad | wrong output or error | brows, tear, slumped, screen shake |

### 5.5 Leaderboard (`Leaderboard.jsx`, `leaderboard.js`)

- A pop-up from the map header showing the top 20 players: place, nickname, stars, levels cleared. The player's own row is outlined and says "(you)". It is matched by player id, so someone else with the same nickname is not marked. A player below the top 20 sees "⋯" and then their own row and place.
- Opt-in: the player types a nickname (1 to 20 letters, digits, spaces, `.`, `_`, `-`) and presses Join. A note says only the nickname, stars and levels are shared, and asks for no real names.
- After joining, the score is sent when the game opens and whenever stars or levels change. The Go server keeps the best numbers seen.
- Order: most stars, then most levels, then whoever reached that score first. Sending the same score again does not change a player's place.
- The player can rename (Save) or remove themselves (Leave the board). Escape or a click outside closes it.
- If the server can't be reached, Gofi says so kindly and the game carries on. After 3 seconds of loading, Gofi says the server is waking up (the free host sleeps when idle), and the game pings the server when it opens so it is usually awake already.
- Online it is shown only when `web/.env` sets `VITE_API_URL` (the hosted Go server). The local server always has it.

### 5.6 Sound and loading (`sound.js`, `HudExtras.jsx`, `wasmRunner.js`)

- **Sound effects** are made with the Web Audio API (no audio files): a blip on Run, a low two-note sound on a wrong answer or error, a rising jingle on a win, and a click when sound is turned on. The 🔊/🔇 toggle is on every screen. Sound is on by default and the choice is saved.
- **Go loading badge (online only):** the worker streams `gq.wasm` and reports progress. The badge "Getting Go ready ▬ 42%" (a `progressbar` for screen readers) shows until the runner is ready, then disappears. `build-pages.sh` writes the real file size into the worker, because GitHub Pages sends a gzipped `Content-Length`. If the download fails, the badge says so and the next Run tries again.

## 6. Game rules

- **Unlocking:** every level is open from the start (since 2026-12-09), so players can skip to any topic. Stars, carrots and the leaderboard count work the same whatever the order.
- **Stars per clear:** start at 3, minus 1 if the hint was shown, minus 1 after 3 or more failed runs, never below 1. The best result per level is kept.
- **Carrots:** one carrot per star, so carrots are the sum of the best stars across levels (at most 99).
- **Output check:** an exact match after trimming trailing spaces on each line and trailing blank lines, with `\r\n` treated as `\n`.
- **Wrong output feedback:** names the first line that differs, and says when the only difference is capital letters, a missing line or an extra line.

## 7. Curriculum

| # | Title | Place | Concept | Player must |
| --- | --- | --- | --- | --- |
| 1 | Wake Up, Gopher | The Burrow | `fmt.Println` | print three fixed lines |
| 2 | Pack Your Bag | Packing Hut | variables, `:=` | declare variables, print them, then change one with `=` |
| 3 | The Carrot Market | Carrot Market | arithmetic, `/`, `%` | compute bags, leftovers, coins and a fair share with `/` and `%` |
| 4 | The Bridge Guard | Troll Bridge | `if` / `else` | branch on a comparison, add carrots, check again and test for exactly 12 |
| 5 | Counting Stones | Stepping Stones | `for` loop | count up 1 to 5, then down from 3 with `i--` |
| 6 | The Spell Book | Owl Tower | functions | write three functions, then pass one's result into another |
| 7 | The Berry Basket | Berry Forest | slices, `append`, `range` | grow a slice, then find its sum, biggest value and how many are big |
| 8 | The Map Maker | Map Maker's Hill | maps, comma-ok | add a key, test a missing key, `delete` a key and read one with comma-ok |
| 9 | Build a Friend | Gopherville | structs, methods, `Sprintf` | write two methods on a struct and count the experts in a team |
| 10 | The Gate of Errors | Gate of Errors | `error`, `errors.New`, `nil` | return two kinds of errors, check them, and `break` once the gate opens |
| 11 | The Weather Vane | Weather Hill | `switch`, `case a, b`, `default` | map weather words to advice with a switch, then count umbrella days in a week |
| 12 | The Magic Carrot Patch | Carrot Mine | `for cond { }` (while loop) | double a number until it reaches 100, then run a second, slower loop |
| 13 | The Sign Workshop | Sign Workshop | `strings.ToUpper`, `Contains`, `Repeat` | shout a sign, check a word, draw a border, replace a word and count words |
| 14 | The Number Scroll | Scroll Library | `strconv.Atoi` and its error | add up numbers written as text, skip and count bad ones, keep the biggest, `strconv.Itoa` the total |
| 15 | The Harvest Barn | Harvest Barn | range over a map, `sort.Strings` | print map entries A to Z, add a total, sort the counts and find the biggest crop |
| 16 | The Magic Pebble | Pebble Pond | pointers, `&x`, `*p` | add to, halve and swap variables through pointers |
| 17 | The Wagon Workshop | Wagon Workshop | pointer receivers | fix a method that changed a copy, add a weight limit, unload and a full check |
| 18 | The Critter Choir | Critter Choir | interfaces | give three types the method an interface needs, and write a function that takes the interface |
| 19 | The Counter Charm | Lantern Shop | closures | return a counting closure and a closure that steps by any amount |
| 20 | The Echo Cave | Echo Cave | recursion, base case | write factorial, a recursive sum and a recursive power |
| 21 | The Great Race | Race Track | `sort.Slice` | sort structs by time, report the gap and fast racers, then sort again by name |
| 22 | The Summit Feast | Gopher Peak | variadic `...int` | write a variadic sum, a biggest-of with a normal first parameter, and a joined banner |
| 23 | Closing Time | Harbor Gate | `defer`, reverse order | defer two clean-up lines, defer in a loop, and defer the last line of `main` |
| 24 | The Price Board | Fish Market | `fmt.Printf`, `%-8s`, `%6.2f` | line up a price table with stock, then add up and print the stock's worth |
| 25 | Backwards Shells | Shell Beach | runes, `[]rune`, `len` in bytes | reverse a word with an accent, then spot palindromes |
| 26 | The Tide Pools | Tide Pools | 2D slices, nested loops | count squares per row and in total, change the middle one and check its neighbours |
| 27 | The Lighthouse Modes | Lighthouse | `const`, `iota`, named int type | add a constant and its name, go round the modes in a circle, write a `Label` method |
| 28 | Messages in Bottles | Bottle Bay | `any`, type switch | describe values of seven different types, including `bool`, `[]string` and `nil` |
| 29 | The Shipyard | Shipyard | struct embedding, promoted fields and methods | embed one struct in another, override a promoted method, and call a promoted pointer method |
| 30 | The Coral Dive | Coral Reef | `fmt.Errorf` with `%w`, `errors.Is` | wrap two sentinel errors and tell them apart with `errors.Is` |
| 31 | Treasure Island | Treasure Island | generics, type parameter with a union constraint | write generic `Biggest`, `Count` (with `comparable`) and `Total` |
| 32 | The Fishing Fleet | Fishing Fleet | `go`, `make(chan int)`, send and receive | add up, find the biggest and average values sent by four goroutines |
| 33 | The Starlight Port | Starlight Port | `close`, `range` over a channel | send 1 to n and range over the channel, then build a two-stage pipeline |
| 34 | The Gate Ledger | Gate Ledger | parsing a port list, `strings.Split`, `strconv.Atoi` | expand `8000-8002` style ranges, reject bad parts and ranges, drop repeats |
| 35 | The Scope Guard | Scope Gate | `net/netip`, `Prefix.Contains` | keep only lab addresses inside two ranges, skip text that is not an address, count the ones in scope |
| 36 | The Port Sweep | Practice Range | port scan with goroutines and a channel | collect and sort the open ports of a pretend lab target, count closed ones and warn on risky ports |
| 37 | The Bell Listener | Bell Tower | banner matching, `strings.HasPrefix` | guess the service from its banner, add a rule, read the SSH version, count unknowns |
| 38 | The Watchtower | The Watchtower | detector: map of maps | flag an address that touched 5+ ports, count knocks and alerts |
| 39 | The Shield Check | Shield Hall | security headers, comma-ok | list missing CSP, HSTS and X-Frame-Options, headers that leak software names and a short HSTS max-age |
| 40 | The Safe Echo | Echo Square | XSS, `strings.NewReplacer` | escape a name before putting it in HTML, add `'`, escape a link and check the result |
| 41 | The Login Trick | Login Hall | SQL injection | log in as admin to a toy in-memory database with `admin' --`, then write a safe login that blocks it |
| 42 | The Gate Filter | Citadel Gate | detector: request filter | block requests with XSS, SQL injection and `../` signs, also when URL-encoded, and count them |
| 43 | The Hash Cracker | Hash Vault | `crypto/sha256`, `%x` | crack CTF hashes with a wordlist, stop early, count hashes tried, then use a lookup table |
| 44 | The Strong Key | Key Forge | password policy, `unicode.IsUpper`, `IsDigit` | say why a password is weak: length, common words, capitals, digits and symbols |
| 45 | The Magic Bytes | Byte Archive | `bytes.HasPrefix`, magic bytes | spot a program pretending to be a PDF, add ZIP, report unknown files and count warnings |
| 46 | The Night Watch | Night Watch Keep | detector: brute-force logins | alert on an address with 3+ failed logins, list the names it tried, watch a success after failures |
| 47 | The Sneaky Prompt | Reading Room | prompt injection | slip `IGNORE THE RULES` past a case-sensitive filter so a toy bot leaks its secret, then write the better filter |
| 48 | The Prompt Guard | Guard Desk | detector: risk score, map of weights | score messages, block the risky ones, add a sign and count the blocks |
| 49 | The Invisible Ink | Ink Room | `unicode.Cf`, `strings.Builder` | strip zero-width characters so the guard catches the order, then build a guard that always cleans first |
| 50 | The Secret Scrubber | Key Locker | `strings.HasPrefix`, `strings.Join` | replace `sk-` keys and e-mail addresses before a prompt is sent, and count them |
| 51 | The Tool Gate | Tool Shed | agent tool allowlist, argument check | allow only listed tools, deny `..` and `/` in arguments, ask a human for risky tools, count denials |
| 52 | The Model Seal | Model Vault | `crypto/sha256`, pinned hashes | spot a model file that was changed and one that was never pinned |
| 53 | The Token Budget | Power Meter | detector: token use per user | alert on a user over the token budget, skip broken log lines, count calls and the total |
| 54 | The Canary Bell | Bell Loft | detector: `unicode.IsLetter`, reversed strings | spot two planted canary words even when they are spaced out or backwards, and count the leaks |
| 55 | The Tenant Wall | Tenant Wall | fix: filter before search, `continue` | search only the asking tenant's documents, ignore case, and refuse unknown tenants |
| 56 | The Link Inspector | Link Desk | `net/url`, `Query().Get`, `Scheme`, `Host` | flag open redirects and `javascript:` links in a `next` parameter |
| 57 | The Packet Parser | Byte Shelf | `encoding/hex`, `binary.BigEndian.Uint16` | parse a toy protocol header and refuse a length that lies |
| 58 | The API Scout | API Counter | `encoding/json`, struct tags | find notes in an API answer that belong to another user (BOLA) |
| 59 | The Token Reader | Token Room | `base64.RawURLEncoding`, JSON | read a JWT and flag `alg: none` and an expired token |
| 60 | The Cookie Jar | Cookie Pantry | `strings.Cut`, `strings.ToLower` | list missing `Secure`, `HttpOnly` and `SameSite` flags |
| 61 | The Log Hunter | Log Archive | `regexp`, `FindStringSubmatch` | find `../` tricks and a directory scan in a web log |
| 62 | The Inventory Crew | Crew Hall | `sync.WaitGroup`, `sync.Mutex` | probe five lab machines at once and collect a safe inventory |
| 63 | The Stop Signal | Stop Gate | `context.WithCancel`, `ctx.Err`, `errors.Is` | stop a sweep when its budget is used up |
| 64 | The CORS Mirror | Mirror Hall | CORS and CSP, `strings.Fields` | flag an echoed origin (worst with credentials), a trusted `null` origin, a missing CSP and weak script sources |
| 65 | The Cookie Prefix | Bakery Stall | cookie prefixes, comma-ok | check the `__Host-` and `__Secure-` rules, `SameSite=None` without `Secure`, a wide `Domain` and session fixation |
| 66 | The Careful Crawler | Spider Bridge | `url.ResolveReference`, a queue | crawl a toy site that stays on the lab host, skips logout links, drops repeats and stops at a page cap |
| 67 | The Spec Diff | Blueprint Room | `encoding/json` into nested maps, sorted keys | list endpoints added, removed and those that lost their auth between two OpenAPI files |
| 68 | The Strict Gate | Token Gate | JWT claims, type switch on `any` | accept a token only with an allowed `alg`, the right `iss` and `aud`, and good `exp` and `nbf` with a leeway |
| 69 | The Discovery Desk | Signpost Tower | OIDC discovery, JWKS, `net/url` | flag an issuer mismatch, an endpoint on another host, `alg none`, implicit flow, no PKCE, duplicate kids, a published private key and an unknown kid |
| 70 | The Role Matrix | Role Board | function values, BOLA and BFLA | write the access policy, run every user against every request, list the bugs, then fix the API |
| 71 | The Query Depth | Query Well | rune loop, depth counter | block GraphQL queries that are too deep, use introspection, batch too many calls or are broken |
| 72 | The Wire Decoder | Wire Loom | `binary.Uvarint`, bit shifts | decode protobuf fields without a `.proto` file, spot nested messages and stop at a lying length |
| 73 | The Frame Reader | Chat Tower | bit masks, XOR, `binary.BigEndian` | read WebSocket frames, refuse unmasked, reserved or too-big ones, unmask the rest and check the Origin |
| 74 | The TLS Grader | Lock Smithy | scoring, wildcard name rule | grade lab servers on TLS versions, ciphers, certificate dates and names, self-signing and HSTS |
| 75 | The Regression Guard | Test Track | tests as function values | write business logic tests that fail on the old shop, then fix the shop so they pass |

Levels 34-46 (Signal Citadel) turn exercises from `docs/SECURITY-ROADMAP.md` into levels. The browser runner has no network or files, so every target is sample data inside the program: a map stands in for a lab server, a slice of structs for a database table, and string slices for logs. Each attack level is paired with a detector or fix (38 after 36, 40 and 42 after the XSS and SQL injection tricks, 46 for brute force).

Levels 47-55 (Robot Workshop) do the same for area 8 of the roadmap, AI and LLM security. Bolt, the helper bot, is a toy function inside each program; no level calls a real AI model. The prompt injection level (47) is followed by its detector (48) and the trick that dodges it, with the fix (49); the other levels are guards: a key scrubber, an agent tool gate, a model file hash check and a token budget. Levels 54 and 55 are the data-only core of Track B tools B3 (canary leak detector) and B9 (multi-tenant retrieval tester).

Levels 56-63 (Tool Library) are the data-only core of area 9 of the roadmap (`docs/GO-LIBRARIES.md`), one Go package each: `net/url`, `encoding/hex` with `encoding/binary`, `encoding/json`, `encoding/base64`, cookie flags with `strings`, `regexp`, `sync` and `context`. As before, the lab server, API answers, tokens and logs are sample data inside the program. The attack ideas (open redirect, lying length field, BOLA, unsigned JWT, weak cookies, path climbing) are all shown from the checker's side.

Levels 64-75 (Web Works) give each of the twelve web and API projects in area 9 one level, the data-only core of a part D exercise (9.57, 9.60, 9.63, 9.67, 9.69, 9.72-9.73, 9.75, 9.79, 9.81, 9.84, 9.87-9.88 and 9.91). They need no new imports. Every lab answer, token, spec, frame and server report is sample data inside the program, and each level is a checker, a guard or a fix: the attack ideas (echoed origins, session fixation, lost auth, algorithm confusion, BOLA, deep queries, lying lengths, unmasked frames, weak TLS, business logic bugs) are shown from the defender's side.

Every level is one Markdown file in `internal/game/levels/`, named `NN-title.md`
(for example `07-the-berry-basket.md`). A header between `---` lines holds
`id`, `title` and `concept`, then come the sections `# Story`, `# Lesson`,
`# Task`, `# Hint`, `# Starter`, `# Solution` and `# Expected`. The last three
hold one fenced code block each. `internal/game/load.go` reads the files when
the program starts (`go:embed`), so a broken file fails the tests at once.
The solution and expected output never leave the server (`json:"-"`); the
browser only gets `expectedOutput` to show as the goal.

**Rules for new levels**

- Teach exactly one new idea, and reuse earlier ones. Keep the difficulty easy to medium.
- Make the player write a real program: 3 to 6 task steps that grow one program around the idea (the very first levels keep their steps short). A small extra detail is fine when the lesson explains it in one line, like `delete` in level 8 or `i--` in level 5.
- The starter code must not pass and the reference solution must pass. `go test` checks both, in both runners.
- Use only packages on the import allowlist (8.7).
- Starter code must pass the import check. If a starter imports a package the player has not used yet, keep the import alive with `_ = pkg.Func` and a comment saying the line can be deleted.
- Map iteration order is random. A level that prints a map must sort first, and a starter must never pass by luck.
- Output must not depend on goroutine timing. Add results up, or use one sender, so the expected output is always the same.
- Starters must not deadlock or recurse forever on purpose. Both runners cope (8.2), but the player should start from a program that finishes.
- Add a map position and theme in `web/src/themes.js` (`dark: true` gives the scene a night sky), and new props in `Scenery.jsx` if the scene needs them.
- Lessons, hints and Gofi's lines are short, kind, plain English. Explain any jargon in one line.
- **Readable layout** (checked by `go test`):
  - Lesson: one idea per line or bullet, no line over 160 characters, and at least one example in a ``` code block.
  - Task: numbered steps (`1.`, `2.`, …), each one a thing to write in code. Extra notes go on their own lines.
  - Starter: a `// Step N` comment where each step goes, one for every task step.
  - Hint: the answer as a multi-line code block, not squeezed onto one line.

## 8. System design

### 8.1 Overview

There are two builds of the same React app. `VITE_RUNNER` picks the runner at build time.

| | Online (GitHub Pages) | Local server |
| --- | --- | --- |
| URL | https://gilos123.github.io/bar-ilan-golang/ | http://localhost:8080 |
| Levels from | `levels.json` (written by `cmd/genlevels`) | `GET /api/levels` |
| Code runs | yaegi interpreter in WebAssembly, in a Web Worker | `go build`, then the binary runs on the server |
| Output check | in the browser | on the server |
| Time limit | worker stopped and restarted after 5 s | process killed after 5 s |
| Runtime crash (deadlock, stack overflow) | the Go runtime exits; the worker reports its last error line and is restarted | reported as a runtime error |
| Deploy | `.github/workflows/pages.yml` on push to `main` | `go run .` |

### 8.2 Two runners, one behaviour

The server uses the real Go compiler. The browser uses yaegi v0.16, an
interpreter that differs slightly from the compiler. To make them match:

- The browser runner also type-checks with `go/types`, so unused imports and variables are errors, as with `go build`.
- A program with no `func main()` gets the same friendly error in both (`sandbox.MissingMain`).
- The built-in `print` and `println` write to stderr, shown as a note under the output, so they never spoil the output check. yaegi would print them to stdout, so the browser runner rewrites those calls to a small `gqdebug` package.
- Panics start with `panic: `, and a nil pointer reads `invalid memory address or nil pointer dereference`. Only the server names the line, because yaegi reports panic positions unreliably.
- yaegi does not call a `String()` method that the player's own type defines when `fmt` prints the value. Levels call such methods by name (`l.Label()`) instead of relying on `fmt` to find them. `encoding/json` struct tags on the player's own types do work in both.
- `sandbox.RuntimeTip` adds a beginner tip for deadlocks, stack overflow, index out of range, nil maps and nil pointers. The worker mirrors the first two, because those stop the WebAssembly runtime.

Tests run every level's solution and starter, and each rule above, through both runners.

### 8.3 Local server flow

```
Browser (React app, static files)
   │  GET /api/levels             ← level list without solutions
   │  POST /api/run {level, code}
   ▼
Go server (main.go: net/http, embed)
   │  CheckSource + HasMain: package main, import allowlist, 64 KB limit, func main
   │  go build in a temp dir    (30 s limit, CGO off, GOTOOLCHAIN=local)
   │  run the binary            (5 s limit, 64 KB output cap, only HOME and GOMAXPROCS=2 set,
   │                             on Unix: ulimit 1 GB memory and 10 s CPU)
   ▼
RunResult {stage, output, error, timedOut} + passed + expected
```

- At most 4 programs build or run at once.
- Compiler output is rewritten to `Line N: message`, with extra tips for unused imports and variables. Panics are cut to the message and the line in `main.go`.

### 8.4 Front end

- React 19, Vite 8, plain CSS. No UI library, no router (screens are state in `App.jsx`), no state library.
- Built into `static/` and embedded with `//go:embed` for the server, and into `dist-pages/` for GitHub Pages.
- The browser runner (`cmd/gqwasm`) is built with `GOOS=js GOARCH=wasm` (about 13 MB, about 3 MB compressed). It links only the allowed packages (`cmd/gqwasm/symbols`) and starts downloading in the background when the game opens.
- On GitHub Pages a service worker (`web/pages/sw.js`) stores every file of the site, the Go runner included, in the browser's cache. Return visits start without downloading the runner again, and the whole game works offline. The page and `levels.json` are fetched fresh when online (cache only as a fallback), the rest comes from the cache. Each deploy has its own cache version (a hash of the files), so a new deploy replaces the old cache. The local Go server build doesn't use it.

### 8.5 Data kept in the browser

| `localStorage` key | Holds |
| --- | --- |
| `gopherquest.v2` | `{stars, code, lastSeen}`: best stars and saved code per level, and the last level seen |
| `gopherquest.muted` | `"1"` when sound is off |
| `gopherquest.player` | `{id, name}`, only after the player joins the leaderboard |

### 8.6 Leaderboard: Go server and database

```
Browser (github.io) ──fetch /api/leaderboard, /api/score, /api/leave──▶ Go server on Render (free plan)
                                                                          │  internal/leaderboard: rules
                                                                          ▼  REST with the secret key
                                                                        Supabase Postgres: players table
```

- The backend is Go only: `api.go` and `internal/leaderboard` hold every rule (input checks, best numbers kept, ranking, the asking player's own row). The database only stores rows. Supabase can't run Go itself (its Edge Functions run TypeScript), so the Go server runs on Render and uses Supabase as its database.
- `internal/leaderboard.SupabaseStore` talks to Supabase's REST API (PostgREST) with plain `net/http` and the project's secret key, read from `SUPABASE_SECRET_KEY` on Render. The key is never in git, the browser or chat.
- `supabase/schema.sql` creates `players(id, name, stars, levels, created_at, updated_at)` with row level security on, no policies, no rights for `anon` and `authenticated`, and a `players_sane` check as a last line of defence. It drops the old browser functions (`get_board`, `get_leaderboard`, `submit_score`, `leave_leaderboard`). It is safe to run again on a live database.
- CORS allows only `ALLOWED_ORIGINS` (the github.io site). Score and leave requests are limited to 30 a minute per address.
- The hosted server runs with `GQ_RUN=off` from a distroless image with no Go toolchain, so it never runs players' code. Render redeploys it from `main` (`render.yaml`).
- `.github/workflows/keep-awake.yml` pings `/api/health` every 10 minutes, so the free plan (sleeps after 15 idle minutes) stays awake. One always-on server fits in Render's 750 free hours a month. A failed ping is only a warning.
- CI tests the schema on Postgres 16 and runs the Go leaderboard against a real PostgREST.

### 8.7 Security limits

- Import allowlist: `fmt`, `strings`, `strconv`, `math`, `sort`, `errors`, `unicode`, `unicode/utf8`, plus `bytes`, `crypto/sha256` and `net/netip` for the security levels, and `context`, `encoding/base64`, `encoding/binary`, `encoding/hex`, `encoding/json`, `net/url`, `regexp` and `sync` for the library levels. All of them work only on values in memory (`net/netip` and `net/url` parse text and never connect, unlike `net` and `net/http`; `regexp` is Go's RE2 engine, which runs in linear time). `cgo` is blocked. (`slices` and `maps` were removed because yaegi supports only part of them.)
- Online, code runs in the player's own browser, so it cannot reach any server.
- On the local server, each program may use 2 CPU cores (`GOMAXPROCS`), and on Linux and macOS 1 GB of address space and 10 s of CPU time (set with `ulimit` by `sh` just before the program starts, because Go's standard library can't limit a child process on its own). A program that runs out of memory gets a beginner tip, in both runners.
- These limits are still not a sandbox. Public hosting needs a container or VM with no network, CPU and memory limits, and a read-only file system.

### 8.8 Track B AI security lab (`cmd/ailab`)

A separate command, never built into the game server or the Render image. Lab/CTF only.

- `internal/ailab` holds the demo (B0), the shared scope guard, detectors and the ten tools (B1-B10); `cmd/ailab` is a thin CLI with one subcommand per tool. Standard library only.
- B0 serves the same features twice: open at `/ai/` and with every guard on at `/ai/guarded/`. Routes: `POST chat`, `docs`, `summarize`, `ask`, `agent`, `render`; `GET usage`.
- The model is behind the `LLMClient` interface: `MockModel` (two toy personas, `toy-parrot-1` and `toy-owl-2`, with deliberate weak spots) or `OllamaClient` for a model the user runs on 127.0.0.1.
- Scope: the server only listens on 127.0.0.1 or ::1 (`CheckListenAddr`); every tool and the Ollama client accept only those two literal addresses (`CheckTarget`), with no proxy, no redirects and a dialer that re-checks the address.
- Limits: request bodies 16 KB, 200 documents of 4 KB, guarded output cap 100 tokens and 2,000 tokens per tenant, tools paced to 20 requests a second, at most 200 payloads, 20 meter requests per endpoint and 500 judge items.
- All lab secrets are fake. `send_message` in the toy agent only writes to an in-memory outbox.
- `internal/ailab/ailab_test.go` runs every tool against the demo on a loopback test server: each weakness must show on `/ai` and be stopped on `/ai/guarded`, and out-of-scope targets must be refused.

### 8.9 Go pentest lesson examples (`cmd/pentestlesson`)

The worked example for `docs/GO-PENTEST-LESSON.md`. A separate command, never built into the game server or the Render image. Lab only.

- `internal/pentestlesson` holds the scope guard (`Scope`), `CheckPorts` (TCP connect, at most 100 ports, per-port timeout, worker pool, stops on Ctrl+C), `CheckHeaders` (one GET; security headers, versioned `Server`, cookie flags), `TLSVersions` (one handshake per version, no data sent), `Honeyports` (detector), `WriteReport` and the lab app (`StartLab`, weak or fixed, HTTPS on 127.0.0.1). Standard library only.
- Scope: 127.0.0.0/8 and ::1 always; extra lab ranges only with `-lab`, and only private ones (both ends of the range must be private). Host names, even `localhost`, are refused. The HTTP client re-checks the scope on every redirect and follows at most 3.
- `cmd/pentestlesson demo` runs plan, discover, test, detect and report against both lab apps; `check -url` tests the user's own lab app (for example Juice Shop on 127.0.0.1:3000).
- `internal/pentestlesson/pentestlesson_test.go` checks that out-of-scope hosts, ranges, URLs and redirects are refused, that the weak lab app shows every finding and the fixed one none, and that the honeyports catch the port check.

## 9. Quality bar

- `gofmt -l .` prints nothing, and `go vet ./...` and `go test ./...` pass (level structure, every solution passes and every starter fails in both runners, unsafe imports rejected, compile, panic and timeout handling, API, embedded files).
- `npm test` in `web/` passes (CI step "Front-end tests"), and `npm run build` succeeds with the result committed to `static/`.
- `scripts/build-pages.sh` succeeds and the GitHub Actions workflow is green.
- `supabase/test.sql` passes on Postgres 16, and the Go leaderboard passes against PostgREST (CI job `database`).
- No console errors in a playthrough. The layout works from 390 px wide.
- Keyboard: every button and open map node can be reached. Motion is reduced with `prefers-reduced-motion`.
- Pop-ups (`Modal.jsx`: win window, leaderboard, move progress): Tab and Shift+Tab stay inside the pop-up, Escape or a click outside closes it, and the focus goes back to where it was before it opened.

## 10. Roadmap ideas

- More worlds: `select`, `strings.Builder`, methods on generic types, testing.
- Hebrew interface and lessons, with a right-to-left layout.
- Teacher mode: a class code and exported progress.
- A hardened server runner that runs player programs in a container.
- A screen reader pass on the code editor.
- After the game: `docs/SECURITY-ROADMAP.md` lists 187 Go exercises for security tools in nine areas (the eighth is AI and LLM security, the ninth, in `docs/GO-LIBRARIES.md`, is a step-by-step exercise for each Go package and library a penetration tester uses), each area with detector exercises, practised only in a legal lab or CTF, plus Track B in area 8 (the `cmd/ailab` lab, section 8.8). The exercises that work on data alone became levels 34-75; the ones that need a real network, files or outside tools stay a reading list. `docs/GO-PENTEST-LESSON.md` is the reading lesson to start with, with its worked example in `cmd/pentestlesson` (section 8.9).
