---
id: 34
title: The Gate Ledger
concept: Parsing a port list
---

# Story

Gofi reaches the Signal Citadel, where the Gopher Guard keeps the kingdom's computers safe. First job: the gatekeeper writes lists of ports (numbered doors on a computer) as short text like 22,80,8000-8002.

# Lesson

A port is a numbered door on a computer, like 22 for SSH or 80 for the web.

Security tools often take a port list as text. To read it:

- `strings.Split(text, ",")` cuts it into parts.
- `strings.Contains(part, "-")` spots a range like `8000-8002`.
- `strconv.Atoi("8000")` turns text into the number 8000.

```go
parts := strings.Split("1-3", "-")
lo, _ := strconv.Atoi(parts[0]) // 1
hi, _ := strconv.Atoi(parts[1]) // 3
```

# Task

`parsePorts` already handles single ports. Add the range case. When a part contains `-`:

1. Split it into `lo` and `hi`.
2. Append every port from `lo` to `hi`, then `continue`.

# Hint

```go
ends := strings.Split(part, "-")
lo, _ := strconv.Atoi(ends[0])
hi, _ := strconv.Atoi(ends[1])
for p := lo; p <= hi; p++ {
	ports = append(ports, p)
}
continue
```

# Starter

```go
package main

import (
	"fmt"
	"strconv"
	"strings"
)

// parsePorts turns text like "22,80,8000-8002" into a list of port numbers.
func parsePorts(text string) []int {
	var ports []int
	for _, part := range strings.Split(text, ",") {
		if strings.Contains(part, "-") {
			// Step 1: split part into lo and hi
			// Step 2: append every port from lo to hi, then continue

		}
		p, _ := strconv.Atoi(part)
		ports = append(ports, p)
	}
	return ports
}

func main() {
	ports := parsePorts("22,80,8000-8002")
	fmt.Println("Ports:", ports)
	fmt.Println("Count:", len(ports))
}
```

# Solution

```go
package main

import (
	"fmt"
	"strconv"
	"strings"
)

// parsePorts turns text like "22,80,8000-8002" into a list of port numbers.
func parsePorts(text string) []int {
	var ports []int
	for _, part := range strings.Split(text, ",") {
		if strings.Contains(part, "-") {
			ends := strings.Split(part, "-")
			lo, _ := strconv.Atoi(ends[0])
			hi, _ := strconv.Atoi(ends[1])
			for p := lo; p <= hi; p++ {
				ports = append(ports, p)
			}
			continue
		}
		p, _ := strconv.Atoi(part)
		ports = append(ports, p)
	}
	return ports
}

func main() {
	ports := parsePorts("22,80,8000-8002")
	fmt.Println("Ports:", ports)
	fmt.Println("Count:", len(ports))
}
```

# Expected

```text
Ports: [22 80 8000 8001 8002]
Count: 5
```
