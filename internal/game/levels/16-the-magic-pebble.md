---
id: 16
title: The Magic Pebble
concept: Pointers
---

# Story

By Pebble Pond, a magic pebble points the way to Gofi's real basket. Without it, Gofi's friends only fill a copy of the basket.

# Lesson

When you pass a variable to a function, the function gets a copy.

To let it change the real thing, pass a pointer (the variable's address):

- `&carrots` is the address of `carrots`.
- `*int` is the type "pointer to an int".
- Inside the function, `*basket` means "the value the pointer points to".

```go
func reset(score *int) {
	*score = 0
}
```

# Task

1. Finish `addCarrots`: add `n` to the value that `basket` points to.

`main` already passes `&carrots`.

# Hint

```go
*basket = *basket + n
```

Or the short form: `*basket += n`

# Starter

```go
package main

import "fmt"

func addCarrots(basket *int, n int) {
	// Step 1: add n to the value basket points to
}

func main() {
	carrots := 5
	addCarrots(&carrots, 3)
	fmt.Println(carrots)
	addCarrots(&carrots, 10)
	fmt.Println(carrots)
}
```

# Solution

```go
package main

import "fmt"

func addCarrots(basket *int, n int) {
	*basket += n
}

func main() {
	carrots := 5
	addCarrots(&carrots, 3)
	fmt.Println(carrots)
	addCarrots(&carrots, 10)
	fmt.Println(carrots)
}
```

# Expected

```text
8
18
```
