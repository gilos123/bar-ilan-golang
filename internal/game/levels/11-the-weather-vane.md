---
id: 11
title: The Weather Vane
concept: switch
---

# Story

On top of Weather Hill a creaky vane spins in the wind. Gofi wants a helper that says what to take along for any kind of weather.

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

# Hint

```go
case "rain", "storm":
	return "Take an umbrella"
case "snow":
	return "Grab a scarf"
default:
	return "Just walk"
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
	for _, w := range []string{"sunny", "storm", "snow", "fog"} {
		fmt.Println(advice(w))
	}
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
	for _, w := range []string{"sunny", "storm", "snow", "fog"} {
		fmt.Println(advice(w))
	}
}
```

# Expected

```text
Wear a hat
Take an umbrella
Grab a scarf
Just walk
```
