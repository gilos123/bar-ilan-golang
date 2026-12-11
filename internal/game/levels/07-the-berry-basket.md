---
id: 7
title: The Berry Basket
concept: Slices
---

# Story

In the forest, Gofi gathers berries into a basket. Some berries are big, some are tiny. Gofi wants to know the total, the biggest berry, and how many big ones are in the basket.

# Lesson

A slice is a list of values.

- `append` adds a value to the end. Save the result back into the slice.
- `len(s)` gives the number of values, and `s[0]` is the first one.
- `for _, v := range s` visits each value. The `_` skips the position number.
- To find the biggest value, start with the first one and swap it whenever you meet a bigger one.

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
3. Find the biggest berry: start `biggest` at `berries[0]` and, in a loop, replace it with any berry that is bigger.
4. Count the berries that are `10` or more into `big`.

The program then prints all four answers.

# Hint

```go
berries = append(berries, 23)
for _, b := range berries {
	sum += b
}
biggest = berries[0]
for _, b := range berries {
	if b > biggest {
		biggest = b
	}
	if b >= 10 {
		big++
	}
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

	biggest := 0
	// Step 3: find the biggest berry

	big := 0
	// Step 4: count the berries that are 10 or more

	fmt.Println("Berries:", len(berries))
	fmt.Println("Total:", sum)
	fmt.Println("Biggest:", biggest)
	fmt.Println("Big ones:", big)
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

	biggest := berries[0]
	for _, b := range berries {
		if b > biggest {
			biggest = b
		}
	}

	big := 0
	for _, b := range berries {
		if b >= 10 {
			big++
		}
	}

	fmt.Println("Berries:", len(berries))
	fmt.Println("Total:", sum)
	fmt.Println("Biggest:", biggest)
	fmt.Println("Big ones:", big)
}
```

# Expected

```text
Berries: 5
Total: 66
Biggest: 23
Big ones: 3
```
