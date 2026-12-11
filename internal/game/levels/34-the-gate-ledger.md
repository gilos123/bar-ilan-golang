---
id: 34
title: The Gate Ledger
concept: Parsing a port list
---

# Story

Gofi reaches the Signal Citadel, where the Gopher Guard keeps the kingdom's computers safe. First job: the gatekeeper writes lists of ports (numbered doors on a computer) as short text like 22,80,8000-8002. But people make typos, so the reader must also catch bad parts and repeats.

# Lesson

A port is a numbered door on a computer, like 22 for SSH or 80 for the web. Ports go from 1 to 65535.

Security tools often take a port list as text. To read it:

- `strings.Split(text, ",")` cuts it into parts.
- `strings.Contains(part, "-")` spots a range like `8000-8002`.
- `strconv.Atoi("8000")` turns text into the number 8000, and gives an error for text like `x`.
- A `map[int]bool` of ports already `seen` stops a port from being listed twice.

```go
parts := strings.Split("1-3", "-")
lo, _ := strconv.Atoi(parts[0]) // 1
hi, _ := strconv.Atoi(parts[1]) // 3
```

# Task

`parsePorts` already handles single ports. When a part contains `-`:

1. Split it into `lo` and `hi`.
2. Append every port from `lo` to `hi`, then `continue`.

Then make the reader careful:

3. For a single port, if `strconv.Atoi` fails or the port is not between 1 and 65535, print `bad part:` and the part, and `continue`.
4. For a range, if `lo` is bigger than `hi`, print `bad range:` and the part, and `continue`.
5. Only append a port that is not in `seen` yet, and mark it as seen.

# Hint

```go
if strings.Contains(part, "-") {
	ends := strings.Split(part, "-")
	lo, _ := strconv.Atoi(ends[0])
	hi, _ := strconv.Atoi(ends[1])
	if lo > hi {
		fmt.Println("bad range:", part)
		continue
	}
	for p := lo; p <= hi; p++ {
		if !seen[p] {
			seen[p] = true
			ports = append(ports, p)
		}
	}
	continue
}
p, err := strconv.Atoi(part)
if err != nil || p < 1 || p > 65535 {
	fmt.Println("bad part:", part)
	continue
}
if !seen[p] {
	seen[p] = true
	ports = append(ports, p)
}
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
	seen := map[int]bool{}
	for _, part := range strings.Split(text, ",") {
		if strings.Contains(part, "-") {
			// Step 1: split part into lo and hi
			// Step 4: refuse a range where lo is bigger than hi
			// Step 2: append every port from lo to hi, then continue

		}
		p, _ := strconv.Atoi(part)
		// Step 3: refuse text that is not a number, and ports outside 1-65535
		// Step 5: skip ports already in seen
		ports = append(ports, p)
	}
	_ = seen // you can delete this line
	return ports
}

func main() {
	ports := parsePorts("22,80,8000-8002,80,x,9000-8000,70000,8001")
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
	seen := map[int]bool{}
	for _, part := range strings.Split(text, ",") {
		if strings.Contains(part, "-") {
			ends := strings.Split(part, "-")
			lo, _ := strconv.Atoi(ends[0])
			hi, _ := strconv.Atoi(ends[1])
			if lo > hi {
				fmt.Println("bad range:", part)
				continue
			}
			for p := lo; p <= hi; p++ {
				if !seen[p] {
					seen[p] = true
					ports = append(ports, p)
				}
			}
			continue
		}
		p, err := strconv.Atoi(part)
		if err != nil || p < 1 || p > 65535 {
			fmt.Println("bad part:", part)
			continue
		}
		if !seen[p] {
			seen[p] = true
			ports = append(ports, p)
		}
	}
	return ports
}

func main() {
	ports := parsePorts("22,80,8000-8002,80,x,9000-8000,70000,8001")
	fmt.Println("Ports:", ports)
	fmt.Println("Count:", len(ports))
}
```

# Expected

```text
bad part: x
bad range: 9000-8000
bad part: 70000
Ports: [22 80 8000 8001 8002]
Count: 5
```
