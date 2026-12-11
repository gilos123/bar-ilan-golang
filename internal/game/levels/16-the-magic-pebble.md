---
id: 16
title: The Magic Pebble
concept: Pointers
---

# Story

By Pebble Pond, a magic pebble points the way to Gofi's real basket. Without it, Gofi's friends only fill a copy of the basket. With it, they can add carrots, eat half of them, and even swap two baskets.

# Lesson

When you pass a variable to a function, the function gets a copy.

To let it change the real thing, pass a pointer (the variable's address):

- `&carrots` is the address of `carrots`.
- `*int` is the type "pointer to an int".
- Inside the function, `*basket` means "the value the pointer points to".
- Go can set two values at once: `x, y = y, x` swaps them.

```go
func reset(score *int) {
	*score = 0
}
```

# Task

1. Finish `addCarrots`: add `n` to the value that `basket` points to.
2. Finish `eatHalf`: make the value that `basket` points to half as big.
3. Finish `swap`: swap the two values that `a` and `b` point to.
4. In `main`, call `swap` with the addresses of `carrots` and `berries`.

# Hint

```go
func addCarrots(basket *int, n int) {
	*basket += n
}

func eatHalf(basket *int) {
	*basket = *basket / 2
}

func swap(a *int, b *int) {
	*a, *b = *b, *a
}
```

And in `main`:

```go
swap(&carrots, &berries)
```

# Starter

```go
package main

import "fmt"

func addCarrots(basket *int, n int) {
	// Step 1: add n to the value basket points to
}

func eatHalf(basket *int) {
	// Step 2: halve the value basket points to
}

func swap(a *int, b *int) {
	// Step 3: swap the values a and b point to
}

func main() {
	carrots := 5
	berries := 4
	addCarrots(&carrots, 3)
	fmt.Println(carrots)
	addCarrots(&carrots, 10)
	fmt.Println(carrots)
	eatHalf(&carrots)
	fmt.Println(carrots)
	// Step 4: swap carrots and berries
	fmt.Println("Carrots:", carrots, "Berries:", berries)
}
```

# Solution

```go
package main

import "fmt"

func addCarrots(basket *int, n int) {
	*basket += n
}

func eatHalf(basket *int) {
	*basket = *basket / 2
}

func swap(a *int, b *int) {
	*a, *b = *b, *a
}

func main() {
	carrots := 5
	berries := 4
	addCarrots(&carrots, 3)
	fmt.Println(carrots)
	addCarrots(&carrots, 10)
	fmt.Println(carrots)
	eatHalf(&carrots)
	fmt.Println(carrots)
	swap(&carrots, &berries)
	fmt.Println("Carrots:", carrots, "Berries:", berries)
}
```

# Expected

```text
8
18
9
Carrots: 4 Berries: 9
```
