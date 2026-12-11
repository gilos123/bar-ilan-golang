---
id: 46
title: The Night Watch
concept: Detecting brute-force logins
---

# Story

Last test of the Gopher Guard: read the night's login log and raise the alarm for anyone guessing passwords again and again, and for a guess that finally worked. Then Gofi becomes a full guard!

# Lesson

Guessing many passwords one after another is called brute force.

Defenders spot it in the login log:

- Count failed logins per address in a map.
- Alert when one address fails 3 times or more.
- List which user names the address tried: many different names is a sign of guessing.
- A success right after several failures from the same address deserves a closer look: the guess may have worked.
- Real tools also look at time windows, like 5 failures in 10 minutes.

```go
f := strings.Fields("09:00 FAIL bob 10.0.0.4")
fmt.Println(f[1], f[3]) // FAIL 10.0.0.4
```

# Task

Fill in the loop:

1. Split each line with `strings.Fields`.
2. When the second field is `FAIL`, add 1 to `fails` for the address (the fourth field), and add one to `total`.
3. Also remember the user name (the third field) in `tried[ip]`, a map of maps like in level 38.
4. When the second field is `OK` and that address already failed 2 times or more, print `WATCH: <user> logged in from <ip> after <n> failures`.

For each alert:

5. Sort the names in `tried[ip]` and print them after `  users tried:`, joined with `, `.

# Hint

```go
f := strings.Fields(line)
user, ip := f[2], f[3]
if f[1] == "FAIL" {
	fails[ip]++
	total++
	if tried[ip] == nil {
		tried[ip] = map[string]bool{}
	}
	tried[ip][user] = true
} else if fails[ip] >= 2 {
	fmt.Println("WATCH:", user, "logged in from", ip, "after", fails[ip], "failures")
}
```

```go
var names []string
for n := range tried[ip] {
	names = append(names, n)
}
sort.Strings(names)
fmt.Println("  users tried:", strings.Join(names, ", "))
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
	tried := map[string]map[string]bool{}
	total := 0
	for _, line := range authLog {
		// Step 1: split the line into fields
		// Step 2: count FAIL lines per address and in total
		// Step 3: remember the user names each address tried
		// Step 4: watch for a success after 2+ failures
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
			// Step 5: print the sorted user names it tried
		}
	}
	fmt.Println("Checked", len(authLog), "log lines,", total, "failures")
	_ = tried // you can delete this line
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
	tried := map[string]map[string]bool{}
	total := 0
	for _, line := range authLog {
		f := strings.Fields(line)
		user, ip := f[2], f[3]
		if f[1] == "FAIL" {
			fails[ip]++
			total++
			if tried[ip] == nil {
				tried[ip] = map[string]bool{}
			}
			tried[ip][user] = true
		} else if fails[ip] >= 2 {
			fmt.Println("WATCH:", user, "logged in from", ip, "after", fails[ip], "failures")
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
			var names []string
			for n := range tried[ip] {
				names = append(names, n)
			}
			sort.Strings(names)
			fmt.Println("  users tried:", strings.Join(names, ", "))
		}
	}
	fmt.Println("Checked", len(authLog), "log lines,", total, "failures")
}
```

# Expected

```text
WATCH: bob logged in from 10.0.0.4 after 2 failures
ALERT: 10.0.0.66 failed 4 logins
  users tried: admin, guest, root, test
Checked 8 log lines, 6 failures
```
