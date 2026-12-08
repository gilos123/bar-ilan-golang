---
id: 13
title: The Sign Workshop
concept: strings package
---

# Story

The sign painter has hurt a paw. Gofi offers to help paint a big, loud welcome sign for the village.

# Lesson

The `strings` package has ready-made tools for text.

- `strings.ToUpper("hi")` gives `"HI"`.
- `strings.Contains("gopher", "go")` is `true` when the second text appears inside the first.
- `strings.Repeat("ab", 3)` gives `"ababab"`.
- `len(s)` is the number of letters (bytes) in `s`.

```go
word := "go"
fmt.Println(strings.ToUpper(word))     // GO
fmt.Println(strings.Repeat("-", len(word))) // --
```

# Task

1. Print the sign in capital letters.
2. Print whether the sign contains `"gopher"`.
3. Print a border of `=` exactly as long as the sign.

# Hint

```go
fmt.Println(strings.ToUpper(sign))
fmt.Println(strings.Contains(sign, "gopher"))
fmt.Println(strings.Repeat("=", len(sign)))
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
}
```

# Expected

```text
WELCOME TO GOPHERVILLE
true
======================
```
