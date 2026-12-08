---
id: 2
title: Pack Your Bag
concept: Variables
---

# Story

Before the journey, Gofi packs a bag. Gofi needs to remember its name and how many carrots are inside.

# Lesson

A variable stores a value so you can use it later.

- The short way to make one is `name := value`.
- Go works out the type for you.
- `fmt.Println` can print several values at once. Separate them with commas, and it puts a space between them.

```go
apples := 2
fmt.Println("I have", apples, "apples")
```

# Task

1. Create a variable `carrots` with the value `3`.
2. Replace `???` with `carrots`, so the program prints: `Gofi has 3 carrots`

# Hint

```go
carrots := 3
fmt.Println(name, "has", carrots, "carrots")
```

# Starter

```go
package main

import "fmt"

func main() {
	name := "Gofi"
	// Step 1: create carrots here

	// Step 2: replace ??? with carrots
	fmt.Println(name, "has", ???, "carrots")
}
```

# Solution

```go
package main

import "fmt"

func main() {
	name := "Gofi"
	carrots := 3
	fmt.Println(name, "has", carrots, "carrots")
}
```

# Expected

```text
Gofi has 3 carrots
```
