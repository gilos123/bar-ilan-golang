---
id: 12
title: The Magic Carrot Patch
concept: for as a while loop
---

# Story

Deep in the Carrot Mine grows a magic patch: every night the carrots double. Gofi wants to know how many nights it takes to fill a basket of 100.

# Lesson

A `for` loop can have just a condition, like a "while" loop in other languages.

- It keeps going while the condition is true.
- Make sure something inside the loop changes, or it never stops!

```go
n := 1
for n < 50 {
	n = n * 3
}
```

# Task

Start with 1 carrot on day 0.

1. Write a `for` loop that runs while `carrots` is less than 100.
2. Inside it, double `carrots` and add 1 to `day`.
3. Still inside it, print the line shown in the comment.

The last line is already printed for you.

# Hint

```go
for carrots < 100 {
	carrots = carrots * 2
	day++
	fmt.Println("Day", day, "carrots:", carrots)
}
```

# Starter

```go
package main

import "fmt"

func main() {
	carrots := 1
	day := 0
	// Step 1: write a for loop that runs while carrots < 100
	// Step 2: inside it, double carrots and add 1 to day
	// Step 3: inside it, fmt.Println("Day", day, "carrots:", carrots)

	fmt.Println("Full basket after", day, "days")
}
```

# Solution

```go
package main

import "fmt"

func main() {
	carrots := 1
	day := 0
	for carrots < 100 {
		carrots = carrots * 2
		day++
		fmt.Println("Day", day, "carrots:", carrots)
	}
	fmt.Println("Full basket after", day, "days")
}
```

# Expected

```text
Day 1 carrots: 2
Day 2 carrots: 4
Day 3 carrots: 8
Day 4 carrots: 16
Day 5 carrots: 32
Day 6 carrots: 64
Day 7 carrots: 128
Full basket after 7 days
```
