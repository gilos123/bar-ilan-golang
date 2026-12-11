---
id: 67
title: The Spec Diff
concept: Comparing two OpenAPI files with encoding/json and nested maps
---

# Story

The lab API ships a new version, and its OpenAPI file (the machine-readable list of every endpoint) changed with it. Reading two long files by eye is how mistakes slip through, so Gofi writes a spec differ. It lists every endpoint that was added or removed, and the one change that matters most: an endpoint that used to need a login and now does not.

# Lesson

An OpenAPI file maps each path to its methods, and each method can list `security` (how to log in). An empty list means anyone can call it.

`encoding/json` can fill nested maps straight away:

```go
var s struct {
	Paths map[string]map[string]struct{} `json:"paths"`
}
json.Unmarshal([]byte(`{"paths": {"/notes": {"get": {}}}}`), &s)
fmt.Println(len(s.Paths["/notes"])) // 1
```

Map order is random in Go, so sort the keys before printing to get the same report every time.
An `{id}` in a path is worth a note: those are the endpoints to test for BOLA (one user reading another user's object).

# Task

1. Finish `flatten`: loop over every path and method, and store each operation under the key `"GET /notes"` style (method in upper case, a space, then the path).
2. In `diff`, loop over the sorted keys of `after`. If a key is not in `before`, print `"added"` and the key.
3. For an added endpoint, put `" (no auth!)"` on the end of the line when it has no security, and `" (ID in path: test for BOLA)"` when the key contains `"{"`.
4. If the key is in both and the old one had security but the new one has none, print `"lost auth:"` and the key.
5. Loop over the sorted keys of `before` and print `"removed"` and the key for each one missing from `after`.

# Hint

```go
// Step 1, in flatten:
for path, methods := range s.Paths {
	for method, op := range methods {
		out[strings.ToUpper(method)+" "+path] = op
	}
}

// Steps 2-5, in diff:
for _, k := range sortedKeys(after) {
	op := after[k]
	old, found := before[k]
	if !found {
		note := ""
		if len(op.Security) == 0 {
			note += " (no auth!)"
		}
		if strings.Contains(k, "{") {
			note += " (ID in path: test for BOLA)"
		}
		fmt.Println("added", k+note)
	} else if len(old.Security) > 0 && len(op.Security) == 0 {
		fmt.Println("lost auth:", k)
	}
}
for _, k := range sortedKeys(before) {
	if _, found := after[k]; !found {
		fmt.Println("removed", k)
	}
}
```

# Starter

```go
package main

import (
	"encoding/json"
	"fmt"
	"sort"
	"strings"
)

// Just the parts of an OpenAPI file this checker needs.
type operation struct {
	Security []map[string][]string `json:"security"`
}

type spec struct {
	Paths map[string]map[string]operation `json:"paths"`
}

// flatten turns a spec into "METHOD /path" -> operation.
func flatten(s spec) map[string]operation {
	out := map[string]operation{}
	// Step 1: store each operation under "METHOD /path"
	return out
}

func sortedKeys(m map[string]operation) []string {
	keys := []string{}
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

func diff(oldDoc, newDoc string) {
	var a, b spec
	if json.Unmarshal([]byte(oldDoc), &a) != nil || json.Unmarshal([]byte(newDoc), &b) != nil {
		fmt.Println("broken spec")
		return
	}
	before, after := flatten(a), flatten(b)
	// Step 2: list endpoints that are new
	// Step 3: note new endpoints with no auth or an ID in the path
	// Step 4: list endpoints that lost their auth
	// Step 5: list endpoints that were removed
	_, _, _ = before, after, strings.Contains // you can delete this line
}

func main() {
	v1 := `{"paths": {
		"/notes": {"get": {"security": [{"bearer": []}]}},
		"/notes/{id}": {
			"get": {"security": [{"bearer": []}]},
			"delete": {"security": [{"bearer": []}]}
		},
		"/health": {"get": {}},
		"/old-login": {"post": {}}
	}}`
	v2 := `{"paths": {
		"/notes": {"get": {"security": [{"bearer": []}]}},
		"/notes/{id}": {
			"get": {"security": [{"bearer": []}]},
			"delete": {}
		},
		"/health": {"get": {}},
		"/users/{id}": {"get": {"security": [{"bearer": []}]}},
		"/admin/export": {"post": {}}
	}}`
	diff(v1, v2)
}
```

# Solution

```go
package main

import (
	"encoding/json"
	"fmt"
	"sort"
	"strings"
)

// Just the parts of an OpenAPI file this checker needs.
type operation struct {
	Security []map[string][]string `json:"security"`
}

type spec struct {
	Paths map[string]map[string]operation `json:"paths"`
}

// flatten turns a spec into "METHOD /path" -> operation.
func flatten(s spec) map[string]operation {
	out := map[string]operation{}
	for path, methods := range s.Paths {
		for method, op := range methods {
			out[strings.ToUpper(method)+" "+path] = op
		}
	}
	return out
}

func sortedKeys(m map[string]operation) []string {
	keys := []string{}
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

func diff(oldDoc, newDoc string) {
	var a, b spec
	if json.Unmarshal([]byte(oldDoc), &a) != nil || json.Unmarshal([]byte(newDoc), &b) != nil {
		fmt.Println("broken spec")
		return
	}
	before, after := flatten(a), flatten(b)
	for _, k := range sortedKeys(after) {
		op := after[k]
		old, found := before[k]
		if !found {
			note := ""
			if len(op.Security) == 0 {
				note += " (no auth!)"
			}
			if strings.Contains(k, "{") {
				note += " (ID in path: test for BOLA)"
			}
			fmt.Println("added", k+note)
		} else if len(old.Security) > 0 && len(op.Security) == 0 {
			fmt.Println("lost auth:", k)
		}
	}
	for _, k := range sortedKeys(before) {
		if _, found := after[k]; !found {
			fmt.Println("removed", k)
		}
	}
}

func main() {
	v1 := `{"paths": {
		"/notes": {"get": {"security": [{"bearer": []}]}},
		"/notes/{id}": {
			"get": {"security": [{"bearer": []}]},
			"delete": {"security": [{"bearer": []}]}
		},
		"/health": {"get": {}},
		"/old-login": {"post": {}}
	}}`
	v2 := `{"paths": {
		"/notes": {"get": {"security": [{"bearer": []}]}},
		"/notes/{id}": {
			"get": {"security": [{"bearer": []}]},
			"delete": {}
		},
		"/health": {"get": {}},
		"/users/{id}": {"get": {"security": [{"bearer": []}]}},
		"/admin/export": {"post": {}}
	}}`
	diff(v1, v2)
}
```

# Expected

```text
lost auth: DELETE /notes/{id}
added GET /users/{id} (ID in path: test for BOLA)
added POST /admin/export (no auth!)
removed POST /old-login
```
