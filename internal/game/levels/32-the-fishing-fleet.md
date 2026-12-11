---
id: 32
title: The Fishing Fleet
concept: Goroutines and channels
---

# Story

Four boats go fishing at the same time. Each boat sends its catch back to the harbour, and Gofi adds it all up, finds the biggest catch, and works out the average.

# Lesson

`go f()` starts a function running at the same time as the rest of the program. This is a goroutine.

Goroutines talk through channels:

- `ch := make(chan int)` makes a channel.
- `ch <- 5` sends a value.
- `n := <-ch` receives one, and waits until it arrives.
- The boats can arrive in any order, so only use answers that do not depend on the order, like a total or a biggest value.

```go
ch := make(chan string)
go func() { ch <- "ping" }()
fmt.Println(<-ch) // ping
```

# Task

`main` starts one boat for each catch in `boats`.

1. Receive from `ch` once for every boat (`len(boats)` times).
2. Add each catch to `total`.
3. Keep the biggest catch in `biggest`.
4. Print `Biggest catch:` and `biggest`.
5. Print `Average catch:` and `total / len(boats)`.

# Hint

```go
for i := 0; i < len(boats); i++ {
	c := <-ch
	total += c
	if c > biggest {
		biggest = c
	}
}
fmt.Println("Total catch:", total)
fmt.Println("Biggest catch:", biggest)
fmt.Println("Average catch:", total/len(boats))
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
	boats := []int{12, 7, 23, 30}
	for _, c := range boats {
		go fish(c, ch)
	}
	total := 0
	biggest := 0
	// Step 1: receive from ch once for every boat
	// Step 2: add each catch to total
	// Step 3: keep the biggest catch

	fmt.Println("Total catch:", total)
	// Step 4: print the biggest catch
	// Step 5: print the average catch
	_ = biggest // you can delete this line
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
	boats := []int{12, 7, 23, 30}
	for _, c := range boats {
		go fish(c, ch)
	}
	total := 0
	biggest := 0
	for i := 0; i < len(boats); i++ {
		c := <-ch
		total += c
		if c > biggest {
			biggest = c
		}
	}
	fmt.Println("Total catch:", total)
	fmt.Println("Biggest catch:", biggest)
	fmt.Println("Average catch:", total/len(boats))
}
```

# Expected

```text
Total catch: 72
Biggest catch: 30
Average catch: 18
```
