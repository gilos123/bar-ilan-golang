---
id: 5
title: Counting Stones
concept: for loops
---

# Story

The river can be crossed on stepping stones. Gofi counts each stone out loud while hopping across, then hops back over the three big rocks to get home.

# Lesson

Go has one loop keyword: `for`.

The classic form has three parts, separated by semicolons:

- `i := 1` starts `i` at 1.
- `i <= 5` keeps going while this is true.
- `i++` adds 1 after each round. `i--` takes 1 away, to count down.

```go
for i := 1; i <= 3; i++ {
	fmt.Println("Round", i)
}
for i := 3; i >= 1; i-- {
	fmt.Println("Countdown", i)
}
```

# Task

1. Inside the first loop, print `Stone 1` through `Stone 5`, each on its own line.
2. After the loop, print `Across!`
3. Write a second loop that counts down from 3 to 1 and prints `Rock 3`, `Rock 2`, `Rock 1`.
4. After the second loop, print `Home again!`

# Hint

```go
for i := 1; i <= 5; i++ {
	fmt.Println("Stone", i)
}
fmt.Println("Across!")
for i := 3; i >= 1; i-- {
	fmt.Println("Rock", i)
}
fmt.Println("Home again!")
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

	// Step 3: a second loop from 3 down to 1

	// Step 4: print Home again!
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
	for i := 3; i >= 1; i-- {
		fmt.Println("Rock", i)
	}
	fmt.Println("Home again!")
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
Rock 3
Rock 2
Rock 1
Home again!
```
