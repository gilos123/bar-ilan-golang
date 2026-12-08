---
id: 3
title: The Carrot Market
concept: Arithmetic
---

# Story

At the market, carrots are sold in boxes. Gofi buys 4 boxes with 12 carrots in each, then eats 5 on the spot.

# Lesson

Go can do math with `+`, `-`, `*`, `/` and `%`.

- Dividing two whole numbers (ints) drops the remainder, so `7 / 2` is `3`.
- The `%` operator gives the remainder, so `7 % 2` is `1`.

```go
fmt.Println(7 / 2) // 3
fmt.Println(7 % 2) // 1
```

# Task

The program already prints the carrots left: 4 boxes of 12, minus 5.

1. On the next line, print how many full bags of 10 that makes.
2. On the line after, print how many carrots are left over.

# Hint

```go
fmt.Println(total / 10)
fmt.Println(total % 10)
```

# Starter

```go
package main

import "fmt"

func main() {
	total := 4*12 - 5
	fmt.Println(total)
	// Step 1: print full bags of 10

	// Step 2: print leftover carrots

}
```

# Solution

```go
package main

import "fmt"

func main() {
	total := 4*12 - 5
	fmt.Println(total)
	fmt.Println(total / 10)
	fmt.Println(total % 10)
}
```

# Expected

```text
43
4
3
```
