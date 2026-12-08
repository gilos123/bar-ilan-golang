---
id: 33
title: The Starlight Port
concept: Ranging over a channel
---

# Story

Gofi's last stop is the Starlight Port. A lookout counts the stars as they appear and sends each one down to Gofi, until the sky is full.

# Lesson

When a sender is done, it calls `close(ch)`.

- The receiver can then use `for v := range ch`, which takes values until the channel is closed.
- Only the sender should close a channel.

```go
go func() {
	ch <- "a"
	ch <- "b"
	close(ch)
}()
for v := range ch {
	fmt.Println(v)
}
```

# Task

In `lookout`, `close(ch)` is already there.

1. Before it, send the numbers 1 to `n` on `ch` with a loop.

`main` prints every star it receives.

# Hint

```go
for i := 1; i <= n; i++ {
	ch <- i
}
```

# Starter

```go
package main

import "fmt"

func lookout(n int, ch chan int) {
	// Step 1: send 1, 2, ... n on ch
	close(ch)
}

func main() {
	ch := make(chan int)
	go lookout(5, ch)
	for s := range ch {
		fmt.Println("Star", s)
	}
	fmt.Println("All stars counted!")
}
```

# Solution

```go
package main

import "fmt"

func lookout(n int, ch chan int) {
	for i := 1; i <= n; i++ {
		ch <- i
	}
	close(ch)
}

func main() {
	ch := make(chan int)
	go lookout(5, ch)
	for s := range ch {
		fmt.Println("Star", s)
	}
	fmt.Println("All stars counted!")
}
```

# Expected

```text
Star 1
Star 2
Star 3
Star 4
Star 5
All stars counted!
```
