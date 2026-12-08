---
id: 23
title: Closing Time
concept: defer
---

# Story

Gofi gets a summer job at the Harbor Gate fish shop. The owner has one rule: never forget to lock up, even on a busy day.

# Lesson

`defer` puts a call aside and runs it when the function finishes.

- It is perfect for clean-up, like closing or locking things.
- If you defer several calls, they run in reverse order: the last one deferred runs first.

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

Leave the other lines as they are.

# Hint

```go
defer fmt.Println("Lock the door")
defer fmt.Println("Turn off the lights")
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

func main() {
	workDay()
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

func main() {
	workDay()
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
Home time
```
