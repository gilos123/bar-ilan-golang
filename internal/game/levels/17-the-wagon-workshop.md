---
id: 17
title: The Wagon Workshop
concept: Pointer receivers
---

# Story

Gofi loads carrots onto a wagon, but the wagon stays empty! The workshop gopher thinks the Add method is filling a copy. Once that is fixed, the wagon also needs a weight limit and a way to unload.

# Lesson

A method like `func (w Wagon) Add(n int)` gets a copy of the wagon, so its changes are lost.

- A pointer receiver, `func (w *Wagon) Add(n int)`, changes the real wagon.
- You still call it the same way, `w.Add(5)`. Go passes the address for you.
- A method that only reads the wagon can keep a plain receiver.

```go
func (c *Counter) Up() {
	c.N++ // changes the real Counter
}
```

# Task

1. Fix `Add` so it changes the real wagon.
2. In `Add`, if the new load would be more than `Max`, print `Too heavy!` and `return` without loading.
3. Finish `Unload`: take `n` carrots off, but never let `Load` go below 0.
4. Finish `IsFull`: return `true` when `Load` equals `Max`.

# Hint

```go
func (w *Wagon) Add(n int) {
	if w.Load+n > w.Max {
		fmt.Println("Too heavy!")
		return
	}
	w.Load += n
}

func (w *Wagon) Unload(n int) {
	w.Load -= n
	if w.Load < 0 {
		w.Load = 0
	}
}

func (w Wagon) IsFull() bool {
	return w.Load == w.Max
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
	// Step 2: refuse a load that is too heavy
	w.Load += n
}

func (w *Wagon) Unload(n int) {
	// Step 3: take n off, but not below 0
}

func (w Wagon) IsFull() bool {
	// Step 4: true when the wagon is full
	return false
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
	w.Add(10)
	w.Add(7)
	fmt.Println("Full:", w.IsFull())
	w.Unload(25)
	fmt.Println("Load:", w.Load)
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
	if w.Load+n > w.Max {
		fmt.Println("Too heavy!")
		return
	}
	w.Load += n
}

func (w *Wagon) Unload(n int) {
	w.Load -= n
	if w.Load < 0 {
		w.Load = 0
	}
}

func (w Wagon) IsFull() bool {
	return w.Load == w.Max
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
	w.Add(10)
	w.Add(7)
	fmt.Println("Full:", w.IsFull())
	w.Unload(25)
	fmt.Println("Load:", w.Load)
}
```

# Expected

```text
Load: 13
Free: 7
Too heavy!
Full: true
Load: 0
```
