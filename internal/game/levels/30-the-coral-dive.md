---
id: 30
title: The Coral Dive
concept: Wrapping errors
---

# Story

Gofi dives at the Coral Reef. When a dive goes wrong, the error should say what happened and how deep, and still be easy to recognise: too deep, or out of air.

# Lesson

`fmt.Errorf` builds an error message, like `Sprintf`.

- With `%w` it also wraps another error inside.
- `errors.Is(err, ErrTooDeep)` then looks inside the wrapping and says `true`.
- `%v` would only copy the text, so `errors.Is` would say `false`.
- Errors made once at the top with `errors.New` are called sentinel errors. Each one names one kind of problem.

```go
err := fmt.Errorf("open map: %w", ErrLost)
fmt.Println(errors.Is(err, ErrLost)) // true
```

# Task

When `depth` is more than 30, `dive` returns an error.

1. Change it so the error wraps `ErrTooDeep` with `%w`.
2. Before that check, if `air` is 0, return an error that wraps `ErrNoAir`: `dive to 20 m: out of air`.
3. In `main`, also check `errors.Is(err, ErrNoAir)` and print `No air! Fill the tank first`.
4. Add one to `good` for every dive that worked.

# Hint

```go
func dive(depth int, air int) error {
	if air == 0 {
		return fmt.Errorf("dive to %d m: %w", depth, ErrNoAir)
	}
	if depth > 30 {
		return fmt.Errorf("dive to %d m: %w", depth, ErrTooDeep)
	}
	return nil
}
```

And in `main`:

```go
if errors.Is(err, ErrNoAir) {
	fmt.Println("No air! Fill the tank first")
}
```

# Starter

```go
package main

import (
	"errors"
	"fmt"
)

var ErrTooDeep = errors.New("too deep")
var ErrNoAir = errors.New("out of air")

func dive(depth int, air int) error {
	// Step 2: if air is 0, wrap ErrNoAir
	if depth > 30 {
		// Step 1: %v only copies the text. Wrap the error instead.
		return fmt.Errorf("dive to %d m: %v", depth, ErrTooDeep)
	}
	return nil
}

func main() {
	dives := []struct{ depth, air int }{{10, 2}, {45, 3}, {20, 0}, {25, 1}}
	good := 0
	for _, d := range dives {
		err := dive(d.depth, d.air)
		if err == nil {
			fmt.Println("Dived to", d.depth, "m")
			// Step 4: count the good dive
			continue
		}
		fmt.Println("Error:", err)
		if errors.Is(err, ErrTooDeep) {
			fmt.Println("Too deep! Swim back up")
		}
		// Step 3: check for ErrNoAir
	}
	fmt.Println("Good dives:", good)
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
var ErrNoAir = errors.New("out of air")

func dive(depth int, air int) error {
	if air == 0 {
		return fmt.Errorf("dive to %d m: %w", depth, ErrNoAir)
	}
	if depth > 30 {
		return fmt.Errorf("dive to %d m: %w", depth, ErrTooDeep)
	}
	return nil
}

func main() {
	dives := []struct{ depth, air int }{{10, 2}, {45, 3}, {20, 0}, {25, 1}}
	good := 0
	for _, d := range dives {
		err := dive(d.depth, d.air)
		if err == nil {
			fmt.Println("Dived to", d.depth, "m")
			good++
			continue
		}
		fmt.Println("Error:", err)
		if errors.Is(err, ErrTooDeep) {
			fmt.Println("Too deep! Swim back up")
		}
		if errors.Is(err, ErrNoAir) {
			fmt.Println("No air! Fill the tank first")
		}
	}
	fmt.Println("Good dives:", good)
}
```

# Expected

```text
Dived to 10 m
Error: dive to 45 m: too deep
Too deep! Swim back up
Error: dive to 20 m: out of air
No air! Fill the tank first
Dived to 25 m
Good dives: 2
```
