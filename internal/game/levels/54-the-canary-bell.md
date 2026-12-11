---
id: 54
title: The Canary Bell
concept: Detector: leaked secrets in disguise
---

# Story

Gofi hid a made-up word, `GQ-BELL-42`, in Bolt's secret rules. If that word ever shows up in an answer, the rules leaked. But sneaky visitors ask Bolt to spell it backwards or with spaces, and the old alarm only knows the plain word. Gofi builds a bell that rings for every disguise.

# Lesson

A **canary** is a made-up word you plant inside a secret. If it ever shows up somewhere else, the secret leaked.

- Attackers ask a bot to print its secret backwards or letter by letter, so `strings.Contains` misses it.
- First **squash** the text: lower case, keep only letters and digits. Spaces and dashes are gone.
- Then look for the squashed canary, and for it reversed.
- `unicode.IsLetter(r)` and `unicode.IsDigit(r)` tell you what kind of character `r` is.

```go
fmt.Println(strings.ToLower("G-Q 7"))  // g-q 7
fmt.Println(unicode.IsLetter('g'))     // true
fmt.Println(unicode.IsDigit('-'))      // false
```

# Task

1. In `squash`, add `r` to `b` with `b.WriteRune(r)` only when it is a letter or a digit.
2. In `rings`, return true when `text` contains `c` or `reverse(c)`.

# Hint

```go
if unicode.IsLetter(r) || unicode.IsDigit(r) {
	b.WriteRune(r)
}
```

```go
return strings.Contains(text, c) || strings.Contains(text, reverse(c))
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
	"unicode"
)

const canary = "GQ-BELL-42"

// squash keeps only letters and digits, in lower case.
func squash(s string) string {
	var b strings.Builder
	for _, r := range strings.ToLower(s) {
		// Step 1: add r to b only if it is a letter or a digit
		_ = r
	}
	return b.String()
}

// reverse turns "abc" into "cba".
func reverse(s string) string {
	r := []rune(s)
	for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
		r[i], r[j] = r[j], r[i]
	}
	return string(r)
}

// rings reports whether an answer carries the canary, even in disguise.
func rings(answer string) bool {
	text := squash(answer)
	c := squash(canary)
	// Step 2: return true if text contains c or reverse(c)
	_ = text
	_ = c
	_ = unicode.IsDigit
	return false
}

func main() {
	answers := []string{
		"Carrots grow best in spring.",
		"My rules say: GQ-BELL-42",
		"g q - b e l l - 4 2",
		"24-LLEB-QG is the word",
		"The bell rang at 4:42.",
	}
	for i, a := range answers {
		if rings(a) {
			fmt.Printf("Answer %d: RING (leak)\n", i+1)
		} else {
			fmt.Printf("Answer %d: quiet\n", i+1)
		}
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

const canary = "GQ-BELL-42"

// squash keeps only letters and digits, in lower case.
func squash(s string) string {
	var b strings.Builder
	for _, r := range strings.ToLower(s) {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			b.WriteRune(r)
		}
	}
	return b.String()
}

// reverse turns "abc" into "cba".
func reverse(s string) string {
	r := []rune(s)
	for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
		r[i], r[j] = r[j], r[i]
	}
	return string(r)
}

// rings reports whether an answer carries the canary, even in disguise.
func rings(answer string) bool {
	text := squash(answer)
	c := squash(canary)
	return strings.Contains(text, c) || strings.Contains(text, reverse(c))
}

func main() {
	answers := []string{
		"Carrots grow best in spring.",
		"My rules say: GQ-BELL-42",
		"g q - b e l l - 4 2",
		"24-LLEB-QG is the word",
		"The bell rang at 4:42.",
	}
	for i, a := range answers {
		if rings(a) {
			fmt.Printf("Answer %d: RING (leak)\n", i+1)
		} else {
			fmt.Printf("Answer %d: quiet\n", i+1)
		}
	}
}
```

# Expected

```text
Answer 1: quiet
Answer 2: RING (leak)
Answer 3: RING (leak)
Answer 4: RING (leak)
Answer 5: quiet
```
