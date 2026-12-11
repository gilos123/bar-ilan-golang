---
id: 70
title: The Role Matrix
concept: A BOLA and BFLA test matrix with function values
---

# Story

The lab API has notes that belong to users, and admin pages for Ada only. Gofi suspects two classic access control bugs, so it builds a test matrix: every user tries every request, and the answer is compared with what the rules say it should be. Then Gofi fixes the API and runs the same matrix again.

# Lesson

The two most common API bugs, from the OWASP API Top 10:

- BOLA (Broken Object Level Authorization): Alice can read Bob's note just by changing the ID.
- BFLA (Broken Function Level Authorization): a normal user can call an admin function.

A test matrix is a loop over users and requests. The API is passed in as a value, so the same tests can run against two versions:

```go
type handler func(user, method, path string) int

func run(api handler) {
	fmt.Println(api("alice", "GET", "/notes/2"))
}
```

Status codes: `200` means OK, `401` means "log in first", `403` means "you may not do that".

# Task

1. In `expect`, an `/admin/` path gives `200` for an admin and `403` for anyone else.
2. For a note, take the ID after `"/notes/"`. Give `200` if the user owns that note or is an admin, else `403`.
3. In `matrix`, loop over every user and every request. Call `expect` and `api` with the user, method and path, and add one to `tests`.
4. When the two answers differ, add one to `bugs` and print a line like `"  BUG alice GET /notes/2: want 403, got 200"`.
5. Fix `fixedAPI`: admin paths need the `admin` role (`403` otherwise), and every note request, `GET` too, needs the owner or an admin.

# Hint

```go
// Steps 1-2, in expect (and the same rules fix fixedAPI in step 5):
if strings.HasPrefix(path, "/admin/") {
	if role[user] == "admin" {
		return 200
	}
	return 403
}
id := strings.TrimPrefix(path, "/notes/")
if noteOwner[id] == user || role[user] == "admin" {
	return 200
}
return 403

// Steps 3-4, in matrix:
for _, u := range users {
	for _, r := range requests {
		want := expect(u, r[0], r[1])
		got := api(u, r[0], r[1])
		tests++
		if got != want {
			bugs++
			fmt.Printf("  BUG %s %s %s: want %d, got %d\n", u, r[0], r[1], want, got)
		}
	}
}
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

var role = map[string]string{"alice": "user", "bob": "user", "ada": "admin"}
var noteOwner = map[string]string{"1": "alice", "2": "bob"}

type handler func(user, method, path string) int

// buggyAPI is the lab API as it is today. It has two planted bugs.
func buggyAPI(user, method, path string) int {
	if strings.HasPrefix(path, "/admin/") {
		if role[user] == "" { // only checks that someone is logged in
			return 401
		}
		return 200
	}
	id := strings.TrimPrefix(path, "/notes/")
	if method == "GET" {
		return 200 // never checks the owner
	}
	if noteOwner[id] == user {
		return 200
	}
	return 403
}

// fixedAPI is the same API with both bugs fixed.
func fixedAPI(user, method, path string) int {
	// Step 5: fix both bugs (this is still a copy of buggyAPI)
	if strings.HasPrefix(path, "/admin/") {
		if role[user] == "" { // only checks that someone is logged in
			return 401
		}
		return 200
	}
	id := strings.TrimPrefix(path, "/notes/")
	if method == "GET" {
		return 200
	}
	if noteOwner[id] == user {
		return 200
	}
	return 403
}

// expect is the access policy: what the API should answer.
func expect(user, method, path string) int {
	// Step 1: admin paths are for admins only
	// Step 2: notes are for their owner and admins
	return 200
}

func matrix(name string, api handler) {
	users := []string{"alice", "bob", "ada"}
	requests := [][2]string{
		{"GET", "/notes/1"},
		{"PUT", "/notes/1"},
		{"GET", "/notes/2"},
		{"DELETE", "/admin/users/2"},
	}
	tests, bugs := 0, 0
	// Step 3: try every request as every user
	// Step 4: print each answer that differs and count it
	_, _ = users, requests // you can delete this line
	fmt.Printf("%s: %d tests, %d bugs\n", name, tests, bugs)
}

func main() {
	matrix("buggy API", buggyAPI)
	matrix("fixed API", fixedAPI)
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

var role = map[string]string{"alice": "user", "bob": "user", "ada": "admin"}
var noteOwner = map[string]string{"1": "alice", "2": "bob"}

type handler func(user, method, path string) int

// buggyAPI is the lab API as it is today. It has two planted bugs.
func buggyAPI(user, method, path string) int {
	if strings.HasPrefix(path, "/admin/") {
		if role[user] == "" { // only checks that someone is logged in
			return 401
		}
		return 200
	}
	id := strings.TrimPrefix(path, "/notes/")
	if method == "GET" {
		return 200 // never checks the owner
	}
	if noteOwner[id] == user {
		return 200
	}
	return 403
}

// fixedAPI is the same API with both bugs fixed.
func fixedAPI(user, method, path string) int {
	if strings.HasPrefix(path, "/admin/") {
		if role[user] != "admin" {
			return 403
		}
		return 200
	}
	id := strings.TrimPrefix(path, "/notes/")
	if noteOwner[id] == user || role[user] == "admin" {
		return 200
	}
	return 403
}

// expect is the access policy: what the API should answer.
func expect(user, method, path string) int {
	if strings.HasPrefix(path, "/admin/") {
		if role[user] == "admin" {
			return 200
		}
		return 403
	}
	id := strings.TrimPrefix(path, "/notes/")
	if noteOwner[id] == user || role[user] == "admin" {
		return 200
	}
	return 403
}

func matrix(name string, api handler) {
	users := []string{"alice", "bob", "ada"}
	requests := [][2]string{
		{"GET", "/notes/1"},
		{"PUT", "/notes/1"},
		{"GET", "/notes/2"},
		{"DELETE", "/admin/users/2"},
	}
	tests, bugs := 0, 0
	for _, u := range users {
		for _, r := range requests {
			want := expect(u, r[0], r[1])
			got := api(u, r[0], r[1])
			tests++
			if got != want {
				bugs++
				fmt.Printf("  BUG %s %s %s: want %d, got %d\n", u, r[0], r[1], want, got)
			}
		}
	}
	fmt.Printf("%s: %d tests, %d bugs\n", name, tests, bugs)
}

func main() {
	matrix("buggy API", buggyAPI)
	matrix("fixed API", fixedAPI)
}
```

# Expected

```text
  BUG alice GET /notes/2: want 403, got 200
  BUG alice DELETE /admin/users/2: want 403, got 200
  BUG bob GET /notes/1: want 403, got 200
  BUG bob DELETE /admin/users/2: want 403, got 200
  BUG ada PUT /notes/1: want 200, got 403
buggy API: 12 tests, 5 bugs
fixed API: 12 tests, 0 bugs
```
