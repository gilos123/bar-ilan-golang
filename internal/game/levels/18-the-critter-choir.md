---
id: 18
title: The Critter Choir
concept: Interfaces
---

# Story

In the autumn woods, birds, frogs and crickets form a choir. The conductor doesn't care what you are, only that you can sing. An owl wants to join too, and the conductor wants one singer to sing extra loud.

# Lesson

An interface is a list of methods.

- Any type that has those methods fits the interface. No extra keyword is needed.
- A slice of an interface type, like `[]Singer`, can hold different types together.
- A function can take an interface as its parameter, so it works with every type that fits.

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
3. Make a new type `Owl` whose `Sing` returns `Hoo`, and put `Owl{}` in the choir before the last `Bird{}`.
4. Write `loud(s Singer) string` that returns the song in capital letters with `!` at the end.
5. After the loop, print `loud(choir[1])`.

Until they can sing, Go will say they don't fit in the choir.

# Hint

```go
func (f Frog) Sing() string {
	return "Ribbit"
}

func (c Cricket) Sing() string {
	return "Chirp"
}

type Owl struct{}

func (o Owl) Sing() string {
	return "Hoo"
}

func loud(s Singer) string {
	return strings.ToUpper(s.Sing()) + "!"
}
```

And in `main`:

```go
choir := []Singer{Bird{}, Frog{}, Cricket{}, Owl{}, Bird{}}
// ... the loop ...
fmt.Println(loud(choir[1]))
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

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

// Step 3: write type Owl and its Sing here

// Step 4: write func loud(s Singer) string here

func main() {
	choir := []Singer{Bird{}, Frog{}, Cricket{}, Bird{}}
	for _, s := range choir {
		fmt.Println(s.Sing())
	}
	// Step 5: print loud(choir[1])
	_ = strings.ToUpper // you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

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

type Owl struct{}

func (o Owl) Sing() string {
	return "Hoo"
}

func loud(s Singer) string {
	return strings.ToUpper(s.Sing()) + "!"
}

func main() {
	choir := []Singer{Bird{}, Frog{}, Cricket{}, Owl{}, Bird{}}
	for _, s := range choir {
		fmt.Println(s.Sing())
	}
	fmt.Println(loud(choir[1]))
}
```

# Expected

```text
Tweet
Ribbit
Chirp
Hoo
Tweet
RIBBIT!
```
