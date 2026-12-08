---
id: 14
title: The Number Scroll
concept: strconv.Atoi
---

# Story

In the Scroll Library, an old scroll lists carrot deliveries. The numbers are written as text, and a mouse has nibbled one of them.

# Lesson

`"12"` in quotes is text, not a number, so you can't add it.

- `strconv.Atoi("12")` turns text into an int.
- It returns two values, the number and an error, just like `openGate` in level 10.
- If the text is not a number, `err` is not `nil`.

```go
n, err := strconv.Atoi("42")
if err != nil {
	fmt.Println("not a number")
}
```

# Task

For each `entry` in the scroll:

1. Turn it into a number with `strconv.Atoi`.
2. If there is an error, print `Skipping:` and the entry, then `continue`.
3. Otherwise, add the number to `total`.

The program prints the total at the end.

# Hint

```go
n, err := strconv.Atoi(entry)
if err != nil {
	fmt.Println("Skipping:", entry)
	continue
}
total += n
```

# Starter

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	scroll := []string{"12", "7", "oops", "23"}
	total := 0
	for _, entry := range scroll {
		// Step 1: turn entry into a number with strconv.Atoi
		// Step 2: if there is an error, print "Skipping:" and entry, then continue
		// Step 3: otherwise add the number to total
		_ = entry // delete this line once you use entry
	}
	fmt.Println("Total:", total)
	_ = strconv.Itoa // only keeps the import in use, you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	scroll := []string{"12", "7", "oops", "23"}
	total := 0
	for _, entry := range scroll {
		n, err := strconv.Atoi(entry)
		if err != nil {
			fmt.Println("Skipping:", entry)
			continue
		}
		total += n
	}
	fmt.Println("Total:", total)
}
```

# Expected

```text
Skipping: oops
Total: 42
```
