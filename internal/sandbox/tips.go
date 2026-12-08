package sandbox

import "strings"

// RuntimeTip returns a short beginner tip for common runtime failures, or ""
// when there is none. Both runners add it after the error message.
func RuntimeTip(msg string) string {
	switch {
	case strings.Contains(msg, "out of memory"), strings.Contains(msg, "cannot allocate memory"):
		return "Tip: your program asked for more memory than Gopher Quest allows. Is a slice, map or string growing in a loop that never ends?"
	case strings.Contains(msg, "deadlock"):
		return "Tip: every goroutine is waiting and none can go on (a deadlock). " +
			"Check that each receive (<-ch) has a matching send (ch <- v), and close a channel before you range over it to the end."
	case strings.Contains(msg, "stack overflow"), strings.Contains(msg, "stack exceeds"):
		return "Tip: a function called itself too many times. A recursive function needs a base case that stops it."
	case strings.Contains(msg, "index out of range"):
		return "Tip: you asked for a position that the slice doesn't have. Positions go from 0 to len(s)-1."
	case strings.Contains(msg, "nil pointer"):
		return "Tip: a pointer is nil, so there is nothing to read or change. Make it point at a value first, for example p := &Wagon{}."
	case strings.Contains(msg, "nil map"):
		return "Tip: make the map first, for example m := map[string]int{}, before you add keys."
	}
	return ""
}

// WithTip appends RuntimeTip to msg after a blank line, when there is a tip.
func WithTip(msg string) string {
	if tip := RuntimeTip(msg); tip != "" {
		return msg + "\n\n" + tip
	}
	return msg
}
