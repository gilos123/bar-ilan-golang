---
id: 22
title: The Summit Feast
concept: Variadic functions
---

# Story

Gofi reaches Gopher Peak! Friends arrive with carrots: some bring none, some bring one basket, some bring many. Time to count the feast, find the biggest basket, and write the welcome banner.

# Lesson

A variadic function takes any number of values. Write `...` before the type.

- Inside, the values arrive as a slice.
- Call it with `total()`, `total(5)` or `total(1, 2, 3)`.
- To pass a slice you already have, add three dots: `total(basket...)`
- Normal parameters can come first, and the variadic one must be last: `func f(sep string, words ...string)`.

```go
func shout(words ...string) {
	for _, w := range words {
		fmt.Println(w + "!")
	}
}
```

# Task

1. Write `total(nums ...int) int` that adds up all the numbers it gets.
2. Finish `biggest(first int, rest ...int) int`: start with `first`, and return the biggest of all the numbers.
3. Finish `banner(sep string, words ...string) string`: join the words with `sep` between them (`strings.Join` does it).

`main` calls each of them.

# Hint

```go
func total(nums ...int) int {
	sum := 0
	for _, n := range nums {
		sum += n
	}
	return sum
}

func biggest(first int, rest ...int) int {
	best := first
	for _, n := range rest {
		if n > best {
			best = n
		}
	}
	return best
}

func banner(sep string, words ...string) string {
	return strings.Join(words, sep)
}
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

// Step 1: write func total(nums ...int) int here

func biggest(first int, rest ...int) int {
	// Step 2: return the biggest of first and rest
	return first
}

func banner(sep string, words ...string) string {
	// Step 3: join words with sep between them
	_ = strings.Join // you can delete this line
	return ""
}

func main() {
	basket := []int{10, 20, 30}
	fmt.Println(total())
	fmt.Println(total(5))
	fmt.Println(total(1, 2, 3))
	fmt.Println(total(basket...))
	fmt.Println(biggest(3, 9, 4))
	fmt.Println(biggest(7))
	fmt.Println(banner(" * ", "welcome", "to", "the", "feast"))
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

func total(nums ...int) int {
	sum := 0
	for _, n := range nums {
		sum += n
	}
	return sum
}

func biggest(first int, rest ...int) int {
	best := first
	for _, n := range rest {
		if n > best {
			best = n
		}
	}
	return best
}

func banner(sep string, words ...string) string {
	return strings.Join(words, sep)
}

func main() {
	basket := []int{10, 20, 30}
	fmt.Println(total())
	fmt.Println(total(5))
	fmt.Println(total(1, 2, 3))
	fmt.Println(total(basket...))
	fmt.Println(biggest(3, 9, 4))
	fmt.Println(biggest(7))
	fmt.Println(banner(" * ", "welcome", "to", "the", "feast"))
}
```

# Expected

```text
0
5
6
60
9
7
welcome * to * the * feast
```
