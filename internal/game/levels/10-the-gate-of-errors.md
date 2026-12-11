---
id: 10
title: The Gate of Errors
concept: Errors
---

# Story

The final gate asks for a secret number. Go programs don't panic at bad input: they return an error and check it. Gofi tries codes until the gate opens, then stops trying.

# Lesson

Functions that can fail return two values: a result and an error.

- `errors.New("message")` makes an error.
- `nil` means "no error".
- The caller checks with `if err != nil`.
- `break` leaves a loop early, once you have what you need.

```go
func half(n int) (int, error) {
	if n%2 != 0 {
		return 0, errors.New("odd number")
	}
	return n / 2, nil
}
```

# Task

Finish `openGate(code int)`:

1. If `code` is less than 0, return `""` and an error with the message `codes are never negative`.
2. When `code` is 42, return `"Gate opened!"` and `nil`.
3. Otherwise, return `""` and an error with the message `wrong code`.

Then in `main`:

4. After printing the message of a code that worked, `break` out of the loop, so the codes after it are never tried.

# Hint

```go
if code < 0 {
	return "", errors.New("codes are never negative")
}
if code == 42 {
	return "Gate opened!", nil
}
return "", errors.New("wrong code")
```

And in `main`, after `fmt.Println(msg)`:

```go
break
```

# Starter

```go
package main

import (
	"errors"
	"fmt"
)

func openGate(code int) (string, error) {
	// Step 1: if code is negative, return "" and the error "codes are never negative"

	// Step 2: if code is 42, return "Gate opened!" and nil

	// Step 3: otherwise return "" and the error "wrong code"
	return "", errors.New("not done yet")
}

func main() {
	tries := 0
	for _, code := range []int{7, -1, 42, 99} {
		tries++
		msg, err := openGate(code)
		if err != nil {
			fmt.Println("Error:", err)
			continue
		}
		fmt.Println(msg)
		// Step 4: stop trying once the gate is open
	}
	fmt.Println("Tries:", tries)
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
	if code < 0 {
		return "", errors.New("codes are never negative")
	}
	if code == 42 {
		return "Gate opened!", nil
	}
	return "", errors.New("wrong code")
}

func main() {
	tries := 0
	for _, code := range []int{7, -1, 42, 99} {
		tries++
		msg, err := openGate(code)
		if err != nil {
			fmt.Println("Error:", err)
			continue
		}
		fmt.Println(msg)
		break
	}
	fmt.Println("Tries:", tries)
}
```

# Expected

```text
Error: wrong code
Error: codes are never negative
Gate opened!
Tries: 3
```
