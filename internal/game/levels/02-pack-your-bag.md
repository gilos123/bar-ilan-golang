---
id: 2
title: Pack Your Bag
concept: Variables
---

# Story

Before the journey, Gofi packs a bag. Gofi needs to remember its name and how many carrots and berries are inside, and the count changes when Gofi finds one more carrot.

# Lesson

A variable stores a value so you can use it later.

- The short way to make one is `name := value`. Go works out the type for you.
- To change a variable that already exists, use `=` without the colon: `apples = 5`.
- `fmt.Println` can print several values at once. Separate them with commas, and it puts a space between them.

```go
apples := 2
fmt.Println("I have", apples, "apples")
apples = 5
fmt.Println("Now I have", apples, "apples")
```

# Task

1. Create a variable `carrots` with the value `3`.
2. Replace `???` with `carrots`, so the program prints: `Gofi has 3 carrots`
3. Create a variable `berries` with the value `5`.
4. Print `Gofi has 5 berries`, using `name` and `berries`.
5. Gofi finds one more carrot. Set `carrots` to `4` with `=`, then print `Gofi has 4 carrots` the same way as in step 2.

# Hint

```go
carrots := 3
fmt.Println(name, "has", carrots, "carrots")
berries := 5
fmt.Println(name, "has", berries, "berries")
carrots = 4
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

	// Step 3: create berries here

	// Step 4: print how many berries Gofi has

	// Step 5: set carrots to 4, then print the carrots line again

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

	berries := 5
	fmt.Println(name, "has", berries, "berries")

	carrots = 4
	fmt.Println(name, "has", carrots, "carrots")
}
```

# Expected

```text
Gofi has 3 carrots
Gofi has 5 berries
Gofi has 4 carrots
```
