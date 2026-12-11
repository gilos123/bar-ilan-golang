---
id: 61
title: The Log Hunter
concept: Pattern matching with regexp
---

# Story

The lab web server writes one line per request. Somewhere in the log, a directory finder (a tool that guesses page names) left a trail of "404 not found" answers, and someone tried to climb out of a folder with `../`. Gofi uses regular expressions to pull each line apart and spot both.

# Lesson

A regular expression (regexp) is a small pattern language for text:

- `\S+` means "one or more characters that are not spaces". `\d{3}` means "three digits".
- Parentheses `( )` capture a piece you want to keep.
- `re.FindStringSubmatch(s)` returns the whole match, then each captured piece, or `nil` if there is no match.
- `re.MatchString(s)` just says yes or no.

```go
re := regexp.MustCompile(`^(\S+) (\d{3})$`)
m := re.FindStringSubmatch("10.0.0.5 404")
fmt.Println(m[1], m[2]) // 10.0.0.5 404
```

Write patterns in backquotes, so `\` stays a plain backslash.

# Task

The patterns `lineRE` and `climbRE` are ready. In `main`:

1. Call `lineRE.FindStringSubmatch(line)` for each line. If it returns `nil`, print `skip: ` and the line, then `continue`.
2. Take the address from `m[1]`, the path from `m[3]` and the status from `m[4]`.
3. If `climbRE` matches the path, print `climb try from <ip>: <path>`.
4. If the status is `"404"`, add one to `misses[ip]`.
5. After the loop, sort the addresses in `misses` and print `dir scan from <ip> (<n> misses)` for each one with 3 or more.

# Hint

```go
for _, line := range log {
	m := lineRE.FindStringSubmatch(line)
	if m == nil {
		fmt.Println("skip:", line)
		continue
	}
	ip, path, status := m[1], m[3], m[4]
	if climbRE.MatchString(path) {
		fmt.Printf("climb try from %s: %s\n", ip, path)
	}
	if status == "404" {
		misses[ip]++
	}
}
ips := []string{}
for ip := range misses {
	ips = append(ips, ip)
}
sort.Strings(ips)
for _, ip := range ips {
	if misses[ip] >= 3 {
		fmt.Printf("dir scan from %s (%d misses)\n", ip, misses[ip])
	}
}
```

# Starter

```go
package main

import (
	"fmt"
	"regexp"
	"sort"
)

// address "METHOD path HTTP/x" status
var lineRE = regexp.MustCompile(`^(\S+) "(\w+) (\S+) [^"]*" (\d{3})$`)

// ../ or its URL-encoded form %2e%2e
var climbRE = regexp.MustCompile(`(\.\./|%2e%2e)`)

var log = []string{
	`10.0.0.5 "GET /index.html HTTP/1.1" 200`,
	`10.0.0.9 "GET /admin HTTP/1.1" 404`,
	`10.0.0.9 "GET /backup.zip HTTP/1.1" 404`,
	`10.0.0.7 "GET /files?name=../../notes.txt HTTP/1.1" 400`,
	`this line is broken`,
	`10.0.0.9 "GET /old HTTP/1.1" 404`,
	`10.0.0.5 "GET /missing HTTP/1.1" 404`,
	`10.0.0.8 "GET /files?name=%2e%2e/key HTTP/1.1" 400`,
}

func main() {
	misses := map[string]int{}
	for _, line := range log {
		// Step 1: match the line, skip it if it does not fit
		// Step 2: take the address, path and status
		// Step 3: report ../ tricks
		// Step 4: count 404 answers per address
		_ = line
	}
	// Step 5: print the addresses with 3+ misses, in sorted order
	_ = sort.Strings // you can delete this line
	fmt.Println("addresses with misses:", len(misses))
}
```

# Solution

```go
package main

import (
	"fmt"
	"regexp"
	"sort"
)

// address "METHOD path HTTP/x" status
var lineRE = regexp.MustCompile(`^(\S+) "(\w+) (\S+) [^"]*" (\d{3})$`)

// ../ or its URL-encoded form %2e%2e
var climbRE = regexp.MustCompile(`(\.\./|%2e%2e)`)

var log = []string{
	`10.0.0.5 "GET /index.html HTTP/1.1" 200`,
	`10.0.0.9 "GET /admin HTTP/1.1" 404`,
	`10.0.0.9 "GET /backup.zip HTTP/1.1" 404`,
	`10.0.0.7 "GET /files?name=../../notes.txt HTTP/1.1" 400`,
	`this line is broken`,
	`10.0.0.9 "GET /old HTTP/1.1" 404`,
	`10.0.0.5 "GET /missing HTTP/1.1" 404`,
	`10.0.0.8 "GET /files?name=%2e%2e/key HTTP/1.1" 400`,
}

func main() {
	misses := map[string]int{}
	for _, line := range log {
		m := lineRE.FindStringSubmatch(line)
		if m == nil {
			fmt.Println("skip:", line)
			continue
		}
		ip, path, status := m[1], m[3], m[4]
		if climbRE.MatchString(path) {
			fmt.Printf("climb try from %s: %s\n", ip, path)
		}
		if status == "404" {
			misses[ip]++
		}
	}
	ips := []string{}
	for ip := range misses {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	for _, ip := range ips {
		if misses[ip] >= 3 {
			fmt.Printf("dir scan from %s (%d misses)\n", ip, misses[ip])
		}
	}
}
```

# Expected

```text
climb try from 10.0.0.7: /files?name=../../notes.txt
skip: this line is broken
climb try from 10.0.0.8: /files?name=%2e%2e/key
dir scan from 10.0.0.9 (3 misses)
```
