---
id: 44
title: The Strong Key
concept: Password policy
---

# Story

New guards choose a password. Gofi writes the rules that say if a password is strong enough: long, mixed, with a symbol, and not one of the passwords everybody tries first.

# Lesson

`for _, r := range pw` walks through the letters (runes) of a string.

- `unicode.IsUpper(r)` is `true` for capital letters.
- `unicode.IsDigit(r)` is `true` for 0 to 9.
- `unicode.IsPunct(r)` and `unicode.IsSymbol(r)` are `true` for signs like `!`, `#` and `+`.
- Length matters most: each extra character makes a password much harder to guess. And a long but famous password, like `Password123!`, is still guessed first.

```go
for _, r := range "Go1" {
	fmt.Println(unicode.IsUpper(r))
}
// true, false, false
```

# Task

In the loop:

1. Set `hasUpper` when `unicode.IsUpper(r)` is true.
2. Set `hasDigit` when `unicode.IsDigit(r)` is true.
3. Set `hasSymbol` when `unicode.IsPunct(r)` or `unicode.IsSymbol(r)` is true.

After the loop:

4. Return `needs a symbol` when `hasSymbol` is still false.

And before the loop:

5. Return `too common` when the lower-case password contains any word from `common`.

# Hint

```go
low := strings.ToLower(pw)
for _, c := range common {
	if strings.Contains(low, c) {
		return "too common"
	}
}
```

```go
if unicode.IsUpper(r) {
	hasUpper = true
}
if unicode.IsDigit(r) {
	hasDigit = true
}
if unicode.IsPunct(r) || unicode.IsSymbol(r) {
	hasSymbol = true
}
```

```go
if !hasSymbol {
	return "needs a symbol"
}
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
	"unicode"
)

var common = []string{"password", "qwerty", "123456"}

func check(pw string) string {
	if len(pw) < 10 {
		return "too short"
	}
	// Step 5: return "too common" if pw contains a word from common
	hasUpper, hasDigit, hasSymbol := false, false, false
	for _, r := range pw {
		// Step 1: set hasUpper for a capital letter
		// Step 2: set hasDigit for a digit
		// Step 3: set hasSymbol for a sign
		_ = r
		_ = unicode.IsUpper
	}
	if !hasUpper {
		return "needs a capital letter"
	}
	if !hasDigit {
		return "needs a digit"
	}
	// Step 4: return "needs a symbol" when there is none
	_ = hasSymbol       // you can delete this line
	_ = strings.ToLower // and this one
	return "strong enough"
}

func main() {
	for _, pw := range []string{"carrot", "carrotcarrot", "Carrotcarrot", "Carrot4carrot", "Password123!", "Carrot4Gofi!"} {
		fmt.Println(pw, "->", check(pw))
	}
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
	"unicode"
)

var common = []string{"password", "qwerty", "123456"}

func check(pw string) string {
	if len(pw) < 10 {
		return "too short"
	}
	low := strings.ToLower(pw)
	for _, c := range common {
		if strings.Contains(low, c) {
			return "too common"
		}
	}
	hasUpper, hasDigit, hasSymbol := false, false, false
	for _, r := range pw {
		if unicode.IsUpper(r) {
			hasUpper = true
		}
		if unicode.IsDigit(r) {
			hasDigit = true
		}
		if unicode.IsPunct(r) || unicode.IsSymbol(r) {
			hasSymbol = true
		}
	}
	if !hasUpper {
		return "needs a capital letter"
	}
	if !hasDigit {
		return "needs a digit"
	}
	if !hasSymbol {
		return "needs a symbol"
	}
	return "strong enough"
}

func main() {
	for _, pw := range []string{"carrot", "carrotcarrot", "Carrotcarrot", "Carrot4carrot", "Password123!", "Carrot4Gofi!"} {
		fmt.Println(pw, "->", check(pw))
	}
}
```

# Expected

```text
carrot -> too short
carrotcarrot -> needs a capital letter
Carrotcarrot -> needs a digit
Carrot4carrot -> needs a symbol
Password123! -> too common
Carrot4Gofi! -> strong enough
```
