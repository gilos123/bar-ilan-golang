package game

import (
	"github.com/gilos123/bar-ilan-golang/internal/sandbox"
	"strings"
	"testing"
)

func TestLevelsAreWellFormed(t *testing.T) {
	seen := map[int]bool{}
	for i, l := range Levels {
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
		if err := sandbox.CheckSource(l.Solution); err != nil {
			t.Errorf("level %d: solution rejected by sandbox: %v", l.ID, err)
		}
		if err := sandbox.CheckSource(l.Starter); err != nil {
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
		if got := NormalizeOutput(in); got != want {
			t.Errorf("NormalizeOutput(%q) = %q, want %q", in, got, want)
		}
	}
}
