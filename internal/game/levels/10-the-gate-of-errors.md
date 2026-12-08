---
id: 10
title: The Gate of Errors
concept: Errors
---

# Story

The final gate asks for a secret number. Go programs don't panic at bad input: they return an error and check it.

# Lesson

Functions that can fail return two values: a result and an error.

- `errors.New("message")` makes an error.
- `nil` means "no error".
- The caller checks with `if err != nil`.

```go
func half(n int) (int, error) {
	if n%2 != 0 {
		return 0, errors.New("odd number")
	}
	return n / 2, nil
}
```

# Task

Finish `openGate(code int)`.

1. When `code` is 42, return `"Gate opened!"` and `nil`.
2. Otherwise, return `""` and an error with the message `wrong code`.

`main` tries 7 and then 42.

# Hint

```go
if code == 42 {
	return "Gate opened!", nil
}
return "", errors.New("wrong code")
```

# Starter

```go
package main

import (
	"errors"
	"fmt"
)

func openGate(code int) (string, error) {
	// Step 1: if code is 42, return "Gate opened!" and nil

	// Step 2: otherwise return "" and the error "wrong code"
	return "", errors.New("not done yet")
}

func main() {
	for _, code := range []int{7, 42} {
		msg, err := openGate(code)
		if err != nil {
			fmt.Println("Error:", err)
			continue
		}
		fmt.Println(msg)
	}
}
```

# Solution

```go
package main

import (
	"errors"
	"fmt"
)

func openGate(code int) (string, error) {
	if code == 42 {
		return "Gate opened!", nil
	}
	return "", errors.New("wrong code")
}

func main() {
	for _, code := range []int{7, 42} {
		msg, err := openGate(code)
		if err != nil {
			fmt.Println("Error:", err)
			continue
		}
		fmt.Println(msg)
	}
}
```

# Expected

```text
Error: wrong code
Gate opened!
```
