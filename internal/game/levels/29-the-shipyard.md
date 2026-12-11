---
id: 29
title: The Shipyard
concept: Struct embedding
---

# Story

At the Shipyard, every ship starts as a boat and then gets bigger. The builders don't want to write the boat parts twice. But a ship describes itself a bit differently, and it can still use the boat's renaming tool.

# Lesson

A struct can include another struct by naming only its type. This is called embedding.

- The outer struct then has the inner one's fields and methods too.
- So `s.Name` and `s.Describe()` just work.
- If the outer struct has its own method with the same name, that one wins. The inner one is still there as `s.Boat.Describe()`.

```go
type Animal struct {
	Name string
}

type Dog struct {
	Animal // embedded
	Breed  string
}
```

# Task

1. Embed `Boat` inside `Ship`.
2. Give `Ship` its own `Describe` method that returns the boat's description plus ` with N masts` (use `s.Boat.Describe()` and `fmt.Sprintf`).
3. Write a method `Rename(name string)` on `*Boat` that changes `Name`.
4. In `main`, call `s.Rename("Big Gopher")` before the last line. The ship gets the method from its boat.

# Hint

```go
type Ship struct {
	Boat
	Masts int
}

func (s Ship) Describe() string {
	return s.Boat.Describe() + fmt.Sprintf(" with %d masts", s.Masts)
}

func (b *Boat) Rename(name string) {
	b.Name = name
}
```

# Starter

```go
package main

import "fmt"

type Boat struct {
	Name string
}

func (b Boat) Describe() string {
	return b.Name + " sails the sea"
}

// Step 3: write Rename on *Boat here

type Ship struct {
	// Step 1: embed Boat here
	Masts int
}

// Step 2: write Describe on Ship here

func main() {
	s := Ship{Boat: Boat{Name: "Sea Gopher"}, Masts: 3}
	fmt.Println(s.Describe())
	fmt.Println(s.Boat.Describe())
	// Step 4: rename the ship to "Big Gopher"
	fmt.Println(s.Name, "has", s.Masts, "masts")
}
```

# Solution

```go
package main

import "fmt"

type Boat struct {
	Name string
}

func (b Boat) Describe() string {
	return b.Name + " sails the sea"
}

func (b *Boat) Rename(name string) {
	b.Name = name
}

type Ship struct {
	Boat
	Masts int
}

func (s Ship) Describe() string {
	return s.Boat.Describe() + fmt.Sprintf(" with %d masts", s.Masts)
}

func main() {
	s := Ship{Boat: Boat{Name: "Sea Gopher"}, Masts: 3}
	fmt.Println(s.Describe())
	fmt.Println(s.Boat.Describe())
	s.Rename("Big Gopher")
	fmt.Println(s.Name, "has", s.Masts, "masts")
}
```

# Expected

```text
Sea Gopher sails the sea with 3 masts
Sea Gopher sails the sea
Big Gopher has 3 masts
```
