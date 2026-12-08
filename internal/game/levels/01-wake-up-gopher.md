---
id: 1
title: Wake Up, Gopher
concept: fmt.Println
---

# Story

Gofi the gopher has just woken up in the Burrow of Beginnings. To leave the burrow, Gofi has to say hello to the world.

# Lesson

Every Go program starts in `package main`, inside `func main()`.

To print a line of text, use `fmt.Println`.

Text goes inside double quotes.

```go
fmt.Println("Hi there!")
```

# Task

1. Inside `main`, print exactly: `Hello, Gopher!`

# Hint

Put this line inside `main`. Watch the comma and the exclamation mark.

```go
fmt.Println("Hello, Gopher!")
```

# Starter

```go
package main

import "fmt"

func main() {
	// Step 1: print Hello, Gopher!

}
```

# Solution

```go
package main

import "fmt"

func main() {
	fmt.Println("Hello, Gopher!")
}
```

# Expected

```text
Hello, Gopher!
```
