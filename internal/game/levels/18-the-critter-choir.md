---
id: 18
title: The Critter Choir
concept: Interfaces
---

# Story

In the autumn woods, birds, frogs and crickets form a choir. The conductor doesn't care what you are, only that you can sing.

# Lesson

An interface is a list of methods.

- Any type that has those methods fits the interface. No extra keyword is needed.
- A slice of an interface type, like `[]Singer`, can hold different types together.

```go
type Speaker interface {
	Speak() string
}

type Dog struct{}

func (d Dog) Speak() string {
	return "Woof"
}
```

# Task

`Bird` can already sing `Tweet`.

1. Give `Frog` a `Sing` method that returns `Ribbit`.
2. Give `Cricket` a `Sing` method that returns `Chirp`.

Until they can sing, Go will say they don't fit in the choir.

# Hint

```go
func (f Frog) Sing() string {
	return "Ribbit"
}

func (c Cricket) Sing() string {
	return "Chirp"
}
```

# Starter

```go
package main

import "fmt"

type Singer interface {
	Sing() string
}

type Bird struct{}
type Frog struct{}
type Cricket struct{}

func (b Bird) Sing() string {
	return "Tweet"
}

// Step 1: write Sing for Frog here

// Step 2: write Sing for Cricket here

func main() {
	choir := []Singer{Bird{}, Frog{}, Cricket{}, Bird{}}
	for _, s := range choir {
		fmt.Println(s.Sing())
	}
}
```

# Solution

```go
package main

import "fmt"

type Singer interface {
	Sing() string
}

type Bird struct{}
type Frog struct{}
type Cricket struct{}

func (b Bird) Sing() string {
	return "Tweet"
}

func (f Frog) Sing() string {
	return "Ribbit"
}

func (c Cricket) Sing() string {
	return "Chirp"
}

func main() {
	choir := []Singer{Bird{}, Frog{}, Cricket{}, Bird{}}
	for _, s := range choir {
		fmt.Println(s.Sing())
	}
}
```

# Expected

```text
Tweet
Ribbit
Chirp
Tweet
```
