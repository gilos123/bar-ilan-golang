---
id: 9
title: Build a Friend
concept: Structs and methods
---

# Story

Gofi meets other travellers. Each one has a name and a level. Time to describe them properly, and to find out who in the team is an expert.

# Lesson

A struct groups related values (fields) under one name.

- Make one with `Gopher{Name: "Gofi", Level: 1}`.
- A method is a function attached to a type. It goes before the name: `func (g Gopher) ...`
- A method can return any type, for example a `bool` (`true` or `false`).
- `fmt.Sprintf` builds text: `%s` is filled with a string and `%d` with a number.

```go
type Cat struct {
	Name string
}

func (c Cat) Meow() string {
	return fmt.Sprintf("%s says meow", c.Name)
}
```

# Task

1. Write a method `Greet` on `Gopher` that returns `Hi, I am <Name> (level <Level>)`.
2. Write a method `IsExpert` on `Gopher` that returns `true` when `Level` is 5 or more.
3. In `main`, loop over `team` and print each gopher's `Greet()`.
4. In the same loop, add one to `experts` for every gopher whose `IsExpert()` is true.
5. After the loop, print `Experts:` and the count.

# Hint

```go
func (g Gopher) Greet() string {
	return fmt.Sprintf("Hi, I am %s (level %d)", g.Name, g.Level)
}

func (g Gopher) IsExpert() bool {
	return g.Level >= 5
}
```

And in `main`:

```go
for _, g := range team {
	fmt.Println(g.Greet())
	if g.IsExpert() {
		experts++
	}
}
fmt.Println("Experts:", experts)
```

# Starter

```go
package main

import "fmt"

type Gopher struct {
	Name  string
	Level int
}

// Step 1: write func (g Gopher) Greet() string here

// Step 2: write func (g Gopher) IsExpert() bool here

func main() {
	team := []Gopher{
		{Name: "Gofi", Level: 9},
		{Name: "Goldie", Level: 4},
		{Name: "Gus", Level: 5},
	}
	experts := 0
	// Step 3: loop over team and print each Greet()
	// Step 4: in the loop, count the experts
	// Step 5: print Experts: and the count
	fmt.Println(len(team), experts)
}
```

# Solution

```go
package main

import "fmt"

type Gopher struct {
	Name  string
	Level int
}

func (g Gopher) Greet() string {
	return fmt.Sprintf("Hi, I am %s (level %d)", g.Name, g.Level)
}

func (g Gopher) IsExpert() bool {
	return g.Level >= 5
}

func main() {
	team := []Gopher{
		{Name: "Gofi", Level: 9},
		{Name: "Goldie", Level: 4},
		{Name: "Gus", Level: 5},
	}
	experts := 0
	for _, g := range team {
		fmt.Println(g.Greet())
		if g.IsExpert() {
			experts++
		}
	}
	fmt.Println("Experts:", experts)
}
```

# Expected

```text
Hi, I am Gofi (level 9)
Hi, I am Goldie (level 4)
Hi, I am Gus (level 5)
Experts: 2
```
