---
id: 32
title: The Fishing Fleet
concept: Goroutines and channels
---

# Story

Three boats go fishing at the same time. Each boat sends its catch back to the harbour, and Gofi adds it all up.

# Lesson

`go f()` starts a function running at the same time as the rest of the program. This is a goroutine.

Goroutines talk through channels:

- `ch := make(chan int)` makes a channel.
- `ch <- 5` sends a value.
- `n := <-ch` receives one, and waits until it arrives.

```go
ch := make(chan string)
go func() { ch <- "ping" }()
fmt.Println(<-ch) // ping
```

# Task

`main` starts three boats.

1. Receive from `ch` three times.
2. Add each catch to `total`.

The total is printed for you.

# Hint

```go
for i := 0; i < 3; i++ {
	total += <-ch
}
```

# Starter

```go
package main

import "fmt"

func fish(catch int, ch chan int) {
	ch <- catch
}

func main() {
	ch := make(chan int)
	go fish(12, ch)
	go fish(7, ch)
	go fish(23, ch)
	total := 0
	// Step 1: receive from ch three times
	// Step 2: add each catch to total

	fmt.Println("Total catch:", total)
}
```

# Solution

```go
package main

import "fmt"

func fish(catch int, ch chan int) {
	ch <- catch
}

func main() {
	ch := make(chan int)
	go fish(12, ch)
	go fish(7, ch)
	go fish(23, ch)

	total := 0
	for i := 0; i < 3; i++ {
		total += <-ch
	}
	fmt.Println("Total catch:", total)
}
```

# Expected

```text
Total catch: 42
```
