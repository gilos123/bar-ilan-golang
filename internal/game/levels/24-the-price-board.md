---
id: 24
title: The Price Board
concept: fmt.Printf
---

# Story

The Fish Market wants a neat price board. Right now the prices are a wobbly mess, and nobody can read them.

# Lesson

`fmt.Printf` prints using a pattern with "verbs" that get filled in:

- `%s` for text, `%d` for whole numbers, `%.2f` for a number with 2 decimals.
- A width lines things up: `%-8s` pads text to 8 places, text on the left.
- `%6.2f` makes a number 6 places wide.
- Printf does not add a new line, so end the pattern with `\n`.

```go
fmt.Printf("%-6s|%4d\n", "Ann", 7)
// Ann   |   7
```

# Task

1. Replace the `fmt.Println` line with `fmt.Printf("%-8s %6.2f\n", ...)` so the names and prices line up like the goal.

# Hint

```go
fmt.Printf("%-8s %6.2f\n", f.Name, f.Price)
```

# Starter

```go
package main

import "fmt"

type Fish struct {
	Name  string
	Price float64
}

func main() {
	board := []Fish{{"Salmon", 12.5}, {"Cod", 8}, {"Tuna", 15.25}}
	for _, f := range board {
		// Step 1: use fmt.Printf instead
		fmt.Println(f.Name, f.Price)
	}
}
```

# Solution

```go
package main

import "fmt"

type Fish struct {
	Name  string
	Price float64
}

func main() {
	board := []Fish{{"Salmon", 12.5}, {"Cod", 8}, {"Tuna", 15.25}}
	for _, f := range board {
		fmt.Printf("%-8s %6.2f\n", f.Name, f.Price)
	}
}
```

# Expected

```text
Salmon    12.50
Cod        8.00
Tuna      15.25
```
