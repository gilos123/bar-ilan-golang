---
id: 4
title: The Bridge Guard
concept: if / else
---

# Story

A grumpy guard blocks the bridge. Gofi may pass only with at least 10 carrots to pay the toll. Gofi has 7, so off Gofi goes to find more, then comes back to try again.

# Lesson

`if` checks a condition and runs a block only when it is true.

`else` runs when the condition is false.

- Comparisons are `==`, `!=`, `<`, `<=`, `>` and `>=`. Note that "is equal" is `==`, two equals signs.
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
3. Gofi finds 5 more carrots. Add them with `carrots = carrots + 5`.
4. Check again with the same `if` and `else` as in steps 1 and 2.
5. Then, if `carrots` is exactly 12, print `Exactly a dozen!`

# Hint

```go
if carrots >= 10 {
	fmt.Println("You may pass")
} else {
	fmt.Println("Come back with more carrots")
}
carrots = carrots + 5
if carrots >= 10 {
	fmt.Println("You may pass")
} else {
	fmt.Println("Come back with more carrots")
}
if carrots == 12 {
	fmt.Println("Exactly a dozen!")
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

	// Step 3: add 5 carrots

	// Step 4: check again

	// Step 5: if carrots is exactly 12, print Exactly a dozen!

	fmt.Println("Gofi has", carrots, "carrots")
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

	carrots = carrots + 5

	if carrots >= 10 {
		fmt.Println("You may pass")
	} else {
		fmt.Println("Come back with more carrots")
	}

	if carrots == 12 {
		fmt.Println("Exactly a dozen!")
	}
	fmt.Println("Gofi has", carrots, "carrots")
}
```

# Expected

```text
Come back with more carrots
You may pass
Exactly a dozen!
Gofi has 12 carrots
```
