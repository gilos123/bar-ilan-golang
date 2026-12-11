---
id: 62
title: The Inventory Crew
concept: sync.WaitGroup and sync.Mutex
---

# Story

The lab has five machines, and asking each one what it runs takes time. Gofi sends a crew: one goroutine per machine, all at once. But many goroutines writing to one map at the same time can corrupt it, and `main` must wait for the whole crew before it prints the inventory.

# Lesson

The `sync` package helps goroutines work together:

- `sync.WaitGroup` counts running jobs: `wg.Add(1)` before you start one, `wg.Done()` when it ends, `wg.Wait()` waits until the count is 0.
- `sync.Mutex` is a lock: only one goroutine at a time can hold it between `mu.Lock()` and `mu.Unlock()`.
- Pass the loop value into the goroutine as an argument, so each one gets its own copy.

```go
var wg sync.WaitGroup
wg.Add(1)
go func(name string) {
	defer wg.Done()
	fmt.Println("hi", name)
}("gofi")
wg.Wait()
```

# Task

In `main`, for each address in `lab`:

1. Call `wg.Add(1)` before you start the goroutine.
2. Start a goroutine that takes the address as an argument and calls `defer wg.Done()` first.
3. Inside it, call `probe(ip)` to get the services.
4. Lock `mu`, save the services in `inventory[ip]`, add their count to `total`, then unlock.
5. After the loop, call `wg.Wait()` so every goroutine has finished before the printing starts.

# Hint

```go
for _, ip := range lab {
	wg.Add(1)
	go func(ip string) {
		defer wg.Done()
		services := probe(ip)
		mu.Lock()
		inventory[ip] = services
		total += len(services)
		mu.Unlock()
	}(ip)
}
wg.Wait()
```

# Starter

```go
package main

import (
	"fmt"
	"sort"
	"strings"
	"sync"
)

var lab = []string{"10.0.0.5", "10.0.0.1", "10.0.0.4", "10.0.0.2", "10.0.0.3"}

// probe pretends to ask a lab machine what it runs. In a real tool this
// would open network connections, which is the slow part.
func probe(ip string) []string {
	answers := map[string][]string{
		"10.0.0.1": {"ssh", "http"},
		"10.0.0.2": {"dns"},
		"10.0.0.3": {},
		"10.0.0.4": {"http", "https", "smtp"},
		"10.0.0.5": {"ftp"},
	}
	return answers[ip]
}

func main() {
	var wg sync.WaitGroup
	var mu sync.Mutex
	inventory := map[string][]string{}
	total := 0

	for _, ip := range lab {
		// Step 1: add one job to the wait group
		// Step 2: start a goroutine that calls defer wg.Done()
		// Step 3: probe the address
		// Step 4: lock, save the services and the count, unlock
		_ = ip
	}
	// Step 5: wait for the whole crew
	_, _ = &wg, &mu // you can delete this line

	ips := []string{}
	for ip := range inventory {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	for _, ip := range ips {
		if len(inventory[ip]) == 0 {
			fmt.Println(ip, "-> nothing open")
			continue
		}
		fmt.Println(ip, "->", strings.Join(inventory[ip], ", "))
	}
	fmt.Println("hosts:", len(inventory), "services:", total)
}
```

# Solution

```go
package main

import (
	"fmt"
	"sort"
	"strings"
	"sync"
)

var lab = []string{"10.0.0.5", "10.0.0.1", "10.0.0.4", "10.0.0.2", "10.0.0.3"}

// probe pretends to ask a lab machine what it runs. In a real tool this
// would open network connections, which is the slow part.
func probe(ip string) []string {
	answers := map[string][]string{
		"10.0.0.1": {"ssh", "http"},
		"10.0.0.2": {"dns"},
		"10.0.0.3": {},
		"10.0.0.4": {"http", "https", "smtp"},
		"10.0.0.5": {"ftp"},
	}
	return answers[ip]
}

func main() {
	var wg sync.WaitGroup
	var mu sync.Mutex
	inventory := map[string][]string{}
	total := 0

	for _, ip := range lab {
		wg.Add(1)
		go func(ip string) {
			defer wg.Done()
			services := probe(ip)
			mu.Lock()
			inventory[ip] = services
			total += len(services)
			mu.Unlock()
		}(ip)
	}
	wg.Wait()

	ips := []string{}
	for ip := range inventory {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	for _, ip := range ips {
		if len(inventory[ip]) == 0 {
			fmt.Println(ip, "-> nothing open")
			continue
		}
		fmt.Println(ip, "->", strings.Join(inventory[ip], ", "))
	}
	fmt.Println("hosts:", len(inventory), "services:", total)
}
```

# Expected

```text
10.0.0.1 -> ssh, http
10.0.0.2 -> dns
10.0.0.3 -> nothing open
10.0.0.4 -> http, https, smtp
10.0.0.5 -> ftp
hosts: 5 services: 7
```
