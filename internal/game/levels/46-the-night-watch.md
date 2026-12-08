---
id: 46
title: The Night Watch
concept: Detecting brute-force logins
---

# Story

Last test of the Gopher Guard: read the night's login log and raise the alarm for anyone guessing passwords again and again. Then Gofi becomes a full guard!

# Lesson

Guessing many passwords one after another is called brute force.

Defenders spot it in the login log:

- Count failed logins per address in a map.
- Alert when one address fails 3 times or more.
- Real tools also look at time windows, like 5 failures in 10 minutes.

```go
f := strings.Fields("09:00 FAIL bob 10.0.0.4")
fmt.Println(f[1], f[3]) // FAIL 10.0.0.4
```

# Task

Fill in the loop:

1. Split each line with `strings.Fields`.
2. When the second field is `FAIL`, add 1 to `fails` for the address (the fourth field).

# Hint

```go
f := strings.Fields(line)
if f[1] == "FAIL" {
	fails[f[3]]++
}
```

# Starter

```go
package main

import (
	"fmt"
	"sort"
	"strings"
)

var authLog = []string{
	"09:00 FAIL bob 10.0.0.4",
	"09:01 OK alice 10.0.0.3",
	"09:02 FAIL root 10.0.0.66",
	"09:02 FAIL admin 10.0.0.66",
	"09:03 FAIL bob 10.0.0.4",
	"09:03 FAIL guest 10.0.0.66",
	"09:04 OK bob 10.0.0.4",
	"09:04 FAIL test 10.0.0.66",
}

func main() {
	fails := map[string]int{}
	for _, line := range authLog {
		// Step 1: split the line into fields
		// Step 2: count FAIL lines per address
		_ = line
	}

	var ips []string
	for ip := range fails {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	for _, ip := range ips {
		if fails[ip] >= 3 {
			fmt.Println("ALERT:", ip, "failed", fails[ip], "logins")
		}
	}
	fmt.Println("Checked", len(authLog), "log lines")
}
```

# Solution

```go
package main

import (
	"fmt"
	"sort"
	"strings"
)

var authLog = []string{
	"09:00 FAIL bob 10.0.0.4",
	"09:01 OK alice 10.0.0.3",
	"09:02 FAIL root 10.0.0.66",
	"09:02 FAIL admin 10.0.0.66",
	"09:03 FAIL bob 10.0.0.4",
	"09:03 FAIL guest 10.0.0.66",
	"09:04 OK bob 10.0.0.4",
	"09:04 FAIL test 10.0.0.66",
}

func main() {
	fails := map[string]int{}
	for _, line := range authLog {
		f := strings.Fields(line)
		if f[1] == "FAIL" {
			fails[f[3]]++
		}
	}

	var ips []string
	for ip := range fails {
		ips = append(ips, ip)
	}
	sort.Strings(ips)
	for _, ip := range ips {
		if fails[ip] >= 3 {
			fmt.Println("ALERT:", ip, "failed", fails[ip], "logins")
		}
	}
	fmt.Println("Checked", len(authLog), "log lines")
}
```

# Expected

```text
ALERT: 10.0.0.66 failed 4 logins
Checked 8 log lines
```
