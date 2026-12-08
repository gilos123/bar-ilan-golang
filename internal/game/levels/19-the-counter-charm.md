---
id: 19
title: The Counter Charm
concept: Closures
---

# Story

At the Lantern Shop, Gofi learns a charm that makes little counters. Each counter remembers its own number.

# Lesson

In Go, a function is a value. You can store it in a variable and return it.

- A function made inside another function can use the variables around it.
- It keeps them between calls. This is called a closure.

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

Each counter keeps its own count.

# Hint

```go
return func() int {
	count++
	return count
}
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

func main() {
	a := makeCounter()
	b := makeCounter()
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(b())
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

func main() {
	a := makeCounter()
	b := makeCounter()
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(a())
	fmt.Println(b())
}
```

# Expected

```text
1
2
3
1
```
