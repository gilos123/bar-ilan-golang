---
id: 23
title: Closing Time
concept: defer
---

# Story

Gofi gets a summer job at the Harbor Gate fish shop. The owner has one rule: never forget to lock up, even on a busy day. Then there are boxes to stack and unpack, and a long day ends with a good night.

# Lesson

`defer` puts a call aside and runs it when the function finishes.

- It is perfect for clean-up, like closing or locking things.
- If you defer several calls, they run in reverse order: the last one deferred runs first.
- A deferred call remembers its values at the moment you defer it, so `defer fmt.Println(i)` in a loop keeps each `i`.

```go
func visit() {
	defer fmt.Println("Bye")
	fmt.Println("Hello")
}
// prints Hello, then Bye
```

# Task

Right after the shop opens:

1. Defer printing `Lock the door`.
2. Then defer printing `Turn off the lights`.

Leave the other lines as they are. Then:

3. In `stackBoxes`, inside the loop, defer printing `Unpack box` and `i`. The boxes come out in reverse order.
4. At the very top of `main`, defer printing `Good night`, so it is the last line of the day.

# Hint

```go
defer fmt.Println("Lock the door")
defer fmt.Println("Turn off the lights")
```

```go
for i := 1; i <= 3; i++ {
	defer fmt.Println("Unpack box", i)
}
```

```go
func main() {
	defer fmt.Println("Good night")
	// ...
}
```

# Starter

```go
package main

import "fmt"

func workDay() {
	fmt.Println("Open the shop")
	// Step 1: defer "Lock the door" here
	// Step 2: then defer "Turn off the lights" here

	fmt.Println("Sell fish")
	fmt.Println("Count coins")
}

func stackBoxes() {
	for i := 1; i <= 3; i++ {
		// Step 3: defer printing "Unpack box" and i
	}
	fmt.Println("Boxes stacked")
}

func main() {
	// Step 4: defer "Good night" here
	workDay()
	stackBoxes()
	fmt.Println("Home time")
}
```

# Solution

```go
package main

import "fmt"

func workDay() {
	fmt.Println("Open the shop")
	defer fmt.Println("Lock the door")
	defer fmt.Println("Turn off the lights")

	fmt.Println("Sell fish")
	fmt.Println("Count coins")
}

func stackBoxes() {
	for i := 1; i <= 3; i++ {
		defer fmt.Println("Unpack box", i)
	}
	fmt.Println("Boxes stacked")
}

func main() {
	defer fmt.Println("Good night")
	workDay()
	stackBoxes()
	fmt.Println("Home time")
}
```

# Expected

```text
Open the shop
Sell fish
Count coins
Turn off the lights
Lock the door
Boxes stacked
Unpack box 3
Unpack box 2
Unpack box 1
Home time
Good night
```
