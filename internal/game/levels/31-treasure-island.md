---
id: 31
title: Treasure Island
concept: Generics
---

# Story

On Treasure Island, Gofi finds chests of coins, chests of pearls and chests of maps. The same search works for every chest, and so does counting and adding up.

# Lesson

A generic function works for many types.

- Write the type parameter in square brackets: `[T int | float64 | string]`
- `T` stands for whichever type you call it with.
- `int | float64 | string` lists the types that are allowed.
- `comparable` allows every type you can check with `==`.
- `var sum T` makes a zero value of whatever `T` is (0 for numbers).

```go
func First[T int | string](items []T) T {
	return items[0]
}
```

# Task

Finish `Biggest`. It starts with `best := items[0]`.

1. Look at every item.
2. Whenever an item is bigger than `best`, put it in `best`.

Then two more generic helpers:

3. Finish `Count[T comparable]`: return how many items are equal to `want`.
4. Finish `Total[T int | float64]`: add up every item into `sum` and return it.

# Hint

```go
for _, it := range items {
	if it > best {
		best = it
	}
}
```

```go
func Count[T comparable](items []T, want T) int {
	n := 0
	for _, it := range items {
		if it == want {
			n++
		}
	}
	return n
}

func Total[T int | float64](items []T) T {
	var sum T
	for _, it := range items {
		sum += it
	}
	return sum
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

func Count[T comparable](items []T, want T) int {
	// Step 3: count the items equal to want
	return 0
}

func Total[T int | float64](items []T) T {
	var sum T
	// Step 4: add every item to sum
	return sum
}

func main() {
	fmt.Println(Biggest([]int{3, 17, 8}))
	fmt.Println(Biggest([]float64{2.5, 1.25, 9.75}))
	fmt.Println(Biggest([]string{"map", "coin", "pearl"}))
	fmt.Println(Count([]string{"coin", "map", "coin"}, "coin"))
	fmt.Println(Total([]int{3, 17, 8}))
	fmt.Println(Total([]float64{2.5, 1.25}))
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

func Count[T comparable](items []T, want T) int {
	n := 0
	for _, it := range items {
		if it == want {
			n++
		}
	}
	return n
}

func Total[T int | float64](items []T) T {
	var sum T
	for _, it := range items {
		sum += it
	}
	return sum
}

func main() {
	fmt.Println(Biggest([]int{3, 17, 8}))
	fmt.Println(Biggest([]float64{2.5, 1.25, 9.75}))
	fmt.Println(Biggest([]string{"map", "coin", "pearl"}))
	fmt.Println(Count([]string{"coin", "map", "coin"}, "coin"))
	fmt.Println(Total([]int{3, 17, 8}))
	fmt.Println(Total([]float64{2.5, 1.25}))
}
```

# Expected

```text
17
9.75
pearl
2
28
3.75
```
