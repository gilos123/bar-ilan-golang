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

- Text goes inside double quotes.
- Each `fmt.Println` prints its own line, so three calls print three lines.

```go
fmt.Println("Hi there!")
fmt.Println("Nice to meet you.")
```

# Task

Gofi says three lines to wake up the world. Inside `main`:

1. Print exactly: `Hello, Gopher!`
2. On the next line, print: `My name is Gofi.`
3. On the last line, print: `Let's learn Go!`

# Hint

Put these lines inside `main`, one under the other. Watch the commas, full stops and the exclamation marks.

```go
fmt.Println("Hello, Gopher!")
fmt.Println("My name is Gofi.")
fmt.Println("Let's learn Go!")
```

# Starter

```go
package main

import "fmt"

func main() {
	// Step 1: print Hello, Gopher!

	// Step 2: print My name is Gofi.

	// Step 3: print Let's learn Go!

}
```

# Solution

```go
package main

import "fmt"

func main() {
	fmt.Println("Hello, Gopher!")
	fmt.Println("My name is Gofi.")
	fmt.Println("Let's learn Go!")
}
```

# Expected

```text
Hello, Gopher!
My name is Gofi.
Let's learn Go!
```
