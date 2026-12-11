---
id: 24
title: The Price Board
concept: fmt.Printf
---

# Story

The Fish Market wants a neat price board. Right now the prices are a wobbly mess, and nobody can read them. The owner also wants to see how much the fish in stock are worth.

# Lesson

`fmt.Printf` prints using a pattern with "verbs" that get filled in:

- `%s` for text, `%d` for whole numbers, `%.2f` for a number with 2 decimals.
- A width lines things up: `%-8s` pads text to 8 places, text on the left. `%4d` makes a whole number 4 places wide.
- `%6.2f` makes a number 6 places wide.
- Printf does not add a new line, so end the pattern with `\n`.
- To multiply a `float64` by an `int`, turn the int into a float first: `float64(n)`.

```go
fmt.Printf("%-6s|%4d\n", "Ann", 7)
// Ann   |   7
```

# Task

1. Replace the `fmt.Println` line with `fmt.Printf("%-8s %6.2f %4d\n", ...)` so the names, prices and stock line up like the goal.
2. Inside the loop, add each fish's `Price` times its `Stock` to `worth` (use `float64(f.Stock)`).
3. After the line of dashes, print `Worth` and `worth` with `fmt.Printf("%-8s %6.2f\n", ...)`.

# Hint

```go
for _, f := range board {
	fmt.Printf("%-8s %6.2f %4d\n", f.Name, f.Price, f.Stock)
	worth += f.Price * float64(f.Stock)
}
fmt.Println("--------------------")
fmt.Printf("%-8s %6.2f\n", "Worth", worth)
```

# Starter

```go
package main

import "fmt"

type Fish struct {
	Name  string
	Price float64
	Stock int
}

func main() {
	board := []Fish{{"Salmon", 12.5, 4}, {"Cod", 8, 10}, {"Tuna", 15.25, 2}}
	worth := 0.0
	for _, f := range board {
		// Step 1: use fmt.Printf instead
		fmt.Println(f.Name, f.Price, f.Stock)
		// Step 2: add Price times Stock to worth
	}
	fmt.Println("--------------------")
	// Step 3: print the Worth line with fmt.Printf
	_ = worth // you can delete this line
}
```

# Solution

```go
package main

import "fmt"

type Fish struct {
	Name  string
	Price float64
	Stock int
}

func main() {
	board := []Fish{{"Salmon", 12.5, 4}, {"Cod", 8, 10}, {"Tuna", 15.25, 2}}
	worth := 0.0
	for _, f := range board {
		fmt.Printf("%-8s %6.2f %4d\n", f.Name, f.Price, f.Stock)
		worth += f.Price * float64(f.Stock)
	}
	fmt.Println("--------------------")
	fmt.Printf("%-8s %6.2f\n", "Worth", worth)
}
```

# Expected

```text
Salmon    12.50    4
Cod        8.00   10
Tuna      15.25    2
--------------------
Worth    160.50
```
