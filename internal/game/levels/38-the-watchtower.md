---
id: 38
title: The Watchtower
concept: Detecting a port scan
---

# Story

From the watchtower, Gofi reads the door log. Most visitors knock on one or two doors. One visitor is trying lots of doors, which is what a port scan looks like.

# Lesson

This is a detector: the defender's side.

- A map of maps, `map[string]map[string]bool`, remembers which ports each address touched.
- `len(seen[ip])` counts the different ports.
- An address that touched many ports gets an alert.

```go
seen := map[string]map[string]bool{}
seen["10.0.0.1"] = map[string]bool{}
seen["10.0.0.1"]["80"] = true
```

# Task

Fill in the loop over the log:

1. Split each line with `strings.Fields` into `ip` and `port`.
2. If `seen[ip]` is `nil`, make the inner map.
3. Mark `seen[ip][port] = true`.

# Hint

```go
f := strings.Fields(line)
ip, port := f[0], f[1]
if seen[ip] == nil {
	seen[ip] = map[string]bool{}
}
seen[ip][port] = true
```

# Starter

```go
package main

import (
	"fmt"
	"sort"
	"strings"
)

// Each line of the log is: source address, then the port it knocked on.
var log = []string{
	"10.0.0.5 22", "10.0.0.9 80", "10.0.0.5 23", "10.0.0.5 80",
	"10.0.0.9 80", "10.0.0.5 443", "10.0.0.7 443", "10.0.0.5 3306",
	"10.0.0.9 443", "10.0.0.5 8080",
}

func main() {
	seen := map[string]map[string]bool{}
	for _, line := range log {
		// Step 1: split the line into ip and port
		// Step 2: make the inner map for a new ip
		// Step 3: remember that this ip touched this port
		_ = line
	}

	var ips []string
	for ip := range seen {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	for _, ip := range ips {
		n := len(seen[ip])
		if n >= 5 {
			fmt.Println("ALERT:", ip, "touched", n, "ports")
		} else {
			fmt.Println("ok:", ip, "touched", n, "ports")
		}
	}
}
```

# Solution

```go
package main

import (
	"fmt"
	"sort"
	"strings"
)

// Each line of the log is: source address, then the port it knocked on.
var log = []string{
	"10.0.0.5 22", "10.0.0.9 80", "10.0.0.5 23", "10.0.0.5 80",
	"10.0.0.9 80", "10.0.0.5 443", "10.0.0.7 443", "10.0.0.5 3306",
	"10.0.0.9 443", "10.0.0.5 8080",
}

func main() {
	seen := map[string]map[string]bool{}
	for _, line := range log {
		f := strings.Fields(line)
		ip, port := f[0], f[1]
		if seen[ip] == nil {
			seen[ip] = map[string]bool{}
		}
		seen[ip][port] = true
	}

	var ips []string
	for ip := range seen {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	for _, ip := range ips {
		n := len(seen[ip])
		if n >= 5 {
			fmt.Println("ALERT:", ip, "touched", n, "ports")
		} else {
			fmt.Println("ok:", ip, "touched", n, "ports")
		}
	}
}
```

# Expected

```text
ALERT: 10.0.0.5 touched 6 ports
ok: 10.0.0.7 touched 1 ports
ok: 10.0.0.9 touched 2 ports
```
