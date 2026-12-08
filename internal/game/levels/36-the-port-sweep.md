---
id: 36
title: The Port Sweep
concept: Scanning ports with goroutines
---

# Story

On the Citadel's practice range, Gofi sweeps the lab target to find its open ports, just like a real port scanner, but much faster with many helpers at once.

# Lesson

An open port is a door that answers.

A port scanner knocks on many doors and lists the ones that answer. It is the first step of every security test.

- Here `labServer` is a pretend target in Gofi's lab, so nothing goes over a network.
- `go check(p, ch)` starts one goroutine per port, and each one sends a result on `ch`.
- Results arrive in any order, so `sort.Ints` puts them in order at the end.

```go
for range ports {
	r := <-ch // one result per port
	fmt.Println(r.port, r.open)
}
```

# Task

`main` already starts one goroutine per port.

1. Receive one result for every port.
2. Keep the ports that are open in `open`.

Sorting and printing are done for you.

# Hint

```go
for range ports {
	r := <-ch
	if r.open {
		open = append(open, r.port)
	}
}
```

# Starter

```go
package main

import (
	"fmt"
	"sort"
)

// labServer is a pretend server in Gofi's own lab. true means the port is open.
var labServer = map[int]bool{22: true, 80: true, 443: true, 5432: true}

type result struct {
	port int
	open bool
}

func check(port int, ch chan result) {
	ch <- result{port, labServer[port]}
}

func main() {
	ports := []int{21, 22, 23, 80, 443, 3306, 5432, 8080}
	ch := make(chan result)
	for _, p := range ports {
		go check(p, ch)
	}

	var open []int
	// Step 1: receive one result per port
	// Step 2: keep the open ones in open

	sort.Ints(open)
	fmt.Println("Open ports:", open)
}
```

# Solution

```go
package main

import (
	"fmt"
	"sort"
)

// labServer is a pretend server in Gofi's own lab. true means the port is open.
var labServer = map[int]bool{22: true, 80: true, 443: true, 5432: true}

type result struct {
	port int
	open bool
}

func check(port int, ch chan result) {
	ch <- result{port, labServer[port]}
}

func main() {
	ports := []int{21, 22, 23, 80, 443, 3306, 5432, 8080}
	ch := make(chan result)
	for _, p := range ports {
		go check(p, ch)
	}

	var open []int
	for range ports {
		r := <-ch
		if r.open {
			open = append(open, r.port)
		}
	}
	sort.Ints(open)
	fmt.Println("Open ports:", open)
}
```

# Expected

```text
Open ports: [22 80 443 5432]
```
