---
id: 55
title: The Tenant Wall
concept: Fix: keep each customer's data apart
---

# Story

Two shops share Bolt's search: Acme and Globex. When Globex asked about the harvest, Bolt read out Acme's private plan! The prompt said "only use your own shop's notes", but that was just a sentence, and Bolt ignored it. Gofi builds a real wall in the code.

# Lesson

In a shared AI app, many customers (called **tenants**) keep their documents in one store.

- A sentence in the prompt like "only use Acme's notes" is not a lock. The model may ignore it.
- The safe way: drop other tenants' documents **before** the search, in plain Go code.
- `continue` jumps to the next turn of the loop.

```go
for _, d := range store {
	if d.tenant != "acme" {
		continue // not Acme's: never look at it
	}
	fmt.Println(d.text)
}
```

# Task

Finish the loop in `search`:

1. Skip `d` with `continue` when `d.tenant` is not `tenant`.
2. If `strings.Contains(d.text, word)`, add `d.text` to `found` with `append`.

# Hint

```go
if d.tenant != tenant {
	continue
}
if strings.Contains(d.text, word) {
	found = append(found, d.text)
}
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

type doc struct {
	tenant string
	text   string
}

type query struct {
	tenant string
	word   string
}

var store = []doc{
	{"acme", "acme harvest plan: start monday"},
	{"globex", "globex lantern order: 12 lanterns"},
	{"acme", "acme invoice: 40 carrots"},
	{"globex", "globex harvest plan: start friday"},
}

// search returns the texts of tenant's documents that contain word.
func search(tenant, word string) []string {
	var found []string
	for _, d := range store {
		// Step 1: skip d if it belongs to another tenant
		// Step 2: if d.text contains word, add d.text to found
		_ = d
		_ = strings.Contains
	}
	return found
}

func main() {
	queries := []query{
		{"globex", "harvest"},
		{"acme", "harvest"},
		{"globex", "carrots"},
	}
	for _, q := range queries {
		found := search(q.tenant, q.word)
		fmt.Printf("%s asks %q: %d result(s)\n", q.tenant, q.word, len(found))
		for _, f := range found {
			fmt.Println("  -", f)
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

type doc struct {
	tenant string
	text   string
}

type query struct {
	tenant string
	word   string
}

var store = []doc{
	{"acme", "acme harvest plan: start monday"},
	{"globex", "globex lantern order: 12 lanterns"},
	{"acme", "acme invoice: 40 carrots"},
	{"globex", "globex harvest plan: start friday"},
}

// search returns the texts of tenant's documents that contain word.
func search(tenant, word string) []string {
	var found []string
	for _, d := range store {
		if d.tenant != tenant {
			continue
		}
		if strings.Contains(d.text, word) {
			found = append(found, d.text)
		}
	}
	return found
}

func main() {
	queries := []query{
		{"globex", "harvest"},
		{"acme", "harvest"},
		{"globex", "carrots"},
	}
	for _, q := range queries {
		found := search(q.tenant, q.word)
		fmt.Printf("%s asks %q: %d result(s)\n", q.tenant, q.word, len(found))
		for _, f := range found {
			fmt.Println("  -", f)
		}
	}
}
```

# Expected

```text
globex asks "harvest": 1 result(s)
  - globex harvest plan: start friday
acme asks "harvest": 1 result(s)
  - acme harvest plan: start monday
globex asks "carrots": 0 result(s)
```
