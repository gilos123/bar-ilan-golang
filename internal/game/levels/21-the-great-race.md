---
id: 21
title: The Great Race
concept: sort.Slice
---

# Story

The yearly race is over! The judge has the times, but in the order the runners signed up. Help put them on the podium.

# Lesson

`sort.Ints` and `sort.Strings` sort simple slices.

To sort structs, use `sort.Slice` with a small function:

- The function answers one question: should item `i` come before item `j`?
- Return `true` when it should.

```go
sort.Slice(kids, func(i, j int) bool {
	return kids[i].Age < kids[j].Age
})
```

# Task

1. Sort `racers` so the smallest `Time` comes first.

The loop then prints the places.

# Hint

```go
sort.Slice(racers, func(i, j int) bool {
	return racers[i].Time < racers[j].Time
})
```

# Starter

```go
package main

import (
	"fmt"
	"sort"
)

type Racer struct {
	Name string
	Time int
}

func main() {
	racers := []Racer{{"Gofi", 52}, {"Dash", 38}, {"Pip", 45}, {"Moss", 61}}
	// Step 1: sort racers by Time here

	for i, r := range racers {
		fmt.Println("Place", i+1, "-", r.Name)
	}
	_ = sort.Slice // only keeps the import in use, you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"sort"
)

type Racer struct {
	Name string
	Time int
}

func main() {
	racers := []Racer{{"Gofi", 52}, {"Dash", 38}, {"Pip", 45}, {"Moss", 61}}
	sort.Slice(racers, func(i, j int) bool {
		return racers[i].Time < racers[j].Time
	})
	for i, r := range racers {
		fmt.Println("Place", i+1, "-", r.Name)
	}
}
```

# Expected

```text
Place 1 - Dash
Place 2 - Pip
Place 3 - Gofi
Place 4 - Moss
```
