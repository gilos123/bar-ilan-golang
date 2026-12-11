---
id: 35
title: The Scope Guard
concept: net/netip
---

# Story

The Guard has one golden rule: only test computers you own or are allowed to test. Gofi's lab has two ranges, 10.0.0.0/24 and 192.168.56.0/24. Anything else must be skipped, and so must anything that is not an address at all.

# Lesson

An IP address like `10.0.0.7` names a computer.

A range like `10.0.0.0/24` means every address that starts with `10.0.0`.

The `net/netip` package reads them. It only reads text and never connects to anything.

- `netip.MustParsePrefix("10.0.0.0/24")` makes a range.
- `netip.ParseAddr("10.0.0.7")` makes an address, and returns an error for text that is not one. (`MustParseAddr` would crash instead.)
- `lab.Contains(addr)` says `true` when the address is inside the range.

```go
home := netip.MustParsePrefix("192.168.1.0/24")
pc, err := netip.ParseAddr("192.168.1.20")
fmt.Println(home.Contains(pc), err) // true <nil>
```

# Task

For each target:

1. Turn it into an address with `netip.ParseAddr`. On an error, print `<target> is not an address: skipped` and `continue`.
2. Set `inScope` to `true` if any range in `labs` contains the address.
3. Replace `true` with `inScope`, so the right line is printed.
4. Count the targets in scope, and after the loop print `In scope: 3 of 6`, using the count and `len(targets)`.

# Hint

```go
addr, err := netip.ParseAddr(t)
if err != nil {
	fmt.Println(t, "is not an address: skipped")
	continue
}
inScope := false
for _, lab := range labs {
	if lab.Contains(addr) {
		inScope = true
	}
}
if inScope {
	fmt.Println(t, "is in the lab: OK")
	ok++
} else {
	fmt.Println(t, "is outside the lab: skipped")
}
```

After the loop:

```go
fmt.Println("In scope:", ok, "of", len(targets))
```

# Starter

```go
package main

import (
	"fmt"
	"net/netip"
)

func main() {
	labs := []netip.Prefix{
		netip.MustParsePrefix("10.0.0.0/24"),
		netip.MustParsePrefix("192.168.56.0/24"),
	}
	targets := []string{"10.0.0.7", "10.0.1.7", "8.8.8.8", "10.0.0.200", "192.168.56.10", "lab-box"}
	ok := 0
	for _, t := range targets {
		// Step 1: parse t with netip.ParseAddr, skip it on an error
		// Step 2: set inScope if any range in labs contains it
		// Step 3: replace true with inScope
		if true {
			fmt.Println(t, "is in the lab: OK")
		} else {
			fmt.Println(t, "is outside the lab: skipped")
		}
	}
	// Step 4: count the targets in scope and print the summary
	_, _ = labs, ok // you can delete this line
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
	labs := []netip.Prefix{
		netip.MustParsePrefix("10.0.0.0/24"),
		netip.MustParsePrefix("192.168.56.0/24"),
	}
	targets := []string{"10.0.0.7", "10.0.1.7", "8.8.8.8", "10.0.0.200", "192.168.56.10", "lab-box"}
	ok := 0
	for _, t := range targets {
		addr, err := netip.ParseAddr(t)
		if err != nil {
			fmt.Println(t, "is not an address: skipped")
			continue
		}
		inScope := false
		for _, lab := range labs {
			if lab.Contains(addr) {
				inScope = true
			}
		}
		if inScope {
			fmt.Println(t, "is in the lab: OK")
			ok++
		} else {
			fmt.Println(t, "is outside the lab: skipped")
		}
	}
	fmt.Println("In scope:", ok, "of", len(targets))
}
```

# Expected

```text
10.0.0.7 is in the lab: OK
10.0.1.7 is outside the lab: skipped
8.8.8.8 is outside the lab: skipped
10.0.0.200 is in the lab: OK
192.168.56.10 is in the lab: OK
lab-box is not an address: skipped
In scope: 3 of 6
```
