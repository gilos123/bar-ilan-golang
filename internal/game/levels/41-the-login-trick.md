---
id: 41
title: The Login Trick
concept: SQL injection
---

# Story

The Citadel's practice login has a famous bug. Gofi's mission: log in as admin without knowing the password, then see how the guards block it next door.

# Lesson

Many apps ask a database questions in SQL, for example:

```sql
SELECT * FROM users WHERE name='mira'
```

If the app glues the typed name straight into that text, a name can change the query itself. That is SQL injection.

- A `'` closes the text early.
- `--` starts a comment, so SQL ignores the rest, including the password check.
- The fix in real code is placeholders, like `WHERE name = ?`, which never mix data with the query.

# Task

1. Change only the name you pass to `login`, so the query logs in as `admin`.

Keep the password `"guess"`.

# Hint

Close the name with a quote, then comment out the rest:

```go
login("admin' --", "guess")
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

type user struct {
	name, pw string
}

// users is the practice table in Gofi's lab, filled with made-up data.
var users = []user{
	{"admin", "Xk9#pQ2zLw"},
	{"mira", "t4ngerine-77"},
	{"oren", "Sn0wfall!Bay"},
}

// login builds the query by gluing text together. That is the bug!
func login(name, pw string) {
	q := "SELECT * FROM users WHERE name='" + name + "' AND pw='" + pw + "'"
	fmt.Println("Query:", q)

	// Like real SQL, the toy database ignores everything after --.
	if i := strings.Index(q, "--"); i >= 0 {
		q = q[:i]
	}
	for _, u := range users {
		ok := strings.Contains(q, "name='"+u.name+"'")
		if strings.Contains(q, "pw=") {
			ok = ok && strings.Contains(q, "pw='"+u.pw+"'")
		}
		if ok {
			fmt.Println("Logged in as", u.name)
			return
		}
	}
	fmt.Println("Login failed")
}

func main() {
	// Step 1: change only the name, so you log in as admin
	login("admin", "guess")
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

type user struct {
	name, pw string
}

// users is the practice table in Gofi's lab, filled with made-up data.
var users = []user{
	{"admin", "Xk9#pQ2zLw"},
	{"mira", "t4ngerine-77"},
	{"oren", "Sn0wfall!Bay"},
}

// login builds the query by gluing text together. That is the bug!
func login(name, pw string) {
	q := "SELECT * FROM users WHERE name='" + name + "' AND pw='" + pw + "'"
	fmt.Println("Query:", q)

	// Like real SQL, the toy database ignores everything after --.
	if i := strings.Index(q, "--"); i >= 0 {
		q = q[:i]
	}
	for _, u := range users {
		ok := strings.Contains(q, "name='"+u.name+"'")
		if strings.Contains(q, "pw=") {
			ok = ok && strings.Contains(q, "pw='"+u.pw+"'")
		}
		if ok {
			fmt.Println("Logged in as", u.name)
			return
		}
	}
	fmt.Println("Login failed")
}

func main() {
	login("admin' --", "guess")
}
```

# Expected

```text
Query: SELECT * FROM users WHERE name='admin' --' AND pw='guess'
Logged in as admin
```
