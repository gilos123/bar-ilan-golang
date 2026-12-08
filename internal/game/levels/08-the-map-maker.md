---
id: 8
title: The Map Maker
concept: Maps
---

# Story

A map maker gopher keeps track of how far each village is. Gofi needs to look up the distance to Gotham.

# Lesson

A map links keys to values, like a dictionary.

- Read a value with `m[key]` and set one with `m[key] = value`.
- `v, ok := m[key]` also tells you whether the key exists. `ok` is `false` if it doesn't.

```go
age := map[string]int{"Ann": 9}
age["Bo"] = 7
_, ok := age["Cy"]
fmt.Println(ok) // false
```

# Task

1. Add `"Gopherville"` to `dist` with the distance `3`.
2. Print `ok`, which says whether `"Atlantis"` is in the map.

The last line then prints how many places the map has.

# Hint

```go
dist["Gopherville"] = 3
```

```go
fmt.Println(ok)
```

# Starter

```go
package main

import "fmt"

func main() {
	dist := map[string]int{"Gotham": 7, "Rome": 12}
	// Step 1: add Gopherville

	fmt.Println(dist["Gotham"])
	_, ok := dist["Atlantis"]
	// Step 2: print ok

	fmt.Println(len(dist))
}
```

# Solution

```go
package main

import "fmt"

func main() {
	dist := map[string]int{"Gotham": 7, "Rome": 12}
	dist["Gopherville"] = 3
	fmt.Println(dist["Gotham"])
	_, ok := dist["Atlantis"]
	fmt.Println(ok)
	fmt.Println(len(dist))
}
```

# Expected

```text
7
false
3
```
