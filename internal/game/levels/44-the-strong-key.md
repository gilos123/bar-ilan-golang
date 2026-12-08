---
id: 44
title: The Strong Key
concept: Password policy
---

# Story

New guards choose a password. Gofi writes the rules that say if a password is strong enough.

# Lesson

`for _, r := range pw` walks through the letters (runes) of a string.

- `unicode.IsUpper(r)` is `true` for capital letters.
- `unicode.IsDigit(r)` is `true` for 0 to 9.
- Length matters most: each extra character makes a password much harder to guess.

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

# Hint

```go
if unicode.IsUpper(r) {
	hasUpper = true
}
if unicode.IsDigit(r) {
	hasDigit = true
}
```

# Starter

```go
package main

import (
	"fmt"
	"unicode"
)

func check(pw string) string {
	if len(pw) < 10 {
		return "too short"
	}
	hasUpper, hasDigit := false, false
	for _, r := range pw {
		// Step 1: set hasUpper for a capital letter
		// Step 2: set hasDigit for a digit
		_ = r
		_ = unicode.IsUpper
	}
	if !hasUpper {
		return "needs a capital letter"
	}
	if !hasDigit {
		return "needs a digit"
	}
	return "strong enough"
}

func main() {
	for _, pw := range []string{"carrot", "carrotcarrot", "Carrotcarrot", "Carrot4Gofi!"} {
		fmt.Println(pw, "->", check(pw))
	}
}
```

# Solution

```go
package main

import (
	"fmt"
	"unicode"
)

func check(pw string) string {
	if len(pw) < 10 {
		return "too short"
	}
	hasUpper, hasDigit := false, false
	for _, r := range pw {
		if unicode.IsUpper(r) {
			hasUpper = true
		}
		if unicode.IsDigit(r) {
			hasDigit = true
		}
	}
	if !hasUpper {
		return "needs a capital letter"
	}
	if !hasDigit {
		return "needs a digit"
	}
	return "strong enough"
}

func main() {
	for _, pw := range []string{"carrot", "carrotcarrot", "Carrotcarrot", "Carrot4Gofi!"} {
		fmt.Println(pw, "->", check(pw))
	}
}
```

# Expected

```text
carrot -> too short
carrotcarrot -> needs a capital letter
Carrotcarrot -> needs a digit
Carrot4Gofi! -> strong enough
```
