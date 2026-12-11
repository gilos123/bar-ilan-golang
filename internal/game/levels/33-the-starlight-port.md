---
id: 33
title: The Starlight Port
concept: Ranging over a channel
---

# Story

Gofi's last stop on the coast is the Starlight Port. A lookout counts the stars as they appear and sends each one down to Gofi, until the sky is full. Then a helper doubles every star on its way down, like a little factory line.

# Lesson

When a sender is done, it calls `close(ch)`.

- The receiver can then use `for v := range ch`, which takes values until the channel is closed.
- Only the sender should close a channel.
- Goroutines can be joined in a line (a pipeline): one reads from a channel, changes each value, and sends it on another channel.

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
2. In `main`, add every star you receive to `sum`.

`main` prints every star and the sum. Then the pipeline:

3. Finish `doubler`: read every value from `in` until it is closed, send the value times 2 on `out`, then close `out`.
4. In `main`, range over `b` and print `Double` and each value.

# Hint

```go
for i := 1; i <= n; i++ {
	ch <- i
}
close(ch)
```

```go
func doubler(in chan int, out chan int) {
	for v := range in {
		out <- v * 2
	}
	close(out)
}
```

```go
for v := range b {
	fmt.Println("Double", v)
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

func doubler(in chan int, out chan int) {
	// Step 3: send every value from in, times 2, on out
	close(out)
}

func main() {
	ch := make(chan int)
	go lookout(5, ch)
	sum := 0
	for s := range ch {
		fmt.Println("Star", s)
		// Step 2: add s to sum
	}
	fmt.Println("All stars counted!")
	fmt.Println("Sum of stars:", sum)

	a := make(chan int)
	b := make(chan int)
	go lookout(3, a)
	go doubler(a, b)
	// Step 4: print every value from b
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

func doubler(in chan int, out chan int) {
	for v := range in {
		out <- v * 2
	}
	close(out)
}

func main() {
	ch := make(chan int)
	go lookout(5, ch)
	sum := 0
	for s := range ch {
		fmt.Println("Star", s)
		sum += s
	}
	fmt.Println("All stars counted!")
	fmt.Println("Sum of stars:", sum)

	a := make(chan int)
	b := make(chan int)
	go lookout(3, a)
	go doubler(a, b)
	for v := range b {
		fmt.Println("Double", v)
	}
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
Sum of stars: 15
Double 2
Double 4
Double 6
```
