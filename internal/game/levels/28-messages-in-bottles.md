---
id: 28
title: Messages in Bottles
concept: Type switch
---

# Story

Bottles wash up on the beach. Some hold words, some hold numbers, some hold something strange. Gofi sorts them out.

# Lesson

The type `any` can hold a value of any type.

- A type switch finds out what is inside: `switch v := x.(type)`
- Inside each case, `v` already has that type.

```go
switch v := x.(type) {
case bool:
	fmt.Println("yes or no:", v)
case int:
	fmt.Println("number:", v)
}
```

# Task

Finish `describe`. Strings are already done.

1. An `int` gives `number: ` plus the number.
2. A `float64` gives `decimal: ` plus the number.

Anything else gives `something strange`.

# Hint

```go
case int:
	return fmt.Sprintf("number: %d", v)
case float64:
	return fmt.Sprintf("decimal: %.1f", v)
```

# Starter

```go
package main

import "fmt"

func describe(x any) string {
	switch v := x.(type) {
	case string:
		return "words: " + v
	// Step 1: add the int case here

	// Step 2: add the float64 case here
	}
	return "something strange"
}

func main() {
	bottles := []any{"ahoy", 42, 3.5, true}
	for _, b := range bottles {
		fmt.Println(describe(b))
	}
}
```

# Solution

```go
package main

import "fmt"

func describe(x any) string {
	switch v := x.(type) {
	case string:
		return "words: " + v
	case int:
		return fmt.Sprintf("number: %d", v)
	case float64:
		return fmt.Sprintf("decimal: %.1f", v)
	}
	return "something strange"
}

func main() {
	bottles := []any{"ahoy", 42, 3.5, true}
	for _, b := range bottles {
		fmt.Println(describe(b))
	}
}
```

# Expected

```text
words: ahoy
number: 42
decimal: 3.5
something strange
```
