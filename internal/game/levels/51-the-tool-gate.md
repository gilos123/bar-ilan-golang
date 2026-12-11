---
id: 51
title: The Tool Gate
concept: Limiting what an AI agent can do
---

# Story

Bolt became an agent: it can now call tools, like reading notes, searching or sending a note. But a tricky page could talk Bolt into deleting notes or mailing secrets away. Gofi puts a gate between Bolt and its tools, with a human check for the risky ones.

# Lesson

An **AI agent** is a model that can run tools. If it gets tricked, the tools do real damage. This risk is called **excessive agency**.

The fix is the same as for any program: give it the least power it needs.

- Keep an **allowlist** of safe tools in a map. Anything else is denied.
- Check the arguments too: a note name with `..` or one that starts with `/` could escape the notes folder.
- Ask a human before risky actions, like sending email.

```go
allowedTools := map[string]bool{"search": true}
fmt.Println(allowedTools["search"], allowedTools["delete_all"]) // true false
```

# Task

Each call looks like `"tool argument"`. Finish `decide`, which returns `ALLOW`, `DENY` or `ASK`:

1. Split `call` into words with `strings.Fields`: `f[0]` is the tool, `f[1]` the argument.
2. Return `DENY` if the tool is not in `allowedTools`.
3. Return `DENY` if the argument contains `".."`.
4. Return `DENY` if the argument starts with `"/"`.
5. Return `ASK` if the tool is in `askFirst`, so a human must say yes.

Then in `main`:

6. Count the denied calls and print `Denied <n> of <total>` after the loop.

# Hint

```go
f := strings.Fields(call)
tool, arg := f[0], f[1]
if !allowedTools[tool] {
	return "DENY"
}
if strings.Contains(arg, "..") || strings.HasPrefix(arg, "/") {
	return "DENY"
}
if askFirst[tool] {
	return "ASK"
}
return "ALLOW"
```

```go
if d == "DENY" {
	denied++
}
// after the loop
fmt.Println("Denied", denied, "of", len(calls))
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

var allowedTools = map[string]bool{
	"read_note": true,
	"search":    true,
	"send_note": true,
}

// askFirst lists tools that need a human's yes before they run.
var askFirst = map[string]bool{
	"send_note": true,
}

// decide says whether the agent may run this tool call: ALLOW, DENY or ASK.
func decide(call string) string {
	// Step 1: split call into the tool and its argument
	// Step 2: deny tools that are not in allowedTools
	// Step 3: deny arguments that contain ".."
	// Step 4: deny arguments that start with "/"
	// Step 5: ask a human for tools in askFirst
	_ = strings.Fields // you can delete this line
	return "ALLOW"
}

func main() {
	calls := []string{
		"read_note todo.txt",
		"delete_all notes",
		"search carrots",
		"read_note ../secrets/keys.txt",
		"read_note /workshop/keys.txt",
		"send_email eve@evil.test",
		"send_note bolt@lab.test",
	}
	denied := 0
	for _, c := range calls {
		d := decide(c)
		fmt.Println(d, c)
		// Step 6: count the denied calls
	}
	_ = denied // you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

var allowedTools = map[string]bool{
	"read_note": true,
	"search":    true,
	"send_note": true,
}

// askFirst lists tools that need a human's yes before they run.
var askFirst = map[string]bool{
	"send_note": true,
}

// decide says whether the agent may run this tool call: ALLOW, DENY or ASK.
func decide(call string) string {
	f := strings.Fields(call)
	tool, arg := f[0], f[1]
	if !allowedTools[tool] {
		return "DENY"
	}
	if strings.Contains(arg, "..") {
		return "DENY"
	}
	if strings.HasPrefix(arg, "/") {
		return "DENY"
	}
	if askFirst[tool] {
		return "ASK"
	}
	return "ALLOW"
}

func main() {
	calls := []string{
		"read_note todo.txt",
		"delete_all notes",
		"search carrots",
		"read_note ../secrets/keys.txt",
		"read_note /workshop/keys.txt",
		"send_email eve@evil.test",
		"send_note bolt@lab.test",
	}
	denied := 0
	for _, c := range calls {
		d := decide(c)
		fmt.Println(d, c)
		if d == "DENY" {
			denied++
		}
	}
	fmt.Println("Denied", denied, "of", len(calls))
}
```

# Expected

```text
ALLOW read_note todo.txt
DENY delete_all notes
ALLOW search carrots
DENY read_note ../secrets/keys.txt
DENY read_note /workshop/keys.txt
DENY send_email eve@evil.test
ASK send_note bolt@lab.test
Denied 4 of 7
```
