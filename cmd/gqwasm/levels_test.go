package main

import (
	"testing"

	"github.com/gilos123/bar-ilan-golang/internal/game"
)

// The browser build must agree with the server: every solution passes and no
// starter does.
func TestLevelsInInterpreter(t *testing.T) {
	for _, l := range game.Levels {
		res := run(l.Solution)
		if res.Stage != "ok" || !game.CheckOutput(l, res.Output) {
			t.Errorf("level %d solution: %+v", l.ID, res)
		}
		start := run(l.Starter)
		if start.Stage == "ok" && game.CheckOutput(l, start.Output) {
			t.Errorf("level %d starter already passes", l.ID)
		}
	}
}
