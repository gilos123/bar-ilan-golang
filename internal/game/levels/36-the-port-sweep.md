---
id: 36
title: The Port Sweep
concept: Scanning ports with goroutines
---

# Story

On the Citadel's practice range, Gofi sweeps the lab target to find its open ports, just like a real port scanner, but much faster with many helpers at once. Then Gofi writes up the ports that should worry the lab's owner.

# Lesson

An open port is a door that answers.

A port scanner knocks on many doors and lists the ones that answer. It is the first step of every security test.

- Here `labServer` is a pretend target in Gofi's lab, so nothing goes over a network.
- `go check(p, ch)` starts one goroutine per port, and each one sends a result on `ch`.
- Results arrive in any order, so `sort.Ints` puts them in order at the end.
- A scan is only useful with notes: some open ports, like Telnet (23), are risky on their own.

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
3. Count the closed ones in `closed`.

Sorting and the first two lines are done for you. Then:

4. Loop over the sorted `open` ports. If a port has a note in `risky`, print `Warning:`, the port and the note.

# Hint

```go
for range ports {
	r := <-ch
	if r.open {
		open = append(open, r.port)
	} else {
		closed++
	}
}
```

After the printing:

```go
for _, p := range open {
	if note, ok := risky[p]; ok {
		fmt.Println("Warning:", p, note)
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
var labServer = map[int]bool{22: true, 23: true, 80: true, 443: true, 5432: true}

// Notes for ports that are risky when they are open.
var risky = map[int]string{
	23:   "telnet sends passwords as plain text",
	3306: "database should not face the network",
	5432: "database should not face the network",
}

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
	closed := 0
	// Step 1: receive one result per port
	// Step 2: keep the open ones in open
	// Step 3: count the closed ones

	sort.Ints(open)
	fmt.Println("Open ports:", open)
	fmt.Println("Closed:", closed)
	// Step 4: print a warning for each risky open port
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
var labServer = map[int]bool{22: true, 23: true, 80: true, 443: true, 5432: true}

// Notes for ports that are risky when they are open.
var risky = map[int]string{
	23:   "telnet sends passwords as plain text",
	3306: "database should not face the network",
	5432: "database should not face the network",
}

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
	closed := 0
	for range ports {
		r := <-ch
		if r.open {
			open = append(open, r.port)
		} else {
			closed++
		}
	}
	sort.Ints(open)
	fmt.Println("Open ports:", open)
	fmt.Println("Closed:", closed)
	for _, p := range open {
		if note, ok := risky[p]; ok {
			fmt.Println("Warning:", p, note)
		}
	}
}
```

# Expected

```text
Open ports: [22 23 80 443 5432]
Closed: 3
Warning: 23 telnet sends passwords as plain text
Warning: 5432 database should not face the network
```
