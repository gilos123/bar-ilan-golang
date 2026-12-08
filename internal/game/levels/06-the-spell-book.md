---
id: 6
title: The Spell Book
concept: Functions
---

# Story

A wise owl hands Gofi a spell book. A spell is a function: write it once, cast it many times.

# Lesson

A function is a named piece of code you can call many times.

- Declare one with `func`, its name, its inputs (parameters) and the type it returns.
- `return` sends a value back to the caller.

```go
func double(n int) int {
	return n * 2
}
```

# Task

1. Write a function `triple(n int) int` that returns `n` times 3.

`main` already prints `triple(4)` and `triple(10)`.

# Hint

```go
func triple(n int) int {
	return n * 3
}
```

# Starter

```go
package main

import "fmt"

// Step 1: write func triple here

func main() {
	fmt.Println(triple(4))
	fmt.Println(triple(10))
}
```

# Solution

```go
package main

import "fmt"

func triple(n int) int {
	return n * 3
}

func main() {
	fmt.Println(triple(4))
	fmt.Println(triple(10))
}
```

# Expected

```text
12
30
```
