---
id: 35
title: The Scope Guard
concept: net/netip
---

# Story

The Guard has one golden rule: only test computers you own or are allowed to test. Gofi's lab is the range 10.0.0.0/24. Anything else must be skipped.

# Lesson

An IP address like `10.0.0.7` names a computer.

A range like `10.0.0.0/24` means every address that starts with `10.0.0`.

The `net/netip` package reads them. It only reads text and never connects to anything.

- `netip.MustParsePrefix("10.0.0.0/24")` makes a range.
- `netip.MustParseAddr("10.0.0.7")` makes an address.
- `lab.Contains(addr)` says `true` when the address is inside the range.

```go
home := netip.MustParsePrefix("192.168.1.0/24")
pc := netip.MustParseAddr("192.168.1.20")
fmt.Println(home.Contains(pc)) // true
```

# Task

For each target:

1. Turn it into an address with `netip.MustParseAddr`.
2. Replace `true` with `lab.Contains(addr)`, so the right line is printed.

# Hint

```go
addr := netip.MustParseAddr(t)
if lab.Contains(addr) {
```

# Starter

```go
package main

import (
	"fmt"
	"net/netip"
)

func main() {
	lab := netip.MustParsePrefix("10.0.0.0/24")
	targets := []string{"10.0.0.7", "10.0.1.7", "8.8.8.8", "10.0.0.200"}
	for _, t := range targets {
		// Step 1: parse t with netip.MustParseAddr
		// Step 2: replace true with lab.Contains(addr)
		if true {
			fmt.Println(t, "is in the lab: OK")
		} else {
			fmt.Println(t, "is outside the lab: skipped")
		}
	}
}
```

# Solution

```go
package main

import (
	"fmt"
	"net/netip"
)

func main() {
	lab := netip.MustParsePrefix("10.0.0.0/24")
	targets := []string{"10.0.0.7", "10.0.1.7", "8.8.8.8", "10.0.0.200"}
	for _, t := range targets {
		addr := netip.MustParseAddr(t)
		if lab.Contains(addr) {
			fmt.Println(t, "is in the lab: OK")
		} else {
			fmt.Println(t, "is outside the lab: skipped")
		}
	}
}
```

# Expected

```text
10.0.0.7 is in the lab: OK
10.0.1.7 is outside the lab: skipped
8.8.8.8 is outside the lab: skipped
10.0.0.200 is in the lab: OK
```
