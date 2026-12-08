---
id: 7
title: The Berry Basket
concept: Slices
---

# Story

In the forest, Gofi gathers berries into a basket. Some berries are big, some are tiny.

# Lesson

A slice is a list of values.

- `append` adds a value to the end. Save the result back into the slice.
- `len(s)` gives the number of values.
- `for _, v := range s` visits each value. The `_` skips the position number.

```go
nums := []int{1, 2}
nums = append(nums, 3)
for _, n := range nums {
	fmt.Println(n)
}
```

# Task

1. Append `23` to `berries`.
2. Add up every berry into `sum` with a `range` loop.

The program then prints how many berries there are, and their sum.

# Hint

```go
berries = append(berries, 23)
for _, b := range berries {
	sum += b
}
```

# Starter

```go
package main

import "fmt"

func main() {
	berries := []int{4, 8, 15, 16}
	// Step 1: append 23

	sum := 0
	// Step 2: add up every berry with a range loop

	fmt.Println(len(berries))
	fmt.Println(sum)
}
```

# Solution

```go
package main

import "fmt"

func main() {
	berries := []int{4, 8, 15, 16}
	berries = append(berries, 23)
	sum := 0
	for _, b := range berries {
		sum += b
	}
	fmt.Println(len(berries))
	fmt.Println(sum)
}
```

# Expected

```text
5
66
```
