---
id: 42
title: The Gate Filter
concept: Blocking bad requests
---

# Story

Requests arrive at the Citadel gate. Most are friendly, but some carry known tricks. Gofi builds a filter that blocks them.

# Lesson

A request filter is a detector that sits in front of a web app. It looks for known bad signs:

- `<script` for XSS.
- `' or 1=1` for SQL injection (tricking a database query).
- `../` for path traversal (escaping a folder).

Use `strings.ToLower` first, so `<SCRIPT>` is caught too.

```go
low := strings.ToLower("HeLLo")
fmt.Println(strings.Contains(low, "ll")) // true
```

# Task

Finish `suspicious`:

1. Lower-case the request.
2. Return `true` if it contains any of the `badSigns`.

# Hint

```go
low := strings.ToLower(req)
for _, s := range badSigns {
	if strings.Contains(low, s) {
		return true
	}
}
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

var badSigns = []string{"<script", "' or 1=1", "../"}

func suspicious(req string) bool {
	// Step 1: lower-case req
	// Step 2: return true if it contains any of the badSigns

	return false
}

func main() {
	requests := []string{
		"/search?q=carrots",
		"/search?q=<SCRIPT>alert(1)</SCRIPT>",
		"/login?user=admin' OR 1=1 --",
		"/files?name=../../secret.txt",
		"/notes?id=7",
	}
	for _, r := range requests {
		if suspicious(r) {
			fmt.Println("BLOCK", r)
		} else {
			fmt.Println("allow", r)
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
)

var badSigns = []string{"<script", "' or 1=1", "../"}

func suspicious(req string) bool {
	low := strings.ToLower(req)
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
	}
	for _, r := range requests {
		if suspicious(r) {
			fmt.Println("BLOCK", r)
		} else {
			fmt.Println("allow", r)
		}
	}
}
```

# Expected

```text
allow /search?q=carrots
BLOCK /search?q=<SCRIPT>alert(1)</SCRIPT>
BLOCK /login?user=admin' OR 1=1 --
BLOCK /files?name=../../secret.txt
allow /notes?id=7
```
