---
id: 27
title: The Lighthouse Modes
concept: const and iota
---

# Story

The lighthouse keeper's lamp has a few modes. Each mode needs a number, but writing 0, 1, 2, 3 by hand is easy to get wrong.

# Lesson

`const` makes a value that never changes.

- Inside a `const ( ... )` block, `iota` counts up from 0, one per line.
- Lines below the first one repeat it, so they become 1, 2, 3 without writing them.
- `type Light int` gives these numbers their own type.

```go
type Size int

const (
	Small Size = iota // 0
	Medium            // 1
	Large             // 2
)
```

# Task

1. Add a fourth mode, `Flashing`, at the end of the `const` block.
2. Add a case for it in `name` that returns `flashing`.

# Hint

Add a line `Flashing` under `Bright`, then:

```go
case Flashing:
	return "flashing"
```

# Starter

```go
package main

import "fmt"

type Light int

const (
	Off Light = iota
	Dim
	Bright
	// Step 1: add Flashing here
)

func name(l Light) string {
	switch l {
	case Off:
		return "off"
	case Dim:
		return "dim"
	case Bright:
		return "bright"
	// Step 2: add a case for Flashing
	}
	return "unknown"
}

func main() {
	for l := Off; l <= Flashing; l++ {
		fmt.Println(int(l), name(l))
	}
}
```

# Solution

```go
package main

import "fmt"

type Light int

const (
	Off Light = iota
	Dim
	Bright
	Flashing
)

func name(l Light) string {
	switch l {
	case Off:
		return "off"
	case Dim:
		return "dim"
	case Bright:
		return "bright"
	case Flashing:
		return "flashing"
	}
	return "unknown"
}

func main() {
	for l := Off; l <= Flashing; l++ {
		fmt.Println(int(l), name(l))
	}
}
```

# Expected

```text
0 off
1 dim
2 bright
3 flashing
```
