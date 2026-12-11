---
id: 42
title: The Gate Filter
concept: Blocking bad requests
---

# Story

Requests arrive at the Citadel gate. Most are friendly, but some carry known tricks, and some hide them in URL code like %3C. Gofi builds a filter that decodes, checks and counts.

# Lesson

A request filter is a detector that sits in front of a web app. It looks for known bad signs:

- `<script` for XSS.
- `' or 1=1` for SQL injection (tricking a database query).
- `../` for path traversal (escaping a folder).

Use `strings.ToLower` first, so `<SCRIPT>` is caught too.

Attackers also hide characters in URL code: `%3c` is `<`, `%27` is `'`, `%2e` is `.` and `%2f` is `/`.

Decode them before you check, or the filter is easy to slip past.

```go
low := strings.ToLower("HeLLo")
fmt.Println(strings.Contains(low, "ll")) // true
```

# Task

Finish `suspicious`:

1. Lower-case the request.
2. Decode the URL codes with `decode.Replace`.
3. Return `true` if it contains any of the `badSigns`.

Then in `main`:

4. Count the blocked requests and print `Blocked <n> of <total>` after the loop.

# Hint

```go
low := decode.Replace(strings.ToLower(req))
for _, s := range badSigns {
	if strings.Contains(low, s) {
		return true
	}
}
return false
```

```go
if suspicious(r) {
	fmt.Println("BLOCK", r)
	blocked++
}
// after the loop
fmt.Println("Blocked", blocked, "of", len(requests))
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

var badSigns = []string{"<script", "' or 1=1", "../"}

// decode turns the URL codes attackers use most into plain characters.
var decode = strings.NewReplacer("%3c", "<", "%27", "'", "%2e", ".", "%2f", "/")

func suspicious(req string) bool {
	// Step 1: lower-case req
	// Step 2: decode it with decode.Replace
	// Step 3: return true if it contains any of the badSigns

	return false
}

func main() {
	requests := []string{
		"/search?q=carrots",
		"/search?q=<SCRIPT>alert(1)</SCRIPT>",
		"/login?user=admin' OR 1=1 --",
		"/files?name=../../secret.txt",
		"/notes?id=7",
		"/search?q=%3Cscript%3Ealert(1)",
		"/files?name=%2e%2e%2fkey",
	}
	blocked := 0
	for _, r := range requests {
		if suspicious(r) {
			fmt.Println("BLOCK", r)
			// Step 4: count it
		} else {
			fmt.Println("allow", r)
		}
	}
	_ = blocked // you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

var badSigns = []string{"<script", "' or 1=1", "../"}

// decode turns the URL codes attackers use most into plain characters.
var decode = strings.NewReplacer("%3c", "<", "%27", "'", "%2e", ".", "%2f", "/")

func suspicious(req string) bool {
	low := decode.Replace(strings.ToLower(req))
	for _, s := range badSigns {
		if strings.Contains(low, s) {
			return true
		}
	}
	return false
}

func main() {
	requests := []string{
		"/search?q=carrots",
		"/search?q=<SCRIPT>alert(1)</SCRIPT>",
		"/login?user=admin' OR 1=1 --",
		"/files?name=../../secret.txt",
		"/notes?id=7",
		"/search?q=%3Cscript%3Ealert(1)",
		"/files?name=%2e%2e%2fkey",
	}
	blocked := 0
	for _, r := range requests {
		if suspicious(r) {
			fmt.Println("BLOCK", r)
			blocked++
		} else {
			fmt.Println("allow", r)
		}
	}
	fmt.Println("Blocked", blocked, "of", len(requests))
}
```

# Expected

```text
allow /search?q=carrots
BLOCK /search?q=<SCRIPT>alert(1)</SCRIPT>
BLOCK /login?user=admin' OR 1=1 --
BLOCK /files?name=../../secret.txt
allow /notes?id=7
BLOCK /search?q=%3Cscript%3Ealert(1)
BLOCK /files?name=%2e%2e%2fkey
Blocked 5 of 7
```
