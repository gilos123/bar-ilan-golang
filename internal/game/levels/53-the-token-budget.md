---
id: 53
title: The Token Budget
concept: Detector: AI cost abuse
---

# Story

Last job in the Robot Workshop: every answer from Bolt costs power, counted in tokens. One visitor is sending giant prompts again and again to drain the workshop's power. Gofi adds a budget, an alarm and a power report. Then the workshop is safe!

# Lesson

AI models read and write text in small pieces called **tokens** (about a word each). Every token costs money and time.

- An attacker can send huge or endless prompts to run up the bill or slow the service for everyone. This is **unbounded consumption**.
- Defenders give each user a token budget and raise an alert when someone goes over.
- It is the same counting trick as the Night Watch: a map from user to total.
- Logs can hold broken lines. Skip them with a note instead of crashing or counting nonsense.

```go
used := map[string]int{}
used["ann"] += 120
used["ann"] += 80
fmt.Println(used["ann"]) // 200
```

# Task

Fill in the loop over the usage log:

1. Split each line with `strings.Fields`: the first field is the user, the second the tokens.
2. Turn the tokens into a number with `strconv.Atoi`. If that fails, print `bad line:` and the line, and `continue`.
3. Add the tokens to `used[user]`, and add one to `calls[user]`.
4. Add the tokens to `total` too.

The report and the total are printed for you.

# Hint

```go
f := strings.Fields(line)
user := f[0]
n, err := strconv.Atoi(f[1])
if err != nil {
	fmt.Println("bad line:", line)
	continue
}
used[user] += n
calls[user]++
total += n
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
	"bea lots",
	"max 950",
	"bea 300",
	"max 990",
}

func main() {
	used := map[string]int{}
	calls := map[string]int{}
	total := 0
	for _, line := range usageLog {
		// Step 1: split the line into user and tokens
		// Step 2: convert the tokens, skip a broken line with a note
		// Step 3: add them to used[user] and count the call
		// Step 4: add them to total
		_ = line
	}

	var users []string
	for u := range used {
		users = append(users, u)
	}
	sort.Strings(users)
	for _, u := range users {
		if used[u] > budget {
			fmt.Println("ALERT:", u, "used", used[u], "tokens in", calls[u], "calls")
		} else {
			fmt.Println("ok:", u, "used", used[u], "tokens in", calls[u], "calls")
		}
	}
	fmt.Println("Total tokens:", total)
	_ = strconv.Atoi   // you can delete this line
	_ = strings.Fields // and this one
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
	"bea lots",
	"max 950",
	"bea 300",
	"max 990",
}

func main() {
	used := map[string]int{}
	calls := map[string]int{}
	total := 0
	for _, line := range usageLog {
		f := strings.Fields(line)
		user := f[0]
		n, err := strconv.Atoi(f[1])
		if err != nil {
			fmt.Println("bad line:", line)
			continue
		}
		used[user] += n
		calls[user]++
		total += n
	}

	var users []string
	for u := range used {
		users = append(users, u)
	}
	sort.Strings(users)
	for _, u := range users {
		if used[u] > budget {
			fmt.Println("ALERT:", u, "used", used[u], "tokens in", calls[u], "calls")
		} else {
			fmt.Println("ok:", u, "used", used[u], "tokens in", calls[u], "calls")
		}
	}
	fmt.Println("Total tokens:", total)
}
```

# Expected

```text
bad line: bea lots
ok: ann used 200 tokens in 2 calls
ok: bea used 300 tokens in 1 calls
ALERT: max used 2840 tokens in 3 calls
Total tokens: 3340
```
