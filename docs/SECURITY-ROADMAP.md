# What's next: Go for security tools

You finished Gopher Quest. This roadmap takes you from those 33 levels to
writing your own small security tools in Go, in five stages of about 2 to 3
weeks each. Every exercise names the Go skill it practises.

## Rules first: only test what you are allowed to test

- Run every exercise against machines you own or are allowed to test: a local
  lab VM, a CTF, or a training platform such as TryHackMe or Hack The Box.
- Scanning or attacking a system without written permission is a crime in most
  countries, including Israel (Computer Law, 1995) and the US (CFAA).
- Keep targets on a host-only virtual network, so they never reach the
  internet or your home network.
- Each stage also has a detector exercise, so you learn to spot the same
  activity from the defender's side.

## Stage 0: Go for tools (bridge from Gopher Quest)

| # | Exercise | Go skills |
| --- | --- | --- |
| 0.1 | Command-line tool with flags such as host and timeout | `flag`, `os.Args` |
| 0.2 | Read a wordlist file line by line and count lines | `bufio.Scanner`, `os.Open`, errors |
| 0.3 | Worker pool: 1,000 jobs, 50 goroutines | goroutines, channels, `sync.WaitGroup` |
| 0.4 | Load JSON into structs and print a report | `encoding/json`, structs |

## Stage 1: Network basics

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 1.1 | TCP echo server and client | `net.Listen`, `net.Dial` | localhost |
| 1.2 | Port checker for one host | `net.DialTimeout` | localhost |
| 1.3 | Concurrent port scanner with sorted results | worker pool from 0.3 | lab VM (Metasploitable) |
| 1.4 | Banner grabber for open ports | `bufio`, read deadlines | lab VM |
| 1.5 | Detector: log every connection to a listening port | `net.Listener`, `log` | localhost |

## Stage 2: Recon with DNS and HTTP

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 2.1 | DNS lookup tool: A, MX, NS and TXT records | `net.LookupHost`, `net.LookupMX` | your own domain |
| 2.2 | Subdomain checker from a wordlist, concurrent | worker pool, `net.Resolver` | CTF scope or your own domain |
| 2.3 | HTTP prober: status code, title, server header | `net/http`, client timeouts | DVWA, Juice Shop |
| 2.4 | Web crawler that lists links within one site | `golang.org/x/net/html`, maps | Juice Shop |
| 2.5 | Read the source of subfinder and httpx and compare with yours | reading real Go code | GitHub |

## Stage 3: Web testing and passwords

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 3.1 | Directory finder: try paths from a wordlist, report hits | `net/http`, rate limiting with `time.Ticker` | DVWA, Juice Shop |
| 3.2 | Simple parameter fuzzer that flags error pages | `net/url`, string search | DVWA (low level) |
| 3.3 | Hash cracker for MD5 and SHA-256 hashes you made yourself | `crypto/md5`, `crypto/sha256`, `encoding/hex` | local files, CTF hashes |
| 3.4 | Compare with bcrypt: time how much slower it is to crack | `golang.org/x/crypto/bcrypt`, `time` | local |
| 3.5 | Detector: flag IPs with many failed logins in a log file | `regexp`, maps | sample auth log |

## Stage 4: Packets, files and CTF skills

| # | Exercise | Go skills | Practise on |
| --- | --- | --- | --- |
| 4.1 | Read a .pcap file and count packets per IP and port | `gopacket` | sample captures |
| 4.2 | Find cleartext HTTP logins in a capture | `gopacket` layers, `strings` | CTF pcaps |
| 4.3 | PNG chunk reader, then hide and recover a message | `encoding/binary`, `bytes` | your own images |
| 4.4 | XOR and Base64 decoder for CTF puzzles | `encoding/base64`, byte slices | CTF challenges |
| 4.5 | Capstone: a mini recon tool combining 1.3, 2.3 and 3.1 with JSON output | packages, interfaces, tests | full lab |

After stage 4, go on with Black Hat Go chapters 8 to 11 and the PentesterLab
Go track for secure code review.

## Lab setup

One laptop is enough: VirtualBox or VMware with a host-only network.

| Target | What it is | Stages |
| --- | --- | --- |
| Metasploitable 2 | Deliberately vulnerable Linux VM with many open services | 1, 4 |
| DVWA | Vulnerable web app with adjustable difficulty | 2, 3 |
| OWASP Juice Shop | Modern web app with 100+ challenges, runs in Docker | 2, 3 |
| TryHackMe, Hack The Box | Online labs over VPN, legal by design | all |
| PortSwigger Web Security Academy | Free online web labs | 3 |

## Where the exercises come from

The stage order follows the books and courses below (checked 2026-12-08).

- [Black Hat Go](https://nostarch.com/blackhatgo) by Steele, Patten and Kottmann (No Starch, 2020): scanners, proxies, DNS, packets, fuzzing, crypto.
- [Security with Go](https://oreilly.com/library/view/security-with-go/9781788627917) by John Daniel Leon (Packt, 2018): files, forensics, SSH, brute force, banner grabbing.
- [Hacking with Go](https://github.com/parsiya/Hacking-with-Go) by parsiya: free tutorial for security people learning Go.
- [HTB Academy: Go for Cybersecurity](https://academy.hackthebox.com/course/preview/go-for-cybersecurity): defensive Go tools such as a brute-force log detector.
- [PentesterLab: Go for AppSec Engineers](https://pentesterlab.com/tracks/go-for-appsec-engineers): 63 code-review exercises on Go security bugs.
- [ProjectDiscovery open-source tools](https://docs.projectdiscovery.io/opensource) (subfinder, naabu, httpx, nuclei): real Go tools to read after writing your own.
- [TryHackMe: where to practise hacking legally](https://tryhackme.com/resources/blog/vulnerable-machines-and-sites-where-to-practice-hacking-legally).
