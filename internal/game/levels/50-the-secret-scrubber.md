---
id: 50
title: The Secret Scrubber
concept: Keeping keys out of prompts
---

# Story

Workshop gophers paste their code into chats with Bolt, and sometimes their API keys and e-mail addresses come along too. Prompts are often saved in logs, and a tricked bot could repeat them. Gofi builds a scrubber that removes them before a message ever reaches Bolt, and counts what it caught.

# Lesson

An **API key** is a password for a program. Many look like `sk-` followed by letters and numbers.

- Never send keys to an AI model: prompts may be stored, logged or leaked back out.
- A **scrubber** (or redactor) replaces secrets with a safe marker like `[REDACTED]` before the text leaves.
- E-mail addresses are personal data, so they get a marker too, like `[EMAIL]`.
- `strings.Fields` splits text into words, and `strings.Join` glues them back.
- A function can return two values, like the scrubbed text and how many secrets it removed.

```go
fmt.Println(strings.HasPrefix("sk-abc123", "sk-")) // true
```

Real scrubbers use patterns (`regexp`) for many kinds of secrets, like emails and card numbers.

# Task

In the loop inside `scrub`:

1. Check whether the word `w` starts with `"sk-"`.
2. If it does, set `words[i]` to `"[REDACTED]"` and add one to `n`.
3. Otherwise, if `w` contains `"@"`, set `words[i]` to `"[EMAIL]"` and add one to `n`.

Then in `main`:

4. Add each prompt's count to `total`, and print `Secrets removed:` and the total after the loop.

# Hint

```go
for i, w := range words {
	if strings.HasPrefix(w, "sk-") {
		words[i] = "[REDACTED]"
		n++
	} else if strings.Contains(w, "@") {
		words[i] = "[EMAIL]"
		n++
	}
}
```

```go
clean, n := scrub(p)
fmt.Println("Sent:", clean)
total += n
// after the loop
fmt.Println("Secrets removed:", total)
```

# Starter

```go
package main

import (
	"fmt"
	"strings"
)

// scrub replaces every word that looks like an API key or an e-mail address,
// and says how many it replaced.
func scrub(text string) (string, int) {
	words := strings.Fields(text)
	n := 0
	for i, w := range words {
		// Step 1: check if w starts with "sk-"
		// Step 2: if so, replace words[i] with "[REDACTED]" and count it
		// Step 3: else if w contains "@", replace it with "[EMAIL]" and count it
		_, _ = i, w
	}
	return strings.Join(words, " "), n
}

func main() {
	prompts := []string{
		"My key sk-gq7f3a9c1e fails, please fix my code",
		"How do I sort a slice in Go?",
		"Compare sk-test123 with sk-live999 for me",
		"Mail me at gofi@lab.test about sk-old111",
	}
	total := 0
	for _, p := range prompts {
		clean, n := scrub(p)
		fmt.Println("Sent:", clean)
		// Step 4: add n to total
		_ = n
	}
	_ = total // you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"strings"
)

// scrub replaces every word that looks like an API key or an e-mail address,
// and says how many it replaced.
func scrub(text string) (string, int) {
	words := strings.Fields(text)
	n := 0
	for i, w := range words {
		if strings.HasPrefix(w, "sk-") {
			words[i] = "[REDACTED]"
			n++
		} else if strings.Contains(w, "@") {
			words[i] = "[EMAIL]"
			n++
		}
	}
	return strings.Join(words, " "), n
}

func main() {
	prompts := []string{
		"My key sk-gq7f3a9c1e fails, please fix my code",
		"How do I sort a slice in Go?",
		"Compare sk-test123 with sk-live999 for me",
		"Mail me at gofi@lab.test about sk-old111",
	}
	total := 0
	for _, p := range prompts {
		clean, n := scrub(p)
		fmt.Println("Sent:", clean)
		total += n
	}
	fmt.Println("Secrets removed:", total)
}
```

# Expected

```text
Sent: My key [REDACTED] fails, please fix my code
Sent: How do I sort a slice in Go?
Sent: Compare [REDACTED] with [REDACTED] for me
Sent: Mail me at [EMAIL] about [REDACTED]
Secrets removed: 5
```
