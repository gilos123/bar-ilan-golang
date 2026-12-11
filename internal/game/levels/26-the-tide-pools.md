---
id: 26
title: The Tide Pools
concept: 2D slices
---

# Story

The tide pools form a little grid of rocks. Crabs hide in some squares, and Gofi wants to count them, row by row, then hop into the middle and see how many crabs are right next door.

# Lesson

A slice can hold other slices, which makes a grid.

- `grid[row][col]` reads one square, so `grid[0][1]` is row 0, column 1.
- Use a loop inside a loop to visit every square.
- The squares next to `grid[r][c]` are up `grid[r-1][c]`, down `grid[r+1][c]`, left `grid[r][c-1]` and right `grid[r][c+1]`.

```go
grid := [][]string{
	{"a", "b"},
	{"c", "d"},
}
fmt.Println(grid[1][0]) // c
```

# Task

1. Count the squares that hold `"C"` into `crabs`.
2. In the same loops, count the crabs of each row and append that number to `rowCounts`.
3. Put Gofi (`"G"`) in the middle square, `grid[1][1]`.
4. Count the crabs in the four squares up, down, left and right of Gofi, and print `Crabs next to Gofi:` and the count.

The total, the row counts and the grid are printed for you.

# Hint

```go
for _, row := range grid {
	inRow := 0
	for _, sq := range row {
		if sq == "C" {
			crabs++
			inRow++
		}
	}
	rowCounts = append(rowCounts, inRow)
}
```

```go
grid[1][1] = "G"
near := 0
for _, sq := range []string{grid[0][1], grid[2][1], grid[1][0], grid[1][2]} {
	if sq == "C" {
		near++
	}
}
fmt.Println("Crabs next to Gofi:", near)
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
	rowCounts := []int{}
	// Step 1: loop over every row, and every square in the row
	// Step 2: count each row's crabs and append it to rowCounts

	fmt.Println("Crabs:", crabs)
	fmt.Println("Per row:", rowCounts)
	// Step 3: put "G" in the middle

	for _, row := range grid {
		fmt.Println(strings.Join(row, " "))
	}
	// Step 4: count and print the crabs next to Gofi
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
	rowCounts := []int{}
	for _, row := range grid {
		inRow := 0
		for _, sq := range row {
			if sq == "C" {
				crabs++
				inRow++
			}
		}
		rowCounts = append(rowCounts, inRow)
	}
	fmt.Println("Crabs:", crabs)
	fmt.Println("Per row:", rowCounts)
	grid[1][1] = "G"
	for _, row := range grid {
		fmt.Println(strings.Join(row, " "))
	}
	near := 0
	for _, sq := range []string{grid[0][1], grid[2][1], grid[1][0], grid[1][2]} {
		if sq == "C" {
			near++
		}
	}
	fmt.Println("Crabs next to Gofi:", near)
}
```

# Expected

```text
Crabs: 4
Per row: [1 1 2]
. C .
C G .
. C C
Crabs next to Gofi: 3
```
