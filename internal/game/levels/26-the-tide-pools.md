---
id: 26
title: The Tide Pools
concept: 2D slices
---

# Story

The tide pools form a little grid of rocks. Crabs hide in some squares, and Gofi wants to count them and then hop into the middle.

# Lesson

A slice can hold other slices, which makes a grid.

- `grid[row][col]` reads one square, so `grid[0][1]` is row 0, column 1.
- Use a loop inside a loop to visit every square.

```go
grid := [][]string{
	{"a", "b"},
	{"c", "d"},
}
fmt.Println(grid[1][0]) // c
```

# Task

1. Count the squares that hold `"C"`.
2. Put Gofi (`"G"`) in the middle square, `grid[1][1]`.

The count and the rows are printed for you.

# Hint

```go
for _, row := range grid {
	for _, sq := range row {
		if sq == "C" {
			crabs++
		}
	}
}
```

```go
grid[1][1] = "G"
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	grid := [][]string{
		{".", "C", "."},
		{"C", ".", "."},
		{".", "C", "C"},
	}
	crabs := 0
	// Step 1: loop over every row, and every square in the row

	fmt.Println("Crabs:", crabs)
	// Step 2: put "G" in the middle

	for _, row := range grid {
		fmt.Println(strings.Join(row, " "))
	}
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	grid := [][]string{
		{".", "C", "."},
		{"C", ".", "."},
		{".", "C", "C"},
	}
	crabs := 0
	for _, row := range grid {
		for _, sq := range row {
			if sq == "C" {
				crabs++
			}
		}
	}
	fmt.Println("Crabs:", crabs)
	grid[1][1] = "G"
	for _, row := range grid {
		fmt.Println(strings.Join(row, " "))
	}
}
```

# Expected

```text
Crabs: 4
. C .
C G .
. C C
```
