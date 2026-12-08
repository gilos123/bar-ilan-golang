---
id: 39
title: The Shield Check
concept: Security headers
---

# Story

Websites wear shields called security headers. They tell the browser to block tricks. Gofi checks which shields the Citadel's web page is missing.

# Lesson

A web server sends headers before the page. Three of them protect visitors:

- `Content-Security-Policy` limits which scripts can run.
- `Strict-Transport-Security` keeps the browser on HTTPS.
- `X-Frame-Options` stops other sites from hiding the page inside theirs.

`value, ok := m[key]` tells you if a key is in a map. `ok` is `false` when it is missing.

```go
if _, ok := headers["Server"]; ok {
	fmt.Println("has a Server header")
}
```

# Task

For each needed header:

1. Use the two-value map lookup and print `found:` or `missing:` with the name.
2. Add 1 to `missing` for each one that is missing.

# Hint

```go
if _, ok := headers[name]; ok {
	fmt.Println("found:  ", name)
} else {
	fmt.Println("missing:", name)
	missing++
}
```

# Starter

```go
package main

import "fmt"

func main() {
	headers := map[string]string{
		"Content-Type":              "text/html",
		"Strict-Transport-Security": "max-age=31536000",
		"Server":                    "gopher-web",
	}
	needed := []string{"Content-Security-Policy", "Strict-Transport-Security", "X-Frame-Options"}

	missing := 0
	for _, name := range needed {
		// Step 1: print found or missing
		// Step 2: count the missing ones
		_ = name
	}
	fmt.Println(missing, "headers to add")
}
```

# Solution

```go
package main

import "fmt"

func main() {
	headers := map[string]string{
		"Content-Type":              "text/html",
		"Strict-Transport-Security": "max-age=31536000",
		"Server":                    "gopher-web",
	}
	needed := []string{"Content-Security-Policy", "Strict-Transport-Security", "X-Frame-Options"}

	missing := 0
	for _, name := range needed {
		if _, ok := headers[name]; ok {
			fmt.Println("found:  ", name)
		} else {
			fmt.Println("missing:", name)
			missing++
		}
	}
	fmt.Println(missing, "headers to add")
}
```

# Expected

```text
missing: Content-Security-Policy
found:   Strict-Transport-Security
missing: X-Frame-Options
2 headers to add
```
