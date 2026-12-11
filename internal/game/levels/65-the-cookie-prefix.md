---
id: 65
title: The Cookie Prefix
concept: Cookie prefixes, SameSite=None and session fixation
---

# Story

Level 60 checked the three basic cookie flags. Now Gofi digs into the trickier rules: special name prefixes that the browser enforces, SameSite=None without Secure, a Domain that shares a cookie with far too many sites, and a login that must hand out a brand new session cookie.

# Lesson

- `__Host-` cookies must have `Secure`, `Path=/` and no `Domain`. Then only this exact host can set or read them.
- `__Secure-` cookies must have `Secure`.
- `SameSite=None` lets other sites send the cookie, so browsers require `Secure` with it.
- `Domain=.lab.test` sends the cookie to every site under `lab.test`, not just this one.
- Session fixation: if the session ID stays the same after login, someone who planted that ID before login is now logged in too.

The comma-ok form of a map read tells you if a key is there, even with an empty value:

```go
attrs := map[string]string{"secure": ""}
_, secure := attrs["secure"]
fmt.Println(secure) // true
```

# Task

1. In `parse`, split the line on `";"` and cut the first part at `"="` into the cookie's name and value. Trim spaces first.
2. Loop over the other parts: trim, cut at `"="`, and store the value under the lower-case key in `c.attrs`.
3. In `problems`, for a `__Host-` name add `"breaks the __Host- rules"` if `secure` is missing, `path` is not `"/"` or there is a `domain`. Otherwise, for a `__Secure-` name without `secure`, add `"breaks the __Secure- rules"`.
4. If `samesite` is `none` in any case and there is no `secure`, add `"SameSite=None without Secure"`.
5. If the domain starts with `"."`, add `"shared with every site under "` and the domain.
6. In `main`, compare the session cookie's value before and after login. Print `"sid: same value after login (session fixation)"` if they match, else `"sid: new value after login"`.

# Hint

```go
// Steps 1-2, in parse:
parts := strings.Split(line, ";")
name, value, _ := strings.Cut(strings.TrimSpace(parts[0]), "=")
c := cookie{name: name, value: value, attrs: map[string]string{}}
for _, p := range parts[1:] {
	key, val, _ := strings.Cut(strings.TrimSpace(p), "=")
	c.attrs[strings.ToLower(key)] = val
}
return c

// Steps 3-5, in problems:
_, secure := c.attrs["secure"]
domain, hasDomain := c.attrs["domain"]
if strings.HasPrefix(c.name, "__Host-") {
	if !secure || c.attrs["path"] != "/" || hasDomain {
		out = append(out, "breaks the __Host- rules")
	}
} else if strings.HasPrefix(c.name, "__Secure-") && !secure {
	out = append(out, "breaks the __Secure- rules")
}
if strings.ToLower(c.attrs["samesite"]) == "none" && !secure {
	out = append(out, "SameSite=None without Secure")
}
if strings.HasPrefix(domain, ".") {
	out = append(out, "shared with every site under "+domain)
}

// Step 6, in main:
if before.value == after.value {
	fmt.Println("sid: same value after login (session fixation)")
} else {
	fmt.Println("sid: new value after login")
}
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

type cookie struct {
	name, value string
	attrs       map[string]string // attribute name in lower case -> value
}

func parse(line string) cookie {
	// Step 1: split the line and cut the name and value
	// Step 2: store each attribute under its lower-case name
	return cookie{name: line, attrs: map[string]string{}}
}

func problems(c cookie) []string {
	out := []string{}
	// Step 3: check the __Host- and __Secure- prefix rules
	// Step 4: SameSite=None needs Secure
	// Step 5: flag a Domain that starts with "."
	return out
}

func main() {
	// Set-Cookie lines from the lab app.
	lines := []string{
		"__Host-sid=a1b2; Path=/; Secure; HttpOnly; SameSite=Lax",
		"__Host-cart=7; Path=/shop; Secure",
		"__Secure-pref=dark; Path=/",
		"track=xyz; SameSite=None",
		"lang=en; Domain=.lab.test; Secure",
	}
	for _, l := range lines {
		c := parse(l)
		p := problems(c)
		if len(p) == 0 {
			fmt.Println(c.name + ": ok")
		} else {
			fmt.Println(c.name + ": " + strings.Join(p, ", "))
		}
	}

	// The session cookie before and after logging in.
	before := parse("sid=old42; Path=/; Secure; HttpOnly")
	after := parse("sid=old42; Path=/; Secure; HttpOnly")
	// Step 6: compare the value before and after login
	_, _ = before, after // you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

type cookie struct {
	name, value string
	attrs       map[string]string // attribute name in lower case -> value
}

func parse(line string) cookie {
	parts := strings.Split(line, ";")
	name, value, _ := strings.Cut(strings.TrimSpace(parts[0]), "=")
	c := cookie{name: name, value: value, attrs: map[string]string{}}
	for _, p := range parts[1:] {
		key, val, _ := strings.Cut(strings.TrimSpace(p), "=")
		c.attrs[strings.ToLower(key)] = val
	}
	return c
}

func problems(c cookie) []string {
	out := []string{}
	_, secure := c.attrs["secure"]
	domain, hasDomain := c.attrs["domain"]
	if strings.HasPrefix(c.name, "__Host-") {
		if !secure || c.attrs["path"] != "/" || hasDomain {
			out = append(out, "breaks the __Host- rules")
		}
	} else if strings.HasPrefix(c.name, "__Secure-") && !secure {
		out = append(out, "breaks the __Secure- rules")
	}
	if strings.ToLower(c.attrs["samesite"]) == "none" && !secure {
		out = append(out, "SameSite=None without Secure")
	}
	if strings.HasPrefix(domain, ".") {
		out = append(out, "shared with every site under "+domain)
	}
	return out
}

func main() {
	// Set-Cookie lines from the lab app.
	lines := []string{
		"__Host-sid=a1b2; Path=/; Secure; HttpOnly; SameSite=Lax",
		"__Host-cart=7; Path=/shop; Secure",
		"__Secure-pref=dark; Path=/",
		"track=xyz; SameSite=None",
		"lang=en; Domain=.lab.test; Secure",
	}
	for _, l := range lines {
		c := parse(l)
		p := problems(c)
		if len(p) == 0 {
			fmt.Println(c.name + ": ok")
		} else {
			fmt.Println(c.name + ": " + strings.Join(p, ", "))
		}
	}

	// The session cookie before and after logging in.
	before := parse("sid=old42; Path=/; Secure; HttpOnly")
	after := parse("sid=old42; Path=/; Secure; HttpOnly")
	if before.value == after.value {
		fmt.Println("sid: same value after login (session fixation)")
	} else {
		fmt.Println("sid: new value after login")
	}
}
```

# Expected

```text
__Host-sid: ok
__Host-cart: breaks the __Host- rules
__Secure-pref: breaks the __Secure- rules
track: SameSite=None without Secure
lang: shared with every site under .lab.test
sid: same value after login (session fixation)
```
