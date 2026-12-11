---
id: 38
title: The Watchtower
concept: Detecting a port scan
---

# Story

From the watchtower, Gofi reads the door log. Most visitors knock on one or two doors. One visitor is trying lots of doors, which is what a port scan looks like. Gofi counts doors and knocks, and sums up the alerts.

# Lesson

This is a detector: the defender's side.

- A map of maps, `map[string]map[string]bool`, remembers which ports each address touched.
- `len(seen[ip])` counts the different ports.
- A plain `map[string]int` counts every knock, repeats included.
- An address that touched many different ports gets an alert.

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
4. Add one to `knocks[ip]` for every line.

In the report loop:

5. Add one to `alerts` for each address that gets an alert, and print `Alerts: <n> of <addresses>` after the loop.

# Hint

```go
for _, line := range log {
	f := strings.Fields(line)
	ip, port := f[0], f[1]
	if seen[ip] == nil {
		seen[ip] = map[string]bool{}
	}
	seen[ip][port] = true
	knocks[ip]++
}
```

In the report:

```go
if n >= 5 {
	fmt.Println("ALERT:", ip, "touched", n, "ports in", knocks[ip], "knocks")
	alerts++
}
// ...
fmt.Println("Alerts:", alerts, "of", len(ips))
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
	"10.0.0.9 443", "10.0.0.5 8080", "10.0.0.9 80",
}

func main() {
	seen := map[string]map[string]bool{}
	knocks := map[string]int{}
	for _, line := range log {
		// Step 1: split the line into ip and port
		// Step 2: make the inner map for a new ip
		// Step 3: remember that this ip touched this port
		// Step 4: count every knock
		_ = line
	}

	var ips []string
	for ip := range seen {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	alerts := 0
	for _, ip := range ips {
		n := len(seen[ip])
		if n >= 5 {
			fmt.Println("ALERT:", ip, "touched", n, "ports in", knocks[ip], "knocks")
		} else {
			fmt.Println("ok:", ip, "touched", n, "ports in", knocks[ip], "knocks")
		}
	}
	// Step 5: count the alerts and print the summary
	_ = alerts // you can delete this line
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
	"10.0.0.9 443", "10.0.0.5 8080", "10.0.0.9 80",
}

func main() {
	seen := map[string]map[string]bool{}
	knocks := map[string]int{}
	for _, line := range log {
		f := strings.Fields(line)
		ip, port := f[0], f[1]
		if seen[ip] == nil {
			seen[ip] = map[string]bool{}
		}
		seen[ip][port] = true
		knocks[ip]++
	}

	var ips []string
	for ip := range seen {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	alerts := 0
	for _, ip := range ips {
		n := len(seen[ip])
		if n >= 5 {
			fmt.Println("ALERT:", ip, "touched", n, "ports in", knocks[ip], "knocks")
			alerts++
		} else {
			fmt.Println("ok:", ip, "touched", n, "ports in", knocks[ip], "knocks")
		}
	}
	fmt.Println("Alerts:", alerts, "of", len(ips))
}
```

# Expected

```text
ALERT: 10.0.0.5 touched 6 ports in 6 knocks
ok: 10.0.0.7 touched 1 ports in 1 knocks
ok: 10.0.0.9 touched 2 ports in 4 knocks
Alerts: 1 of 3
```
