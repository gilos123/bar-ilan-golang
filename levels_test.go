package main

import (
	"context"
	"strings"
	"testing"
)

func TestLevelsAreWellFormed(t *testing.T) {
	seen := map[int]bool{}
	for i, l := range levels {
		if l.ID != i+1 {
			t.Errorf("level at index %d has ID %d, want %d", i, l.ID, i+1)
		}
		if seen[l.ID] {
			t.Errorf("duplicate level ID %d", l.ID)
		}
		seen[l.ID] = true
		for name, v := range map[string]string{
			"Title": l.Title, "Concept": l.Concept, "Story": l.Story, "Lesson": l.Lesson,
			"Task": l.Task, "Starter": l.Starter, "Hint": l.Hint, "Expected": l.Expected, "Solution": l.Solution,
		} {
			if strings.TrimSpace(v) == "" {
				t.Errorf("level %d: %s is empty", l.ID, name)
			}
		}
		if err := CheckSource(l.Solution); err != nil {
			t.Errorf("level %d: solution rejected by sandbox: %v", l.ID, err)
		}
		if err := CheckSource(l.Starter); err != nil {
			t.Errorf("level %d: starter rejected by sandbox: %v", l.ID, err)
		}
	}
}

func TestNormalizeOutput(t *testing.T) {
	cases := map[string]string{
		"a\n":            "a",
		"a  \r\nb\t\n\n": "a\nb",
		"":               "",
	}
	for in, want := range cases {
		if got := normalizeOutput(in); got != want {
			t.Errorf("normalizeOutput(%q) = %q, want %q", in, got, want)
		}
	}
}

// TestSolutionsPassAndStartersDont compiles every level with the real Go toolchain.
func TestSolutionsPassAndStartersDont(t *testing.T) {
	if testing.Short() {
		t.Skip("compiles Go programs")
	}
	r := NewRunner()
	for _, l := range levels {
		l := l
		t.Run(l.Title, func(t *testing.T) {
			t.Parallel()
			res := r.Run(context.Background(), l.Solution)
			if res.Stage != "ok" {
				t.Fatalf("solution failed at %s: %s", res.Stage, res.Error)
			}
			if !checkOutput(l, res.Output) {
				t.Fatalf("solution output %q, want %q", res.Output, l.Expected)
			}
			start := r.Run(context.Background(), l.Starter)
			if start.Stage == "ok" && checkOutput(l, start.Output) {
				t.Fatalf("starter code already solves the level")
			}
		})
	}
}
