---
id: 29
title: The Shipyard
concept: Struct embedding
---

# Story

At the Shipyard, every ship starts as a boat and then gets bigger. The builders don't want to write the boat parts twice.

# Lesson

A struct can include another struct by naming only its type. This is called embedding.

- The outer struct then has the inner one's fields and methods too.
- So `s.Name` and `s.Describe()` just work.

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

`main` already builds a `Ship` and uses its `Name` and `Describe`.

# Hint

Write `Boat` on its own line inside `Ship`, above `Masts int`:

```go
type Ship struct {
	Boat
	Masts int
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

type Ship struct {
	// Step 1: embed Boat here
	Masts int
}

func main() {
	s := Ship{Boat: Boat{Name: "Sea Gopher"}, Masts: 3}
	fmt.Println(s.Describe())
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

type Ship struct {
	Boat
	Masts int
}

func main() {
	s := Ship{Boat: Boat{Name: "Sea Gopher"}, Masts: 3}
	fmt.Println(s.Describe())
	fmt.Println(s.Name, "has", s.Masts, "masts")
}
```

# Expected

```text
Sea Gopher sails the sea
Sea Gopher has 3 masts
```
