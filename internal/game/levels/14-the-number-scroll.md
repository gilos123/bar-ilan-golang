---
id: 14
title: The Number Scroll
concept: strconv.Atoi
---

# Story

In the Scroll Library, an old scroll lists carrot deliveries. The numbers are written as text, and a mouse has nibbled two of them. Gofi adds up what can still be read and writes a short report.

# Lesson

`"12"` in quotes is text, not a number, so you can't add it.

- `strconv.Atoi("12")` turns text into an int.
- It returns two values, the number and an error, just like `openGate` in level 10.
- If the text is not a number, `err` is not `nil`.
- `strconv.Itoa(42)` goes the other way: it turns an int into the text `"42"`.

```go
n, err := strconv.Atoi("42")
if err != nil {
	fmt.Println("not a number")
}
```

# Task

For each `entry` in the scroll:

1. Turn it into a number with `strconv.Atoi`.
2. If there is an error, print `Skipping:` and the entry, add one to `bad`, then `continue`.
3. Otherwise, add the number to `total`.
4. Also keep the biggest number so far in `biggest`.

After the loop the program prints the total, the bad entries and the biggest. Then:

5. Turn `total` into text with `strconv.Itoa` and print `"Report: " + text + " carrots"`.

# Hint

```go
n, err := strconv.Atoi(entry)
if err != nil {
	fmt.Println("Skipping:", entry)
	bad++
	continue
}
total += n
if n > biggest {
	biggest = n
}
```

After the loop:

```go
text := strconv.Itoa(total)
fmt.Println("Report: " + text + " carrots")
```

# Starter

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	scroll := []string{"12", "7", "oops", "23", "4x"}
	total := 0
	bad := 0
	biggest := 0
	for _, entry := range scroll {
		// Step 1: turn entry into a number with strconv.Atoi
		// Step 2: on an error, print "Skipping:" and entry, count it, then continue
		// Step 3: otherwise add the number to total
		// Step 4: keep the biggest number in biggest
		_ = entry // delete this line once you use entry
	}
	fmt.Println("Total:", total)
	fmt.Println("Bad entries:", bad)
	fmt.Println("Biggest:", biggest)
	// Step 5: print the report line, using strconv.Itoa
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
	scroll := []string{"12", "7", "oops", "23", "4x"}
	total := 0
	bad := 0
	biggest := 0
	for _, entry := range scroll {
		n, err := strconv.Atoi(entry)
		if err != nil {
			fmt.Println("Skipping:", entry)
			bad++
			continue
		}
		total += n
		if n > biggest {
			biggest = n
		}
	}
	fmt.Println("Total:", total)
	fmt.Println("Bad entries:", bad)
	fmt.Println("Biggest:", biggest)
	text := strconv.Itoa(total)
	fmt.Println("Report: " + text + " carrots")
}
```

# Expected

```text
Skipping: oops
Skipping: 4x
Total: 42
Bad entries: 2
Biggest: 23
Report: 42 carrots
```
