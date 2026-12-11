---
id: 56
title: The Link Inspector
concept: Reading URLs with net/url
---

# Story

Welcome to the Tool Library, where Gofi learns the Go packages real security tools are built from. First shelf: links! The lab's login page sends you on with `?next=...` after you log in. If `next` can point to any site, a trickster can send a friendly-looking link that ends on their own page. That bug is called an open redirect.

# Lesson

`url.Parse` splits a link into parts, so you never cut strings by hand:

- `u.Host` is the site name, like `lab.test`.
- `u.Path` is the part after the site, like `/login`.
- `u.Query().Get("next")` reads one query parameter (the `?name=value` part), already decoded.

```go
u, err := url.Parse("http://lab.test/login?next=/home")
fmt.Println(u.Host, u.Path)        // lab.test /login
fmt.Println(u.Query().Get("next")) // /home
```

- `u.Scheme` is the part before the colon, like `http`. Go turns it to lower case for you.

A `next` link with no host (like `/home`) stays on the same site. A link with a different host leaves it.
A `javascript:` link has no host at all, but it runs code in the browser, so it must be blocked too.

# Task

Finish `checkNext`:

1. Read the `next` parameter from `u` with `u.Query().Get`. If it is empty, return `"no next"`.
2. Parse `next` with `url.Parse`. If that fails, return `"bad link"`.
3. If its scheme is `"javascript"`, return `"script link"`.
4. If its host is empty or `"lab.test"`, return `"ok"`.
5. Otherwise return `"open redirect to "` followed by the host.

# Hint

```go
next := u.Query().Get("next")
if next == "" {
	return "no next"
}
n, err := url.Parse(next)
if err != nil {
	return "bad link"
}
if n.Scheme == "javascript" {
	return "script link"
}
if n.Host == "" || n.Host == "lab.test" {
	return "ok"
}
return "open redirect to " + n.Host
```

# Starter

```go
package main

import (
	"fmt"
	"net/url"
)

func checkNext(u *url.URL) string {
	// Step 1: read the next parameter, "no next" if it is empty
	// Step 2: parse it, "bad link" on an error
	// Step 3: a javascript: link is a "script link"
	// Step 4: no host or "lab.test" is "ok"
	// Step 5: any other host is an open redirect
	return "ok"
}

func main() {
	links := []string{
		"http://lab.test/login?next=/home",
		"http://lab.test/login?next=http://lab.test/profile",
		"http://lab.test/login?next=https://trick.example/win",
		"http://lab.test/login?next=%2F%2Fevil.example%2F",
		"http://lab.test/login?next=JavaScript:alert(1)",
		"http://lab.test/logout",
	}
	for _, link := range links {
		u, err := url.Parse(link)
		if err != nil {
			fmt.Println("cannot read:", link)
			continue
		}
		fmt.Println(u.Path, "->", checkNext(u))
	}
}
```

# Solution

```go
package main

import (
	"fmt"
	"net/url"
)

func checkNext(u *url.URL) string {
	next := u.Query().Get("next")
	if next == "" {
		return "no next"
	}
	n, err := url.Parse(next)
	if err != nil {
		return "bad link"
	}
	if n.Scheme == "javascript" {
		return "script link"
	}
	if n.Host == "" || n.Host == "lab.test" {
		return "ok"
	}
	return "open redirect to " + n.Host
}

func main() {
	links := []string{
		"http://lab.test/login?next=/home",
		"http://lab.test/login?next=http://lab.test/profile",
		"http://lab.test/login?next=https://trick.example/win",
		"http://lab.test/login?next=%2F%2Fevil.example%2F",
		"http://lab.test/login?next=JavaScript:alert(1)",
		"http://lab.test/logout",
	}
	for _, link := range links {
		u, err := url.Parse(link)
		if err != nil {
			fmt.Println("cannot read:", link)
			continue
		}
		fmt.Println(u.Path, "->", checkNext(u))
	}
}
```

# Expected

```text
/login -> ok
/login -> ok
/login -> open redirect to trick.example
/login -> open redirect to evil.example
/login -> script link
/logout -> no next
```
