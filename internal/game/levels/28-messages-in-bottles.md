---
id: 28
title: Messages in Bottles
concept: Type switch
---

# Story

Bottles wash up on the beach. Some hold words, some hold numbers, some hold a yes or no, a list, or nothing at all. Gofi sorts them all out.

# Lesson

The type `any` can hold a value of any type.

- A type switch finds out what is inside: `switch v := x.(type)`
- Inside each case, `v` already has that type.
- `case nil:` matches an `any` that holds nothing.
- `%t` prints a `bool` in `fmt.Sprintf`.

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
2. A `float64` gives `decimal: ` plus the number with one decimal (`%.1f`).
3. A `bool` gives `yes or no: ` plus `true` or `false`.
4. A `[]string` gives `list of N words`, where N is its length.
5. `nil` gives `empty bottle`.

Anything else gives `something strange`.

# Hint

```go
case int:
	return fmt.Sprintf("number: %d", v)
case float64:
	return fmt.Sprintf("decimal: %.1f", v)
case bool:
	return fmt.Sprintf("yes or no: %t", v)
case []string:
	return fmt.Sprintf("list of %d words", len(v))
case nil:
	return "empty bottle"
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

	// Step 3: add the bool case here

	// Step 4: add the []string case here

	// Step 5: add the nil case here
	}
	return "something strange"
}

func main() {
	bottles := []any{"ahoy", 42, 3.5, true, []string{"map", "key"}, nil, 'x'}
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
	case bool:
		return fmt.Sprintf("yes or no: %t", v)
	case []string:
		return fmt.Sprintf("list of %d words", len(v))
	case nil:
		return "empty bottle"
	}
	return "something strange"
}

func main() {
	bottles := []any{"ahoy", 42, 3.5, true, []string{"map", "key"}, nil, 'x'}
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
yes or no: true
list of 2 words
empty bottle
something strange
```
