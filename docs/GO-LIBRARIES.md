# Area 9: Go libraries for security tools

This is area 9 of the [security roadmap](SECURITY-ROADMAP.md). Areas 1 to 8
teach the ideas; this area walks through the Go packages and libraries that
real security tools are built from, with at least one longer exercise for each.
Every exercise has a goal, numbered steps, a "done when" check and the lab it
runs in. Do part A first: most of part B and part C builds on it.

Levels 56-63 in the game (the Tool Library) practise the data-only core of
exercises 9.3, 9.8, 9.9, 9.10, 9.11, 9.13, 9.14, 9.15, 9.36 and 9.48, right
in the browser. The reading lesson [GO-PENTEST-LESSON.md](GO-PENTEST-LESSON.md)
has worked answers for small versions of 9.1 (`net`), 9.4 (`crypto/tls`),
9.6 (`net/http`) and 9.20 (`net/http/httptest`) in `internal/pentestlesson`.

## Scope rules for this area

The rules at the top of the roadmap apply to every exercise. On top of them:

- **One scope guard, everywhere.** Build `scope.Check(host)` once (exercise
  1.6) and call it in every tool, before every connection. It accepts only
  `127.0.0.1`, `::1` and the lab ranges you list in a `scope.txt` file (your
  host-only network, for example `192.168.56.0/24`). Anything else fails
  closed: the tool prints why and exits. A name is resolved first and every
  address it returns is checked.
- **Lab targets only.** Network and web tools point at services you run
  yourself: local servers, Docker containers on `127.0.0.1`, your Kali lab or
  VMs on a host-only network. No exercise scans, crawls or fuzzes anyone
  else's system.
- **No credential lists, no brute force.** Logins use accounts you created in
  the lab. Where an exercise sends many requests, it has a hard cap (at most
  a few hundred requests) and a rate limit (exercise 1.7).
- **Small, harmless payloads.** Where a test needs a marker, use a unique
  string such as `gq-marker-7f3a` or a page title change, never a working
  attack.
- **Every attack has a defence.** Exercises marked **D** are detectors or
  fixes. Run them next to the matching tool.

## Overview

| Part | What it covers | Exercises |
| --- | --- | --- |
| A | Go standard library for penetration testers | 9.1-9.24 (one per package) |
| B | Network libraries and projects | 9.25-9.34 |
| C | Web and API libraries and projects | 9.35-9.56 |

Start with 9.1 (`net`), 9.6 (`net/http`), 9.9 (`encoding/json`),
9.13 (`sync`), 9.14 (`context`) and 9.19 (`testing`).

## Part A: the standard library

No third-party code is needed for any exercise in this part.

| # | Package | Exercise | Priority | Level |
| --- | --- | --- | --- | --- |
| 9.1 | `net` | TCP port scanner with open, closed and filtered results | Essential | 36 |
| 9.2 | `net` (UDP, DNS) | Lab resolver and UDP probe | Essential | |
| 9.3 | `net/url` | Link and parameter inventory, open redirect finder | Essential | 56 |
| 9.4 | `crypto/tls` | TLS version and cipher analyzer | Essential | |
| 9.5 | `crypto/x509` | Certificate inspector with your own test certificates | High | |
| 9.6 | `net/http` | Safe HTTP client for tools | Essential | 39 |
| 9.7 | `encoding/xml` | Nmap XML and SOAP reader, and why Go's parser ignores XXE | High | |
| 9.8 | `encoding/base64` | Base64 blob finder for logs and responses | High | 59 |
| 9.9 | `encoding/binary` | DNS header parser by hand | High | 57 |
| 9.10 | `encoding/hex` | Hexdump and binary diff tool | High | 57 |
| 9.11 | `encoding/json` | API response differ (excess data exposure) | Essential | 58 |
| 9.12 | `bufio` | Wordlist streamer for very large files | High | |
| 9.13 | `sync` | Worker pool with a shared, locked result map | Essential | 62 |
| 9.14 | `context` | Timeouts, Ctrl+C and budgets in one tool | Essential | 63 |
| 9.15 | `regexp` | Secret scanner for your own code | High | 61 |
| 9.16 | `os/exec` | Safe wrapper for outside tools (no shell) | High | |
| 9.17 | `crypto/sha256` | Release checksum verifier | High | 43, 52 |
| 9.18 | `crypto/rand` | Token generator and a predictable-token demo | High | |
| 9.19 | `testing` | Table tests and fuzzing for the scope guard | Essential | |
| 9.20 | `net/http/httptest` | Fake lab server for testing tools offline | Essential | |
| 9.21 | `flag` | Subcommands, required flags and a scope file | High | |
| 9.22 | `log/slog` | JSON audit log of every request a tool sends | High | |
| 9.23 | `debug/elf` | Linux binary hardening report | Medium | 45 |
| 9.24 | `debug/pe`, `debug/macho` | Windows and macOS binary reports | Medium | 45 |

### 9.1 `net`: TCP port scanner (Beginner)

Goal: the classic first tool, done properly.

1. Read a target and a port list (`22,80,8000-8010`, reuse 1.3) from flags.
2. Call `scope.Check` on the target and stop if it fails.
3. For each port, call `net.DialTimeout("tcp", addr, 800*time.Millisecond)`.
4. Sort the error: a connection means **open**, "connection refused" means
   **closed** (use `errors.Is(err, syscall.ECONNREFUSED)`), a timeout means
   **filtered** (`var ne net.Error; errors.As(err, &ne) && ne.Timeout()`).
5. Run ports through the 1.4 worker pool, 1.7 rate limit at 100 a second.
6. Print a sorted table and a summary line.

Done when: scanning `127.0.0.1` while `python3 -m http.server 8000` runs shows
8000 open, and a port blocked by a lab firewall rule shows filtered.
Lab: localhost, Metasploitable 2. Detector: run 2.11 next to it.

### 9.2 `net`: lab resolver and UDP probe (Beginner)

Goal: control which DNS server your tools ask, and see why UDP is harder.

1. Build a `net.Resolver` with `PreferGo: true` and a `Dial` function that
   always dials your lab DNS server (`127.0.0.1:5353` from exercise 3.4).
2. Look up A, MX and TXT records for your lab zone through it.
3. Write a UDP probe: send one DNS query packet to `127.0.0.1:5353` with
   `net.DialUDP`, wait with `SetReadDeadline`, and print the reply length.
4. Send the same probe to a closed UDP port and explain why "no answer" can
   mean closed or filtered.

Done when: the resolver never uses the system DNS (check with 2.10 listening
on port 53 of a lab VM) and the probe prints "answer" or "no answer".
Lab: localhost.

### 9.3 `net/url`: link and parameter inventory (Beginner)

Goal: turn a pile of links into a list of inputs worth testing.

1. Read URLs, one per line, from a file (for example the output of 9.38).
2. Parse each with `url.Parse`; skip and count the ones that fail.
3. Keep only links whose host passes `scope.Check`.
4. Group by host and path; collect the parameter names from `u.Query()`.
5. Flag parameters that look like redirects (`next`, `url`, `return`,
   `redirect`) and check their values: a value with another host or a
   `javascript:` scheme is a likely open redirect (level 56).
6. Print a sorted report: path, parameters, warnings.

Done when: the report for your crawl of Juice Shop lists every parameter once
and the redirect check has a table test. Lab: Juice Shop on localhost.

### 9.4 `crypto/tls`: TLS configuration analyzer (Beginner)

Goal: say which TLS versions and ciphers a lab server accepts.

1. For each version from TLS 1.0 to 1.3, dial with `tls.Dial` and a config
   whose `MinVersion` and `MaxVersion` are both that version.
2. Record which versions succeed and the cipher suite picked
   (`conn.ConnectionState().CipherSuite`, `tls.CipherSuiteName`).
3. For TLS 1.2, try each suite in `tls.CipherSuites()` and
   `tls.InsecureCipherSuites()` alone, and list the ones the server accepts.
4. Flag TLS 1.0, TLS 1.1 and any insecure suite.
5. Set `InsecureSkipVerify` only for your own self-signed lab server, behind a
   `-lab-cert` flag, and say so in the output.

Done when: an nginx container you configure with TLS 1.0 enabled is flagged,
and the same container with `ssl_protocols TLSv1.2 TLSv1.3` passes.
Lab: a local nginx or Go HTTPS server.

### 9.5 `crypto/x509`: certificate inspector (Beginner)

Goal: read every certificate in a chain and spot the usual problems.

1. Make test certificates with `x509.CreateCertificate`: a good one, an
   expired one, one with a 1024-bit RSA key and a self-signed one.
2. Serve each from a local Go HTTPS server on `127.0.0.1`.
3. Connect and loop over `ConnectionState().PeerCertificates`.
4. Print subject, issuer, `NotBefore`, `NotAfter`, days left, `DNSNames`, key
   type and size, and signature algorithm.
5. Flag: expired or under 30 days left, RSA under 2048 bits, SHA-1 signature,
   self-signed, a host name not in `DNSNames` (`cert.VerifyHostname`).

Done when: each of your four test certificates gets exactly the warnings you
planted. Lab: localhost.

### 9.6 `net/http`: a safe HTTP client for tools (Beginner)

Goal: one client that every web tool in this area reuses.

1. Make an `http.Client` with a 10 second `Timeout` and a `Transport` with
   dial, TLS handshake and response header timeouts.
2. Put `scope.Check` inside the transport's `DialContext`, so even a redirect
   cannot leave the lab.
3. Use `CheckRedirect` to follow at most 3 redirects and record each hop.
4. Set a clear `User-Agent` such as `gq-lab-tool/0.1` so your lab logs show
   which requests were yours.
5. Add an optional `-proxy http://127.0.0.1:8080` flag so you can watch the
   traffic in Burp or ZAP.
6. Read at most 1 MB of each body (`io.LimitReader`).

Done when: a redirect from your lab app to an outside site is refused by the
scope check, and a test with 9.20 proves it. Lab: localhost.

### 9.7 `encoding/xml`: Nmap XML and SOAP reader (Intermediate)

Goal: read XML reports and XML APIs, and understand one bug class.

1. Run `nmap -oX scan.xml 127.0.0.1` on your own machine.
2. Define structs with `xml:"host"`, `xml:"port"`, `xml:"portid,attr"` tags and
   `xml.Unmarshal` the report.
3. Print hosts with their open ports and service names.
4. Build a tiny SOAP endpoint in your 4.6 app and parse its `Envelope/Body`
   response the same way.
5. Read about XXE (XML external entities). Send your own parser a document
   with a `<!DOCTYPE>` that defines an external entity, and show that Go's
   `encoding/xml` does not load it.

Done when: the report matches nmap's normal output and your notes explain why
Go is safe from XXE by default. Lab: localhost.

### 9.8 `encoding/base64`: Base64 blob finder (Beginner)

Goal: find encoded data hiding in logs and responses.

1. Read text from a file or a saved HTTP response.
2. Find runs of 16+ Base64 characters with a regexp.
3. Try `base64.StdEncoding`, `URLEncoding`, `RawStdEncoding` and
   `RawURLEncoding` on each run.
4. Keep decodes that are mostly printable text; mark JSON and JWT parts
   (level 59).
5. Flag decodes that contain words like `password`, `token` or `secret`.

Done when: it finds the fake secrets you planted in a sample log, in all four
encodings. Lab: local files.

### 9.9 `encoding/binary`: DNS header parser by hand (Intermediate)

Goal: read a real binary protocol without a library.

1. Capture one DNS query and answer to your lab DNS server and save the bytes.
2. Parse the 12-byte header with `binary.BigEndian.Uint16`: ID, flags,
   question, answer, authority and additional counts.
3. Decode the flags into QR, opcode, AA, TC, RD, RA and RCODE with bit masks.
4. Parse the question name (length-prefixed labels) and check every length
   against the bytes left, like level 57.
5. Refuse compression pointers that point forward or loop.

Done when: your output matches Wireshark for both packets, and 9.33 fuzzes
the parser without a crash. Lab: local captures.

### 9.10 `encoding/hex`: hexdump and binary diff (Beginner)

Goal: look at raw bytes the way analysts do.

1. Print a file as `hex.Dump` does, then write your own version with offsets,
   16 bytes per row and a printable-text column.
2. Add `-skip` and `-n` flags to show only part of a file.
3. Compare two files byte by byte and print the offsets that differ, with
   both values in hex.
4. Use it to compare two builds of the same Go program.

Done when: your dump matches `xxd` on three files. Lab: your own files.

### 9.11 `encoding/json`: API response differ (Intermediate)

Goal: spot APIs that send more data than the screen needs.

1. Save the JSON answer of the same endpoint for two lab users.
2. Decode both into `any` and flatten them into `path = value` pairs
   (`user.address.city = ...`).
3. Print paths that only one user's answer has, and paths whose values belong
   to the other user (level 58's BOLA check).
4. List fields the web page never shows but the API sends, such as `role`,
   `email` or `password_hash`.
5. Decode into a struct with `DisallowUnknownFields` to show the strict way.

Done when: it finds the extra fields in a crAPI or VAmPI endpoint you call as
two users. Lab: crAPI or VAmPI on localhost.

### 9.12 `bufio`: wordlist streamer (Beginner)

Goal: read huge files without loading them into memory.

1. Generate a 1,000,000-line test wordlist yourself.
2. Read it with `bufio.Scanner`; raise the buffer with `scanner.Buffer` so very
   long lines do not stop it, and check `scanner.Err()`.
3. Skip blank lines and `#` comments, trim spaces, and remove duplicates with a
   map, printing how many were dropped.
4. Send the words on a channel to a consumer, so other tools can stream them.
5. Measure memory with `runtime.ReadMemStats` before and after.

Done when: memory stays flat while the file grows ten times bigger.
Lab: laptop.

### 9.13 `sync`: worker pool with shared results (Intermediate)

Goal: many goroutines, one safe result map (level 62).

1. Start N workers that read jobs from a channel.
2. Use `sync.WaitGroup` so `main` waits for all of them.
3. Save results in a map guarded by `sync.Mutex`.
4. Load the config once with `sync.Once`, however many workers ask.
5. Remove the mutex, run with `go test -race`, read the race report, and put
   the mutex back.

Done when: `go test -race` is clean and the results are the same on every
run. Lab: laptop.

### 9.14 `context`: timeouts, Ctrl+C and budgets (Intermediate)

Goal: a tool that always stops cleanly (level 63).

1. Make the root context with `signal.NotifyContext(ctx, os.Interrupt)`.
2. Wrap it with `context.WithTimeout` from a `-max-time` flag.
3. Give each request its own short timeout with
   `http.NewRequestWithContext` or `net.Dialer.DialContext`.
4. Cancel everything when a request budget (`-max-requests`) is used up.
5. On exit, print why it stopped: finished, timeout, budget or Ctrl+C.

Done when: Ctrl+C in the middle of a scan prints partial results and exits in
under a second. Lab: localhost.

### 9.15 `regexp`: secret scanner (Beginner)

Goal: find secrets before they reach git.

1. Walk a folder of your own code with `filepath.WalkDir`.
2. Match patterns for private key headers, AWS-style key IDs, `sk-` keys
   and `password = "..."` lines.
3. Print file, line number and a shortened match (never the whole secret).
4. Support a `.secretignore` file for test fixtures.
5. Write table tests with fake keys for every pattern, plus normal lines that
   must not match.

Done when: it finds the fake keys you plant and nothing in a clean project.
Lab: your own code.

### 9.16 `os/exec`: safe wrapper for outside tools (Intermediate)

Goal: call tools like nmap from Go without opening a command injection hole.

1. Run `nmap -sV -oX - <target>` with `exec.CommandContext`, passing each
   argument separately, never through `sh -c`.
2. Check the target with `scope.Check` and refuse values that start with `-`
   (they would be read as options).
3. Capture stdout and stderr separately and stop the tool when the context
   ends.
4. Show the bug in a throwaway copy: build the command as one string for
   `sh -c`, pass a target like `127.0.0.1;id`, and see `id` run.
5. **D** Write a test that proves the safe version treats that input as one
   bad host name.

Done when: the test passes and the unsafe copy is deleted. Lab: localhost.

### 9.17 `crypto/sha256`: release checksum verifier (Beginner)

Goal: check a downloaded tool before you run it.

1. Download a release and its `SHA256SUMS` file for a tool you use.
2. Hash the file while streaming it (`io.Copy` into `sha256.New()`).
3. Find the matching line in `SHA256SUMS` and compare in constant time
   (`subtle.ConstantTimeCompare`).
4. Print OK or a clear warning, and exit with a non-zero code on a mismatch.
5. Flip one byte in a copy and show the warning.

Done when: it passes on the real file and fails on the changed copy.
Lab: laptop.

### 9.18 `crypto/rand`: tokens done right (Beginner)

Goal: see why `math/rand` must never make secrets.

1. Write `NewToken(n int) string` with `crypto/rand.Read` and
   `base64.RawURLEncoding`.
2. Write the bad version with `math/rand` seeded from the time.
3. Generate ten bad tokens, then rebuild them from the seed: they are
   predictable.
4. Use `NewToken` for session IDs and CSRF tokens in your 4.6 app.

Done when: the demo shows the bad tokens rebuilt and the good ones cannot be.
Lab: laptop.

### 9.19 `testing`: tests for the scope guard (Essential)

Goal: the most important code in your tools gets the best tests.

1. Write a table test for `scope.Check`: lab IPs pass; outside IPs, IPv6
   forms, `0.0.0.0`, `localhost` names and odd forms like `127.1` behave as
   you decided.
2. Add a fuzz test (`func FuzzCheck(f *testing.F)`) that checks
   `Check` never panics and never accepts an address outside the list.
3. Run `go test -fuzz=FuzzCheck -fuzztime=60s` and fix what it finds.
4. Add a benchmark and a coverage report (`go test -cover`).

Done when: coverage of the scope package is over 90% and the fuzzer runs
clean for 10 minutes. Lab: laptop.

### 9.20 `net/http/httptest`: fake lab server (Essential)

Goal: test web tools without any real server.

1. Use `httptest.NewServer` to serve pages with good and bad security headers,
   cookies and redirects.
2. Use `httptest.NewTLSServer` for the TLS checks (9.4, 9.5) and pass its
   `Client()` to your code.
3. Point 9.6, 9.35 and 9.36 at it in tests and check every finding.
4. Use `httptest.NewRecorder` to unit-test your own handlers and middleware
   (4.11) without a network.

Done when: `go test ./...` for your web tools needs no network at all.
Lab: laptop.

### 9.21 `flag`: subcommands and a scope file (Beginner)

Goal: a tool that is hard to point at the wrong thing.

1. Build `gqtool scan|headers|tls` subcommands with `flag.NewFlagSet`.
2. Make `-scope scope.txt` required; refuse to run without it.
3. Validate every flag (ports 1-65535, rate 1-200, timeout under a minute)
   and print `-h` help with an example.
4. Add `-dry-run`: print what would be sent, and send nothing.

Done when: running with no scope file prints a friendly error and exits 2.
Lab: laptop.

### 9.22 `log/slog`: audit log for tools (Beginner)

Goal: be able to prove what your tool did and did not touch.

1. Make a `slog.NewJSONHandler` logger writing to `audit.jsonl`.
2. Log every request: time, tool, target, port or URL, result, duration.
3. Log every scope refusal at `Warn` level.
4. Write a small reader that sums the log: targets touched, refusals, errors.
5. **D** Feed the log to your 2.11 or 3.11 detector.

Done when: the summary for a lab session lists only lab addresses.
Lab: laptop.

### 9.23 `debug/elf`: Linux binary report (Medium)

Goal: read a program's structure without running it.

1. Build a small Go and a small C program for Linux.
2. Open each with `elf.Open` and print class, machine, entry point and
   sections.
3. List imported libraries (`ImportedLibraries`) and symbols, and say whether
   the binary is stripped.
4. Check hardening: PIE (`ET_DYN`), a non-executable stack (`PT_GNU_STACK`
   flags) and RELRO (`PT_GNU_RELRO`).
5. Print readable strings from `.rodata` (reuse 6.8).

Done when: building the C program with and without `-z execstack -no-pie`
changes the report. Lab: your own binaries.

### 9.24 `debug/pe` and `debug/macho`: Windows and macOS reports (Medium)

Goal: the same report for the other two platforms.

1. Cross-compile one Go program with `GOOS=windows` and `GOOS=darwin`.
2. Open the Windows file with `pe.Open`: machine, sections, imported DLLs and
   functions (`ImportedSymbols`), and the ASLR and DEP bits in
   `DllCharacteristics`.
3. Open the macOS file with `macho.Open`: CPU, load commands, imported
   libraries and the PIE flag.
4. Make one `report` command that reads the magic bytes (level 45) and picks
   ELF, PE or Mach-O by itself.

Done when: one command reports all three builds of your program.
Lab: your own binaries.

## Part B: network libraries

These need `go get`. Pin versions in `go.mod` and run `govulncheck` after
each new dependency (7.2).

| # | Library | Project | Difficulty |
| --- | --- | --- | --- |
| 9.25 | `github.com/gopacket/gopacket` (fork of `google/gopacket`) | PCAP traffic analyzer with a scan detector | Intermediate |
| 9.26 | `golang.org/x/net` (`icmp`, `ipv4`, `ipv6`, `http2`) | ICMP lab sweep and HTTP/2 frame logger | Intermediate |
| 9.27 | `github.com/Ullaakut/nmap/v3` | Nmap report generator and scan differ | Intermediate |
| 9.28 | `github.com/projectdiscovery/naabu/v2` | Port scanning integration behind your scope guard | Intermediate |
| 9.29 | `github.com/miekg/dns` (v2: `codeberg.org/miekg/dns`) | DNS record analyzer | Beginner |
| 9.30 | `golang.org/x/crypto/ssh` | SSH configuration tester | Intermediate |
| 9.31 | `github.com/quic-go/quic-go` | HTTP/3 protocol analyzer | Advanced |
| 9.32 | `github.com/mdlayher/arp` | ARP discovery and an ARP spoof detector | Intermediate |
| 9.33 | `testing`, `encoding/binary` | Network protocol fuzzer | Advanced |
| 9.34 | `net`, `sync`, `context` | Concurrent network inventory | Intermediate |

The other projects in this list are 9.1 (TCP port scanner), 9.29 (DNS record
analyzer) and 9.4 with 9.5 (TLS certificate inspector).

### 9.25 gopacket: PCAP traffic analyzer (Intermediate)

1. Open a sample capture with `pcap.OpenOffline` (or `pcapgo` to avoid cgo).
2. Loop with `gopacket.NewPacketSource` and decode Ethernet, IPv4, IPv6, TCP,
   UDP and DNS layers.
3. Report top talkers, top ports, protocols and every DNS question.
4. **D** Flag a SYN scan: one source sending SYNs to 20+ ports with few
   completed handshakes.
5. Make the 9.1 scanner's traffic in your lab, capture it with tcpdump, and
   check the detector catches it.

Done when: the detector names your scanner's address and nothing else in a
normal capture. Lab: sample captures, your own lab captures.

### 9.26 golang.org/x/net: ICMP sweep and HTTP/2 frames (Intermediate)

1. Use `icmp.ListenPacket("udp4", "0.0.0.0")` (unprivileged ping on Linux,
   after setting `net.ipv4.ping_group_range`) to ping lab hosts.
2. Check every address with `scope.Check`; cap at one /24 and 50 pings a
   second.
3. Report which hosts answer and their round-trip time.
4. Run your own HTTP/2 server (`http.Server` with TLS) and log the frames a
   client sends with `x/net/http2`'s `Framer`.

Done when: the sweep finds the VMs on your host-only network, and the frame
log shows SETTINGS, HEADERS and DATA frames. Lab: host-only network,
localhost.

### 9.27 Ullaakut/nmap: report generator (Intermediate)

1. Run a scan of one lab host with `nmap.NewScanner(ctx,
   nmap.WithTargets(...), nmap.WithServiceInfo())` after `scope.Check`.
2. Or read a saved XML report (from 9.7) with the library's parser.
3. Write the results as JSON and as a Markdown table.
4. Compare two reports and list new, closed and changed services.
5. **D** Run it nightly on your lab and alert when a new port opens.

Done when: opening a new service on a lab VM shows up in the diff.
Lab: Metasploitable 2, your lab VMs.

### 9.28 naabu: port scanning integration (Intermediate)

1. Use naabu as a library (`runner.Options` with `Host`, `Ports`, `Rate`,
   `OnResult`).
2. Filter the host list through `scope.Check` before naabu sees it.
3. Set a low rate (100 a second) and a port cap.
4. Compare its results with your own 9.1 scanner on the same lab host.
5. Write down two ideas from naabu's source to copy into yours.

Done when: both scanners agree on the lab host. Lab: Metasploitable 2.

### 9.29 miekg/dns: DNS record analyzer (Beginner)

1. Query A, AAAA, MX, NS, TXT and CAA records with `dns.Client.Exchange`
   against your lab DNS server (3.4) or your own domain.
2. Check mail settings: is there an SPF record, a DMARC record at
   `_dmarc.<zone>`, and is the policy `p=none`?
3. Flag a missing CAA record.
4. Try a zone transfer (AXFR) only against your own lab DNS server, first
   open, then restricted, and show the difference.

Done when: your lab zone report flags exactly the settings you left out.
Lab: your own domain, your lab DNS server.

### 9.30 x/crypto/ssh: SSH configuration tester (Intermediate)

1. Connect to a lab VM's SSH server with your own key
   (`ssh.PublicKeys`), never with guessed passwords.
2. Use a `HostKeyCallback` that records the host key type and fingerprint and
   checks it against a `known_hosts` file (`knownhosts.New`).
3. Record the key exchange, cipher and MAC algorithms the server accepts by
   connecting with one algorithm at a time in `ssh.Config`.
4. Flag weak ones: `ssh-rsa` with SHA-1, CBC ciphers, `diffie-hellman-group1`.
5. **D** Warn loudly when a host key changes.

Done when: hardening the VM's `sshd_config` removes the warnings.
Lab: your lab VMs.

### 9.31 quic-go: HTTP/3 protocol analyzer (Advanced)

1. Run your own HTTP/3 server with `quic-go/http3` and a self-signed
   certificate on `127.0.0.1`.
2. Serve the same site over HTTP/1.1 with an `Alt-Svc` header.
3. Write a client that reads `Alt-Svc`, then connects over HTTP/3 with
   `http3.Transport`.
4. Report QUIC version, ALPN, handshake time and whether 0-RTT was used.
5. Compare page load time over HTTP/1.1, HTTP/2 and HTTP/3.

Done when: the report shows all three protocols working against your server.
Lab: localhost.

### 9.32 mdlayher/arp: ARP discovery and spoof detector (Intermediate)

1. Open your host-only interface with `arp.Dial` and refuse any interface
   whose network is not in `scope.txt`.
2. Send one request per address in the /24, slowly, and list IP and MAC
   pairs.
3. **D** Watch ARP replies and alert when an IP's MAC address changes.
4. Test the detector by changing a lab VM's MAC address.

Done when: the detector fires once for the change and stays quiet otherwise.
Lab: host-only network.

### 9.33 Network protocol fuzzer (Advanced)

1. Write a parser for a small TLV protocol (type, length, value) of your own
   design, and the 9.9 DNS parser.
2. Write fuzz tests with `testing.F`, seeded with valid messages.
3. Run `go test -fuzz` until it finds a crash (length bugs come fast).
4. Save the crashing input in `testdata/fuzz`, fix the parser, and keep the
   input as a regression test.
5. Track how many inputs per second the fuzzer runs.

Done when: both parsers survive 30 minutes of fuzzing. Lab: laptop.

### 9.34 Concurrent network inventory (Intermediate)

1. Read the lab ranges from `scope.txt`.
2. Discover live hosts (9.26 or TCP connects), then scan common ports (9.1)
   with a worker pool (9.13) under one context (9.14).
3. Grab banners (2.6) and guess services (2.7).
4. Save one JSON inventory per run, and diff it with the last run.

Done when: one command maps your whole lab in under a minute and stops cleanly
on Ctrl+C. Lab: host-only network.

## Part C: web and API libraries

Run the targets in Docker on `127.0.0.1`: OWASP Juice Shop, crAPI and VAmPI
(vulnerable APIs), DVGA (vulnerable GraphQL) and Keycloak (a login server for
OAuth and OIDC). Your own 4.6 app is a target too.

| # | Library | Project | Difficulty |
| --- | --- | --- | --- |
| 9.35 | `net/http` | HTTP security header checker (CSP, HSTS, CORS) | Beginner |
| 9.36 | `net/http` | Cookie security analyzer | Beginner |
| 9.37 | `resty.dev/v3` (Resty) | API authorization test suite (BOLA, BFLA) | Intermediate |
| 9.38 | `github.com/gocolly/colly/v2` | Website crawler | Beginner |
| 9.39 | `github.com/PuerkitoBio/goquery` | Form and input extractor | Beginner |
| 9.40 | `github.com/chromedp/chromedp` | Browser checks for DOM issues | Intermediate |
| 9.41 | `github.com/go-rod/rod` | API endpoint discovery from a single-page app | Intermediate |
| 9.42 | `github.com/valyala/fasthttp` | Callback catcher for SSRF labs | Intermediate |
| 9.43 | `github.com/gorilla/websocket` | WebSocket analyzer | Intermediate |
| 9.44 | `github.com/coder/websocket` | Hardened WebSocket server (the fix) | Intermediate |
| 9.45 | `google.golang.org/grpc` | gRPC client with reflection | Intermediate |
| 9.46 | `google.golang.org/protobuf` | Raw Protocol Buffers decoder | Intermediate |
| 9.47 | `github.com/getkin/kin-openapi` | OpenAPI analyzer | Intermediate |
| 9.48 | `github.com/golang-jwt/jwt/v5` | JWT inspector and strict validator | Beginner |
| 9.49 | `github.com/go-jose/go-jose/v4` | JWS and JWE with a local JWKS | Intermediate |
| 9.50 | `golang.org/x/oauth2` | OAuth 2.0 flow checker | Intermediate |
| 9.51 | `github.com/coreos/go-oidc/v3` | OIDC discovery analyzer | Intermediate |
| 9.52 | `github.com/tidwall/gjson` | JSON response analysis | Beginner |
| 9.53 | `github.com/refraction-networking/utls` | ClientHello fingerprint research | Advanced |
| 9.54 | `net/http`, `encoding/json` | GraphQL client | Intermediate |
| 9.55 | `crypto/tls`, `crypto/x509`, uTLS | TLS configuration analyzer (joins 9.4, 9.5, 9.53) | Intermediate |
| 9.56 | `testing`, `httptest`, Resty | API regression testing framework | Intermediate |

### 9.35 HTTP security header checker (Beginner)

1. Fetch each lab URL with the 9.6 client.
2. Check `Content-Security-Policy` (present, no `unsafe-inline`, no `*`
   script source), `Strict-Transport-Security` (on HTTPS, `max-age` of at
   least 6 months), `X-Content-Type-Options: nosniff` and frame protection
   (level 39).
3. CORS: send `Origin: http://gq-test.invalid` and flag an
   `Access-Control-Allow-Origin` that echoes it, worst of all with
   `Access-Control-Allow-Credentials: true`.
4. Score each URL and print a table.
5. Test every rule against 9.20.

Done when: Juice Shop's findings match a manual check in the browser.
Lab: Juice Shop, your own app.

### 9.36 Cookie security analyzer (Beginner)

1. Log in to the lab app and collect cookies with `resp.Cookies()`.
2. For each, check `Secure`, `HttpOnly`, `SameSite`, `Path`, `Domain` and
   expiry (level 60).
3. Flag session-looking cookies (`session`, `sid`, `token`) without
   `HttpOnly` or `Secure`, and `SameSite=None` without `Secure`.
4. Check the session cookie changes after login (session fixation).

Done when: the report is right for DVWA and for your fixed 4.6 app.
Lab: DVWA, your own app.

### 9.37 Resty: API authorization test suite (Intermediate)

1. Create two normal users and one admin in crAPI or VAmPI.
2. Make one Resty client per user with its token (`SetAuthToken`), the 9.6
   timeouts and a base URL on `127.0.0.1`.
3. List the endpoints (from 9.47) and the object IDs each user owns.
4. BOLA: ask for user A's objects with user B's token. BFLA: call admin
   endpoints with a normal user's token.
5. Print a matrix: endpoint, user, expected answer, real answer.
6. **D** Fix one finding in your own 4.6 app and turn the row into a test
   (9.56).

Done when: the matrix finds the planted BOLA bugs in crAPI or VAmPI.
Lab: crAPI or VAmPI on localhost.

### 9.38 Colly: website crawler (Beginner)

1. Make a collector with `colly.AllowedDomains("127.0.0.1")`,
   `colly.MaxDepth(3)` and a `LimitRule` with a delay and parallelism of 2.
2. Visit links (`OnHTML("a[href]")`) and record every page, form and script.
3. Respect a page cap (500) and skip logout links.
4. Save URLs for 9.3 and pages for 9.39.

Done when: crawling Juice Shop stays on `127.0.0.1` and stops at the cap.
Lab: Juice Shop, DVWA.

### 9.39 goquery: form and input extractor (Beginner)

1. Load each saved page with `goquery.NewDocumentFromReader`.
2. List every form: action, method, inputs with name and type, and hidden
   fields.
3. Flag POST forms without a CSRF token field.
4. Flag password fields on pages served over plain HTTP and forms with
   `autocomplete="on"` on password inputs.

Done when: it lists every DVWA form and flags the ones without tokens.
Lab: DVWA.

### 9.40 chromedp: browser checks (Intermediate)

1. Start headless Chrome with `chromedp.NewContext` and a timeout.
2. Open pages of your own 4.7 app on `127.0.0.1` and take screenshots.
3. Collect console messages and failed requests.
4. Send a harmless marker that sets `document.title` to `gq-marker-7f3a`
   through the vulnerable version, and read the title back to prove the
   script ran. Repeat on the fixed version.

Done when: the marker runs on the buggy app and not on the fixed one.
Lab: your own app.

### 9.41 Rod: API discovery from a single-page app (Intermediate)

1. Launch a browser with Rod and open Juice Shop on `127.0.0.1`.
2. Log in with your lab account by filling the form.
3. Use `HijackRequests` to record every API call the app makes while you
   click through it.
4. Save method, path and parameters, and compare with the OpenAPI spec (9.47)
   or the crawl (9.38): which endpoints did only the browser find?

Done when: you have a list of API endpoints the crawler missed.
Lab: Juice Shop.

### 9.42 fasthttp: SSRF callback catcher (Intermediate)

1. Build a fasthttp server on `127.0.0.1:9999` that logs every request it gets
   (time, path, headers) as JSON lines.
2. Add a "fetch a URL" feature with an SSRF bug to your own 4.6 app.
3. Make the app fetch `http://127.0.0.1:9999/gq-marker`: the catcher logs it.
4. **D** Fix the app: allowlist of hosts, block private addresses, no
   redirects. Show the catcher stays quiet.
5. Compare fasthttp's request rate with `net/http` for the same handler.

Done when: the bug shows in the catcher's log and the fix stops it.
Lab: localhost.

### 9.43 gorilla/websocket: WebSocket analyzer (Intermediate)

1. Build a small WebSocket chat in your lab with gorilla/websocket.
2. Write a logging proxy that sits between the browser and the server and
   prints every frame both ways with direction and size.
3. Connect with a wrong `Origin` header. If the server accepts, that is
   cross-site WebSocket hijacking.
4. Send an oversized message and see what the server does.

Done when: the analyzer shows both problems in the open chat server.
Lab: localhost.

### 9.44 coder/websocket: the hardened server (Intermediate)

1. Rebuild the 9.43 chat with coder/websocket.
2. Set `AcceptOptions.OriginPatterns` to your own page only.
3. Set a read limit (`conn.SetReadLimit`) and a per-message timeout with
   `context`.
4. Check a session cookie before `Accept`.
5. Re-run the 9.43 analyzer: both problems are gone.

Done when: the analyzer's wrong-Origin and big-message tests fail against
this server. Lab: localhost.

### 9.45 gRPC-Go: gRPC client (Intermediate)

1. Run the gRPC helloworld server from the gRPC-Go examples on `127.0.0.1`
   with server reflection on.
2. List services and methods through reflection.
3. Call each method with a test message and print the answers.
4. Add an auth interceptor on the server that needs a token in metadata, then
   show your client is refused without it.
5. **D** Turn reflection off and note what an attacker loses.

Done when: your client lists and calls every method, and is refused without
the token. Lab: localhost.

### 9.46 protobuf: raw message decoder (Intermediate)

1. Capture one gRPC request body from 9.45 (or marshal one in Go).
2. Without the `.proto` file, walk it with `protowire.ConsumeTag` and
   `ConsumeFieldValue`, printing field number, wire type and value.
3. Guess which fields are strings, numbers and nested messages.
4. Compare with the real `.proto` definition.

Done when: your guessed layout matches the real one. Lab: localhost.

### 9.47 kin-openapi: OpenAPI analyzer (Intermediate)

1. Load the crAPI or VAmPI OpenAPI file with `openapi3.NewLoader()` and
   validate it.
2. List every path and method with its parameters and security requirement.
3. Flag operations with no security, and IDs in paths (BOLA candidates for
   9.37).
4. Validate real responses from the lab against the spec with
   `openapi3filter`, and list fields the spec does not describe.

Done when: the list of unprotected endpoints and undocumented fields matches
what 9.37 and 9.11 found. Lab: crAPI or VAmPI.

### 9.48 golang-jwt: JWT inspector and strict validator (Beginner)

1. Decode a token without trusting it (`ParseUnverified`) and print header
   and claims (level 59).
2. Validate it the strict way: `jwt.WithValidMethods([]string{"RS256"})`,
   `WithIssuer`, `WithAudience`, `WithExpirationRequired`.
3. Make bad tokens with your own lab key: `alg` set to `none`, expired, wrong
   audience, and HS256 signed with the public key. Show each is rejected.
4. Write a table test for every case.

Done when: every bad token fails with a clear reason. Lab: laptop, Juice Shop.

### 9.49 go-jose: JWS, JWE and a JWKS (Intermediate)

1. Make an RSA and an EC key and publish them as a JWKS from a local server.
2. Sign a JWS with one key, verify it by its `kid` from the JWKS.
3. Encrypt a JWE (`RSA-OAEP-256`, `A256GCM`) and decrypt it.
4. Accept only the algorithms you expect when parsing, and show a token with a
   different algorithm is refused.

Done when: sign, verify, encrypt and decrypt all work, and the wrong
algorithm fails. Lab: localhost.

### 9.50 x/oauth2: OAuth 2.0 flow checker (Intermediate)

1. Run Keycloak in Docker on `127.0.0.1` and create a lab realm and client.
2. Do the authorization code flow with PKCE (`oauth2.GenerateVerifier`,
   `S256ChallengeOption`) from a small Go web app.
3. Check the `state` value on the way back and refuse a mismatch.
4. Test the client settings: does Keycloak refuse a `redirect_uri` that is not
   registered? Is the implicit flow off?

Done when: your app logs in through Keycloak and the checks report the realm
settings. Lab: Keycloak on localhost.

### 9.51 go-oidc: OIDC discovery analyzer (Intermediate)

1. Call `oidc.NewProvider` for your Keycloak realm.
2. Print issuer, authorization, token, userinfo and JWKS endpoints, supported
   scopes and signing algorithms from the discovery document.
3. Flag `none` in `id_token_signing_alg_values_supported`, plain `http`
   endpoints and an issuer that does not match the URL.
4. Verify an ID token from 9.50 with `provider.Verifier` and print its claims.

Done when: changing a realm setting changes the report. Lab: Keycloak.

### 9.52 gjson: JSON response analysis (Beginner)

1. Save API answers from 9.37 and 9.41.
2. Use `gjson.Get` paths such as `users.#.email` to pull fields from big
   answers without structs.
3. Search every answer for keys that look like secrets or personal data
   (`password`, `token`, `ssn`, `email`, `card`) with `gjson.ForEach`.
4. Print a table of endpoint, path and kind of data.

Done when: it finds the excess data 9.11 found, in a fraction of the code.
Lab: crAPI or VAmPI.

### 9.53 uTLS: ClientHello fingerprint research (Advanced)

1. Write a TLS server on `127.0.0.1` whose `GetConfigForClient` logs the
   ClientHello: versions, cipher suites, extensions, curves and ALPN.
2. Turn the log into a short fingerprint (hash of the ordered lists, in the
   spirit of JA3 and JA4).
3. Connect with Go's `crypto/tls`, with curl and with a browser, and compare.
4. Connect with uTLS presets (`utls.HelloChrome_Auto` and others) and compare
   again.
5. **D** Write up what this means for defenders: a fingerprint alone is a weak
   signal, so pair it with behaviour (rate, paths, timing).

Done when: your server tells the clients apart and your write-up says why
that is not enough on its own. Lab: localhost.

### 9.54 GraphQL client (Intermediate)

1. Run DVGA on `127.0.0.1`.
2. Send the introspection query with `net/http` and decode the schema with
   `encoding/json`.
3. List types, queries and mutations, and mark the ones that look sensitive.
4. Call one query and one mutation as a lab user.
5. **D** Add query depth and cost limits to a small Go GraphQL server of your
   own, and show a deeply nested query is refused.

Done when: your client prints DVGA's schema and your server refuses the deep
query. Lab: DVGA.

### 9.55 TLS configuration analyzer (Intermediate)

1. Join 9.4 (versions and ciphers), 9.5 (certificates) and 9.53 (what the
   server sees) into one `gqtool tls` command.
2. Add checks for HSTS (9.35) and an HTTP to HTTPS redirect.
3. Give each server a grade with the reasons.
4. Run it on every HTTPS service in your lab and fix the worst one.

Done when: the grade goes up after your fix. Lab: your lab HTTPS services.

### 9.56 API regression testing framework (Intermediate)

1. In your 4.6 app, write a `_test.go` file per area: login, notes,
   admin.
2. Use `httptest.NewServer(app)` and a Resty client per test user.
3. Turn every bug from 4.6-4.9, 9.37 and 9.42 into a test that fails on the
   buggy code and passes on the fix.
4. Add business-logic tests: negative amounts, the same coupon twice, steps
   done out of order.
5. Run them in GitHub Actions on every push.

Done when: putting any old bug back makes CI red. Lab: your own app.

## Lab additions for this area

| Target | What it is | Exercises |
| --- | --- | --- |
| crAPI, VAmPI | Deliberately vulnerable REST APIs, run in Docker | 9.11, 9.37, 9.47, 9.52 |
| DVGA | Deliberately vulnerable GraphQL app, run in Docker | 9.54 |
| Keycloak | Open-source login server for OAuth 2.0 and OIDC, run in Docker | 9.50, 9.51 |
| Your own servers | Small Go servers you write (HTTPS, HTTP/3, WebSocket, gRPC, DNS) | 9.4, 9.5, 9.31, 9.43-9.45, 9.53 |

## Sources

Library paths and features checked on 2026-12-11:
[gopacket/gopacket](https://github.com/gopacket/gopacket),
[golang.org/x/net](https://pkg.go.dev/golang.org/x/net),
[Ullaakut/nmap](https://github.com/Ullaakut/nmap),
[naabu](https://github.com/projectdiscovery/naabu),
[miekg/dns](https://github.com/miekg/dns) and its v2 at
[codeberg.org/miekg/dns](https://pkg.go.dev/codeberg.org/miekg/dns),
[x/crypto/ssh](https://pkg.go.dev/golang.org/x/crypto/ssh),
[quic-go](https://github.com/quic-go/quic-go),
[mdlayher/arp](https://github.com/mdlayher/arp),
[Resty](https://pkg.go.dev/resty.dev/v3),
[Colly](https://github.com/gocolly/colly),
[goquery](https://github.com/PuerkitoBio/goquery),
[chromedp](https://github.com/chromedp/chromedp),
[Rod](https://github.com/go-rod/rod),
[fasthttp](https://github.com/valyala/fasthttp),
[gorilla/websocket](https://github.com/gorilla/websocket),
[coder/websocket](https://github.com/coder/websocket),
[gRPC-Go](https://github.com/grpc/grpc-go),
[protobuf-go](https://pkg.go.dev/google.golang.org/protobuf),
[kin-openapi](https://github.com/getkin/kin-openapi),
[golang-jwt](https://github.com/golang-jwt/jwt),
[go-jose](https://github.com/go-jose/go-jose),
[x/oauth2](https://pkg.go.dev/golang.org/x/oauth2),
[go-oidc](https://github.com/coreos/go-oidc),
[gjson](https://github.com/tidwall/gjson),
[uTLS](https://github.com/refraction-networking/utls),
[OWASP crAPI](https://github.com/OWASP/crAPI),
[VAmPI](https://github.com/erev0s/VAmPI),
[DVGA](https://github.com/dolevf/Damn-Vulnerable-GraphQL-Application),
[Keycloak](https://www.keycloak.org/).
