---
id: 74
title: The TLS Grader
concept: Grading TLS versions, ciphers and certificates
---

# Story

Every HTTPS service in the lab uses TLS, the lock that keeps traffic private. A lock can be old, weak, or carry a certificate for the wrong name. Gofi's checker has already noted what five lab servers offer. Now Gofi turns those notes into a grade from A to F, with the reasons.

# Lesson

What makes a TLS setup weak:

- TLS 1.0 and 1.1 are retired. Servers should offer TLS 1.2 and 1.3 only.
- Old cipher suites: CBC mode, RC4 and 3DES.
- A certificate that has expired, or will very soon.
- A certificate whose names do not cover the host. `*.lab.test` covers `api.lab.test`, but not `a.b.lab.test`: a wildcard stands for exactly one label.
- A self-signed certificate, which no browser trusts. And no HSTS header, so the first visit can be sent over plain HTTP.

```go
first, rest, found := strings.Cut("api.lab.test", ".")
fmt.Println(first, rest, found) // api lab.test true
fmt.Println("*."+rest == "*.lab.test") // true
```

In Go you read these facts from `tls.ConnectionState` and `x509.Certificate`. Here they are already in a struct.

# Task

Start at `100` points and take points away in `grade`:

1. For each version that is `"TLS1.0"` or `"TLS1.1"`, take `30` and add `"old "` and the version to `reasons`.
2. For each cipher that contains `"_CBC_"`, `"RC4"` or `"3DES"`, take `10` and add `"weak cipher "` and the cipher.
3. If `daysLeft` is below `0`, take `50` and add `"certificate expired"`. Else if it is below `14`, take `10` and add `"certificate ends in 9 days"` with the real number.
4. Finish `nameMatches`: an exact match, or a `"*."` pattern equal to `"*."` plus the host after its first label. In `grade`, if no certificate name matches the host, take `40` and add `"name mismatch"`.
5. For `selfSigned` take `20` (`"self-signed"`). Without `hsts` take `5` (`"no HSTS"`).
6. Never go below `0`. Give `A` from `90`, `B` from `75`, `C` from `50`, else `F`. The answer line is already built for you.

# Hint

```go
// Step 4, in nameMatches:
if pattern == host {
	return true
}
if !strings.HasPrefix(pattern, "*.") {
	return false
}
first, rest, found := strings.Cut(host, ".")
return found && first != "" && "*."+rest == pattern

// Steps 1-6, in grade:
for _, v := range s.versions {
	if v == "TLS1.0" || v == "TLS1.1" {
		score -= 30
		reasons = append(reasons, "old "+v)
	}
}
for _, c := range s.ciphers {
	if strings.Contains(c, "_CBC_") || strings.Contains(c, "RC4") || strings.Contains(c, "3DES") {
		score -= 10
		reasons = append(reasons, "weak cipher "+c)
	}
}
if s.daysLeft < 0 {
	score -= 50
	reasons = append(reasons, "certificate expired")
} else if s.daysLeft < 14 {
	score -= 10
	reasons = append(reasons, fmt.Sprintf("certificate ends in %d days", s.daysLeft))
}
matched := false
for _, n := range s.certNames {
	if nameMatches(n, s.host) {
		matched = true
	}
}
if !matched {
	score -= 40
	reasons = append(reasons, "name mismatch")
}
if s.selfSigned {
	score -= 20
	reasons = append(reasons, "self-signed")
}
if !s.hsts {
	score -= 5
	reasons = append(reasons, "no HSTS")
}
if score < 0 {
	score = 0
}
letter := "F"
if score >= 90 {
	letter = "A"
} else if score >= 75 {
	letter = "B"
} else if score >= 50 {
	letter = "C"
}
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

// What Gofi's TLS checker learned about each lab server.
type server struct {
	host       string   // the name the client asked for
	versions   []string // TLS versions it accepts
	ciphers    []string // cipher suites it accepts
	certNames  []string // names in the certificate
	daysLeft   int      // days until the certificate expires
	selfSigned bool
	hsts       bool
}

// nameMatches says if a certificate name covers the host.
// "*.lab.test" covers exactly one more label: "a.lab.test", not "a.b.lab.test".
func nameMatches(pattern, host string) bool {
	// Step 4: exact match, or a wildcard for exactly one label
	return pattern == host
}

func grade(s server) string {
	score := 100
	reasons := []string{}
	// Step 1: old TLS versions
	// Step 2: weak ciphers
	// Step 3: certificate dates
	// Step 4: certificate names
	// Step 5: self-signed and HSTS
	// Step 6: turn the score into a letter
	letter := "A"
	out := fmt.Sprintf("%s: %s (%d)", s.host, letter, score)
	if len(reasons) > 0 {
		out += " " + strings.Join(reasons, ", ")
	}
	return out
}

func main() {
	modern := []string{"TLS_AES_128_GCM_SHA256", "TLS_CHACHA20_POLY1305_SHA256"}
	servers := []server{
		{"notes.lab.test", []string{"TLS1.2", "TLS1.3"}, modern, []string{"*.lab.test"}, 200, false, true},
		{"api.lab.test", []string{"TLS1.2", "TLS1.3"}, modern, []string{"api.lab.test"}, 9, false, false},
		{"old.lab.test", []string{"TLS1.0", "TLS1.2"}, []string{"TLS_RSA_WITH_AES_128_CBC_SHA", "TLS_AES_128_GCM_SHA256"}, []string{"old.lab.test"}, 90, false, true},
		{"a.b.lab.test", []string{"TLS1.3"}, modern, []string{"*.lab.test"}, 300, true, true},
		{"legacy.lab.test", []string{"TLS1.0", "TLS1.1"}, []string{"TLS_RSA_WITH_RC4_128_SHA"}, []string{"legacy.lab.test"}, -3, true, false},
	}
	for _, s := range servers {
		fmt.Println(grade(s))
	}
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

// What Gofi's TLS checker learned about each lab server.
type server struct {
	host       string   // the name the client asked for
	versions   []string // TLS versions it accepts
	ciphers    []string // cipher suites it accepts
	certNames  []string // names in the certificate
	daysLeft   int      // days until the certificate expires
	selfSigned bool
	hsts       bool
}

// nameMatches says if a certificate name covers the host.
// "*.lab.test" covers exactly one more label: "a.lab.test", not "a.b.lab.test".
func nameMatches(pattern, host string) bool {
	if pattern == host {
		return true
	}
	if !strings.HasPrefix(pattern, "*.") {
		return false
	}
	first, rest, found := strings.Cut(host, ".")
	return found && first != "" && "*."+rest == pattern
}

func grade(s server) string {
	score := 100
	reasons := []string{}
	for _, v := range s.versions {
		if v == "TLS1.0" || v == "TLS1.1" {
			score -= 30
			reasons = append(reasons, "old "+v)
		}
	}
	for _, c := range s.ciphers {
		if strings.Contains(c, "_CBC_") || strings.Contains(c, "RC4") || strings.Contains(c, "3DES") {
			score -= 10
			reasons = append(reasons, "weak cipher "+c)
		}
	}
	if s.daysLeft < 0 {
		score -= 50
		reasons = append(reasons, "certificate expired")
	} else if s.daysLeft < 14 {
		score -= 10
		reasons = append(reasons, fmt.Sprintf("certificate ends in %d days", s.daysLeft))
	}
	matched := false
	for _, n := range s.certNames {
		if nameMatches(n, s.host) {
			matched = true
		}
	}
	if !matched {
		score -= 40
		reasons = append(reasons, "name mismatch")
	}
	if s.selfSigned {
		score -= 20
		reasons = append(reasons, "self-signed")
	}
	if !s.hsts {
		score -= 5
		reasons = append(reasons, "no HSTS")
	}
	if score < 0 {
		score = 0
	}
	letter := "F"
	if score >= 90 {
		letter = "A"
	} else if score >= 75 {
		letter = "B"
	} else if score >= 50 {
		letter = "C"
	}
	out := fmt.Sprintf("%s: %s (%d)", s.host, letter, score)
	if len(reasons) > 0 {
		out += " " + strings.Join(reasons, ", ")
	}
	return out
}

func main() {
	modern := []string{"TLS_AES_128_GCM_SHA256", "TLS_CHACHA20_POLY1305_SHA256"}
	servers := []server{
		{"notes.lab.test", []string{"TLS1.2", "TLS1.3"}, modern, []string{"*.lab.test"}, 200, false, true},
		{"api.lab.test", []string{"TLS1.2", "TLS1.3"}, modern, []string{"api.lab.test"}, 9, false, false},
		{"old.lab.test", []string{"TLS1.0", "TLS1.2"}, []string{"TLS_RSA_WITH_AES_128_CBC_SHA", "TLS_AES_128_GCM_SHA256"}, []string{"old.lab.test"}, 90, false, true},
		{"a.b.lab.test", []string{"TLS1.3"}, modern, []string{"*.lab.test"}, 300, true, true},
		{"legacy.lab.test", []string{"TLS1.0", "TLS1.1"}, []string{"TLS_RSA_WITH_RC4_128_SHA"}, []string{"legacy.lab.test"}, -3, true, false},
	}
	for _, s := range servers {
		fmt.Println(grade(s))
	}
}
```

# Expected

```text
notes.lab.test: A (100)
api.lab.test: B (85) certificate ends in 9 days, no HSTS
old.lab.test: C (60) old TLS1.0, weak cipher TLS_RSA_WITH_AES_128_CBC_SHA
a.b.lab.test: F (40) name mismatch, self-signed
legacy.lab.test: F (0) old TLS1.0, old TLS1.1, weak cipher TLS_RSA_WITH_RC4_128_SHA, certificate expired, self-signed, no HSTS
```
