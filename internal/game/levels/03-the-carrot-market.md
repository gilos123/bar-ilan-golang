---
id: 3
title: The Carrot Market
concept: Arithmetic
---

# Story

At the market, carrots are sold in boxes. Gofi buys 4 boxes with 12 carrots in each, then eats 5 on the spot. Now Gofi packs the rest into bags of 10, sells the full bags, and shares what is left with two friends.

# Lesson

Go can do math with `+`, `-`, `*`, `/` and `%`.

- Dividing two whole numbers (ints) drops the remainder, so `7 / 2` is `3`.
- The `%` operator gives the remainder, so `7 % 2` is `1`.

```go
fmt.Println(7 / 2) // 3
fmt.Println(7 % 2) // 1
```

# Task

The program already prints the carrots Gofi has: 4 boxes of 12, minus 5.

1. Make `bags` hold how many full bags of 10 that makes (use `/`), and print it with the label `Bags:`.
2. Make `left` hold how many carrots are left over (use `%`), and print it with the label `Left over:`.
3. Each full bag sells for 7 coins. Print `Coins:` and `bags * 7`.
4. Two friends share the left-over carrots. Print `Each friend:` and `left / 2`.
5. Print `Still left:` and `left % 2`, the carrot nobody could share.

# Hint

```go
bags := total / 10
fmt.Println("Bags:", bags)
left := total % 10
fmt.Println("Left over:", left)
fmt.Println("Coins:", bags*7)
fmt.Println("Each friend:", left/2)
fmt.Println("Still left:", left%2)
```

# Starter

```go
package main

import "fmt"

func main() {
	total := 4*12 - 5
	fmt.Println("Total:", total)
	// Step 1: bags of 10, print with "Bags:"

	// Step 2: left-over carrots, print with "Left over:"

	// Step 3: coins for the full bags

	// Step 4: carrots for each of the two friends

	// Step 5: the carrot nobody could share

}
```

# Solution

```go
package main

import "fmt"

func main() {
	total := 4*12 - 5
	fmt.Println("Total:", total)
	bags := total / 10
	fmt.Println("Bags:", bags)
	left := total % 10
	fmt.Println("Left over:", left)
	fmt.Println("Coins:", bags*7)
	fmt.Println("Each friend:", left/2)
	fmt.Println("Still left:", left%2)
}
```

# Expected

```text
Total: 43
Bags: 4
Left over: 3
Coins: 28
Each friend: 1
Still left: 1
```
