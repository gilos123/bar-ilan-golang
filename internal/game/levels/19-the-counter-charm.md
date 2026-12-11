---
id: 19
title: The Counter Charm
concept: Closures
---

# Story

At the Lantern Shop, Gofi learns a charm that makes little counters. Each counter remembers its own number. A second charm makes counters that jump by any step you like.

# Lesson

In Go, a function is a value. You can store it in a variable and return it.

- A function made inside another function can use the variables around it.
- It keeps them between calls. This is called a closure.
- It can also use the outer function's parameters, like `name` below.

```go
func makeGreeter(name string) func() string {
	return func() string {
		return "Hi " + name
	}
}
```

# Task

Finish `makeCounter`. Inside the returned function:

1. Add 1 to `count`.
2. Return `count`.

Each counter keeps its own count. Now a counter that jumps:

3. Finish `makeStepper(step int)`: make a `total` that starts at 0, and return a function that adds `step` to `total` and returns it.
4. In `main`, make `fives := makeStepper(5)` and print `fives()` three times.

# Hint

```go
func makeStepper(step int) func() int {
	total := 0
	return func() int {
		total += step
		return total
	}
}
```

And in `main`:

```go
fives := makeStepper(5)
fmt.Println(fives())
fmt.Println(fives())
fmt.Println(fives())
```

# Starter

```go
package main

import "fmt"

func makeCounter() func() int {
	count := 0
	return func() int {
		// Step 1: add 1 to count
		// Step 2: return it
		return count
	}
}

func makeStepper(step int) func() int {
	// Step 3: keep a total and add step to it on every call
	return func() int {
		return 0
	}
}

func main() {
	a := makeCounter()
	b := makeCounter()
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(b())
	// Step 4: make a stepper of 5 and call it three times
}
```

# Solution

```go
package main

import "fmt"

func makeCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func makeStepper(step int) func() int {
	total := 0
	return func() int {
		total += step
		return total
	}
}

func main() {
	a := makeCounter()
	b := makeCounter()
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(b())
	fives := makeStepper(5)
	fmt.Println(fives())
	fmt.Println(fives())
	fmt.Println(fives())
}
```

# Expected

```text
1
2
3
1
5
10
15
```
