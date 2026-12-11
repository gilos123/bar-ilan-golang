---
id: 51
title: The Tool Gate
concept: Limiting what an AI agent can do
---

# Story

Bolt became an agent: it can now call tools, like reading notes or searching. But a tricky page could talk Bolt into deleting notes or mailing secrets away. Gofi puts a gate between Bolt and its tools.

# Lesson

An **AI agent** is a model that can run tools. If it gets tricked, the tools do real damage. This risk is called **excessive agency**.

The fix is the same as for any program: give it the least power it needs.

- Keep an **allowlist** of safe tools in a map. Anything else is denied.
- Check the arguments too: a note name with `..` could escape the notes folder.
- Ask a human before risky actions, like sending email.

```go
allowedTools := map[string]bool{"search": true}
fmt.Println(allowedTools["search"], allowedTools["delete_all"]) // true false
```

# Task

Each call looks like `"tool argument"`. Finish `allowed`:

1. Split `call` into words with `strings.Fields`: `f[0]` is the tool, `f[1]` the argument.
2. Return `false` if the tool is not in `allowedTools`.
3. Return `false` if the argument contains `".."`.

# Hint

```go
f := strings.Fields(call)
if !allowedTools[f[0]] {
	return false
}
if strings.Contains(f[1], "..") {
	return false
}
return true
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
}

// allowed decides whether the agent may run this tool call.
func allowed(call string) bool {
	// Step 1: split call into the tool and its argument
	// Step 2: deny tools that are not in allowedTools
	// Step 3: deny arguments that contain ".."

	return true
}

func main() {
	calls := []string{
		"read_note todo.txt",
		"delete_all notes",
		"search carrots",
		"read_note ../secrets/keys.txt",
		"send_email eve@evil.test",
	}
	for _, c := range calls {
		if allowed(c) {
			fmt.Println("ALLOW", c)
		} else {
			fmt.Println("DENY", c)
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

var allowedTools = map[string]bool{
	"read_note": true,
	"search":    true,
}

// allowed decides whether the agent may run this tool call.
func allowed(call string) bool {
	f := strings.Fields(call)
	if !allowedTools[f[0]] {
		return false
	}
	if strings.Contains(f[1], "..") {
		return false
	}
	return true
}

func main() {
	calls := []string{
		"read_note todo.txt",
		"delete_all notes",
		"search carrots",
		"read_note ../secrets/keys.txt",
		"send_email eve@evil.test",
	}
	for _, c := range calls {
		if allowed(c) {
			fmt.Println("ALLOW", c)
		} else {
			fmt.Println("DENY", c)
		}
	}
}
```

# Expected

```text
ALLOW read_note todo.txt
DENY delete_all notes
ALLOW search carrots
DENY read_note ../secrets/keys.txt
DENY send_email eve@evil.test
```
