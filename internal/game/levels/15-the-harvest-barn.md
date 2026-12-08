---
id: 15
title: The Harvest Barn
concept: Sorting map keys
---

# Story

Harvest time! The barn keeper writes the crops into a map, but every time Gofi reads it out, the order comes out different.

# Lesson

`for k, v := range m` visits every key and value of a map.

But Go picks a random order on purpose! To get a fixed order:

- Put the keys in a slice.
- Sort the slice with `sort.Strings(keys)`.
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

# Hint

```go
for k := range barn {
	keys = append(keys, k)
}
sort.Strings(keys)
```

# Starter

```go
package main

import (
	"fmt"
	"sort"
)

func main() {
	barn := map[string]int{"carrot": 12, "apple": 4, "beet": 7}
	keys := []string{}
	// Step 1: add every key of barn to keys

	// Step 2: sort keys

	for _, k := range keys {
		fmt.Println(k, barn[k])
	}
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
	barn := map[string]int{"carrot": 12, "apple": 4, "beet": 7}
	keys := []string{}
	for k := range barn {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, k := range keys {
		fmt.Println(k, barn[k])
	}
}
```

# Expected

```text
apple 4
beet 7
carrot 12
```
