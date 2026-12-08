---
id: 4
title: The Bridge Guard
concept: if / else
---

# Story

A grumpy guard blocks the bridge. Gofi may pass only with at least 10 carrots to pay the toll.

# Lesson

`if` checks a condition and runs a block only when it is true.

`else` runs when the condition is false.

- Comparisons are `==`, `!=`, `<`, `<=`, `>` and `>=`.
- Go does not need parentheses around the condition.
- The braces `{ }` are required.

```go
if age >= 18 {
	fmt.Println("Adult")
} else {
	fmt.Println("Child")
}
```

# Task

Gofi has 7 carrots.

1. If `carrots` is at least 10, print `You may pass`.
2. Otherwise, print `Come back with more carrots`.

# Hint

```go
if carrots >= 10 {
	fmt.Println("You may pass")
} else {
	fmt.Println("Come back with more carrots")
}
```

# Starter

```go
package main

import "fmt"

func main() {
	carrots := 7
	// Step 1: if carrots >= 10, print You may pass

	// Step 2: else, print Come back with more carrots

}
```

# Solution

```go
package main

import "fmt"

func main() {
	carrots := 7
	if carrots >= 10 {
		fmt.Println("You may pass")
	} else {
		fmt.Println("Come back with more carrots")
	}
}
```

# Expected

```text
Come back with more carrots
```
