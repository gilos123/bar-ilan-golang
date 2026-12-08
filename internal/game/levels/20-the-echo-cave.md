---
id: 20
title: The Echo Cave
concept: Recursion
---

# Story

In the Echo Cave every shout comes back again and again. A function can do the same thing: call itself!

# Lesson

A recursive function calls itself on a smaller problem.

- It needs a base case that stops it, or it would call itself forever.
- The factorial of 5 is 5 × 4 × 3 × 2 × 1, which is 5 × factorial(4).

```go
func countdown(n int) {
	if n == 0 {
		return // base case
	}
	fmt.Println(n)
	countdown(n - 1)
}
```

# Task

Write `factorial(n int)`:

1. If `n` is 1 or less, return 1.
2. Otherwise, return `n` times `factorial(n - 1)`.

# Hint

```go
if n <= 1 {
	return 1
}
return n * factorial(n-1)
```

# Starter

```go
package main

import "fmt"

func factorial(n int) int {
	// Step 1: base case, if n <= 1 return 1
	// Step 2: otherwise return n * factorial(n - 1)
	return 0
}

func main() {
	fmt.Println(factorial(1))
	fmt.Println(factorial(5))
	fmt.Println(factorial(10))
}
```

# Solution

```go
package main

import "fmt"

func factorial(n int) int {
	if n <= 1 {
		return 1
	}
	return n * factorial(n-1)
}

func main() {
	fmt.Println(factorial(1))
	fmt.Println(factorial(5))
	fmt.Println(factorial(10))
}
```

# Expected

```text
1
120
3628800
```
