---
id: 71
title: The Query Depth
concept: A GraphQL query guard: depth, introspection and batching
---

# Story

The lab app now has a GraphQL API, where the client writes a query asking for exactly the fields it wants. That freedom has a cost: a query can nest far too deep, ask for the whole schema, or pack many calls into one request. Gofi writes the guard that reads each query first.

# Lesson

A GraphQL query is fields inside `{ }`. Each `{` goes one level deeper:

```go
depth, deepest := 0, 0
for _, r := range "{ note { owner { name } } }" {
	if r == '{' {
		depth++
		if depth > deepest {
			deepest = depth
		}
	} else if r == '}' {
		depth--
	}
}
fmt.Println(deepest) // 3
```

What the guard blocks:

- Too deep: a limit on depth stops a nested query from making the server do huge work.
- Introspection: `__schema` and `__type` ask for the whole API map. Many servers turn it off in production.
- Batching: aliases (`a: note(...)`, `b: note(...)`) put many calls in one request and slip past a per-request rate limit.

Braces inside a string like `"{{{"` are text, not structure, so skip everything between quotes.

# Task

Finish `guard`:

1. In the loop, flip `inString` on every `"` and skip runes while `inString` is true.
2. On `{`, add one to `depth` and keep the biggest value in `deepest`. On `}`, take one away, and return `"blocked: broken query"` if it goes below zero.
3. On `(` while `depth` is `1`, add one to `calls`: that is one top-level call.
4. After the loop, return `"blocked: broken query"` if `depth` is not zero or a string is still open. Return `"blocked: introspection is off"` if the query contains `__schema` or `__type`.
5. Return `"blocked: too deep (N)"` above `maxDepth`, `"blocked: N calls in one request"` above `maxCalls`, else `"allowed (depth N)"`.
6. In `main`, count the allowed queries and print `"2 allowed, 4 blocked"` with your counts.

# Hint

```go
// Steps 1-3, in the loop:
if r == '"' {
	inString = !inString
}
if inString {
	continue
}
switch r {
case '{':
	depth++
	if depth > deepest {
		deepest = depth
	}
case '}':
	depth--
	if depth < 0 {
		return "blocked: broken query"
	}
case '(':
	if depth == 1 {
		calls++
	}
}

// Steps 4-5, after the loop:
if depth != 0 || inString {
	return "blocked: broken query"
}
if strings.Contains(q, "__schema") || strings.Contains(q, "__type") {
	return "blocked: introspection is off"
}
if deepest > maxDepth {
	return fmt.Sprintf("blocked: too deep (%d)", deepest)
}
if calls > maxCalls {
	return fmt.Sprintf("blocked: %d calls in one request", calls)
}
return fmt.Sprintf("allowed (depth %d)", deepest)

// Step 6, in main:
answer := guard(q)
if strings.HasPrefix(answer, "allowed") {
	allowed++
}
fmt.Println(answer)
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

const (
	maxDepth = 4
	maxCalls = 3
)

// guard decides if the lab GraphQL server should run a query.
func guard(q string) string {
	depth, deepest, calls := 0, 0, 0
	inString := false
	for _, r := range q {
		// Step 1: skip text inside quotes
		// Step 2: track depth and the deepest point
		// Step 3: count top-level calls
		_ = r // you can delete this line
	}
	// Step 4: refuse broken queries and introspection
	// Step 5: apply the limits
	_, _ = inString, strings.Contains // you can delete this line
	return fmt.Sprintf("allowed (depth %d)", deepest+depth+calls)
}

func main() {
	queries := []string{
		`{ note(id: 1) { title owner { name } } }`,
		`{ note(id: 1) { owner { notes { owner { notes { title } } } } } }`,
		`{ __schema { types { name } } }`,
		`{ a: note(id: 1) { title } b: note(id: 2) { title } c: note(id: 3) { title } d: note(id: 4) { title } }`,
		`{ search(text: "{{{ not a brace }}}") { title } }`,
		`{ note(id: 1) { title }`,
	}
	allowed := 0
	for _, q := range queries {
		// Step 6: count the allowed queries
		fmt.Println(guard(q))
	}
	fmt.Printf("%d allowed, %d blocked\n", allowed, len(queries)-allowed)
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

const (
	maxDepth = 4
	maxCalls = 3
)

// guard decides if the lab GraphQL server should run a query.
func guard(q string) string {
	depth, deepest, calls := 0, 0, 0
	inString := false
	for _, r := range q {
		if r == '"' {
			inString = !inString
		}
		if inString {
			continue
		}
		switch r {
		case '{':
			depth++
			if depth > deepest {
				deepest = depth
			}
		case '}':
			depth--
			if depth < 0 {
				return "blocked: broken query"
			}
		case '(':
			if depth == 1 {
				calls++
			}
		}
	}
	if depth != 0 || inString {
		return "blocked: broken query"
	}
	if strings.Contains(q, "__schema") || strings.Contains(q, "__type") {
		return "blocked: introspection is off"
	}
	if deepest > maxDepth {
		return fmt.Sprintf("blocked: too deep (%d)", deepest)
	}
	if calls > maxCalls {
		return fmt.Sprintf("blocked: %d calls in one request", calls)
	}
	return fmt.Sprintf("allowed (depth %d)", deepest)
}

func main() {
	queries := []string{
		`{ note(id: 1) { title owner { name } } }`,
		`{ note(id: 1) { owner { notes { owner { notes { title } } } } } }`,
		`{ __schema { types { name } } }`,
		`{ a: note(id: 1) { title } b: note(id: 2) { title } c: note(id: 3) { title } d: note(id: 4) { title } }`,
		`{ search(text: "{{{ not a brace }}}") { title } }`,
		`{ note(id: 1) { title }`,
	}
	allowed := 0
	for _, q := range queries {
		answer := guard(q)
		if strings.HasPrefix(answer, "allowed") {
			allowed++
		}
		fmt.Println(answer)
	}
	fmt.Printf("%d allowed, %d blocked\n", allowed, len(queries)-allowed)
}
```

# Expected

```text
allowed (depth 3)
blocked: too deep (6)
blocked: introspection is off
blocked: 4 calls in one request
allowed (depth 2)
blocked: broken query
2 allowed, 4 blocked
```
