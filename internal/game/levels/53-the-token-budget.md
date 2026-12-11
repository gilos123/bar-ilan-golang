---
id: 53
title: The Token Budget
concept: Detector: AI cost abuse
---

# Story

Last job in the Robot Workshop: every answer from Bolt costs power, counted in tokens. One visitor is sending giant prompts again and again to drain the workshop's power. Gofi adds a budget and an alarm. Then the workshop is safe!

# Lesson

AI models read and write text in small pieces called **tokens** (about a word each). Every token costs money and time.

- An attacker can send huge or endless prompts to run up the bill or slow the service for everyone. This is **unbounded consumption**.
- Defenders give each user a token budget and raise an alert when someone goes over.
- It is the same counting trick as the Night Watch: a map from user to total.

```go
used := map[string]int{}
used["ann"] += 120
used["ann"] += 80
fmt.Println(used["ann"]) // 200
```

# Task

Fill in the loop over the usage log:

1. Split each line with `strings.Fields`: the first field is the user, the second the tokens.
2. Turn the tokens into a number with `strconv.Atoi` and add it to `used[user]`.

# Hint

```go
f := strings.Fields(line)
n, _ := strconv.Atoi(f[1])
used[f[0]] += n
```

# Starter

```go
package main

import (
	"fmt"
	"sort"
	"strconv"
	"strings"
)

const budget = 1000

var usageLog = []string{
	"ann 120",
	"max 900",
	"ann 80",
	"max 950",
	"bea 300",
	"max 990",
}

func main() {
	used := map[string]int{}
	for _, line := range usageLog {
		// Step 1: split the line into user and tokens
		// Step 2: convert the tokens and add them to used[user]
		_ = line
	}

	var users []string
	for u := range used {
		users = append(users, u)
	}
	sort.Strings(users)
	for _, u := range users {
		if used[u] > budget {
			fmt.Println("ALERT:", u, "used", used[u], "tokens")
		} else {
			fmt.Println("ok:", u, "used", used[u], "tokens")
		}
	}
}
```

# Solution

```go
package main

import (
	"fmt"
	"sort"
	"strconv"
	"strings"
)

const budget = 1000

var usageLog = []string{
	"ann 120",
	"max 900",
	"ann 80",
	"max 950",
	"bea 300",
	"max 990",
}

func main() {
	used := map[string]int{}
	for _, line := range usageLog {
		f := strings.Fields(line)
		n, _ := strconv.Atoi(f[1])
		used[f[0]] += n
	}

	var users []string
	for u := range used {
		users = append(users, u)
	}
	sort.Strings(users)
	for _, u := range users {
		if used[u] > budget {
			fmt.Println("ALERT:", u, "used", used[u], "tokens")
		} else {
			fmt.Println("ok:", u, "used", used[u], "tokens")
		}
	}
}
```

# Expected

```text
ok: ann used 200 tokens
ok: bea used 300 tokens
ALERT: max used 2840 tokens
```
