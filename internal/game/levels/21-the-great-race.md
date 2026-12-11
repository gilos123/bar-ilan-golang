---
id: 21
title: The Great Race
concept: sort.Slice
---

# Story

The yearly race is over! The judge has the times, but in the order the runners signed up. Help put them on the podium, work out the winning gap, and print the runners A to Z for the medal board.

# Lesson

`sort.Ints` and `sort.Strings` sort simple slices.

To sort structs, use `sort.Slice` with a small function:

- The function answers one question: should item `i` come before item `j`?
- Return `true` when it should.
- You can sort the same slice again by another field, for example by name.

```go
sort.Slice(kids, func(i, j int) bool {
	return kids[i].Age < kids[j].Age
})
```

# Task

1. Sort `racers` so the smallest `Time` comes first.

The loop then prints the places. After it:

2. Print `Winning gap:`, the second racer's time minus the first one's, and `seconds`.
3. Count the racers with a time under 50 and print `Under 50:` and the count.
4. Sort `racers` again, by `Name` this time, put the names in `names`, and print `A to Z:` and `names`.

# Hint

```go
sort.Slice(racers, func(i, j int) bool {
	return racers[i].Time < racers[j].Time
})
// ... the places loop ...
fmt.Println("Winning gap:", racers[1].Time-racers[0].Time, "seconds")
fast := 0
for _, r := range racers {
	if r.Time < 50 {
		fast++
	}
}
fmt.Println("Under 50:", fast)
sort.Slice(racers, func(i, j int) bool {
	return racers[i].Name < racers[j].Name
})
for _, r := range racers {
	names = append(names, r.Name)
}
fmt.Println("A to Z:", names)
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
	// Step 2: print the winning gap

	// Step 3: count and print the racers under 50

	names := []string{}
	// Step 4: sort by Name, collect the names, print them

	_ = names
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
	fmt.Println("Winning gap:", racers[1].Time-racers[0].Time, "seconds")

	fast := 0
	for _, r := range racers {
		if r.Time < 50 {
			fast++
		}
	}
	fmt.Println("Under 50:", fast)

	names := []string{}
	sort.Slice(racers, func(i, j int) bool {
		return racers[i].Name < racers[j].Name
	})
	for _, r := range racers {
		names = append(names, r.Name)
	}
	fmt.Println("A to Z:", names)
}
```

# Expected

```text
Place 1 - Dash
Place 2 - Pip
Place 3 - Gofi
Place 4 - Moss
Winning gap: 7 seconds
Under 50: 2
A to Z: [Dash Gofi Moss Pip]
```
