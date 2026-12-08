---
id: 17
title: The Wagon Workshop
concept: Pointer receivers
---

# Story

Gofi loads carrots onto a wagon, but the wagon stays empty! The workshop gopher thinks the Add method is filling a copy.

# Lesson

A method like `func (w Wagon) Add(n int)` gets a copy of the wagon, so its changes are lost.

- A pointer receiver, `func (w *Wagon) Add(n int)`, changes the real wagon.
- You still call it the same way, `w.Add(5)`. Go passes the address for you.

```go
func (c *Counter) Up() {
	c.N++ // changes the real Counter
}
```

# Task

1. Fix `Add` so it changes the real wagon.

The wagon should then hold 13 carrots with 7 places free.

# Hint

Add one star before `Wagon`:

```go
func (w *Wagon) Add(n int) {
	w.Load += n
}
```

# Starter

```go
package main

import "fmt"

type Wagon struct {
	Load int
	Max  int
}

// Step 1: this changes a copy. Fix it!
func (w Wagon) Add(n int) {
	w.Load += n
}

func (w Wagon) Free() int {
	return w.Max - w.Load
}

func main() {
	w := Wagon{Max: 20}
	w.Add(5)
	w.Add(8)
	fmt.Println("Load:", w.Load)
	fmt.Println("Free:", w.Free())
}
```

# Solution

```go
package main

import "fmt"

type Wagon struct {
	Load int
	Max  int
}

func (w *Wagon) Add(n int) {
	w.Load += n
}

func (w Wagon) Free() int {
	return w.Max - w.Load
}

func main() {
	w := Wagon{Max: 20}
	w.Add(5)
	w.Add(8)
	fmt.Println("Load:", w.Load)
	fmt.Println("Free:", w.Free())
}
```

# Expected

```text
Load: 13
Free: 7
```
