---
id: 22
title: The Summit Feast
concept: Variadic functions
---

# Story

Gofi reaches Gopher Peak! Friends arrive with carrots: some bring none, some bring one basket, some bring many. Time to count the feast.

# Lesson

A variadic function takes any number of values. Write `...` before the type.

- Inside, the values arrive as a slice.
- Call it with `total()`, `total(5)` or `total(1, 2, 3)`.
- To pass a slice you already have, add three dots: `total(basket...)`

```go
func shout(words ...string) {
	for _, w := range words {
		fmt.Println(w + "!")
	}
}
```

# Task

1. Write `total(nums ...int) int` that adds up all the numbers it gets.

`main` calls it four ways.

# Hint

```go
func total(nums ...int) int {
	sum := 0
	for _, n := range nums {
		sum += n
	}
	return sum
}
```

# Starter

```go
package main

import "fmt"

// Step 1: write func total(nums ...int) int here

func main() {
	basket := []int{10, 20, 30}
	fmt.Println(total())
	fmt.Println(total(5))
	fmt.Println(total(1, 2, 3))
	fmt.Println(total(basket...))
}
```

# Solution

```go
package main

import "fmt"

func total(nums ...int) int {
	sum := 0
	for _, n := range nums {
		sum += n
	}
	return sum
}

func main() {
	basket := []int{10, 20, 30}
	fmt.Println(total())
	fmt.Println(total(5))
	fmt.Println(total(1, 2, 3))
	fmt.Println(total(basket...))
}
```

# Expected

```text
0
5
6
60
```
