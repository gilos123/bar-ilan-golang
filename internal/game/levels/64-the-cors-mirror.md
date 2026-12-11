---
id: 64
title: The CORS Mirror
concept: CORS and CSP checks with strings.Fields
---

# Story

The lab app has two headers that guard its front door. CORS says which other websites may read its answers, and CSP says where its pages may load scripts from. Gofi sends each page a test Origin from a made-up site, gq-test.invalid, and writes a checker that reads what came back.

# Lesson

CORS: the browser sends `Origin: <site>`, and the server answers with `Access-Control-Allow-Origin`.

- If the server copies back any origin it gets, every website can read the answers.
- With `Access-Control-Allow-Credentials: true` as well, they are read with the user's login. That is the worst case.
- `null` is the origin of sandboxed pages and local files, so trusting it is almost as bad.

CSP is a list of directives split by `;`. Each directive is a name, then sources:

```go
words := strings.Fields(" script-src 'self' *")
fmt.Println(words[0])  // script-src
fmt.Println(words[1:]) // ['self' *]
```

`strings.Fields` splits on any run of spaces. If there is no `script-src`, browsers use `default-src` for scripts.
`'unsafe-inline'` or `*` as a script source makes an XSS bug easy to use.

# Task

Finish `check` and `scriptSources`:

1. In `check`, read `Access-Control-Allow-Origin` into `allow`, and set `creds` to `true` when `Access-Control-Allow-Credentials` is `"true"`.
2. If `allow` equals `r.origin` and is not `trusted`, add `"echoes " + r.origin`, with `" with credentials"` on the end when `creds` is true.
3. If `allow` is `"null"`, add `"trusts the null origin"`.
4. In `scriptSources`, split the CSP on `";"`. Use `strings.Fields` on each part, skip empty parts, and keep a map from the lower-case directive name to the rest of its words. Return the `script-src` sources if there are any, else the `default-src` ones.
5. Back in `check`: if there is no `Content-Security-Policy` header, add `"no CSP"`. Otherwise add `"scripts allowed from " + s` for each script source `s` that is `'unsafe-inline'` or `*`.
6. Return `r.path + ": ok"` when nothing was found, else the path and the problems joined with `", "`.

# Hint

```go
// Steps 1-3 and 5-6, in check:
problems := []string{}
allow := r.headers["Access-Control-Allow-Origin"]
creds := r.headers["Access-Control-Allow-Credentials"] == "true"
if allow == r.origin && allow != trusted {
	if creds {
		problems = append(problems, "echoes "+r.origin+" with credentials")
	} else {
		problems = append(problems, "echoes "+r.origin)
	}
}
if allow == "null" {
	problems = append(problems, "trusts the null origin")
}
csp, ok := r.headers["Content-Security-Policy"]
if !ok {
	problems = append(problems, "no CSP")
} else {
	for _, s := range scriptSources(csp) {
		if s == "'unsafe-inline'" || s == "*" {
			problems = append(problems, "scripts allowed from "+s)
		}
	}
}
if len(problems) == 0 {
	return r.path + ": ok"
}
return r.path + ": " + strings.Join(problems, ", ")

// Step 4, in scriptSources:
dirs := map[string][]string{}
for _, part := range strings.Split(csp, ";") {
	words := strings.Fields(part)
	if len(words) == 0 {
		continue
	}
	dirs[strings.ToLower(words[0])] = words[1:]
}
if src, ok := dirs["script-src"]; ok {
	return src
}
return dirs["default-src"]
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

// One answer from the lab app: the page, the Origin header Gofi sent,
// and the headers that came back.
type response struct {
	path    string
	origin  string
	headers map[string]string
}

// The only site that may read the lab app's answers.
const trusted = "http://127.0.0.1:3000"

func check(r response) string {
	// Step 1: read the two CORS headers
	// Step 2: flag an untrusted origin that is echoed back
	// Step 3: flag the null origin
	// Step 5: flag a missing CSP or a weak script source
	// Step 6: build the answer
	return r.path + ": ok"
}

// scriptSources returns the places a CSP lets scripts load from.
func scriptSources(csp string) []string {
	// Step 4: split the CSP into directives, return script-src or default-src
	_ = strings.Fields // you can delete this line
	return nil
}

func main() {
	test := "http://gq-test.invalid" // a made-up site that should never be trusted
	answers := []response{
		{"/profile", test, map[string]string{
			"Access-Control-Allow-Origin":      test,
			"Access-Control-Allow-Credentials": "true",
			"Content-Security-Policy":          "default-src 'self'; script-src 'self'",
		}},
		{"/news", test, map[string]string{
			"Access-Control-Allow-Origin": "*",
			"Content-Security-Policy":     "default-src 'self' 'unsafe-inline'",
		}},
		{"/app", trusted, map[string]string{
			"Access-Control-Allow-Origin":      trusted,
			"Access-Control-Allow-Credentials": "true",
			"Content-Security-Policy":          "script-src 'self'; object-src 'none'",
		}},
		{"/embed", test, map[string]string{
			"Access-Control-Allow-Origin": "null",
		}},
		{"/widgets", test, map[string]string{
			"Content-Security-Policy": "default-src 'self'; Script-Src 'self' *",
		}},
	}
	for _, r := range answers {
		fmt.Println(check(r))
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

// One answer from the lab app: the page, the Origin header Gofi sent,
// and the headers that came back.
type response struct {
	path    string
	origin  string
	headers map[string]string
}

// The only site that may read the lab app's answers.
const trusted = "http://127.0.0.1:3000"

func check(r response) string {
	problems := []string{}
	allow := r.headers["Access-Control-Allow-Origin"]
	creds := r.headers["Access-Control-Allow-Credentials"] == "true"
	if allow == r.origin && allow != trusted {
		if creds {
			problems = append(problems, "echoes "+r.origin+" with credentials")
		} else {
			problems = append(problems, "echoes "+r.origin)
		}
	}
	if allow == "null" {
		problems = append(problems, "trusts the null origin")
	}
	csp, ok := r.headers["Content-Security-Policy"]
	if !ok {
		problems = append(problems, "no CSP")
	} else {
		for _, s := range scriptSources(csp) {
			if s == "'unsafe-inline'" || s == "*" {
				problems = append(problems, "scripts allowed from "+s)
			}
		}
	}
	if len(problems) == 0 {
		return r.path + ": ok"
	}
	return r.path + ": " + strings.Join(problems, ", ")
}

// scriptSources returns the places a CSP lets scripts load from.
func scriptSources(csp string) []string {
	dirs := map[string][]string{}
	for _, part := range strings.Split(csp, ";") {
		words := strings.Fields(part)
		if len(words) == 0 {
			continue
		}
		dirs[strings.ToLower(words[0])] = words[1:]
	}
	if src, ok := dirs["script-src"]; ok {
		return src
	}
	return dirs["default-src"]
}

func main() {
	test := "http://gq-test.invalid" // a made-up site that should never be trusted
	answers := []response{
		{"/profile", test, map[string]string{
			"Access-Control-Allow-Origin":      test,
			"Access-Control-Allow-Credentials": "true",
			"Content-Security-Policy":          "default-src 'self'; script-src 'self'",
		}},
		{"/news", test, map[string]string{
			"Access-Control-Allow-Origin": "*",
			"Content-Security-Policy":     "default-src 'self' 'unsafe-inline'",
		}},
		{"/app", trusted, map[string]string{
			"Access-Control-Allow-Origin":      trusted,
			"Access-Control-Allow-Credentials": "true",
			"Content-Security-Policy":          "script-src 'self'; object-src 'none'",
		}},
		{"/embed", test, map[string]string{
			"Access-Control-Allow-Origin": "null",
		}},
		{"/widgets", test, map[string]string{
			"Content-Security-Policy": "default-src 'self'; Script-Src 'self' *",
		}},
	}
	for _, r := range answers {
		fmt.Println(check(r))
	}
}
```

# Expected

```text
/profile: echoes http://gq-test.invalid with credentials
/news: scripts allowed from 'unsafe-inline'
/app: ok
/embed: trusts the null origin, no CSP
/widgets: scripts allowed from *
```
