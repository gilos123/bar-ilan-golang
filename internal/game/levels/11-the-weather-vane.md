---
id: 11
title: The Weather Vane
concept: switch
---

# Story

On top of Weather Hill a creaky vane spins in the wind. Gofi wants a helper that says what to take along for any kind of weather, and then plans a whole week with it.

# Lesson

A `switch` compares one value against several cases and runs the first one that matches.

- One case can list several values: `case "rain", "storm":`
- `default` runs when nothing matches.
- Go stops after the matching case, so you never need `break`.

```go
switch day {
case "Sat", "Sun":
	fmt.Println("Weekend!")
default:
	fmt.Println("School day")
}
```

# Task

Finish `advice(weather string)`. `"sunny"` is already done.

1. `"rain"` or `"storm"` give `Take an umbrella`.
2. `"snow"` gives `Grab a scarf`.
3. Anything else gives `Just walk`.

Then in `main`, the loop already prints the advice for each day of the week:

4. Add one to `umbrellas` for every day whose advice is `Take an umbrella`.
5. After the loop, print `Umbrella days:` and the count.

# Hint

```go
case "rain", "storm":
	return "Take an umbrella"
case "snow":
	return "Grab a scarf"
default:
	return "Just walk"
```

And in `main`:

```go
for _, w := range week {
	fmt.Println(w+":", advice(w))
	if advice(w) == "Take an umbrella" {
		umbrellas++
	}
}
fmt.Println("Umbrella days:", umbrellas)
```

# Starter

```go
package main

import "fmt"

func advice(weather string) string {
	switch weather {
	case "sunny":
		return "Wear a hat"
	// Step 1: add the case for "rain" and "storm"

	// Step 2: add the case for "snow"

	// Step 3: add a default case
	}
	return "Just walk"
}

func main() {
	week := []string{"sunny", "rain", "fog", "storm", "snow", "rain", "sunny"}
	umbrellas := 0
	for _, w := range week {
		fmt.Println(w+":", advice(w))
		// Step 4: count the umbrella days
	}
	// Step 5: print Umbrella days: and the count
	_ = umbrellas // you can delete this line
}
```

# Solution

```go
package main

import "fmt"

func advice(weather string) string {
	switch weather {
	case "sunny":
		return "Wear a hat"
	case "rain", "storm":
		return "Take an umbrella"
	case "snow":
		return "Grab a scarf"
	default:
		return "Just walk"
	}
}

func main() {
	week := []string{"sunny", "rain", "fog", "storm", "snow", "rain", "sunny"}
	umbrellas := 0
	for _, w := range week {
		fmt.Println(w+":", advice(w))
		if advice(w) == "Take an umbrella" {
			umbrellas++
		}
	}
	fmt.Println("Umbrella days:", umbrellas)
}
```

# Expected

```text
sunny: Wear a hat
rain: Take an umbrella
fog: Just walk
storm: Take an umbrella
snow: Grab a scarf
rain: Take an umbrella
sunny: Wear a hat
Umbrella days: 3
```
