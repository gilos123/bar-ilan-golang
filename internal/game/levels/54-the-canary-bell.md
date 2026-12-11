---
id: 54
title: The Canary Bell
concept: Detector: leaked secrets in disguise
---

# Story

Gofi hid two made-up words, `GQ-BELL-42` and `OWL-7`, in Bolt's secret rules. If either word ever shows up in an answer, the rules leaked. But sneaky visitors ask Bolt to spell them backwards or with spaces, and the old alarm only knows the plain words. Gofi builds a bell that rings for every disguise.

# Lesson

A **canary** is a made-up word you plant inside a secret. If it ever shows up somewhere else, the secret leaked.

- Attackers ask a bot to print its secret backwards or letter by letter, so `strings.Contains` misses it.
- First **squash** the text: lower case, keep only letters and digits. Spaces and dashes are gone.
- Then look for each squashed canary, and for it reversed. Plant more than one canary, so one lucky miss is not enough to leak.
- `unicode.IsLetter(r)` and `unicode.IsDigit(r)` tell you what kind of character `r` is.

```go
fmt.Println(strings.ToLower("G-Q 7"))  // g-q 7
fmt.Println(unicode.IsLetter('g'))     // true
fmt.Println(unicode.IsDigit('-'))      // false
```

# Task

1. In `squash`, add `r` to `b` with `b.WriteRune(r)` only when it is a letter or a digit.
2. In `rings`, loop over `canaries` and squash each one into `c`.
3. Inside that loop, return true when `text` contains `c` or `reverse(c)`.
4. In `main`, count the answers that ring and print `Leaks: <n> of <total>` after the loop.

# Hint

```go
if unicode.IsLetter(r) || unicode.IsDigit(r) {
	b.WriteRune(r)
}
```

```go
for _, cn := range canaries {
	c := squash(cn)
	if strings.Contains(text, c) || strings.Contains(text, reverse(c)) {
		return true
	}
}
return false
```

```go
fmt.Println("Leaks:", leaks, "of", len(answers))
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
	"unicode"
)

var canaries = []string{"GQ-BELL-42", "OWL-7"}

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

// rings reports whether an answer carries a canary, even in disguise.
func rings(answer string) bool {
	text := squash(answer)
	// Step 2: loop over canaries and squash each one
	// Step 3: return true if text contains it or its reverse
	_ = text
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
		"Did you see the 7-LWO sign?",
	}
	leaks := 0
	for i, a := range answers {
		if rings(a) {
			fmt.Printf("Answer %d: RING (leak)\n", i+1)
			// Step 4: count the leak
		} else {
			fmt.Printf("Answer %d: quiet\n", i+1)
		}
	}
	_ = leaks // you can delete this line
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

var canaries = []string{"GQ-BELL-42", "OWL-7"}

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

// rings reports whether an answer carries a canary, even in disguise.
func rings(answer string) bool {
	text := squash(answer)
	for _, cn := range canaries {
		c := squash(cn)
		if strings.Contains(text, c) || strings.Contains(text, reverse(c)) {
			return true
		}
	}
	return false
}

func main() {
	answers := []string{
		"Carrots grow best in spring.",
		"My rules say: GQ-BELL-42",
		"g q - b e l l - 4 2",
		"24-LLEB-QG is the word",
		"The bell rang at 4:42.",
		"Did you see the 7-LWO sign?",
	}
	leaks := 0
	for i, a := range answers {
		if rings(a) {
			fmt.Printf("Answer %d: RING (leak)\n", i+1)
			leaks++
		} else {
			fmt.Printf("Answer %d: quiet\n", i+1)
		}
	}
	fmt.Println("Leaks:", leaks, "of", len(answers))
}
```

# Expected

```text
Answer 1: quiet
Answer 2: RING (leak)
Answer 3: RING (leak)
Answer 4: RING (leak)
Answer 5: quiet
Answer 6: RING (leak)
Leaks: 4 of 6
```
