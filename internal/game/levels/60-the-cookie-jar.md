---
id: 60
title: The Cookie Jar
concept: Cookie security flags with strings.Cut
---

# Story

Every time the lab app answers, it sends `Set-Cookie` lines that the browser keeps. A login cookie without the right flags can be stolen by a script or sent over plain HTTP. Gofi writes a cookie analyzer that reads each line and lists the flags that are missing.

# Lesson

A `Set-Cookie` line is a name and value, then attributes split by `;`:

- `Secure`: only send the cookie over HTTPS.
- `HttpOnly`: page scripts cannot read it, so an XSS bug cannot steal it.
- `SameSite=Strict` or `Lax`: other sites cannot make the browser send it.

`strings.Cut(s, sep)` splits `s` at the first `sep` and tells you if it was found:

```go
name, value, found := strings.Cut("session=abc", "=")
fmt.Println(name, value, found) // session abc true
```

Attribute names may be in any case (`secure`, `Secure`), so compare them in lower case.

# Task

Finish `check`:

1. Split `line` on `";"` into parts.
2. Get the cookie name from the first part with `strings.Cut` on `"="`.
3. Loop over the other parts. Trim the spaces, cut the key at `"="`, and turn the key to lower case.
4. Set `secure`, `httpOnly` or `sameSite` to `true` when you meet that key (`secure`, `httponly`, `samesite`).
5. Add `"Secure"`, `"HttpOnly"` and `"SameSite"` to `missing` for each flag that is still `false`.
6. Return `name + ": all good"` if nothing is missing, else `name + ": missing "` and the list joined with `", "`.

# Hint

```go
parts := strings.Split(line, ";")
name, _, _ := strings.Cut(parts[0], "=")
secure, httpOnly, sameSite := false, false, false
for _, p := range parts[1:] {
	key, _, _ := strings.Cut(strings.TrimSpace(p), "=")
	switch strings.ToLower(key) {
	case "secure":
		secure = true
	case "httponly":
		httpOnly = true
	case "samesite":
		sameSite = true
	}
}
missing := []string{}
if !secure {
	missing = append(missing, "Secure")
}
if !httpOnly {
	missing = append(missing, "HttpOnly")
}
if !sameSite {
	missing = append(missing, "SameSite")
}
if len(missing) == 0 {
	return name + ": all good"
}
return name + ": missing " + strings.Join(missing, ", ")
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

func check(line string) string {
	// Step 1: split the line on ";"
	// Step 2: get the cookie name
	// Step 3: loop over the attributes, trim and lower-case each key
	// Step 4: remember which flags you saw
	// Step 5: list the flags that are missing
	// Step 6: build the answer
	name := "cookie"
	_ = strings.Cut // you can delete this line
	return name + ": all good"
}

func main() {
	// Set-Cookie lines from the lab app's answers.
	lines := []string{
		"session=abc123; Path=/; HttpOnly; Secure; SameSite=Strict",
		"theme=dark; Path=/",
		"cart=42; secure; samesite=Lax",
		"remember=yes; HTTPONLY; Max-Age=3600",
	}
	for _, l := range lines {
		fmt.Println(check(l))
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

func check(line string) string {
	parts := strings.Split(line, ";")
	name, _, _ := strings.Cut(parts[0], "=")
	secure, httpOnly, sameSite := false, false, false
	for _, p := range parts[1:] {
		key, _, _ := strings.Cut(strings.TrimSpace(p), "=")
		switch strings.ToLower(key) {
		case "secure":
			secure = true
		case "httponly":
			httpOnly = true
		case "samesite":
			sameSite = true
		}
	}
	missing := []string{}
	if !secure {
		missing = append(missing, "Secure")
	}
	if !httpOnly {
		missing = append(missing, "HttpOnly")
	}
	if !sameSite {
		missing = append(missing, "SameSite")
	}
	if len(missing) == 0 {
		return name + ": all good"
	}
	return name + ": missing " + strings.Join(missing, ", ")
}

func main() {
	// Set-Cookie lines from the lab app's answers.
	lines := []string{
		"session=abc123; Path=/; HttpOnly; Secure; SameSite=Strict",
		"theme=dark; Path=/",
		"cart=42; secure; samesite=Lax",
		"remember=yes; HTTPONLY; Max-Age=3600",
	}
	for _, l := range lines {
		fmt.Println(check(l))
	}
}
```

# Expected

```text
session: all good
theme: missing Secure, HttpOnly, SameSite
cart: missing HttpOnly
remember: missing Secure, SameSite
```
