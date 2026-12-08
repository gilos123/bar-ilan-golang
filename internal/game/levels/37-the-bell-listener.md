---
id: 37
title: The Bell Listener
concept: Matching banners
---

# Story

Many services say hello when you knock, with a short line called a banner. Gofi learns to tell services apart by the first words of their banners.

# Lesson

A banner is the first line a service sends, like `SSH-2.0-OpenSSH_9.6`.

- `strings.HasPrefix(banner, "SSH-")` tells you if the text starts with something.
- A slice of rules keeps them in order, so the first rule that matches wins.

```go
if strings.HasPrefix("HTTP/1.1 200 OK", "HTTP/") {
	fmt.Println("a web server")
}
```

# Task

Finish `guess`:

1. Loop over `rules`.
2. Return `r.service` when the banner starts with `r.prefix`.

If none match, it returns `unknown`.

# Hint

```go
for _, r := range rules {
	if strings.HasPrefix(banner, r.prefix) {
		return r.service
	}
}
```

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
}

func guess(banner string) string {
	// Step 1: loop over rules
	// Step 2: return r.service for the first prefix that matches

	return "unknown"
}

func main() {
	banners := map[int]string{
		21:   "220 Welcome to the lab FTP",
		22:   "SSH-2.0-OpenSSH_9.6",
		80:   "HTTP/1.1 200 OK",
		6379: "-ERR unknown command",
	}
	for _, port := range []int{21, 22, 80, 6379} {
		fmt.Printf("%d: %s\n", port, guess(banners[port]))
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

type rule struct {
	prefix  string
	service string
}

var rules = []rule{
	{"SSH-", "ssh"},
	{"220 ", "ftp or smtp"},
	{"HTTP/", "web server"},
}

func guess(banner string) string {
	for _, r := range rules {
		if strings.HasPrefix(banner, r.prefix) {
			return r.service
		}
	}
	return "unknown"
}

func main() {
	banners := map[int]string{
		21:   "220 Welcome to the lab FTP",
		22:   "SSH-2.0-OpenSSH_9.6",
		80:   "HTTP/1.1 200 OK",
		6379: "-ERR unknown command",
	}
	for _, port := range []int{21, 22, 80, 6379} {
		fmt.Printf("%d: %s\n", port, guess(banners[port]))
	}
}
```

# Expected

```text
21: ftp or smtp
22: ssh
80: web server
6379: unknown
```
