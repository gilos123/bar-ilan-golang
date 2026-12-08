---
id: 31
title: Treasure Island
concept: Generics
---

# Story

On Treasure Island, Gofi finds chests of coins, chests of pearls and chests of maps. The same search works for every chest.

# Lesson

A generic function works for many types.

- Write the type parameter in square brackets: `[T int | float64 | string]`
- `T` stands for whichever type you call it with.
- `int | float64 | string` lists the types that are allowed.

```go
func First[T int | string](items []T) T {
	return items[0]
}
```

# Task

Finish `Biggest`. It starts with `best := items[0]`.

1. Look at every item.
2. Whenever an item is bigger than `best`, put it in `best`.

# Hint

```go
for _, it := range items {
	if it > best {
		best = it
	}
}
```

# Starter

```go
package main

import "fmt"

func Biggest[T int | float64 | string](items []T) T {
	best := items[0]
	// Step 1: look at every item
	// Step 2: keep the biggest in best
	return best
}

func main() {
	fmt.Println(Biggest([]int{3, 17, 8}))
	fmt.Println(Biggest([]float64{2.5, 1.25, 9.75}))
	fmt.Println(Biggest([]string{"map", "coin", "pearl"}))
}
```

# Solution

```go
package main

import "fmt"

func Biggest[T int | float64 | string](items []T) T {
	best := items[0]
	for _, it := range items {
		if it > best {
			best = it
		}
	}
	return best
}

func main() {
	fmt.Println(Biggest([]int{3, 17, 8}))
	fmt.Println(Biggest([]float64{2.5, 1.25, 9.75}))
	fmt.Println(Biggest([]string{"map", "coin", "pearl"}))
}
```

# Expected

```text
17
9.75
pearl
```
