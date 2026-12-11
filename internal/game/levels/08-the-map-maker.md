---
id: 8
title: The Map Maker
concept: Maps
---

# Story

A map maker gopher keeps track of how far each village is. Gofi needs to look up the distance to Gotham, add a new village, and cross out a road that was washed away.

# Lesson

A map links keys to values, like a dictionary.

- Read a value with `m[key]` and set one with `m[key] = value`.
- `v, ok := m[key]` also tells you whether the key exists. `ok` is `false` if it doesn't.
- `delete(m, key)` removes a key.

```go
age := map[string]int{"Ann": 9}
age["Bo"] = 7
delete(age, "Ann")
_, ok := age["Cy"]
fmt.Println(ok) // false
```

# Task

1. Add `"Gopherville"` to `dist` with the distance `3`.
2. Print `ok`, which says whether `"Atlantis"` is in the map.
3. The road to Rome is washed away: remove `"Rome"` with `delete`.
4. Read `"Gopherville"` with `d, found := dist["Gopherville"]`. If `found`, print `Gopherville is 3 km away` using `d`.

The last line then prints how many places the map has.

# Hint

```go
dist["Gopherville"] = 3
fmt.Println(ok)
delete(dist, "Rome")
d, found := dist["Gopherville"]
if found {
	fmt.Println("Gopherville is", d, "km away")
}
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

	// Step 3: delete Rome

	// Step 4: look up Gopherville with comma-ok and print its distance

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
	delete(dist, "Rome")
	d, found := dist["Gopherville"]
	if found {
		fmt.Println("Gopherville is", d, "km away")
	}
	fmt.Println(len(dist))
}
```

# Expected

```text
7
false
Gopherville is 3 km away
2
```
