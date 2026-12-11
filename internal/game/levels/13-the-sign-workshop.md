---
id: 13
title: The Sign Workshop
concept: strings package
---

# Story

The sign painter has hurt a paw. Gofi offers to help paint a big, loud welcome sign for the village, and a friendlier copy for the back of the sign.

# Lesson

The `strings` package has ready-made tools for text.

- `strings.ToUpper("hi")` gives `"HI"`.
- `strings.Contains("gopher", "go")` is `true` when the second text appears inside the first.
- `strings.Repeat("ab", 3)` gives `"ababab"`.
- `strings.ReplaceAll("a-b-c", "-", "+")` gives `"a+b+c"`.
- `strings.Fields("hi there")` splits text at spaces into a slice of words: `[hi there]`.
- `len(s)` is the number of letters (bytes) in `s`.

```go
word := "go"
fmt.Println(strings.ToUpper(word))          // GO
fmt.Println(strings.Repeat("-", len(word))) // --
```

# Task

1. Print the sign in capital letters.
2. Print whether the sign contains `"gopher"`.
3. Print a border of `=` exactly as long as the sign.
4. Print the sign with `"welcome"` replaced by `"hello"`.
5. Print `Words:` and how many words the sign has (use `strings.Fields` and `len`).

# Hint

```go
fmt.Println(strings.ToUpper(sign))
fmt.Println(strings.Contains(sign, "gopher"))
fmt.Println(strings.Repeat("=", len(sign)))
fmt.Println(strings.ReplaceAll(sign, "welcome", "hello"))
fmt.Println("Words:", len(strings.Fields(sign)))
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	sign := "welcome to gopherville"
	// Step 1: change ToLower to capital letters
	fmt.Println(strings.ToLower(sign))
	// Step 2: print whether sign contains "gopher"

	// Step 3: print "=" repeated len(sign) times

	// Step 4: print the sign with "welcome" replaced by "hello"

	// Step 5: print the number of words

}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	sign := "welcome to gopherville"
	fmt.Println(strings.ToUpper(sign))
	fmt.Println(strings.Contains(sign, "gopher"))
	fmt.Println(strings.Repeat("=", len(sign)))
	fmt.Println(strings.ReplaceAll(sign, "welcome", "hello"))
	fmt.Println("Words:", len(strings.Fields(sign)))
}
```

# Expected

```text
WELCOME TO GOPHERVILLE
true
======================
hello to gopherville
Words: 3
```
