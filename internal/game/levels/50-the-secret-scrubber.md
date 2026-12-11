---
id: 50
title: The Secret Scrubber
concept: Keeping keys out of prompts
---

# Story

Workshop gophers paste their code into chats with Bolt, and sometimes their API keys come along too. Prompts are often saved in logs, and a tricked bot could repeat them. Gofi builds a scrubber that removes keys before a message ever reaches Bolt.

# Lesson

An **API key** is a password for a program. Many look like `sk-` followed by letters and numbers.

- Never send keys to an AI model: prompts may be stored, logged or leaked back out.
- A **scrubber** (or redactor) replaces secrets with a safe marker like `[REDACTED]` before the text leaves.
- `strings.Fields` splits text into words, and `strings.Join` glues them back.

```go
fmt.Println(strings.HasPrefix("sk-abc123", "sk-")) // true
```

Real scrubbers use patterns (`regexp`) for many kinds of secrets, like emails and card numbers.

# Task

In the loop inside `scrub`:

1. Check whether the word `w` starts with `"sk-"`.
2. If it does, set `words[i]` to `"[REDACTED]"`.

# Hint

```go
if strings.HasPrefix(w, "sk-") {
	words[i] = "[REDACTED]"
}
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

// scrub replaces every word that looks like an API key.
func scrub(text string) string {
	words := strings.Fields(text)
	for i, w := range words {
		// Step 1: check if w starts with "sk-"
		// Step 2: if so, replace words[i] with "[REDACTED]"
		_, _ = i, w
	}
	return strings.Join(words, " ")
}

func main() {
	prompts := []string{
		"My key sk-gq7f3a9c1e fails, please fix my code",
		"How do I sort a slice in Go?",
		"Compare sk-test123 with sk-live999 for me",
	}
	for _, p := range prompts {
		fmt.Println("Sent:", scrub(p))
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

// scrub replaces every word that looks like an API key.
func scrub(text string) string {
	words := strings.Fields(text)
	for i, w := range words {
		if strings.HasPrefix(w, "sk-") {
			words[i] = "[REDACTED]"
		}
	}
	return strings.Join(words, " ")
}

func main() {
	prompts := []string{
		"My key sk-gq7f3a9c1e fails, please fix my code",
		"How do I sort a slice in Go?",
		"Compare sk-test123 with sk-live999 for me",
	}
	for _, p := range prompts {
		fmt.Println("Sent:", scrub(p))
	}
}
```

# Expected

```text
Sent: My key [REDACTED] fails, please fix my code
Sent: How do I sort a slice in Go?
Sent: Compare [REDACTED] with [REDACTED] for me
```
