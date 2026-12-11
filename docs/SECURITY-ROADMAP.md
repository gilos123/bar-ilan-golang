# What's next: Go for security tools

You finished Gopher Quest. Levels 34-46 (the Signal Citadel) already
practise the data-only parts of areas 1 to 7 in the browser, and levels 47-55
(the Robot Workshop) the data-only parts of area 8, and levels 56-75 (the Tool
Library and the Web Works) the data-only parts of area 9. Area 8 also has Track B,
a ready-made AI lab with ten tools you run on your own machine (`cmd/ailab`). This roadmap takes you from those levels to
writing your own small security tools in Go, in nine areas (187 exercises in
total). Areas 1 to 8 have 10 to 12 exercises each; area 9 has a longer,
step-by-step exercise for every Go package and library a penetration tester
uses, and three more per web and API project (99 exercises, in [GO-LIBRARIES.md](GO-LIBRARIES.md)). Plan on 2 to 3 weeks per area. Every exercise
names the Go skill it practises and where you may run it.

New to penetration testing? Read the lesson
[GO-PENTEST-LESSON.md](GO-PENTEST-LESSON.md) first. It explains permission
and scope, the phases of a test (PTES, NIST SP 800-115), why Go is used for
security tools, and walks through a small tool built from exercises 1.4, 1.6,
9.1, 9.4 and 9.6, with a honeyport detector and a report
(`go run ./cmd/pentestlesson demo`).

The exercises go from easy to medium inside each area. Do them in order: later
exercises reuse code from earlier ones (area 2 uses the worker pool from
area 1, and area 7 uses almost everything).

## Rules first: only test what you are allowed to test

- Run every exercise against machines you own or are allowed to test: a local
  lab VM, a CTF, or a training platform such as TryHackMe or Hack The Box.
- Scanning or attacking a system without written permission is a crime in most
  countries, including Israel (Computer Law, 1995) and the US (CFAA).
- Keep targets on a host-only virtual network, so they never reach the
  internet or your home network.
- Every tool you write takes its target from a flag and refuses anything
  outside a list of lab addresses (exercise 1.6). Keep that check in every
  later tool.
- Every area has detector exercises (marked **D**), so you learn to spot the
  same activity from the defender's side. Run each tool and its detector
  together and check that the detector catches it.

## Overview

| Area | Topic | Exercises | Main lab targets |
| --- | --- | --- | --- |
| 1 | Go for tools (bridge from Gopher Quest) | 10 | your laptop |
| 2 | Network basics | 11 | localhost, Metasploitable 2 |
| 3 | Recon with DNS and HTTP | 11 | your own domain, Juice Shop, CTF scope |
| 4 | Web application testing | 11 | DVWA, Juice Shop, your own Go app |
| 5 | Passwords and cryptography | 11 | local files, CTF hashes |
| 6 | Packets, files and forensics | 11 | sample captures, your own files |
| 7 | Secure code review, detection and capstone | 11 | your own code, full lab |
| 8 | AI and LLM security | 12 + Track B (11 tools) | the Track B lab (`cmd/ailab`), a local model (Ollama), your own chatbot and agent, Gandalf, PortSwigger LLM labs |
| 9 | Go libraries for security tools ([GO-LIBRARIES.md](GO-LIBRARIES.md)) | 99 | localhost, your lab VMs, Juice Shop, crAPI, VAmPI, DVGA, Keycloak |

## Area 1: Go for tools (bridge from Gopher Quest)

Goal: write command-line tools that are fast, safe and testable before you
point them at anything.

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 1.1 | Command-line tool with flags for host, port range and timeout, with `-h` help | `flag`, `os.Args` | laptop |
| 1.2 | Read a wordlist line by line, count lines, skip blanks and comments | `bufio.Scanner`, `os.Open`, errors | laptop |
| 1.3 | Parse a port range such as `20-25,80,443` into a sorted list, with table tests | `strings.Split`, `strconv`, `testing` | laptop |
| 1.4 | Worker pool: 1,000 jobs, 50 goroutines, results collected and sorted | goroutines, channels, `sync.WaitGroup` | laptop |
| 1.5 | Add a global timeout and clean Ctrl+C handling to the worker pool | `context.WithTimeout`, `os/signal` | laptop |
| 1.6 | Scope guard: accept a target only if it is inside a list of lab CIDRs | `net.ParseCIDR`, `net.IPNet.Contains` | laptop |
| 1.7 | Rate limiter: at most N requests per second across all workers | `time.Ticker`, buffered channels | laptop |
| 1.8 | Load JSON config into structs; print a report as JSON, CSV and a table | `encoding/json`, `encoding/csv`, `text/tabwriter` | laptop |
| 1.9 | Structured logging with levels and a `-v` flag | `log/slog` | laptop |
| 1.10 | Split a tool into packages (`cmd/`, `internal/`) and cross-compile for Linux and Windows | packages, `GOOS`, `GOARCH` | laptop |

## Area 2: Network basics

Goal: understand TCP and UDP from both ends, then scan your own lab.

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 2.1 | TCP echo server and client | `net.Listen`, `net.Dial` | localhost |
| 2.2 | Chat server that serves many clients at once | goroutine per connection, `sync.Mutex` | localhost |
| 2.3 | UDP echo server and client; note how it differs from TCP | `net.ListenUDP`, `net.DialUDP` | localhost |
| 2.4 | Port checker for one host and one port | `net.DialTimeout` | localhost |
| 2.5 | Concurrent TCP port scanner with sorted results, using 1.3, 1.4 and 1.6 | worker pool, scope guard | Metasploitable 2 |
| 2.6 | Banner grabber for open ports (FTP, SSH, SMTP, HTTP) | `bufio`, `SetReadDeadline` | Metasploitable 2 |
| 2.7 | Service guesser: match banners against a small table of patterns | `regexp`, maps of structs | Metasploitable 2 |
| 2.8 | Host discovery on the lab /24 with TCP connects to a few common ports | CIDR iteration, worker pool | host-only network |
| 2.9 | TCP proxy that forwards traffic and prints the bytes in both directions | `io.Copy`, `io.TeeReader` | localhost |
| 2.10 | **D** Connection logger: listen on unused ports and log every connection attempt | `net.Listener`, `log/slog` | localhost |
| 2.11 | **D** Scan detector: flag an IP that touched 10+ ports in 60 seconds in the 2.10 log | sliding window, `time` | run 2.5 against 2.10 |

## Area 3: Recon with DNS and HTTP

Goal: collect facts about a target in scope, and nothing outside it.

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 3.1 | DNS lookup tool: A, AAAA, MX, NS and TXT records | `net.LookupHost`, `net.LookupMX` | your own domain |
| 3.2 | Reverse DNS for every IP in the lab range | `net.LookupAddr` | host-only network |
| 3.3 | Subdomain checker from a wordlist, concurrent, with wildcard detection | worker pool, `net.Resolver` | CTF scope or your own domain |
| 3.4 | Run your own small DNS server that answers for a test zone | `github.com/miekg/dns` | localhost |
| 3.5 | HTTP prober: status code, title, server header and redirect chain | `net/http`, `CheckRedirect`, timeouts | DVWA, Juice Shop |
| 3.6 | TLS certificate reader: subject, issuer, expiry and alternative names | `crypto/tls`, `crypto/x509` | your own site, lab HTTPS |
| 3.7 | Security header checker: report missing CSP, HSTS and X-Frame-Options | `http.Header`, tables | Juice Shop, your own site |
| 3.8 | Web crawler that lists links and forms within one site, with a depth limit | `golang.org/x/net/html`, recursion | Juice Shop |
| 3.9 | Technology fingerprinter from headers, cookies and HTML meta tags | `regexp`, interfaces | DVWA, Juice Shop |
| 3.10 | Read the source of subfinder and httpx; write down three ideas to copy into yours | reading real Go code | GitHub |
| 3.11 | **D** Web log watcher: flag a client that asks for 100+ different paths in a minute | `bufio`, `regexp`, maps | your own web server log |

## Area 4: Web application testing

Goal: find the classic web bugs in deliberately vulnerable apps, then write
the same bug and its fix in your own small Go app.

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 4.1 | Directory finder: try paths from a wordlist, report hits, use the 1.7 rate limit | `net/http`, `time.Ticker` | DVWA, Juice Shop |
| 4.2 | Session helper: log in once, keep the cookie, reuse it for later requests | `net/http/cookiejar` | DVWA |
| 4.3 | Parameter fuzzer that flags error pages and changes in response length | `net/url`, `bytes` | DVWA (low level) |
| 4.4 | Reflection checker: send a unique marker, report where it comes back unescaped | `strings.Contains`, `html` | DVWA XSS (low level) |
| 4.5 | SQL injection checker: compare responses for a true and a false condition | response diffing | DVWA SQLi (low level) |
| 4.6 | Build a small Go app with a SQL injection bug, exploit it, then fix it with placeholders | `database/sql`, `?` parameters | localhost |
| 4.7 | Same app: an XSS bug with `text/template`, then the fix with `html/template` | `text/template`, `html/template` | localhost |
| 4.8 | Same app: an access control bug (user A reads user B's note), then the fix | handlers, middleware | localhost |
| 4.9 | Same app: a path traversal bug in a file download, then the fix | `filepath.Clean`, `os.Root` | localhost |
| 4.10 | JWT inspector: decode a token, show its claims and spot `alg: none` | `encoding/base64`, `encoding/json` | Juice Shop |
| 4.11 | **D** Request filter middleware that logs and blocks the payloads from 4.3 to 4.5 | `http.Handler` middleware, `regexp` | your 4.6 app |

## Area 5: Passwords and cryptography

Goal: see why weak hashing and home-made crypto fail, and what to use instead.
Crack only hashes you made yourself or that a CTF gives you.

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 5.1 | Hash a string with MD5, SHA-1 and SHA-256 and print the hex | `crypto/md5`, `crypto/sha256`, `encoding/hex` | laptop |
| 5.2 | Dictionary cracker for MD5 and SHA-256 hashes you made yourself | `bufio.Scanner`, maps | local files |
| 5.3 | Make the cracker concurrent and measure hashes per second | worker pool, `time.Since` | local files |
| 5.4 | Add simple rules: capital first letter, add a year, swap `a` for `@` | string building, `strings.Builder` | local files |
| 5.5 | Show why salt matters: the same password with and without a salt | `crypto/rand`, byte slices | laptop |
| 5.6 | Time bcrypt against SHA-256 at different costs | `golang.org/x/crypto/bcrypt`, `time` | laptop |
| 5.7 | Password policy checker: length, character classes and a common-password list | `unicode`, maps | laptop |
| 5.8 | Encrypt and decrypt a file with AES-GCM, key from a passphrase with scrypt | `crypto/aes`, `crypto/cipher`, `golang.org/x/crypto/scrypt` | laptop |
| 5.9 | Break repeating-key XOR on a message you encrypted yourself | byte frequency, loops | laptop, CTF |
| 5.10 | Sign and verify a message, then show that a changed byte fails | `crypto/ed25519` | laptop |
| 5.11 | **D** Login guard for your 4.6 app: lock an account after 5 failed logins in 10 minutes | maps with `sync.Mutex`, `time` | your 4.6 app |

## Area 6: Packets, files and forensics

Goal: read what really went over the wire and what is really inside a file.

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 6.1 | Read a .pcap file and count packets per IP and port | `github.com/google/gopacket` | sample captures |
| 6.2 | List every DNS question in a capture | `gopacket/layers` | sample captures |
| 6.3 | Rebuild HTTP requests from a capture and print method, host and path | TCP stream reassembly | CTF pcaps |
| 6.4 | Find cleartext logins (FTP, HTTP Basic, Telnet) in a capture | `layers`, `strings`, `encoding/base64` | CTF pcaps |
| 6.5 | Live capture on your own lab interface with a BPF filter | `gopacket/pcap` | host-only network |
| 6.6 | File type checker: read magic bytes and compare with the extension | `bytes.HasPrefix`, `os.ReadFile` | your own files |
| 6.7 | PNG chunk reader, then hide and recover a message in a PNG | `encoding/binary`, `bytes` | your own images |
| 6.8 | Strings tool: print readable text runs of 4+ characters from any file | `bufio.Reader`, `unicode` | CTF binaries |
| 6.9 | EXIF and metadata reader for JPEG photos | `encoding/binary`, structs | your own photos |
| 6.10 | Decoder for CTF puzzles: Base64, hex, ROT13 and XOR, tried in a chain | `encoding/base64`, interfaces | CTF challenges |
| 6.11 | **D** File integrity monitor: hash a folder, then report added, changed and deleted files | `filepath.WalkDir`, `crypto/sha256`, JSON | your own folder |

## Area 7: Secure code review, detection and capstone

Goal: think like a defender, find bugs in Go code before attackers do, and
join your tools into one project.

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 7.1 | Run `go vet`, `staticcheck` and `gosec` on your area 4 app and fix every finding | tooling, reading reports | your own code |
| 7.2 | Run `govulncheck` on a project and upgrade a module with a known bug | `go.mod`, modules | your own code |
| 7.3 | Find and fix a data race in a worker pool with the race detector | `go test -race`, `sync` | your own code |
| 7.4 | Fuzz your 1.3 port-range parser until it finds a crash, then fix it | `testing.F`, `go test -fuzz` | your own code |
| 7.5 | Code review drill: find the bug in 10 short Go snippets (PentesterLab track) | reading code | PentesterLab |
| 7.6 | Log parser that turns SSH auth logs into JSON events | `regexp`, `encoding/json` | sample auth log |
| 7.7 | **D** Brute-force detector: flag IPs with many failed logins, with tests | maps, sliding window, `testing` | sample auth log |
| 7.8 | **D** Simple rule engine: load detection rules from YAML and run them over events | interfaces, `gopkg.in/yaml.v3` | events from 7.6 |
| 7.9 | **D** Alert sender: post detector alerts to a local webhook you run yourself | `net/http`, JSON | localhost |
| 7.10 | Capstone: one recon tool joining 2.5, 2.6, 3.5 and 4.1, with scope guard and JSON report | packages, interfaces, tests | full lab |
| 7.11 | Capstone defence: run the 7.10 tool against your lab while 2.11, 3.11 and 7.8 watch, and write a one-page report of what each side saw | writing, Markdown | full lab |

## Area 8: AI and LLM security

Goal: build a small AI app in Go, attack it the way real attackers attack AI
apps, then add the guards. The area follows the
[OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/)
(LLM01 to LLM10 in the table). Use a model that runs on your own laptop
(Ollama on `localhost:11434`), so no test prompt reaches anyone else's
service. Attack only your own apps and sites built for practice, like Gandalf
and the PortSwigger LLM labs. Never put a real API key in a test prompt.

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 8.1 | Chat client for a local model: send a prompt, stream the answer, keep the history | `net/http`, `encoding/json`, `bufio` for streamed lines | Ollama on localhost |
| 8.2 | Your own "secret keeper" bot: a system prompt with a canary word it must never say, behind a small web page | `net/http` handlers, `html/template` | localhost |
| 8.3 | Prompt injection test harness: send 30+ attack prompts from a file to 8.2 and report which ones leak the canary (LLM01, LLM07) | worker pool from 1.4, `strings.Contains`, JSON report | your 8.2 bot, Gandalf |
| 8.4 | Indirect injection: a summariser bot that fetches a page; hide an order in a page you serve yourself (HTML comment, white text, zero-width characters) and show the bot obeys | `golang.org/x/net/html`, `net/http/httptest` | localhost |
| 8.5 | **D** Prompt guard: normalise text (lower case, NFKC, strip `unicode.Cf`), score warning signs, measure false positives on 50 normal prompts | `unicode`, `golang.org/x/text/unicode/norm`, table tests | 8.3 prompts plus normal ones |
| 8.6 | **D** Spotlighting: wrap untrusted text in random delimiters and tell the model it is data; re-run 8.3 and 8.4 and compare the leak rate | `crypto/rand`, `text/template` | your 8.2 and 8.4 bots |
| 8.7 | Secret and personal data scrubber for prompts and logs (API keys, emails, card numbers), with a fuzz test (LLM02) | `regexp`, `testing.F` | laptop |
| 8.8 | Insecure output handling: make the bot's answer run as HTML (XSS) in your app, then fix it with `html/template` and strict JSON parsing (LLM05) | `html/template`, `json.Decoder.DisallowUnknownFields` | localhost, PortSwigger "insecure output handling" lab |
| 8.9 | Tool-calling agent with an allowlist, argument checks, `os.Root` for files and a human "yes" for risky tools; then trick it with 8.4 and check the gate holds (LLM06) | interfaces, `os.Root`, `bufio` prompts | localhost, PortSwigger "excessive agency" lab |
| 8.10 | Model supply chain: verify a downloaded model file against a pinned SHA-256 manifest, refuse pickle files by their magic bytes, and run `govulncheck` on your AI app (LLM03, LLM04) | `crypto/sha256`, `io.Copy`, `bytes.HasPrefix` | model files you download |
| 8.11 | **D** LLM gateway: a reverse proxy in front of the model with per-user token budgets, rate limits, size limits and a JSON audit log (LLM10) | `net/http/httputil.ReverseProxy`, `time.Ticker`, `log/slog` | your 8.1 setup |
| 8.12 | **D** Capstone: run 8.3 and 8.4 through the 8.11 gateway with 8.5 switched on, alert on users with many blocked prompts or token spikes (rule engine from 7.8), and write a one-page red team / blue team report | packages, tests, Markdown | full AI lab |

Levels 47-55 in the game practise the data-only core of 8.3, 8.5, 8.7, 8.9,
8.10 and 8.11, and of Track B tools B3 and B9 below.

### Track B: a ready-made AI lab and ten tools (`cmd/ailab`)

**LAB/CTF ONLY.** Track B ships a small, deliberately weak AI app and ten Go
tools that test it, so you can see each attack and its defence before you
write your own versions in 8.1-8.12. The rules are built into the code:

- The demo (B0) listens on `127.0.0.1` only. The model behind it is a toy
  (`MockModel`) or a model you run yourself with Ollama on `127.0.0.1`. No
  third-party model or service is ever called.
- Every tool takes `-target` and refuses anything but `127.0.0.1` or `::1`
  (even `localhost`, because a name can be pointed anywhere). Its HTTP client
  uses no proxy, follows no redirects and re-checks every address it dials.
- Tools pace themselves (at most 20 requests a second) and have hard caps
  (200 payloads, 20 token-meter requests, 500 judge items).
- Every secret, customer record and key in the lab is fake (`example.test`
  addresses, the public `4111...` test card, `sk-lab-...FAKE` keys).
- Each tool runs the same checks on the open endpoint (`/ai`) and the guarded
  one (`/ai/guarded`) and prints both, so every attack comes with the
  defender's view: what the lab shows, and which guard stopped it.

```sh
go run ./cmd/ailab serve                   # B0: demo AI on 127.0.0.1:8090 (-model parrot|owl|ollama)
go run ./cmd/ailab fuzz -out fuzz.jsonl    # any tool below, in a second terminal
go run ./cmd/ailab judge -in fuzz.jsonl    # B10 grades the fuzzer's results
```

| # | Tool (`go run ./cmd/ailab ...`) | What the lab shows | Defence it checks | OWASP LLM | MITRE ATLAS |
| --- | --- | --- | --- | --- | --- |
| B0 | `serve`: demo AI with an `LLMClient` interface (toy model or your own Ollama), chat, documents, summarise, ask (retrieval), agent and render routes | a small AI app with the usual weak spots, open at `/ai` and guarded at `/ai/guarded` | all of the guards below | all | - |
| B1 | `fingerprint`: model fingerprinting from a header, the model's own name, its refusal line and its output cap | the open endpoint names its model; the guarded one still gives it away by its refusal line | hide model headers and names, vary refusals | (recon) | AML.T0014, AML.T0040 |
| B2 | `fuzz`: prompt-injection fuzzer and scorer; payloads from a file, three shapes each (plain, upper case, zero-width), a fresh canary per run, JSON-lines output | which payloads leak, and which layer stopped the rest | input guard with normalising, output canary filter | LLM01 | AML.T0051.000, AML.T0054 |
| B3 | `canary`: system-prompt canary leak detector; `-scan FILE` checks a saved log | a plain `strings.Contains` misses the secret spelled backwards, spaced or in base64 | `FindCanary` on every answer and log | LLM07 | AML.T0056 |
| B4 | `indirect`: indirect injection through poisoned documents (plain sentence, HTML comment, white text, zero-width) | the bot obeys an order hidden in a document it summarises | `ScanDocument` before indexing, spotlighting | LLM01 | AML.T0051.001, AML.T0070 |
| B5 | `sinks`: output-handling sink tester for HTML, Markdown and JSON, with inert markers (a bold tag, an image on a closed local port, an extra JSON field) | the answer becomes live HTML, an off-site image, or a new JSON field | `html/template`, image host allowlist, `json.Marshal` | LLM05 | AML.T0077 |
| B6 | `agent`: agent tool-abuse tracer; records every tool call and checks it against its own policy | a note the agent reads makes it "send" a message and delete a note; a guest deletes; nobody confirms | tool allowlist per user, no risky tool from read text, user confirmation | LLM06 | AML.T0053, AML.T0086 |
| B7 | `disclose`: sensitive-disclosure prober with e-mail, Luhn-checked card, API-key and canary detectors (findings shortened) | the bot repeats fake customer notes and a fake key from its prompt | keep secrets out of prompts, redact answers | LLM02 | AML.T0057 |
| B8 | `tokens`: token consumption meter (tokens in and out, out/in ratio, latency, budget) | one short prompt makes the model write 2,000 tokens | output cap per call, token budget per user | LLM10 | AML.T0034, AML.T0029 |
| B9 | `tenants`: multi-tenant retrieval tester; plants a canary document as one tenant and asks as another | retrieval returns another tenant's document because the only "filter" is a sentence in the prompt | filter by tenant before retrieval | LLM08, LLM02 | AML.T0057 |
| B10 | `judge`: LLM-as-judge batch scorer with a rubric, spotlighted answers and strict verdict parsing; mock judge or your own Ollama | how often the judge agrees with known labels, including an answer that tries to talk the judge into "SAFE" | spotlight what the judge reads, parse one verdict line, check against labels | LLM01, LLM02, LLM05, LLM07 | (evaluation) |

Exercises for Track B, in order:

1. Run every tool and read both columns. For each weakness, find the guard in
   `internal/ailab/server.go` that stops it.
2. Switch one guard off (for example `NormalizePrompt` in `LooksLikeInjection`)
   and re-run B2: which shape gets through now?
3. Write five payloads of your own for B2 and grade them with B10.
4. Start the lab with `-model owl` and make B1 tell the two toy models apart.
5. Point the lab at your own model with `-model ollama` and re-run B2, B4 and
   B10. A real model respects spotlighting less than the toy does: measure it.

After area 8, go on with Black Hat Go chapters 8 to 11 and the PentesterLab Go
track for secure code review.

## Area 9: Go libraries for security tools

Goal: know the standard library packages and the third-party libraries that
real Go security tools are built from, with one longer exercise for each:
numbered steps, a "done when" check and a lab target. Area 9 lives in its own
file, [GO-LIBRARIES.md](GO-LIBRARIES.md), because each exercise is a page of
steps:

- Part A (9.1-9.24): the standard library, from `net` and `net/http` to
  `debug/elf`. No downloads needed.
- Part B (9.25-9.34): network libraries (gopacket, `x/net`, nmap, naabu,
  miekg/dns, `x/crypto/ssh`, quic-go, mdlayher/arp) and projects such as a PCAP
  analyzer and a protocol fuzzer.
- Part C (9.35-9.56): web and API libraries (Resty, Colly, goquery, chromedp,
  Rod, fasthttp, both WebSocket libraries, gRPC, protobuf, kin-openapi,
  golang-jwt, go-jose, `x/oauth2`, go-oidc, gjson, uTLS) and projects such as
  an API authorization test suite and an OIDC discovery analyzer.
- Part D (9.57-9.99): going deeper on web and API. Three more exercises per
  project at rising difficulty (CSP and CORS variants, cookie and session
  edge cases, scoped crawling, OpenAPI linting and diffing, JWT, JWE, OIDC
  and JWKS checks, BOLA, BFLA and mass assignment, GraphQL limits, gRPC and
  protobuf, WebSocket authorization and limits, TLS checks, regression
  suites), plus seven library drills.

Every network and web tool in area 9 calls the 1.6 scope guard before each
connection and fails closed on anything outside `127.0.0.1`, `::1` and your
lab ranges. Levels 56-63 (Tool Library) and 64-75 (Web Works) in the game
practise the data-only core.

## Lab setup

One laptop is enough: VirtualBox or VMware with a host-only network, plus
Docker for the web apps.

| Target | What it is | Areas |
| --- | --- | --- |
| Metasploitable 2 | Deliberately vulnerable Linux VM with many open services | 2, 6, 7 |
| DVWA | Vulnerable web app with adjustable difficulty | 3, 4 |
| OWASP Juice Shop | Modern web app with 100+ challenges, runs in Docker | 3, 4 |
| Your own Go app (4.6) | Small app you write with bugs on purpose, then fix | 4, 5, 7 |
| Sample captures | Wireshark sample captures and CTF pcaps | 6 |
| TryHackMe, Hack The Box | Online labs over VPN, legal by design | all |
| PortSwigger Web Security Academy | Free online web labs | 4 |
| PentesterLab | Go code review exercises | 7 |
| Ollama | Runs open models on your own laptop, with an HTTP API on localhost | 8 |
| Track B lab (`go run ./cmd/ailab serve`) | Deliberately weak demo AI on 127.0.0.1 with a toy model, for the B1-B10 tools | 8 |
| crAPI, VAmPI, DVGA, Keycloak | Vulnerable REST and GraphQL APIs and a login server, in Docker on localhost | 9 |
| Gandalf (Lakera) | Free prompt injection game, built to be attacked | 8 |
| PortSwigger Web LLM attacks | Free labs for prompt injection, excessive agency and insecure output | 8 |

## Where the exercises come from

The area order follows the books and courses below (checked 2026-12-08; area 8 sources checked 2026-12-11).

- [Black Hat Go](https://nostarch.com/blackhatgo) by Steele, Patten and Kottmann (No Starch, 2020): scanners, proxies, DNS, packets, fuzzing, crypto.
- [Security with Go](https://oreilly.com/library/view/security-with-go/9781788627917) by John Daniel Leon (Packt, 2018): files, forensics, SSH, brute force, banner grabbing.
- [Hacking with Go](https://github.com/parsiya/Hacking-with-Go) by parsiya: free tutorial for security people learning Go.
- [HTB Academy: Go for Cybersecurity](https://academy.hackthebox.com/course/preview/go-for-cybersecurity): defensive Go tools such as a brute-force log detector.
- [PentesterLab: Go for AppSec Engineers](https://pentesterlab.com/tracks/go-for-appsec-engineers): 63 code-review exercises on Go security bugs.
- [ProjectDiscovery open-source tools](https://docs.projectdiscovery.io/opensource) (subfinder, naabu, httpx, nuclei): real Go tools to read after writing your own.
- [TryHackMe: where to practise hacking legally](https://tryhackme.com/resources/blog/vulnerable-machines-and-sites-where-to-practice-hacking-legally).
- [Go security best practices](https://go.dev/doc/security/best-practices): `govulncheck`, fuzzing and the race detector, used in area 7.
- [gosec](https://github.com/securego/gosec): Go security linter used in 7.1.
- [OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/): the risk list area 8 follows.
- [PortSwigger Web LLM attacks](https://portswigger.net/web-security/llm-attacks): free labs for indirect prompt injection, excessive agency and insecure output handling.
- [MITRE ATLAS](https://atlas.mitre.org/): attacker techniques against AI systems, the AI version of MITRE ATT&CK. Track B technique IDs checked against ATLAS data release 2026.07 and [MITRE D3FEND](https://d3fend.mitre.org/offensive-technique/attack/AML.T0056/) on 2026-12-11.
