---
id: 37
title: The Bell Listener
concept: Matching banners
---

# Story

Many services say hello when you knock, with a short line called a banner. Gofi learns to tell services apart by the first words of their banners, and to read the software version out of an SSH banner.

# Lesson

A banner is the first line a service sends, like `SSH-2.0-OpenSSH_9.6`.

- `strings.HasPrefix(banner, "SSH-")` tells you if the text starts with something.
- A slice of rules keeps them in order, so the first rule that matches wins.
- `strings.SplitN(s, "-", 3)` cuts `s` into at most 3 parts, so the last part keeps any extra `-`.

```go
if strings.HasPrefix("HTTP/1.1 200 OK", "HTTP/") {
	fmt.Println("a web server")
}
```

# Task

Finish `guess`:

1. Loop over `rules`.
2. Return `r.service` when the banner starts with `r.prefix`.

If none match, it returns `unknown`. Then:

3. Add a rule to `rules`: banners starting with `-ERR` are `redis`.
4. Finish `sshVersion`: split the banner with `strings.SplitN(banner, "-", 3)` and return the third part.
5. In `main`, count the banners whose guess is `unknown`, and print `Unknown:` and the count after the loop.

# Hint

```go
func guess(banner string) string {
	for _, r := range rules {
		if strings.HasPrefix(banner, r.prefix) {
			return r.service
		}
	}
	return "unknown"
}

func sshVersion(banner string) string {
	parts := strings.SplitN(banner, "-", 3)
	return parts[2]
}
```

The new rule: `{"-ERR", "redis"},`

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

type rule struct {
	prefix  string
	service string
}

var rules = []rule{
	{"SSH-", "ssh"},
	{"220 ", "ftp or smtp"},
	{"HTTP/", "web server"},
	// Step 3: add a rule for "-ERR" (redis)
}

func guess(banner string) string {
	// Step 1: loop over rules
	// Step 2: return r.service for the first prefix that matches

	return "unknown"
}

func sshVersion(banner string) string {
	// Step 4: return the part after the second "-"
	return ""
}

func main() {
	banners := map[int]string{
		21:   "220 Welcome to the lab FTP",
		22:   "SSH-2.0-OpenSSH_9.6",
		80:   "HTTP/1.1 200 OK",
		3000: "Welcome!",
		6379: "-ERR unknown command",
	}
	unknown := 0
	for _, port := range []int{21, 22, 80, 3000, 6379} {
		g := guess(banners[port])
		fmt.Printf("%d: %s\n", port, g)
		// Step 5: count the unknown banners
	}
	fmt.Println("22 runs", sshVersion(banners[22]))
	_ = unknown // you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

type rule struct {
	prefix  string
	service string
}

var rules = []rule{
	{"SSH-", "ssh"},
	{"220 ", "ftp or smtp"},
	{"HTTP/", "web server"},
	{"-ERR", "redis"},
}

func guess(banner string) string {
	for _, r := range rules {
		if strings.HasPrefix(banner, r.prefix) {
			return r.service
		}
	}
	return "unknown"
}

func sshVersion(banner string) string {
	parts := strings.SplitN(banner, "-", 3)
	return parts[2]
}

func main() {
	banners := map[int]string{
		21:   "220 Welcome to the lab FTP",
		22:   "SSH-2.0-OpenSSH_9.6",
		80:   "HTTP/1.1 200 OK",
		3000: "Welcome!",
		6379: "-ERR unknown command",
	}
	unknown := 0
	for _, port := range []int{21, 22, 80, 3000, 6379} {
		g := guess(banners[port])
		fmt.Printf("%d: %s\n", port, g)
		if g == "unknown" {
			unknown++
		}
	}
	fmt.Println("22 runs", sshVersion(banners[22]))
	fmt.Println("Unknown:", unknown)
}
```

# Expected

```text
21: ftp or smtp
22: ssh
80: web server
3000: unknown
6379: redis
22 runs OpenSSH_9.6
Unknown: 1
```
