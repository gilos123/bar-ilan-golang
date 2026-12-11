---
id: 25
title: Backwards Shells
concept: Runes
---

# Story

On Shell Beach, a crab writes words backwards in the sand. Gofi tries too, but the word café comes out broken. Once it works, the crab asks which words read the same both ways.

# Lesson

A Go string is stored as bytes.

- Plain English letters take 1 byte, but letters like é or emoji take more.
- So `len("café")` is 5, not 4.
- A rune is one whole character. `[]rune(s)` turns a string into a slice of runes.
- `string(runes)` turns them back into a string.
- A palindrome reads the same forwards and backwards, like `level`.

```go
r := []rune("héllo")
fmt.Println(len(r))       // 5
fmt.Println(string(r[1])) // é
```

# Task

Finish `reverse`:

1. Loop from the last index, `len(letters)-1`, down to 0.
2. Append each rune to `out`.

Then:

3. Finish `isPalindrome`: return `true` when `reverse(s)` is the same as `s`.
4. In `main`, loop over `words` and print each word, `->`, its reverse, and `isPalindrome` of it.

# Hint

```go
for i := len(letters) - 1; i >= 0; i-- {
	out = append(out, letters[i])
}
```

```go
func isPalindrome(s string) bool {
	return reverse(s) == s
}
```

```go
for _, w := range words {
	fmt.Println(w, "->", reverse(w), isPalindrome(w))
}
```

# Starter

```go
package main

import "fmt"

func reverse(s string) string {
	letters := []rune(s)
	out := []rune{}
	// Step 1: loop from the last index (len(letters)-1) down to 0
	// Step 2: append each rune to out
	_ = letters
	return string(out)
}

func isPalindrome(s string) bool {
	// Step 3: compare s with its reverse
	return false
}

func main() {
	fmt.Println(len("café"), len([]rune("café")))
	fmt.Println(reverse("gopher"))
	fmt.Println(reverse("café"))
	words := []string{"level", "gopher", "été"}
	// Step 4: print each word, its reverse and whether it is a palindrome
	_ = words
}
```

# Solution

```go
package main

import "fmt"

func reverse(s string) string {
	letters := []rune(s)
	out := []rune{}
	for i := len(letters) - 1; i >= 0; i-- {
		out = append(out, letters[i])
	}
	return string(out)
}

func isPalindrome(s string) bool {
	return reverse(s) == s
}

func main() {
	fmt.Println(len("café"), len([]rune("café")))
	fmt.Println(reverse("gopher"))
	fmt.Println(reverse("café"))
	words := []string{"level", "gopher", "été"}
	for _, w := range words {
		fmt.Println(w, "->", reverse(w), isPalindrome(w))
	}
}
```

# Expected

```text
5 4
rehpog
éfac
level -> level true
gopher -> rehpog false
été -> été true
```
