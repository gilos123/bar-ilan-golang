---
id: 40
title: The Safe Echo
concept: Escaping HTML (XSS)
---

# Story

The Citadel's greeting page prints the visitor's name. A sneaky visitor typed a script as a name! Gofi must make the page show the text instead of running it, everywhere user text lands: in the greeting and in links.

# Lesson

Cross-site scripting (XSS) happens when a page puts user text into HTML as it is. Then `<script>` becomes real code!

The fix is escaping: turn `<` into `&lt;` and `>` into `&gt;`, so the browser shows the characters instead.

- `strings.NewReplacer("<", "&lt;", ...)` builds a replacer.
- `escaper.Replace(text)` uses it.
- Quotes matter too: inside `href="..."` a `"` or `'` in the text could end the value early.
- In real web apps, `html/template` does this for you.

```go
r := strings.NewReplacer("<", "&lt;")
fmt.Println(r.Replace("<b>")) // &lt;b>
```

# Task

`page` puts `name` straight into the HTML.

1. Use `escaper.Replace(name)` instead.
2. Add a rule to `escaper` that turns `'` into `&#39;`.
3. In `link`, escape both `url` and `text` before they go into the HTML.
4. In `main`, print `Still has a script tag:` and whether `page(evil)` contains `<script` (use `strings.Contains`).

# Hint

```go
var escaper = strings.NewReplacer(
	"&", "&amp;",
	"<", "&lt;",
	">", "&gt;",
	"\"", "&quot;",
	"'", "&#39;",
)

func page(name string) string {
	return "<p>Hello, " + escaper.Replace(name) + "!</p>"
}

func link(url, text string) string {
	return "<a href=\"" + escaper.Replace(url) + "\">" + escaper.Replace(text) + "</a>"
}
```

```go
fmt.Println("Still has a script tag:", strings.Contains(page(evil), "<script"))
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
	// Step 2: add a rule for ' here
)

func page(name string) string {
	// Step 1: escape name before it goes into the HTML
	return "<p>Hello, " + name + "!</p>"
}

func link(url, text string) string {
	// Step 3: escape url and text
	return "<a href=\"" + url + "\">" + text + "</a>"
}

func main() {
	evil := "<script>alert(1)</script>"
	fmt.Println(page("Gofi"))
	fmt.Println(page(evil))
	fmt.Println(page("Gofi's \"best\" friend"))
	fmt.Println(link("/profile?id=7&tab=1", "Gofi's page"))
	// Step 4: check that the escaped page has no script tag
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
	"'", "&#39;",
)

func page(name string) string {
	return "<p>Hello, " + escaper.Replace(name) + "!</p>"
}

func link(url, text string) string {
	return "<a href=\"" + escaper.Replace(url) + "\">" + escaper.Replace(text) + "</a>"
}

func main() {
	evil := "<script>alert(1)</script>"
	fmt.Println(page("Gofi"))
	fmt.Println(page(evil))
	fmt.Println(page("Gofi's \"best\" friend"))
	fmt.Println(link("/profile?id=7&tab=1", "Gofi's page"))
	fmt.Println("Still has a script tag:", strings.Contains(page(evil), "<script"))
}
```

# Expected

```text
<p>Hello, Gofi!</p>
<p>Hello, &lt;script&gt;alert(1)&lt;/script&gt;!</p>
<p>Hello, Gofi&#39;s &quot;best&quot; friend!</p>
<a href="/profile?id=7&amp;tab=1">Gofi&#39;s page</a>
Still has a script tag: false
```
