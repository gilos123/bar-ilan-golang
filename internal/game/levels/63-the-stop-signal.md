---
id: 63
title: The Stop Signal
concept: Cancelling work with context
---

# Story

A good security tool knows when to stop: when the user presses Ctrl+C, when time runs out, or when it has used up its budget. Gofi's sweep of the lab may probe only 3 machines today. Go's `context` package carries that "stop now" signal into every function that does the work.

# Lesson

- `ctx, cancel := context.WithCancel(context.Background())` makes a context you can stop by calling `cancel()`.
- Always `defer cancel()`, so the context is cleaned up even if you never stop it early.
- `ctx.Err()` is `nil` while the work may go on, and `context.Canceled` after `cancel()`.
- `context.WithTimeout(parent, 2*time.Second)` works the same way, but stops by itself when the time is up.

```go
ctx, cancel := context.WithCancel(context.Background())
defer cancel()
fmt.Println(ctx.Err()) // <nil>
cancel()
fmt.Println(ctx.Err()) // context canceled
```

By convention `ctx` is the first argument of any function that might need to stop early.

# Task

1. In `main`, replace the two placeholder lines with `ctx, cancel := context.WithCancel(context.Background())` and add `defer cancel()`.
2. In `sweep`, at the top of the loop, return `ctx.Err()` if it is not `nil`.
3. In `sweep`, after each probe, call `cancel()` when `done` reaches `budget`.
4. In `main`, if `errors.Is(err, context.Canceled)`, print `stopped: budget of 3 used`. Otherwise print `sweep finished`.

# Hint

```go
// in main
ctx, cancel := context.WithCancel(context.Background())
defer cancel()

// in sweep, first thing in the loop
if err := ctx.Err(); err != nil {
	return err
}

// in sweep, after done++
if done == budget {
	cancel()
}

// in main, after sweep
if errors.Is(err, context.Canceled) {
	fmt.Println("stopped: budget of 3 used")
} else {
	fmt.Println("sweep finished")
}
```

# Starter

```go
package main

import (
	"context"
	"errors"
	"fmt"
)

func sweep(ctx context.Context, cancel context.CancelFunc, hosts []string, budget int) error {
	done := 0
	for _, h := range hosts {
		// Step 2: stop when the context is cancelled
		fmt.Println("probe", h)
		done++
		// Step 3: cancel when the budget is used up
	}
	return nil
}

func main() {
	// Step 1: replace these two lines with context.WithCancel and defer cancel()
	ctx := context.Background()
	cancel := func() {}

	hosts := []string{"10.0.0.1", "10.0.0.2", "10.0.0.3", "10.0.0.4", "10.0.0.5"}
	err := sweep(ctx, cancel, hosts, 3)
	// Step 4: report why the sweep ended
	_ = errors.Is // you can delete this line
	fmt.Println("sweep finished", err)
}
```

# Solution

```go
package main

import (
	"context"
	"errors"
	"fmt"
)

func sweep(ctx context.Context, cancel context.CancelFunc, hosts []string, budget int) error {
	done := 0
	for _, h := range hosts {
		if err := ctx.Err(); err != nil {
			return err
		}
		fmt.Println("probe", h)
		done++
		if done == budget {
			cancel()
		}
	}
	return nil
}

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	hosts := []string{"10.0.0.1", "10.0.0.2", "10.0.0.3", "10.0.0.4", "10.0.0.5"}
	err := sweep(ctx, cancel, hosts, 3)
	if errors.Is(err, context.Canceled) {
		fmt.Println("stopped: budget of 3 used")
	} else {
		fmt.Println("sweep finished")
	}
}
```

# Expected

```text
probe 10.0.0.1
probe 10.0.0.2
probe 10.0.0.3
stopped: budget of 3 used
```
