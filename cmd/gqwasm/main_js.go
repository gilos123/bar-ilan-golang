//go:build js && wasm

// Command gqwasm is the in-browser Go runner for the GitHub Pages build of
// Gopher Quest. It registers a global JS function:
//
//	gopherQuestRun(source string) -> JSON string of Result
package main

import (
	"encoding/json"
	"syscall/js"
)

func main() {
	js.Global().Set("gopherQuestRun", js.FuncOf(func(_ js.Value, args []js.Value) any {
		if len(args) < 1 {
			return `{"stage":"check","error":"no program given"}`
		}
		b, _ := json.Marshal(run(args[0].String()))
		return string(b)
	}))
	js.Global().Call("postMessage", map[string]any{"type": "ready"})
	select {}
}
