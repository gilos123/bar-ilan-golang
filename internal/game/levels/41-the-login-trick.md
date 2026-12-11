---
id: 41
title: The Login Trick
concept: SQL injection
---

# Story

The Citadel's practice login has a famous bug. Gofi's mission: log in as admin without knowing the password, then build the safe login the guards use next door, and check that it stops the trick but still lets real users in.

# Lesson

Many apps ask a database questions in SQL, for example:

```sql
SELECT * FROM users WHERE name='mira'
```

If the app glues the typed name straight into that text, a name can change the query itself. That is SQL injection.

- A `'` closes the text early.
- `--` starts a comment, so SQL ignores the rest, including the password check.
- The fix in real code is placeholders, like `WHERE name = ?`, which never mix data with the query.
- A placeholder means the database compares the name as plain data, exactly like `u.name == name` in Go.

# Task

1. Change only the name you pass to `login`, so the query logs in as `admin`. Keep the password `"guess"`.
2. Finish `safeLogin`: loop over `users`, and print `Safe login as` and the name only when both `name` and `pw` are exactly equal. Otherwise print `Safe login failed`.
3. In `main`, call `safeLogin` with the same trick name and `"guess"`.
4. Then call `safeLogin("mira", "t4ngerine-77")`, so you can see real users still get in.

# Hint

The trick name ends the text with `'` and comments out the rest with `--`:

```go
login("admin' --", "guess")
```

```go
func safeLogin(name, pw string) {
	for _, u := range users {
		if u.name == name && u.pw == pw {
			fmt.Println("Safe login as", u.name)
			return
		}
	}
	fmt.Println("Safe login failed")
}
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

// safeLogin compares the data as data, like a query with placeholders.
func safeLogin(name, pw string) {
	// Step 2: log in only when a user's name and pw are exactly equal to name and pw
	fmt.Println("Safe login failed")
}

func main() {
	// Step 1: change only the name, so you log in as admin
	login("admin", "guess")
	// Step 3: try the same trick name with safeLogin
	// Step 4: try safeLogin with mira's real password, t4ngerine-77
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

// safeLogin compares the data as data, like a query with placeholders.
func safeLogin(name, pw string) {
	for _, u := range users {
		if u.name == name && u.pw == pw {
			fmt.Println("Safe login as", u.name)
			return
		}
	}
	fmt.Println("Safe login failed")
}

func main() {
	login("admin' --", "guess")
	safeLogin("admin' --", "guess")
	safeLogin("mira", "t4ngerine-77")
}
```

# Expected

```text
Query: SELECT * FROM users WHERE name='admin' --' AND pw='guess'
Logged in as admin
Safe login failed
Safe login as mira
```
