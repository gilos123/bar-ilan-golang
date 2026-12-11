---
id: 12
title: The Magic Carrot Patch
concept: for as a while loop
---

# Story

Deep in the Carrot Mine grows a magic patch: every night the carrots double. Gofi wants to know how many nights it takes to fill a basket of 100, and how it compares with the slow patch next door.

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

The next line is already printed for you. Then:

4. Print `Extra carrots:` and how many carrots are over 100 (`carrots - 100`).
5. The slow patch starts with 10 carrots and gets 15 more each night. Write a second loop that runs while `slow` is less than 100, adding 15 to `slow` and 1 to `nights`.
6. Print `Slow patch needs` and the nights, then `nights`.

# Hint

```go
for carrots < 100 {
	carrots = carrots * 2
	day++
	fmt.Println("Day", day, "carrots:", carrots)
}
fmt.Println("Full basket after", day, "days")
fmt.Println("Extra carrots:", carrots-100)
for slow < 100 {
	slow = slow + 15
	nights++
}
fmt.Println("Slow patch needs", nights, "nights")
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
	// Step 4: print the extra carrots

	slow := 10
	nights := 0
	// Step 5: a second loop for the slow patch

	// Step 6: print how many nights the slow patch needs
	_, _ = slow, nights // you can delete this line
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
	fmt.Println("Extra carrots:", carrots-100)

	slow := 10
	nights := 0
	for slow < 100 {
		slow = slow + 15
		nights++
	}
	fmt.Println("Slow patch needs", nights, "nights")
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
Extra carrots: 28
Slow patch needs 6 nights
```
