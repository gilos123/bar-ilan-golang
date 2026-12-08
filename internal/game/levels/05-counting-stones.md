---
id: 5
title: Counting Stones
concept: for loops
---

# Story

The river can be crossed on stepping stones. Gofi counts each stone out loud while hopping.

# Lesson

Go has one loop keyword: `for`.

The classic form has three parts, separated by semicolons:

- `i := 1` starts `i` at 1.
- `i <= 5` keeps going while this is true.
- `i++` adds 1 after each round.

```go
for i := 1; i <= 3; i++ {
	fmt.Println("Round", i)
}
```

# Task

1. Inside the loop, print `Stone 1` through `Stone 5`, each on its own line.
2. After the loop, print `Across!`

# Hint

```go
for i := 1; i <= 5; i++ {
	fmt.Println("Stone", i)
}
fmt.Println("Across!")
```

# Starter

```go
package main

import "fmt"

func main() {
	for i := 1; i <= 5; i++ {
		// Step 1: print the stone number
	}
	// Step 2: print Across!
}
```

# Solution

```go
package main

import "fmt"

func main() {
	for i := 1; i <= 5; i++ {
		fmt.Println("Stone", i)
	}
	fmt.Println("Across!")
}
```

# Expected

```text
Stone 1
Stone 2
Stone 3
Stone 4
Stone 5
Across!
```
