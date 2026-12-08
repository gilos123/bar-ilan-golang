package main

import (
	"context"
	"testing"

	"github.com/gilos123/bar-ilan-golang/internal/game"
)

// TestSolutionsPassAndStartersDont compiles every level with the real Go toolchain.
func TestSolutionsPassAndStartersDont(t *testing.T) {
	if testing.Short() {
		t.Skip("compiles Go programs")
	}
	r := NewRunner()
	for _, l := range game.Levels {
		l := l
		t.Run(l.Title, func(t *testing.T) {
			t.Parallel()
			res := r.Run(context.Background(), l.Solution)
			if res.Stage != "ok" {
				t.Fatalf("solution failed at %s: %s", res.Stage, res.Error)
			}
			if !game.CheckOutput(l, res.Output) {
				t.Fatalf("solution output %q, want %q", res.Output, l.Expected)
			}
			start := r.Run(context.Background(), l.Starter)
			if start.Stage == "ok" && game.CheckOutput(l, start.Output) {
				t.Fatalf("starter code already solves the level")
			}
		})
	}
}
