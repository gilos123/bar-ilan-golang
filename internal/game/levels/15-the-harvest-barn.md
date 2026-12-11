---
id: 15
title: The Harvest Barn
concept: Sorting map keys
---

# Story

Harvest time! The barn keeper writes the crops into a map, but every time Gofi reads it out, the order comes out different. Gofi wants a neat A to Z list, a total, and the name of the biggest crop.

# Lesson

`for k, v := range m` visits every key and value of a map.

But Go picks a random order on purpose! To get a fixed order:

- Put the keys in a slice.
- Sort the slice with `sort.Strings(keys)`. For numbers, use `sort.Ints(nums)`.
- Loop over the sorted slice.

```go
names := []string{"Cy", "Ann", "Bo"}
sort.Strings(names)
fmt.Println(names) // [Ann Bo Cy]
```

# Task

1. Add every key of `barn` to `keys`.
2. Sort `keys`.

The loop then prints each crop with its count, from A to Z.

3. Inside that loop, add each count to `total`, and remember the crop with the biggest count in `best`.
4. Put every count into the slice `counts` and sort it with `sort.Ints`.

The last lines print the total, the sorted counts and the biggest crop.

# Hint

```go
for k := range barn {
	keys = append(keys, k)
}
sort.Strings(keys)
for _, k := range keys {
	fmt.Println(k, barn[k])
	total += barn[k]
	if barn[k] > barn[best] {
		best = k
	}
	counts = append(counts, barn[k])
}
sort.Ints(counts)
```

# Starter

```go
package main

import (
	"fmt"
	"sort"
)

func main() {
	barn := map[string]int{"carrot": 12, "apple": 4, "beet": 7, "pea": 9}
	keys := []string{}
	// Step 1: add every key of barn to keys

	// Step 2: sort keys

	total := 0
	best := ""
	counts := []int{}
	for _, k := range keys {
		fmt.Println(k, barn[k])
		// Step 3: add to total and keep the biggest crop in best
	}
	// Step 4: fill counts and sort them

	fmt.Println("Total:", total)
	fmt.Println("Counts:", counts)
	fmt.Println("Biggest crop:", best)
	_ = sort.Strings // only keeps the import in use, you can delete this line
}
```

# Solution

```go
package main

import (
	"fmt"
	"sort"
)

func main() {
	barn := map[string]int{"carrot": 12, "apple": 4, "beet": 7, "pea": 9}
	keys := []string{}
	for k := range barn {
		keys = append(keys, k)
	}
	sort.Strings(keys)

	total := 0
	best := ""
	counts := []int{}
	for _, k := range keys {
		fmt.Println(k, barn[k])
		total += barn[k]
		if barn[k] > barn[best] {
			best = k
		}
		counts = append(counts, barn[k])
	}
	sort.Ints(counts)

	fmt.Println("Total:", total)
	fmt.Println("Counts:", counts)
	fmt.Println("Biggest crop:", best)
}
```

# Expected

```text
apple 4
beet 7
carrot 12
pea 9
Total: 32
Counts: [4 7 9 12]
Biggest crop: carrot
```
