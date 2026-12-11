---
id: 39
title: The Shield Check
concept: Security headers
---

# Story

Websites wear shields called security headers. They tell the browser to block tricks. Gofi checks which shields the Citadel's web page is missing, which headers give away too much, and whether the HTTPS shield lasts long enough.

# Lesson

A web server sends headers before the page. Three of them protect visitors:

- `Content-Security-Policy` limits which scripts can run.
- `Strict-Transport-Security` (HSTS) keeps the browser on HTTPS for `max-age` seconds. Half a year (15552000 seconds) or more is the usual advice.
- `X-Frame-Options` stops other sites from hiding the page inside theirs.

Some headers say too much: `Server` and `X-Powered-By` tell attackers which software to look up.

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

Then:

3. For each name in `leaky` that is in `headers`, print `leaks:`, the name, `=` and its value.
4. Take the HSTS value, cut off `max-age=` with `strings.TrimPrefix`, turn the rest into a number with `strconv.Atoi`, and if it is under 15552000 print `weak: HSTS max-age is` and the number.

# Hint

```go
for _, name := range needed {
	if _, ok := headers[name]; ok {
		fmt.Println("found:  ", name)
	} else {
		fmt.Println("missing:", name)
		missing++
	}
}
```

```go
for _, name := range leaky {
	if v, ok := headers[name]; ok {
		fmt.Println("leaks:", name, "=", v)
	}
}
age, err := strconv.Atoi(strings.TrimPrefix(headers["Strict-Transport-Security"], "max-age="))
if err == nil && age < 15552000 {
	fmt.Println("weak: HSTS max-age is", age)
}
```

# Starter

```go
package main

import (
	"fmt"
	"strconv"
	"strings"
)

func main() {
	headers := map[string]string{
		"Content-Type":              "text/html",
		"Strict-Transport-Security": "max-age=300",
		"Server":                    "gopher-web",
		"X-Powered-By":              "GoWeb/1.0",
	}
	needed := []string{"Content-Security-Policy", "Strict-Transport-Security", "X-Frame-Options"}
	leaky := []string{"Server", "X-Powered-By"}

	missing := 0
	for _, name := range needed {
		// Step 1: print found or missing
		// Step 2: count the missing ones
		_ = name
	}
	fmt.Println(missing, "headers to add")
	// Step 3: print the headers that leak information
	// Step 4: check the HSTS max-age
	_ = leaky              // you can delete this line
	_ = strconv.Atoi       // and this one
	_ = strings.TrimPrefix // and this one
}
```

# Solution

```go
package main

import (
	"fmt"
	"strconv"
	"strings"
)

func main() {
	headers := map[string]string{
		"Content-Type":              "text/html",
		"Strict-Transport-Security": "max-age=300",
		"Server":                    "gopher-web",
		"X-Powered-By":              "GoWeb/1.0",
	}
	needed := []string{"Content-Security-Policy", "Strict-Transport-Security", "X-Frame-Options"}
	leaky := []string{"Server", "X-Powered-By"}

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
	for _, name := range leaky {
		if v, ok := headers[name]; ok {
			fmt.Println("leaks:", name, "=", v)
		}
	}
	age, err := strconv.Atoi(strings.TrimPrefix(headers["Strict-Transport-Security"], "max-age="))
	if err == nil && age < 15552000 {
		fmt.Println("weak: HSTS max-age is", age)
	}
}
```

# Expected

```text
missing: Content-Security-Policy
found:   Strict-Transport-Security
missing: X-Frame-Options
2 headers to add
leaks: Server = gopher-web
leaks: X-Powered-By = GoWeb/1.0
weak: HSTS max-age is 300
```
