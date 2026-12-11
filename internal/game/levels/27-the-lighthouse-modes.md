---
id: 27
title: The Lighthouse Modes
concept: const and iota
---

# Story

The lighthouse keeper's lamp has a few modes. Each mode needs a number, but writing 0, 1, 2, 3 by hand is easy to get wrong. The keeper also wants the lamp to go round its modes in a circle, and a label that shows each mode's number and name.

# Lesson

`const` makes a value that never changes.

- Inside a `const ( ... )` block, `iota` counts up from 0, one per line.
- Lines below the first one repeat it, so they become 1, 2, 3 without writing them.
- `type Light int` gives these numbers their own type, so it can have methods.
- You can still do maths on them: `l + 1` is the next mode, and `int(l)` is the plain number.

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
3. Finish `next`: after `Flashing` comes `Off` again, otherwise the next mode is `l + 1`.
4. Finish the `Label` method: return the number and the name, like `1 (dim)`.

# Hint

```go
case Flashing:
	return "flashing"
```

```go
func next(l Light) Light {
	if l == Flashing {
		return Off
	}
	return l + 1
}

func (l Light) Label() string {
	return fmt.Sprintf("%d (%s)", int(l), name(l))
}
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

func next(l Light) Light {
	// Step 3: Off after Flashing, otherwise l + 1
	return l
}

func (l Light) Label() string {
	// Step 4: return the number and the name, like "1 (dim)"
	return ""
}

func main() {
	for l := Off; l <= Flashing; l++ {
		fmt.Println(int(l), name(l))
	}
	fmt.Println("After", Dim.Label(), "comes", next(Dim).Label())
	fmt.Println("After", Flashing.Label(), "comes", next(Flashing).Label())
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

func next(l Light) Light {
	if l == Flashing {
		return Off
	}
	return l + 1
}

func (l Light) Label() string {
	return fmt.Sprintf("%d (%s)", int(l), name(l))
}

func main() {
	for l := Off; l <= Flashing; l++ {
		fmt.Println(int(l), name(l))
	}
	fmt.Println("After", Dim.Label(), "comes", next(Dim).Label())
	fmt.Println("After", Flashing.Label(), "comes", next(Flashing).Label())
}
```

# Expected

```text
0 off
1 dim
2 bright
3 flashing
After 1 (dim) comes 2 (bright)
After 3 (flashing) comes 0 (off)
```
