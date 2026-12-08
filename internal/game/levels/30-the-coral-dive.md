---
id: 30
title: The Coral Dive
concept: Wrapping errors
---

# Story

Gofi dives at the Coral Reef. When a dive goes too deep, the error should say how deep, and still be easy to recognise.

# Lesson

`fmt.Errorf` builds an error message, like `Sprintf`.

- With `%w` it also wraps another error inside.
- `errors.Is(err, ErrTooDeep)` then looks inside the wrapping and says `true`.
- `%v` would only copy the text, so `errors.Is` would say `false`.

```go
err := fmt.Errorf("open map: %w", ErrLost)
fmt.Println(errors.Is(err, ErrLost)) // true
```

# Task

When `depth` is more than 30, `dive` returns an error.

1. Change it so the error wraps `ErrTooDeep` with `%w`.

# Hint

Change `%v` to `%w`:

```go
return fmt.Errorf("dive to %d m: %w", depth, ErrTooDeep)
```

# Starter

```go
package main

import (
	"errors"
	"fmt"
)

var ErrTooDeep = errors.New("too deep")

func dive(depth int) error {
	if depth > 30 {
		// Step 1: %v only copies the text. Wrap the error instead.
		return fmt.Errorf("dive to %d m: %v", depth, ErrTooDeep)
	}
	return nil
}

func main() {
	for _, d := range []int{10, 45} {
		err := dive(d)
		if err == nil {
			fmt.Println("Dived to", d, "m")
			continue
		}
		fmt.Println("Error:", err)
		if errors.Is(err, ErrTooDeep) {
			fmt.Println("Too deep! Swim back up")
		}
	}
}
```

# Solution

```go
package main

import (
	"errors"
	"fmt"
)

var ErrTooDeep = errors.New("too deep")

func dive(depth int) error {
	if depth > 30 {
		return fmt.Errorf("dive to %d m: %w", depth, ErrTooDeep)
	}
	return nil
}

func main() {
	for _, d := range []int{10, 45} {
		err := dive(d)
		if err == nil {
			fmt.Println("Dived to", d, "m")
			continue
		}
		fmt.Println("Error:", err)
		if errors.Is(err, ErrTooDeep) {
			fmt.Println("Too deep! Swim back up")
		}
	}
}
```

# Expected

```text
Dived to 10 m
Error: dive to 45 m: too deep
Too deep! Swim back up
```
