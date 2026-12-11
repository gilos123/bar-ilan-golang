---
id: 6
title: The Spell Book
concept: Functions
---

# Story

A wise owl hands Gofi a spell book. A spell is a function: write it once, cast it many times. Today Gofi learns three spells and then casts two of them together.

# Lesson

A function is a named piece of code you can call many times.

- Declare one with `func`, its name, its inputs (parameters) and the type it returns.
- `return` sends a value back to the caller.
- A function can take more than one parameter: `func add(a int, b int) int`.
- You can pass one function's result straight into another: `add(double(2), 1)`.

```go
func double(n int) int {
	return n * 2
}
```

# Task

1. Write a function `triple(n int) int` that returns `n` times 3.
2. Write a function `square(n int) int` that returns `n` times `n`.
3. Write a function `add(a int, b int) int` that returns `a` plus `b`.
4. In `main`, print `add(triple(2), square(3))`.

`main` already prints `triple(4)`, `triple(10)` and `square(7)`.

# Hint

```go
func triple(n int) int {
	return n * 3
}

func square(n int) int {
	return n * n
}

func add(a int, b int) int {
	return a + b
}
```

And in `main`:

```go
fmt.Println(add(triple(2), square(3)))
```

# Starter

```go
package main

import "fmt"

// Step 1: write func triple here

// Step 2: write func square here

// Step 3: write func add here

func main() {
	fmt.Println(triple(4))
	fmt.Println(triple(10))
	fmt.Println(square(7))
	// Step 4: print add(triple(2), square(3))
}
```

# Solution

```go
package main

import "fmt"

func triple(n int) int {
	return n * 3
}

func square(n int) int {
	return n * n
}

func add(a int, b int) int {
	return a + b
}

func main() {
	fmt.Println(triple(4))
	fmt.Println(triple(10))
	fmt.Println(square(7))
	fmt.Println(add(triple(2), square(3)))
}
```

# Expected

```text
12
30
49
15
```
