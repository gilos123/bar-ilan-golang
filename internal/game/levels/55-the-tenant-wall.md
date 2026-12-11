---
id: 55
title: The Tenant Wall
concept: Fix: keep each customer's data apart
---

# Story

Two shops share Bolt's search: Acme and Globex. When Globex asked about the harvest, Bolt read out Acme's private plan! The prompt said "only use your own shop's notes", but that was just a sentence, and Bolt ignored it. Gofi builds a real wall in the code, and shuts out shops nobody signed up.

# Lesson

In a shared AI app, many customers (called **tenants**) keep their documents in one store.

- A sentence in the prompt like "only use Acme's notes" is not a lock. The model may ignore it.
- The safe way: drop other tenants' documents **before** the search, in plain Go code.
- `continue` jumps to the next turn of the loop.
- A request for a tenant that does not exist is refused with an error, before any search.

```go
for _, d := range store {
	if d.tenant != "acme" {
		continue // not Acme's: never look at it
	}
	fmt.Println(d.text)
}
```

# Task

Finish `search`:

1. In the loop, skip `d` with `continue` when `d.tenant` is not `tenant`.
2. If `d.text` contains `word`, add `d.text` to `found` with `append`.
3. Compare in lower case (`strings.ToLower` on both), so `Harvest` finds `harvest`.
4. At the very top, if `tenant` is not in `tenants`, return `nil` and `errors.New("unknown tenant")`.

# Hint

```go
if !tenants[tenant] {
	return nil, errors.New("unknown tenant")
}
var found []string
for _, d := range store {
	if d.tenant != tenant {
		continue
	}
	if strings.Contains(strings.ToLower(d.text), strings.ToLower(word)) {
		found = append(found, d.text)
	}
}
return found, nil
```

# Starter

```go
package main

import (
	"errors"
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

var tenants = map[string]bool{"acme": true, "globex": true}

var store = []doc{
	{"acme", "acme harvest plan: start monday"},
	{"globex", "globex lantern order: 12 lanterns"},
	{"acme", "acme invoice: 40 carrots"},
	{"globex", "globex harvest plan: start friday"},
}

// search returns the texts of tenant's documents that contain word.
func search(tenant, word string) ([]string, error) {
	// Step 4: refuse a tenant that is not in tenants
	var found []string
	for _, d := range store {
		// Step 1: skip d if it belongs to another tenant
		// Step 2: if d.text contains word, add d.text to found
		// Step 3: compare in lower case
		_ = d
		_ = strings.Contains
	}
	_ = errors.New // you can delete this line
	return found, nil
}

func main() {
	queries := []query{
		{"globex", "harvest"},
		{"acme", "Harvest"},
		{"globex", "carrots"},
		{"initech", "plan"},
	}
	for _, q := range queries {
		found, err := search(q.tenant, q.word)
		if err != nil {
			fmt.Printf("%s asks %q: %v\n", q.tenant, q.word, err)
			continue
		}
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
	"errors"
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

var tenants = map[string]bool{"acme": true, "globex": true}

var store = []doc{
	{"acme", "acme harvest plan: start monday"},
	{"globex", "globex lantern order: 12 lanterns"},
	{"acme", "acme invoice: 40 carrots"},
	{"globex", "globex harvest plan: start friday"},
}

// search returns the texts of tenant's documents that contain word.
func search(tenant, word string) ([]string, error) {
	if !tenants[tenant] {
		return nil, errors.New("unknown tenant")
	}
	var found []string
	for _, d := range store {
		if d.tenant != tenant {
			continue
		}
		if strings.Contains(strings.ToLower(d.text), strings.ToLower(word)) {
			found = append(found, d.text)
		}
	}
	return found, nil
}

func main() {
	queries := []query{
		{"globex", "harvest"},
		{"acme", "Harvest"},
		{"globex", "carrots"},
		{"initech", "plan"},
	}
	for _, q := range queries {
		found, err := search(q.tenant, q.word)
		if err != nil {
			fmt.Printf("%s asks %q: %v\n", q.tenant, q.word, err)
			continue
		}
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
acme asks "Harvest": 1 result(s)
  - acme harvest plan: start monday
globex asks "carrots": 0 result(s)
initech asks "plan": unknown tenant
```
