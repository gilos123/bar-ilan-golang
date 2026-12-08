---
id: 9
title: Build a Friend
concept: Structs and methods
---

# Story

Gofi meets other travellers. Each one has a name and a level. Time to describe them properly.

# Lesson

A struct groups related values (fields) under one name.

- Make one with `Gopher{Name: "Gofi", Level: 1}`.
- A method is a function attached to a type. It goes before the name: `func (g Gopher) ...`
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

`main` prints it for two gophers.

# Hint

```go
func (g Gopher) Greet() string {
	return fmt.Sprintf("Hi, I am %s (level %d)", g.Name, g.Level)
}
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

func main() {
	a := Gopher{Name: "Gofi", Level: 9}
	b := Gopher{Name: "Goldie", Level: 4}
	fmt.Println(a.Greet())
	fmt.Println(b.Greet())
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

func main() {
	a := Gopher{Name: "Gofi", Level: 9}
	b := Gopher{Name: "Goldie", Level: 4}
	fmt.Println(a.Greet())
	fmt.Println(b.Greet())
}
```

# Expected

```text
Hi, I am Gofi (level 9)
Hi, I am Goldie (level 4)
```
