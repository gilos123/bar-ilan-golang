---
id: 40
title: The Safe Echo
concept: Escaping HTML (XSS)
---

# Story

The Citadel's greeting page prints the visitor's name. A sneaky visitor typed a script as a name! Gofi must make the page show the text instead of running it.

# Lesson

Cross-site scripting (XSS) happens when a page puts user text into HTML as it is. Then `<script>` becomes real code!

The fix is escaping: turn `<` into `&lt;` and `>` into `&gt;`, so the browser shows the characters instead.

- `strings.NewReplacer("<", "&lt;", ...)` builds a replacer.
- `escaper.Replace(text)` uses it.
- In real web apps, `html/template` does this for you.

```go
r := strings.NewReplacer("<", "&lt;")
fmt.Println(r.Replace("<b>")) // &lt;b>
```

# Task

`page` puts `name` straight into the HTML.

1. Use `escaper.Replace(name)` instead.

# Hint

```go
return "<p>Hello, " + escaper.Replace(name) + "!</p>"
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

var escaper = strings.NewReplacer(
	"&", "&amp;",
	"<", "&lt;",
	">", "&gt;",
	"\"", "&quot;",
)

func page(name string) string {
	// Step 1: escape name before it goes into the HTML
	return "<p>Hello, " + name + "!</p>"
}

func main() {
	fmt.Println(page("Gofi"))
	fmt.Println(page("<script>alert(1)</script>"))
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

var escaper = strings.NewReplacer(
	"&", "&amp;",
	"<", "&lt;",
	">", "&gt;",
	"\"", "&quot;",
)

func page(name string) string {
	return "<p>Hello, " + escaper.Replace(name) + "!</p>"
}

func main() {
	fmt.Println(page("Gofi"))
	fmt.Println(page("<script>alert(1)</script>"))
}
```

# Expected

```text
<p>Hello, Gofi!</p>
<p>Hello, &lt;script&gt;alert(1)&lt;/script&gt;!</p>
```
